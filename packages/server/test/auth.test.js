import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, before, test } from "node:test";
import bcrypt from "bcryptjs";
import request from "supertest";

process.env.NODE_ENV = "test";
process.env.MONGODB_URI ??= "mongodb://127.0.0.1:27017/aster_identity_test";
process.env.CLIENT_ORIGIN ??= "http://localhost:5173";
process.env.JWT_SECRET ??= "test-only-secret-with-at-least-32-characters-long";

const [
  { connectDatabase, disconnectDatabase },
  { User },
  { createApp }
] = await Promise.all([
  import("../src/config/database.js"),
  import("../src/models/User.js"),
  import("../src/app.js")
]);

const email = "aster." + randomUUID() + "@example.test";
const password = "A-very-long-test-passphrase-2026";
const displayName = "Aster Test User";
const app = createApp({ enableRateLimit: false });
const agent = request.agent(app);

before(async () => {
  await connectDatabase();
  await User.init();
});

after(async () => {
  await User.deleteOne({ email });
  await disconnectDatabase();
});

test("registration, login, protected access, and logout work securely", async () => {
  const forbiddenOrigin = await request(app)
    .post("/api/auth/register")
    .set("Origin", "https://unexpected.example")
    .send({ name: displayName, email, password });

  assert.equal(forbiddenOrigin.status, 403);
  assert.equal(forbiddenOrigin.body.error.code, "ORIGIN_NOT_ALLOWED");

  const unauthenticated = await request(app).get("/api/private/account");
  assert.equal(unauthenticated.status, 401);
  assert.equal(unauthenticated.body.error.code, "AUTHENTICATION_REQUIRED");

  const oversizedUtf8Password = await request(app)
    .post("/api/auth/register")
    .set("Origin", process.env.CLIENT_ORIGIN)
    .send({
      name: displayName,
      email,
      password: "😀".repeat(19)
    });

  assert.equal(oversizedUtf8Password.status, 400);
  assert.equal(oversizedUtf8Password.body.error.code, "VALIDATION_ERROR");

  const registration = await agent
    .post("/api/auth/register")
    .set("Origin", process.env.CLIENT_ORIGIN)
    .send({ name: displayName, email: email.toUpperCase(), password });

  assert.equal(registration.status, 201);
  assert.equal(registration.body.data.user.name, displayName);
  assert.equal(registration.body.data.user.email, email);
  assert.equal("passwordHash" in registration.body.data.user, false);
  assert.equal("sessionVersion" in registration.body.data.user, false);
  assert.equal("token" in registration.body.data, false);

  const cookieHeader = registration.headers["set-cookie"]?.[0];
  assert.ok(cookieHeader, "registration should set a session cookie");
  assert.match(cookieHeader, /HttpOnly/i);
  assert.match(cookieHeader, /SameSite=Strict/i);
  assert.match(cookieHeader, /aster_session=/);

  const storedUser = await User.findOne({ email }).select("+passwordHash +sessionVersion");
  assert.ok(storedUser);
  assert.notEqual(storedUser.passwordHash, password);
  assert.equal(await bcrypt.compare(password, storedUser.passwordHash), true);
  assert.equal(storedUser.email, email);

  const duplicate = await request(app)
    .post("/api/auth/register")
    .set("Origin", process.env.CLIENT_ORIGIN)
    .send({ name: displayName, email, password });

  assert.equal(duplicate.status, 409);
  assert.equal(duplicate.body.error.code, "ACCOUNT_ALREADY_EXISTS");

  const wrongLogin = await request(app)
    .post("/api/auth/login")
    .set("Origin", process.env.CLIENT_ORIGIN)
    .send({ email, password: "not-the-correct-passphrase" });

  assert.equal(wrongLogin.status, 401);
  assert.equal(wrongLogin.body.error.code, "INVALID_CREDENTIALS");

  const unknownLogin = await request(app)
    .post("/api/auth/login")
    .set("Origin", process.env.CLIENT_ORIGIN)
    .send({ email: "unknown." + randomUUID() + "@example.test", password });

  assert.equal(unknownLogin.status, 401);
  assert.equal(unknownLogin.body.error.code, wrongLogin.body.error.code);
  assert.equal(unknownLogin.body.error.message, wrongLogin.body.error.message);

  const currentUser = await agent.get("/api/auth/me");
  assert.equal(currentUser.status, 200);
  assert.equal(currentUser.body.data.user.email, email);
  assert.equal("passwordHash" in currentUser.body.data.user, false);

  const privateAccount = await agent.get("/api/private/account");
  assert.equal(privateAccount.status, 200);
  assert.equal(privateAccount.body.data.account.email, email);
  assert.equal(privateAccount.body.data.security.authenticated, true);

  const loginAgent = request.agent(app);
  const login = await loginAgent
    .post("/api/auth/login")
    .set("Origin", process.env.CLIENT_ORIGIN)
    .send({ email, password });

  assert.equal(login.status, 200);
  assert.match(login.headers["set-cookie"]?.[0] || "", /HttpOnly/i);

  const logout = await agent
    .post("/api/auth/logout")
    .set("Origin", process.env.CLIENT_ORIGIN);

  assert.equal(logout.status, 200);
  assert.equal(logout.body.data.signedOut, true);
  assert.match(logout.headers["set-cookie"]?.[0] || "", /Expires=Thu, 01 Jan 1970/i);

  const revokedCookie = await request(app)
    .get("/api/private/account")
    .set("Cookie", cookieHeader.split(";")[0]);

  assert.equal(revokedCookie.status, 401);
  assert.equal(revokedCookie.body.error.code, "SESSION_INVALID");

  const secondSessionAfterLogout = await loginAgent.get("/api/private/account");
  assert.equal(secondSessionAfterLogout.status, 401);
  assert.equal(secondSessionAfterLogout.body.error.code, "SESSION_INVALID");

  const clearedAgent = await agent.get("/api/auth/me");
  assert.equal(clearedAgent.status, 401);
});
