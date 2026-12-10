# Akuren ERPNext Mobile PWA

Independent React.js + Vite Progressive Web App (PWA) for **Akuren Crane Manufacturing**, connecting via official REST APIs to **ERPNext** (`http://localhost:18081` locally or `https://next.akuren.cloud/`).

## Features
- **ERPNext Session Authentication** matching `https://next.akuren.cloud/` Sign In UI (no embedded secrets or direct DB access).
- **Mobile Workspace Dashboard**: Active Parts KPI, Low Stock alerts, Quick Shortcuts, Recent Stock Entries.
- **Parts Master (`Item`)**: Search by code/name/barcode, filter by `Item Group`, view warehouse stock (`Bin`), create new parts.
- **Mobile Camera & Multi-Photo Upload**: Capture rear-camera photos with client-side compression, upload multiple images to `Item` via `/api/method/upload_file`, and set primary `Item.image`.
- **Barcode & QR Scanner**: Live camera scanning (`html5-qrcode`) for Code 128, EAN-13, Code 39, and QR codes + manual barcode fallback.
- **Warehouses & Bins**: Browse `Warehouse` hierarchy and live `Bin` quantities (`actual_qty`, `reserved_qty`, `projected_qty`).
- **Official Inventory Transactions**:
  - `Stock Entry`: Material Receipt, Material Issue, Material Transfer (Draft or Submit).
  - `Stock Reconciliation`: Physical inventory counting.
- **Inventory Reports**: Stock Balance, Stock Ledger (`Stock Ledger Entry`), and Low Stock view.
- **Multilingual UI**: English (`en`), Gujarati (`gu`), and Hindi (`hi`).
- **Installable PWA**: `vite-plugin-pwa` manifest & Service Worker with offline read-only warning.

## Quick Start (Local Development)

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

Open `http://localhost:5173`. See [docs/LOCAL_SETUP.md](docs/LOCAL_SETUP.md) for proxy & environment details.
