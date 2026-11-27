# MyPortfolio — COMP229 Assignment 3

**Rostom Lamadrid III** | MERN full-stack portfolio

This project extends the submitted Assignment 2 source. The existing layout, Home, About, Services, resume and image assets are retained. Projects, Education and Contacts now use MongoDB-backed APIs. Authentication uses JWT, React Context and the existing crypto/scrypt password model.

## 1. Run locally (Windows / VS Code)

Extract the archive to a new folder. Open `MyPortfolio` in VS Code (the folder with `server.js` and `package.json`). Use Node.js 22.12+ or your existing compatible Node.js version; install the root and client dependencies separately:

```powershell
npm ci
npm --prefix client ci
```

Create a root `.env` by copying `.env.example`, or copy the working `.env` from your Assignment 2/3 project. Fill in your own Atlas URI and JWT secret. Do not commit `.env` or paste credentials into screenshots. Ensure the database name in the URI matches the database you edit in Atlas and your public IP is in Atlas's Network Access list. The old Google DNS workaround is retained in `server.js` and `scripts/seed.js`.

```powershell
Copy-Item .env.example .env
```

If you already copied your working `.env`, do not overwrite it with the example. You can create a random JWT secret with `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"`.

## 2. Import the original portfolio cards

The original three project cards and three education cards were converted to JSON in `scripts/portfolio-data.json`, including original project images, role, outcome, education institution, period and skills. Run once to populate missing cards in the **same database**:

```powershell
npm run seed
```

The script inserts only titles that do not already exist, does not overwrite existing documents, and does not delete anything. If a title already exists but lacks image/school/other details, use Dashboard to edit it. Exact completion dates not present in the original site were left unset; the education period is preserved as text. Re-running after deleting a seeded card will restore that card. Existing collections are unchanged: `projects`, `educations`, `contacts`, `users`. The education API remains `/api/qualifications` even though the uploaded project used the `educations` collection.

## 3. Start the full-stack app

```powershell
npm run dev
```

Open http://localhost:5173. The Vite proxy forwards `/api` to Express at port 3000. If you change the backend port, update the proxy in `client/vite.config.js` too. The root command calls the client development script, which launches both servers. Express starts only after MongoDB connects.

For a production-style local build:

```powershell
npm run build
npm start
```

Open http://localhost:3000. Express serves the built React files and supports direct browser routes. Use HTTPS and `NODE_ENV=production` for a real deployment. Static-only hosting will need a backend/proxy rather than the local Vite proxy.

## 4. Administrator and regular user setup

Existing Assignment 2/3 accounts and hashed passwords are retained. Sign up through `/signup` to create a normal account. To create an administrator:

1. Register a separate account using the website or POST `/api/users` with name, email and password.
2. In MongoDB Atlas, select the same database as your `.env` and locate the account in `users`.
3. Change its string `role` from `user` to `admin`, save, and sign in again. Do not edit the hash or salt.
4. Sign in with the administrator and select Dashboard.

Registration always forces role `user`, even if the submitted JSON says `admin`. There is no hardcoded plain-text admin password in source. Admin creation/promotion is a manual Atlas operation as required by the assignment.

## 5. Features and permissions

| Function | Visitor | Regular user | Admin |
|---|---|---|---|
| Home, About, Services | Read | Read | Read |
| Public Projects and Education | Read public fields | Read | Read |
| Sign Up / Sign In | Yes | Yes | Yes |
| My Account | No | Own profile | Own profile |
| Contact records | No private data | Read assigned records only | Full CRUD |
| Project and Education management | No | Read API records | Full CRUD |
| User management | No | Own profile read | Create/read/update/delete other accounts |
| Dashboard | No | No | Yes |

The original Contact form saves all fields, including phone and message, **when signed in as admin**. This is a deliberate strict interpretation of Assignment 3 Part II(e): regular users are read-only, so the public Contact page shows contact details rather than a write form. Admins can optionally assign a contact to a registered account using Dashboard > Contacts > Allow account to read this contact. The regular user sees only explicitly assigned contacts under My Account; email addresses alone do not grant access. Old unassigned contact records remain admin-only. Projects/Education have public read-only routes that omit owner name/email. Authenticated users can read full project/education records.

Dashboard provides create, list, edit and individual delete for Projects, Education, Contacts and Users. Bulk deletion APIs are retained for Assignment 2 compatibility but intentionally not exposed in the UI. The admin's current account is protected from deletion (bulk user delete removes other accounts only). Newly created users remain regular users; roles are managed in Atlas.

JWTs expire after one hour. The frontend stores the session in `sessionStorage`, checks `/api/auth/me` on load and removes expired/invalid sessions. JWT verification and current database role checks are enforced by Express. Protected APIs require a Bearer token, not the cookie alone. The original sign-in cookie is retained for the class example; signout clears it and removes frontend storage. A copied Bearer token remains usable until expiry unless the account is deleted; signout does not implement token revocation. Browser storage is suitable for this course demonstration but an internet-facing deployment should consider stronger session security, rate limiting, email verification and a production security review.

## 6. API reference

All URLs use the `/api` prefix.

| Endpoint | Method | Authorization |
|---|---|---|
| `/auth/signin` | POST | Public |
| `/auth/signout` | GET (POST also retained) | Public; clears cookie |
| `/auth/me`, `/auth/protected` | GET | Valid Bearer token |
| `/users` | POST | Public registration |
| `/users` | GET, DELETE | Admin |
| `/users/:id` | GET | Account owner or admin |
| `/users/:id` | PUT, DELETE | Admin (cannot delete self) |
| `/projects/public`, `/qualifications/public` | GET | Public projection |
| `/projects`, `/qualifications`, `/contacts` | GET | Signed in; contacts scoped to assigned account for regular users |
| `/projects/:id`, `/qualifications/:id`, `/contacts/:id` | GET | Same as list |
| `/projects`, `/qualifications`, `/contacts` | POST, DELETE | Admin |
| `/projects/:id`, `/qualifications/:id`, `/contacts/:id` | PUT, DELETE | Admin |

In Thunder Client use Auth > Bearer for protected APIs, and JSON for POST/PUT. Do not use destructive bulk deletes on real portfolio data.

## 7. Tests and verification

**Performed in the preparation environment:** all five dependency-free API-client unit tests passed; all 50 first-party JS/JSX files parsed and their local import paths resolved; server/script syntax checks passed. npm registry DNS access failed (`EAI_AGAIN`), so dependencies could not be installed and the Vite build and live browser/database tests could not be completed there. These are not verified end-to-end results.

Run the dependency-free tests locally:

```powershell
npm test
```

Run the optional live smoke test while the application is running, preferably against a separate test database with a test administrator. It registers a temporary user, checks role escalation prevention, tests admin/regular/anonymous access and CRUD for each collection, and deletes its temporary records. It does not perform bulk deletes. Do not commit the test credentials.

```powershell
$env:TEST_ADMIN_EMAIL = 'your-test-admin@example.com'
$env:TEST_ADMIN_PASSWORD = 'your-test-admin-password'
node scripts/smoke-test.js
Remove-Item Env:TEST_ADMIN_EMAIL, Env:TEST_ADMIN_PASSWORD
```

The live script is provided but was not run in the preparation environment. If an assertion fails, review the console output; cleanup is best effort. Delete only the temporary smoke-test records if any remain.

## 8. Submission screenshots (capture on your computer)

Use real browser and Atlas screenshots. Never show JWT tokens, password hashes, salts, URI credentials or `.env`.

1. Home page, showing the original design and Sign Up/Sign In navigation.
2. Sign Up form, showing successful registration.
3. Sign In form, then the signed-in regular user navigation and read-only account page.
4. Admin dashboard, showing admin role and Projects CRUD: create a disposable project, edit it, show it on public Projects, then delete it.
5. Education CRUD: add/edit a disposable qualification, show it on Education, then delete it.
6. Contact form as admin, showing success; Dashboard Contacts with a saved record and its edit/delete actions.
7. MongoDB Atlas documents for projects, educations and contacts; user role fields only (hide credential-related fields).
8. Thunder Client showing a regular user's GET request succeeds and their POST request receives 403 (hide the token).
9. Sign Out result and regular user's denied access to `/admin`.

Insert those screenshots into a Word document, label each figure, and include your name/course and GitHub URL. Do not claim tests passed unless you actually performed them.

## 9. GitHub / submission

Back up your original folder. Use your existing Assignment 3 repository or create a new one. The ZIP excludes `.env`, `node_modules`, `.git`, `.history` and build outputs. The existing `.gitignore` also excludes them.

For an existing Git repo, copy the updated source into your working tree (preserve its `.git` and local `.env`) and run:

```powershell
git status
git check-ignore -v .env
git add .
git diff --cached --stat
git commit -m "Complete Assignment 3 full-stack portfolio integration"
git push
```

If this is a new repository, initialize it and add the URL of your own empty GitHub repository before pushing. Review staged files before committing. The assignment requires a ZIP of project files, a GitHub link and a Word document showing snapshots; GitHub push and actual screenshots remain your responsibility.

## 10. Main changes from uploaded source

- `server/controllers/auth.controller.js`: JWT verification, account lookup, admin guard, own-profile guard and session endpoint.
- `server/routes/`: all write operations protected by current admin role; public registration exception; GET signout and read-only public portfolio endpoints.
- `server/controllers/crud.controller.js`: input allowlists, validation, scoped contact reads and public field projection.
- `server/models/`: optional contact phone/message/owner and portfolio presentation metadata; original collections retained.
- `server/express.js`: JSON errors, same-origin APIs, optional production frontend serving.
- `client/components/Layout.jsx`, `ProtectedRoute.jsx`, `MainRouter.jsx`: dynamic navigation, route protection, dashboard/account routes.
- `client/src/context/Authcontext.jsx`: session persistence, token expiry and account verification.
- `client/src/api/`: reusable REST resource helpers and explicit bearer headers.
- `client/src/Dashboard.jsx`, `Account.jsx`: CRUD admin forms and read-only user view.
- `client/src/PortfolioRecords.jsx`, `project.jsx`, `education.jsx`: database-driven cards retaining original styling and assets.
- `client/src/contact.jsx`, `index.css`: database-backed form, role-sensitive UI and consistent responsive styling.
- `scripts/`, `tests/`: original-content seed, optional live API smoke test and mocked API tests.
