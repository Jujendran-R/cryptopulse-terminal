# 📈 CryptoPulse Lite: PRO Terminal

A high-performance, pure-frontend cryptocurrency dashboard. This terminal connects directly to the **CoinGecko V3 API** to provide real-time market insights, 7-day sparkline trends, and a persistent favorite system with full Dark/Light mode support.

![Vercel Deployment](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

## 🚀 Live Demo
**Check out the live terminal here:** [https://cryptopulse-lite.vercel.app](https://your-vercel-link.vercel.app)

---

## ✨ Features
- **🌓 Dynamic Theming:** Full Dark and Light mode support with local persistence.
- **📊 Real-Time Sparklines:** 7-day price movement visualization using **Chart.js**.
- **⭐ Watchlist System:** Save your favorite assets to `localStorage`.
- **🔍 Instant Search:** High-density filtering for the top 50 market assets.
- **📱 Responsive UI:** Optimized for desktop and mobile using **Tailwind CSS**.
- **⚡ Rate-Limit Resilient:** Built-in error handling for CoinGecko's free-tier API.

## 🛠️ Tech Stack
- **Frontend:** HTML5, Tailwind CSS, JavaScript (ES6+)
- **Charts:** Chart.js
- **Icons:** Lucide-JS
- **API:** CoinGecko V3 (Markets Endpoint)
- **Hosting:** Vercel

## 📦 Project Structure
```text
/CryptoPulse-Lite
├── index.html        # Main Entry Point & UI Skeleton
├── script.js         # API Logic, Theme Engine & Rendering
├── style.css         # Custom Animations & Theme Variables
├── .gitignore        # Version Control Exclusions
└── README.md         # Project Documentation