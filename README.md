# 🎯 Topic Auction System & Contest Arena

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/git/external?repository-url=https://github.com/dante007d/Auctionsystem)
![Built by Dante](https://img.shields.io/badge/Author-Dante-09090b?style=flat&logo=fingerprint)
![Cryptographic Signature](https://img.shields.io/badge/ECDSA%20P--256-SHA--256%20Signed-10b981?style=flat)
![Vercel Ready](https://img.shields.io/badge/Vercel-Zero%20Config%20Deploy-black?logo=vercel)

A comprehensive, real-time Topic Auction, TV Stage Broadcasting, and Timed Contest Arena designed with a high-contrast **DSA Problem Ledger** minimalist aesthetic. Built for collegiate coding competitions, hackathons, and dynamic project assignment auctions.

---

## ⚡ Key Highlights & Features

### 1. 🏷️ 45 Academic & Engineering Projects Across 3 Tiers
- **Easy Tier (15 Topics | 50 – 150 CR)**: AI fundamentals, daily applications, English grammar & vocabulary, classical mechanics, and introductory C programming.
- **Medium Tier (15 Topics | 120 – 300 CR)**: Advanced C data structures, arrays, matrices & eigenvectors, calculus (differentiation/integration), probability & combinatorics, and deep learning foundations.
- **High / Aptitude Tier (15 Topics | 250 – 500 CR)**: BODMAS, LCM/HCF, number theory, remainder theorem, time & work, ratio & proportion, profit & loss, and simple interest.
- **Rich Context Cards**: Every single topic includes detailed syllabus/problem descriptions rendered across both desktop and TV presentation modes.

### 2. 📺 TV Stage & Host Broadcast Display
- Dedicated large-screen projection mode with full host controls.
- Real-time bid increments (+10, +25, +50, or custom bid input).
- Quick category navigation (Easy, Medium, High) with Next/Previous problem cycling.
- Live team standings and budget tracking visible to audience and judges.

### 3. ⏱️ 90-Minute Contest Stopwatch with Microsecond Precision
- Synchronized countdown and elapsed stopwatch showing **`MM:SS.dddd`** (up to 4 microsecond decimals).
- Persistent top-strip timer visible in both auction and winner views.
- Per-team **"Submitted"** action buttons: locks each team's exact finish timestamp down to the 4th decimal place.

### 4. ⚡ Timed Escalating Price Auction ("Last Person Mode")
- Handles the final unassigned team in any round using an automated timed escalation model:
  - **Starting Price**: Opens at exactly **70%** of the category cap (105 CR Easy, 210 CR Medium, 350 CR High).
  - **Escalation Tick**: Automatically increases by **+2 CR every 2 seconds**.
  - **30-Second Deadline**: Team can accept at any second; if 30 seconds elapse without acceptance, the topic automatically sells at the category maximum cap (150 / 300 / 500 CR).
  - Prominent red live countdown strip with audio-visual pulses.

### 5. 🏆 Winner Page & Round-by-Round VP Formula
- Full leaderboard accessible via the **Winner Page** (`#winner` view).
- Displays total spent, remaining credits, and exact round progression.
- **VP Formula**: Calculated as `Remaining Credits ÷ 25` evaluated up to **4 decimal places** (`0.0000`).
- Team submission timestamps logged directly onto the winner certificates.

### 6. 🔒 Dante Digital Signature & Anti-Tamper Verification
- Embedded with an **ECDSA P-256 / SHA-256** digital signature:
  - **Certificate ID**: `7812-CE4C-D9C7-49B2`
  - Signed by Author: `Dante`
- Includes interactive in-browser cryptographic verification via WebCrypto API.
- Watermarked background pattern ensuring original provenance.

---

## 🚀 Instant Deployment on Vercel

### Option 1: 1-Click Import (Recommended)
1. Go to [vercel.com/new](https://vercel.com/new).
2. Connect your GitHub account and import `https://github.com/dante007d/Auctionsystem`.
3. Keep default settings (Framework: *Other*, Root Directory: `./`).
4. Click **Deploy**. Your app is live in seconds with HTTPS!

### Option 2: Deploy via Vercel CLI
```bash
npm i -g vercel
vercel
```

---

## 💻 Local Execution & Standalone Hosting

Because this is a zero-dependency static application, you can run it anywhere without building:

```bash
# Simply double-click index.html or Topic Auction.html in any modern browser!

# Or run with Node.js local server:
node host-server.mjs
```

---

## 📁 Project Structure

```
├── index.html              # Primary entry point (Vercel automatic root)
├── Topic Auction.html      # Master application with embedded scripts & styles
├── vercel.json             # Vercel SPA rewrites and clean URL configuration
├── host-server.mjs         # Zero-dependency local Node.js HTTP server
├── build-protected.mjs     # Dante ECDSA P-256 digital signature compiler
├── dist/                   # Built production bundle and signature JSON
│   ├── index.html
│   └── signature.json
└── README.md               # Project documentation
```

---

## 🛡️ License & Attribution
Designed & Engineered by **Dante**. All rights reserved. Cryptographically verified with ECDSA P-256.
