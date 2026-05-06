# ProdAdmin — Production Admin Assistant System

A lightweight, practical web dashboard for entry-level production admin tasks. Built with **SolidJS + TypeScript + Firebase**.

---

## Features

| Feature | Description |
|---|---|
| **Quick Input Form** | Fast production entry with live HPP preview and status flagging |
| **Excel Upload** | Drag-and-drop .xlsx import with row-level validation |
| **Dashboard** | KPI cards, trend charts, output-by-product chart, alerts panel, recent entries table |
| **Excel Export** | One-click styled `.xlsx` export — 3 sheets: Production Log, KPI Summary, By Product |
| **Alert Logic** | Auto-flags Low Output and Inefficient Material Usage, live 7-day alerts panel |
| **Demo Data** | One-click loader of 30 days of realistic dummy data |

---

## Tech Stack

- **Frontend**: SolidJS (TSX) + CSS Modules + Vite
- **Database**: Firebase Firestore
- **Auth**: Firebase Auth (Email/Password)
- **Storage**: Firebase Storage (optional, for file audit trail)
- **Charts**: Chart.js
- **Excel Import**: SheetJS (xlsx)
- **Excel Export**: xlsx-js-style (styled workbook generation)

---

## Setup Instructions

### 1. Create Firebase Project

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project (free Spark plan)
3. Enable **Firestore Database** (start in test mode initially)
4. Enable **Authentication → Email/Password**
5. Go to **Project Settings → Your Apps → Add Web App**
6. Copy the config object

### 2. Configure Firebase

Open `src/lib/firebase.ts` and replace the placeholder values:

```ts
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};
```

### 3. Create Admin User

In Firebase Console → Authentication → Users → Add User:
- Email: `admin@prodadmin.com` (or your preferred email)
- Password: choose a strong password

### 4. Deploy Firestore Rules

```bash
npm install -g firebase-tools
firebase login
firebase init firestore
firebase deploy --only firestore:rules
```

### 5. Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 6. Build for Production

```bash
npm run build
# Deploy dist/ to Firebase Hosting or any static host
```

---

## Firestore Structure

Collection: `productions`

| Field | Type | Description |
|---|---|---|
| `date` | string (YYYY-MM-DD) | Production date |
| `shift` | string | Morning / Afternoon / Night |
| `product` | string | Product name |
| `quantity` | number | Units produced |
| `material_used` | number | Raw material units used |
| `estimated_hpp` | number | HPP in IDR per unit |
| `status_flag` | string | normal / low_output / inefficient |
| `created_at` | Timestamp | Server timestamp |

---

## Business Rules

| Rule | Threshold |
|---|---|
| Low Output flag | quantity < 100 units |
| Inefficient flag | material_used / quantity > 1.5 |
| HPP formula | `(material_used × Rp2.500) ÷ quantity` |

> These constants are in `src/lib/types.ts` — easy to customize.

---

## Excel Template Format

Download the template from the Upload page, or use these columns:

| Date | Shift | Product | Output Qty | Material Used |
|---|---|---|---|---|
| 2024-01-15 | Morning | Tahu Putih | 200 | 180 |

---

## Project Structure

```
src/
├── lib/
│   ├── firebase.ts       # Firebase init
│   ├── db.ts             # Firestore CRUD
│   ├── types.ts          # Types, constants, business logic
│   ├── excelParser.ts    # Excel import parsing + validation
│   │   ├── excelExport.ts    # Styled Excel export (3-sheet report)
│   ├── demoData.ts       # 30-day dummy data generator
│   └── authStore.ts      # Auth state (SolidJS signals)
├── components/
│   ├── Layout.tsx        # Sidebar + main layout
│   ├── KpiCard.tsx       # KPI metric card
│   └── ProductionChart.tsx # Chart.js wrapper
├── pages/
│   ├── LoginPage.tsx
│   ├── DashboardPage.tsx
│   ├── InputPage.tsx
│   └── UploadPage.tsx
└── styles/
    └── global.css
```

---

## Customization

- **Products list**: Edit `PRODUCTS` array in `src/lib/types.ts`
- **HPP formula**: Edit `calcHPP()` in `src/lib/types.ts`
- **Alert thresholds**: Edit `LOW_OUTPUT_THRESHOLD` and `HIGH_MATERIAL_RATIO`
- **Material cost**: Edit `MATERIAL_COST_PER_UNIT` (currently Rp 2,500/unit)

---

## Spark Plan Limits (Free Tier)

| Resource | Limit | Notes |
|---|---|---|
| Firestore reads | 50,000/day | ~200 entries × 200 reads/day, well within |
| Firestore writes | 20,000/day | Batch imports consume 1 write per row |
| Storage | 1 GB | Not heavily used |
| Auth | Unlimited | |

This system is designed to stay well within free tier limits.
