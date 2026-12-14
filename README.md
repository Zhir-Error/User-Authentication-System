# Aster ID — User Authentication System

A secure authentication starter application built for **Codveda Internship — Level 3 (Advanced), Task 2: User Authentication System**.

Aster ID demonstrates account registration, login, logout, JWT-based session handling, password hashing, and protected API routes with a React frontend, Express server, and MongoDB database.

## Features

- Register an account with a display name, email address, and password.
- Log in with email and password.
- Hash passwords with bcryptjs before saving them.
- Keep the JWT in an HttpOnly, SameSite=Strict cookie; never put tokens in localStorage or sessionStorage.
- Expire access tokens after 15 minutes.
- Protect the authenticated profile and private account endpoint.
- Revoke the user's existing tokens when logging out by incrementing the server-side token version.
- Normalize email addresses and enforce a unique database index.
- Validate input on the client and server.
- Use generic login errors to avoid confirming whether an email address exists.
- Limit repeated authentication attempts.
- Configure CORS and verify request Origin on state-changing authentication routes.
- Provide responsive layouts, keyboard focus states, and reduced-motion support.
- Run automated authentication API integration tests against MongoDB.
- Run GitHub Actions checks for dependency installation, tests, and the React production build.

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8 |
| Styling | CSS3, responsive design, reduced-motion support |
| Backend | Node.js 24+, Express 5 |
| Database | MongoDB 8, Mongoose 9 |
| Authentication | JSON Web Tokens (JWT) |
| Password hashing | bcryptjs |
| Validation | Zod |
| Security | Helmet, CORS allowlist, cookie flags, auth rate limiting |
| Testing | Node.js test runner, Supertest |
| Local database | Docker Compose |
| CI | GitHub Actions |

## Project structure

~~~text
User-Authentication-System/
├── .env.example
├── .gitignore
├── .github/
│   └── workflows/
│       └── ci.yml
├── docker-compose.yml
├── package.json
├── README.md
└── packages/
    ├── client/
    │   ├── index.html
    │   ├── package.json
    │   ├── vite.config.js
    │   └── src/
    │       ├── App.jsx
    │       ├── api/auth.js
    │       ├── components/AuthForm.jsx
    │       ├── main.jsx
    │       └── styles.css
    └── server/
        ├── package.json
        ├── src/
        │   ├── app.js
        │   ├── config/env.js
        │   ├── config/database.js
        │   ├── models/User.js
        │   ├── auth/auth.routes.js
        │   ├── auth/auth.schemas.js
        │   ├── auth/token.js
        │   ├── middleware/authenticate.js
        │   ├── middleware/errors.js
        │   ├── middleware/requireSameOrigin.js
        │   ├── routes/private.routes.js
        │   └── server.js
        └── test/auth.test.js
~~~

## Requirements

- Node.js 24 or newer.
- npm (included with Node.js).
- Docker Desktop with Docker Compose, or a locally installed MongoDB server.
- Git (for cloning the repository).

Check the installed tools:

~~~cmd
node --version
npm --version
docker --version
docker compose version
~~~

## Run the application on Windows

Run these steps from Windows Command Prompt. Keep the command window open while the application is running.

### 1. Download the repository

~~~cmd
mkdir D:\Projects
cd /d D:\Projects
git clone https://github.com/Zhir-Error/User-Authentication-System.git
cd User-Authentication-System
~~~

Alternatively, use **Code → Download ZIP** on GitHub, extract the archive, and open the extracted folder.

### 2. Configure environment variables

Create your local environment file:

~~~cmd
copy .env.example .env
~~~

Open .env and replace JWT_SECRET with a private random secret of at least 32 characters. Do not share it or commit it to GitHub.

Generate a random secret with Node.js:

~~~cmd
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
~~~

Copy the generated value into JWT_SECRET in .env.

### 3. Start MongoDB

Start Docker Desktop, then run:

~~~cmd
docker compose up -d db
~~~

Check the database container:

~~~cmd
docker compose ps
~~~

Wait until the database health check reports healthy.

If MongoDB is installed locally, skip Docker and set MONGODB_URI in .env to your local connection string.

### 4. Install dependencies

From the repository root:

~~~cmd
npm install
~~~

npm installs the React client and Express server workspace dependencies.

### 5. Start the frontend and backend

~~~cmd
npm run dev
~~~

Open the application:

- Frontend: http://localhost:5173
- API health check: http://localhost:4000/api/health

Vite proxies /api requests to Express. Keep the terminal open while using Aster ID. Press **Ctrl + C** to stop the development processes.

### 6. Use the authentication flow

1. Open the frontend URL.
2. Choose **Create account**.
3. Enter a display name, email, and password (at least 12 characters).
4. Submit the registration form.
5. The server creates the account and returns an HttpOnly session cookie.
6. The protected account dashboard loads using the cookie.
7. Refresh the page to confirm the session is still recognized.
8. Select **Sign out** to revoke the session and return to the authentication screen.

Use a unique email address for each new account.

## Run in Visual Studio Code

1. Open the project folder:

   ~~~cmd
   code .
   ~~~

2. Select **Terminal → New Terminal**.
3. Complete the environment, MongoDB, and dependency installation steps above.
4. Run npm run dev from the repository root.
5. Open http://localhost:5173 in your browser.

## Environment configuration

The environment file belongs in the repository root.

| Variable | Purpose | Local example |
| --- | --- | --- |
| NODE_ENV | Runtime environment | development |
| PORT | Express port | 4000 |
| MONGODB_URI | MongoDB connection string | mongodb://127.0.0.1:27017/aster_identity |
| CLIENT_ORIGIN | Exact allowed frontend origin | http://localhost:5173 |
| JWT_SECRET | Private JWT signing secret | Generate a private random value |
| JWT_EXPIRES_IN | JWT lifetime | 15m |
| BCRYPT_ROUNDS | Password hashing cost | 12 |

Never commit .env, real JWT secrets, database credentials, or production configuration.

## Authentication API

Base URL during local development: http://localhost:4000/api.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| GET | /health | Public | API and database health |
| POST | /auth/register | Public | Create an account and start a session |
| POST | /auth/login | Public | Verify credentials and start a session |
| POST | /auth/logout | Authenticated | Revoke the user's tokens and clear the cookie |
| GET | /auth/me | Authenticated | Return the current user's safe profile |
| GET | /private/account | Authenticated | Example protected resource |

### Registration request

~~~json
{
  "name": "Aster User",
  "email": "person@example.com",
  "password": "a-long-unique-passphrase"
}
~~~

### Login request

~~~json
{
  "email": "person@example.com",
  "password": "a-long-unique-passphrase"
}
~~~

Successful authentication returns a safe user object and sets a cookie named aster_session. The token itself is not returned in the JSON response.

## How authentication works

1. The user submits registration details or login credentials over the API.
2. Zod validates the request shape and field limits.
3. Registration normalizes the email and hashes the password with bcryptjs.
4. MongoDB stores the normalized email and password hash. The password itself is never stored.
5. During login, bcryptjs compares the submitted password with the stored hash.
6. Express signs a short-lived JWT containing the user ID and session version.
7. The JWT is sent in an HttpOnly, SameSite=Strict cookie. Browser JavaScript cannot read the cookie.
8. Protected middleware verifies the JWT signature, issuer, audience, expiry, and current database session version.
9. Logout increments the database session version and clears the browser cookie, invalidating existing tokens for that account.

The frontend sends requests with credentials enabled. It does not store access tokens in localStorage or sessionStorage.

## Password and account rules

- Display name: 2–60 characters.
- Email: valid email address, normalized to lowercase.
- Password: at least 12 characters and no more than bcrypt's 72-byte input limit.
- Passwords are hashed with bcryptjs; they are never encrypted reversibly or returned by the API.
- Duplicate normalized email addresses are rejected.
- Login failures use a generic invalid-credentials message.

## Security controls

- JWT signing secret is validated at startup and must be at least 32 characters.
- JWTs have a 15-minute default lifetime and use explicit issuer and audience claims.
- Session cookies use HttpOnly, SameSite=Strict, and Secure in production.
- Tokens are not written to browser storage.
- Passwords are hashed with bcryptjs using a configurable work factor.
- Express Helmet applies HTTP security headers.
- CORS accepts only the configured frontend origin and credentials.
- State-changing authentication requests require the exact configured Origin.
- Authentication routes have a dedicated rate limit.
- JSON request bodies are size-limited.
- Input validation and centralized error responses avoid leaking stack traces or stored password hashes.
- Logout increments a token version in MongoDB, invalidating all issued tokens for that account.

The in-memory rate-limit store is suitable for a single-process learning application. A horizontally scaled deployment should use a shared rate-limit store.

## Tests and production build

Start MongoDB and configure a separate test database through MONGODB_URI, then run:

~~~cmd
npm test
npm run build
~~~

The automated test exercises registration, duplicate-email rejection, password-hash storage, login failure, protected endpoint access, session persistence, logout, and rejection after logout.

GitHub Actions starts MongoDB, installs dependencies, runs the authentication integration test, and builds the React application on pushes and pull requests targeting main.

## Manual verification checklist

- [ ] Start MongoDB and confirm that it is healthy.
- [ ] Copy .env.example to .env.
- [ ] Generate and configure a private JWT_SECRET.
- [ ] Run npm install.
- [ ] Start the application with npm run dev.
- [ ] Register a new account.
- [ ] Confirm that the dashboard displays the correct user name and email.
- [ ] Refresh the page and confirm the session remains active.
- [ ] Sign out and confirm the private account is no longer accessible.
- [ ] Try to access /api/private/account without a session cookie and confirm HTTP 401.
- [ ] Try to register the same email twice and confirm the duplicate is rejected.
- [ ] Try an incorrect password and confirm login is rejected.
- [ ] Inspect the browser cookie and confirm it is HttpOnly and SameSite=Strict.
- [ ] Confirm no JWT is stored in localStorage or sessionStorage.
- [ ] Check the interface at desktop, tablet, and mobile widths.
- [ ] Run npm test and npm run build.

## Troubleshooting

**The API cannot connect to MongoDB**

- Confirm Docker Desktop is running.
- Run docker compose ps and check that the MongoDB health check is healthy.
- Confirm MONGODB_URI in .env matches the local MongoDB host and database.
- Ensure another MongoDB service is not already using port 27017.

**The application reports an invalid JWT secret**

- Open .env.
- Generate a new random secret with the Node.js command above.
- Set JWT_SECRET to that value and restart the development servers.

**The browser does not keep the session**

- Confirm frontend and backend URLs use the expected localhost origins.
- Confirm the frontend API client sends credentials.
- Confirm the browser accepts cookies.
- Check that CLIENT_ORIGIN matches http://localhost:5173 exactly.

**The frontend cannot reach the API**

- Confirm the backend is running on port 4000.
- Open http://localhost:4000/api/health.
- Confirm Vite is running on port 5173.

**Stop MongoDB**

~~~cmd
docker compose down
~~~

This preserves the named local database volume. To delete the local database data as well, run docker compose down -v.

## Production limitations and deployment notes

This is an educational authentication implementation, not a complete identity platform. Before public production use, configure HTTPS, secure production secrets, a managed MongoDB deployment with authentication and backups, a shared rate-limit store, monitoring, account recovery, email verification, and a deployment-specific CSRF strategy. Add refresh-token rotation or another deliberate session renewal mechanism if sessions must last longer than the short access-token lifetime.

Do not use the development MongoDB service or example credentials in production. Do not expose detailed authentication errors, passwords, hashes, or tokens in logs.

## Author

**ZHEER ARAZ**  
GitHub: https://github.com/Zhir-Error

---

**Task:** Codveda Internship — Level 3 (Advanced), Task  2 — User Authentication System
