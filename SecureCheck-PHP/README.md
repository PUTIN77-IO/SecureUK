# SecureCheck PHP conversion

This is a conventional PHP/HTML/CSS/vanilla JavaScript version of SecureCheck. The original Next.js project remains unchanged in `SecureCheck-main`.

## Preserved routes and features

- `GET /` serves the original landing page, sections, content, responsive layout, and inline SVG icons.
- `GET /submissions` preserves the private administrator submissions view.
- `POST /api/admin/login` accepts the same administrator password and issues a compatible `securecheck_admin` cookie.
- `POST /api/submissions` stores data only when the submitted consent value is `true`.
- The five guidance tools, validation, mobile navigation, report details, downloads, lottery-source links, and consent behavior are implemented in vanilla JavaScript.

The existing stylesheet is included as compiled CSS; no Next.js or Node.js runtime is needed to serve this project. The PHP database layer uses the existing SQLite schema. `storage/securecheck.sqlite` is a byte-for-byte copy of the original database. The source database was not changed.

## Requirements

- PHP 8.2 or newer.
- PHP PDO SQLite extension (`pdo_sqlite`).
- Apache with `mod_rewrite` and `.htaccess` overrides enabled, as normally provided by cPanel.
- HTTPS for production administrator cookies.

MySQL is not used because the existing application database is SQLite. The host must provide PDO SQLite; do not switch databases without performing and verifying a separate data migration.

## Local test server

Set `SECURECHECK_ADMIN_PASSWORD` in the server environment to the same value as the existing Next.js configuration, then run from this directory:

```sh
php -S 127.0.0.1:8000 -t . index.php
```

Open `http://127.0.0.1:8000/`. The private submissions view is at `/submissions`.

To use a different local test database without touching the preserved copy, set `SECURECHECK_DB_PATH` to a separate SQLite file.

## cPanel deployment

1. Select PHP 8.2+ in cPanel and enable `pdo_sqlite`.
2. Set the domain’s document root to the contents of this folder (usually `public_html`). Upload the PHP project files, including `.htaccess`, `assets/`, and `app/`.
3. Keep the database outside the public document root when possible. Upload the preserved `storage/securecheck.sqlite` to a private directory outside `public_html`, then configure `SECURECHECK_DB_PATH` to its absolute path.
4. Configure the existing `SECURECHECK_ADMIN_PASSWORD` value using the host’s private environment-variable settings. If the host does not provide PHP environment variables, copy `securecheck-config.example.php` to `securecheck-config.php` one directory above the document root, set `admin_password` to the same existing password, and set `database_path` to the private SQLite file’s absolute path. Never put this config file or a real password in the public document root or Git.
5. Ensure the PHP process can read and write the SQLite database and its directory. Keep a separate backup before accepting live submissions.
6. Confirm `mod_rewrite` and `.htaccess` are enabled. Verify `/`, `/submissions`, `/api/admin/login`, and `/api/submissions` after upload.

The SQLite copy and local configuration are excluded by `.gitignore`. If deploying through Git, transfer the database separately through a private channel; do not commit the database, environment files, or a real password.

## Domain and HTTPS

In cPanel, assign the domain to the project’s document root. At your domain registrar or DNS provider, point the domain’s A/AAAA records to the hosting server (or use the CNAME target supplied by the host). Enable the host’s SSL certificate, force HTTPS, and then test the site and admin login over `https://`.
