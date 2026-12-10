# ERPNext REST API Integration Reference

All data flows strictly through official Frappe / ERPNext REST APIs using user-authenticated sessions. No direct MariaDB/Redis connections or hardcoded Administrator secrets are used.

## Endpoints Used
- **Authentication**:
  - `POST /api/method/login`
  - `POST /api/method/frappe.core.doctype.user.user.send_login_link`
  - `GET /api/method/frappe.auth.get_logged_user`
  - `POST /api/method/logout`
- **Parts & Attachments**:
  - `GET / POST / PUT /api/resource/Item`
  - `GET /api/resource/Item Group`, `GET /api/resource/UOM`
  - `GET /api/method/erpnext.stock.utils.scan_barcode`
  - `GET /api/resource/File`
  - `POST /api/method/upload_file`
- **Warehouses & Stock**:
  - `GET /api/resource/Warehouse`
  - `GET /api/resource/Bin`
  - `GET / POST /api/resource/Stock Entry`
  - `GET / POST /api/resource/Stock Reconciliation`
  - `POST /api/method/frappe.client.submit`
  - `GET /api/resource/Stock Ledger Entry`

## Production CORS Note (When Ready for Phase 6)
If the production PWA is hosted on a different origin than `https://next.akuren.cloud/`, configure `allow_cors` in the ERPNext site configuration strictly to that exact HTTPS origin (never `*`), and serve the PWA over HTTPS so `SameSite=None; Secure` / session cookies or OAuth2 PKCE operate securely.
