import { createApp } from "./app.js";
import { connectDatabase, disconnectDatabase } from "./config/database.js";
import { env } from "./config/env.js";

let server;
let shuttingDown = false;

async function start() {
  await connectDatabase();

  const app = createApp();
  server = app.listen(env.PORT, () => {
    console.info("Aster ID API listening on http://localhost:" + env.PORT);
  });
}

async function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.info(signal + " received. Shutting down Aster ID API.");

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }

    await disconnectDatabase();
    process.exitCode = 0;
  } catch (error) {
    console.error("API shutdown failed:", error.message);
    process.exitCode = 1;
  }
}

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));

start().catch(async (error) => {
  console.error("Unable to start Aster ID API:", error.message);

  try {
    await disconnectDatabase();
  } catch (disconnectError) {
    console.error("MongoDB shutdown failed:", disconnectError.message);
  }

  process.exitCode = 1;
});
