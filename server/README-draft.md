### Code0 Activity 1 — Auth Architecture Review

- **What I asked Code0:** Review my Express + Mongoose JWT auth structure (`User.js`, `auth.js`, `validate.js`, `authController.js`, `routes/auth.js`).
- **How Code0 helped:** Since no org repo graph was indexed, Code0 returned a production checklist covering password hashing, unique email index, password hash leakage, JWT verification/expiry, user enumeration, validation, rate limiting, and token revocation.
- **What I independently verified:**
  - Passwords hashed with `bcrypt.hash(password, 10)` (not plain text).
  - `email` has `unique: true` + 409 duplicate check.
  - `passwordHash` excluded via `.select('-passwordHash')` and explicit user response objects.
  - Auth middleware enforces `Authorization: Bearer`, verifies `JWT_SECRET`, and rejects invalid/expired tokens with 401.
  - Login returns generic `"Invalid credentials"` for both missing email and wrong password (no user enumeration).
  - Invalid register input returns `422 Validation failed` via express-validator.
- **Final outcome:** Manual tests passed — register `201` + token, `/me` `200` with valid token, `/me` `401` without/with bad token, invalid body `422`. Rate limiting and token revocation were not implemented and are documented under Known Limitations.