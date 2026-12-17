# Security and performance summary

## Security (implemented in code; not penetration-tested)
- Passwords: bcrypt (cost 12). Login: JWT in HttpOnly cookie (`Secure` + `SameSite=None` in production, `Lax` in dev); Bearer token also accepted. JWTs include a token version; password changes/resets increment it and revoke prior sessions.
- Helmet; CORS allow-list from `CLIENT_URLS`; rate limits (global, and stricter on register/login/password/delete-account); express-validator on write endpoints; `$`/dot key stripping against NoSQL operator injection; 100 KB JSON limit.
- Authorization enforced on the server: admin routes require the admin role; user-owned records are always queried with the logged-in user's id.
- Quiz answer key never leaves the server before grading.
- Logs contain no headers, cookies, bodies, tokens or query strings.
- Known gaps: no CSRF token (mitigated by SameSite cookies and CORS allow-list; review if cross-site deployment is used), email verification and password reset are implemented but depend on configured SMTP and require runtime verification, no account lockout beyond rate limiting, no automated dependency audit (run `npm audit` after install).

## Performance (implemented; not measured)
- gzip compression; short public caching (`Cache-Control`) for anonymous reads of content, `no-store` for personal data.
- Route-level code splitting (`React.lazy`), pagination on lists, indexes on query fields and compound unique indexes.
- Not done: image optimisation (almost no images), a CDN, server-side caching layer, bundle analysis (the 3D background library is still part of the bundle; measure before removing).

## Account email security
- Verification/reset links use 32 random bytes; only SHA-256 token digests are stored. Verification expires in 24 hours; reset expires in 1 hour; successful use clears the stored digest and expiry.
- Password changes increment `tokenVersion`; JWT middleware rejects tokens with an older version. Legacy tokens without `ver` are treated as version 0 for compatibility.
- Forgot-password responses do not reveal whether an email address exists. Email delivery errors are logged as a generic error code, never with token or message content.
- Configure SMTP credentials as deployment secrets; never commit them. Test SPF/DKIM/DMARC and deliverability with a staging mailbox.


Verification and password-reset secrets are placed in URL fragments (`#token=...`), not query strings, so browsers do not send them in HTTP requests or ordinary server access logs. The user must explicitly click Verify; email security scanners therefore cannot consume the single-use token merely by opening the link. The frontend removes the fragment after successful redemption.
