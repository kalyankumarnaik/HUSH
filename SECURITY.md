# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| `0.1.x` (`main`) | Yes |

## Security Practices in Hush

- Password hashing uses Node.js `crypto.scryptSync` with unique per-user random salts and timing-safe verification (`crypto.timingSafeEqual`).
- Session tokens are HMAC-SHA256 signed and stored in `HttpOnly`, `SameSite=Lax` cookies (`hush_session`).
- External links and custom chat background URLs are validated before rendering.
- Security response headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`) are enforced via `src/middleware.ts`.

## Reporting a Vulnerability

If you discover a security issue in Hush:

1. **Do not** open a public GitHub issue with exploit details.
2. Contact the repository maintainer directly via GitHub Security Advisories or private message with steps to reproduce.
3. Expect an initial acknowledgment within 48 hours and a verified fix via Pull Request once confirmed.
