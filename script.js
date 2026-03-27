/**
 * CryptoPulse Lite - Master Engine (v3.2)
 * Features: Persistant Theme Sync, API Resilience, & Chart Management
 */

// --- Global State ---
const BASE_URL = 'https://api.coingecko.com/api/v3';
let cryptoData = [];
let watchlist = JSON.parse(localStorage.getItem('crypto_watchlist')) || [];
let activeTab = 'all';

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    // 1. Theme Logic (Run this first to prevent "white flash")
    initTheme();
    
    // 2. Initial Data Load
    fetchMarketData();
    updateWatchlistBadge();
    
    // 3. UI Listeners
    document.getElementById('themeToggle').onclick = toggleTheme;
    document.getElementById('refreshBtn').onclick = fetchMarketData;
    document.getElementById('searchInput').oninput = applyFilters;
    document.getElementById('tabAll').onclick = () => switchTab('all');
    document.getElementById('tabWatchlist').onclick = () => switchTab('watchlist');

    // Auto-refresh every 5 minutes
    setInterval(fetchMarketData, 300000);
});

// --- Theme Management ---

function initTheme() {
    // Default to 'dark' if no preference is saved
    const savedTheme = localStorage.getItem('theme') || 'dark';
    if (savedTheme === 'light') {
        document.body.classList.add('light');
    } else {
        document.body.classList.remove('light');
    }
    updateThemeIcon(savedTheme === 'light');
}

function toggleTheme() {
    const isLight = document.body.classList.toggle('light');
    localStorage.setItem('theme', isLight ? 'light' : 'dark');
    updateThemeIcon(isLight);
    
    // Re-render table to update sparkline colors for the new background
    if (cryptoData.length > 0) renderTable(cryptoData);
}

function updateThemeIcon(isLight) {
    const icon = document.getElementById('themeIcon');
    if (icon) {
        icon.setAttribute('data-lucide', isLight ? 'sun' : 'moon');
        if (window.lucide) lucide.createIcons();
    }
}

// --- API Sync Logic ---

async function fetchMarketData() {
    const loader = document.getElementById('loadingState');
    const errorEl = document.getElementById('errorState');

    if (cryptoData.length === 0) loader?.classList.remove('hidden');
    errorEl?.classList.add('hidden');

    try {
        const url = `${BASE_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&sparkline=true&price_change_percentage=24h`;
        const response = await fetch(url);

        if (response.status === 429) {
            if (cryptoData.length > 0) return; // Keep showing current data
            throw new Error("Rate Limit Hit");
        }

        if (!response.ok) throw new Error("Sync Failed");

        cryptoData = await response.json();
        renderTable(cryptoData);
        updateGlobalStats(cryptoData);
        loader?.classList.add('hidden');

    } catch (err) {
        console.error("API Error:", err.message);
        if (cryptoData.length === 0) {
            errorEl?.classList.remove('hidden');
            loader?.classList.add('hidden');
        }
    }
}

// --- UI Rendering ---

function renderTable(data) {
    const tableBody = document.getElementById('cryptoTableBody');
    if (!tableBody) return;
    tableBody.innerHTML = '';

    data.forEach((coin, index) => {
        const isWatched = watchlist.includes(coin.id);
        const change = (coin.price_change_percentage_24h || 0).toFixed(2);
        const color = change >= 0 ? 'text-green-500' : 'text-red-500';

        const row = document.createElement('tr');
        row.className = 'hover:bg-slate-500/5 transition-all border-b text-sm group';
        row.innerHTML = `
            <td class="px-8 py-4 flex items-center gap-4">
                <span class="text-[10px] text-muted font-mono w-4">${index + 1}</span>
                <img src="${coin.image}" class="w-6 h-6 rounded-full" loading="lazy">
                <div class="leading-tight">
                    <div class="font-bold logo-text group-hover:text-blue-500 transition-colors">${coin.name}</div>
                    <div class="text-[9px] text-muted uppercase font-black tracking-widest">${coin.symbol}</div>
                </div>
            </td>
            <td class="px-6 py-4 text-right font-mono logo-text">$${coin.current_price.toLocaleString()}</td>
            <td class="px-6 py-4 text-right font-bold ${color}">${change}%</td>
            <td class="px-6 py-4 text-center w-32">
                <canvas id="spark-${coin.id}" width="100" height="30"></canvas>
            </td>
            <td class="px-8 py-4 text-center">
                <button onclick="toggleWatchlist('${coin.id}')" class="p-2 rounded-lg hover:bg-slate-500/10 transition-all">
                    <i data-lucide="star" class="w-4 h-4 ${isWatched ? 'fill-yellow-500 text-yellow-500' : 'text-muted'}"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(row);

        if (window.Chart && coin.sparkline_in_7d) {
            drawSparkline(`spark-${coin.id}`, coin.sparkline_in_7d.price, change >= 0);
        }
    });

    if (window.lucide) lucide.createIcons();
}

function drawSparkline(canvasId, prices, isPositive) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    
    // Cleanup old charts
    if (window[canvasId] instanceof Chart) window[canvasId].destroy();

    window[canvasId] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: prices.map((_, i) => i),
            datasets: [{
                data: prices,
                borderColor: isPositive ? '#22c55e' : '#ef4444',
                borderWidth: 2,
                pointRadius: 0,
                fill: false,
                tension: 0.4
            }]
        },
        options: {
            responsive: false,
            plugins: { legend: { display: false }, tooltip: { enabled: false } },
            scales: { x: { display: false }, y: { display: false } }
        }
    });
}

// --- Helpers ---

function toggleWatchlist(id) {
    watchlist.includes(id) ? watchlist = watchlist.filter(i => i !== id) : watchlist.push(id);
    localStorage.setItem('crypto_watchlist', JSON.stringify(watchlist));
    updateWatchlistBadge();
    applyFilters();
}

function applyFilters() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    const filtered = cryptoData.filter(c => {
        const matchesTab = (activeTab === 'all') || watchlist.includes(c.id);
        const matchesSearch = c.name.toLowerCase().includes(query) || c.symbol.toLowerCase().includes(query);
        return matchesTab && matchesSearch;
    });
    renderTable(filtered);
}

function switchTab(tab) {
    activeTab = tab;
    document.getElementById('tabAll').className = tab === 'all' ? "px-6 py-2 text-xs font-bold rounded-lg bg-blue-600 text-white shadow-lg" : "px-6 py-2 text-xs font-bold rounded-lg text-muted hover:text-blue-500 transition-all";
    document.getElementById('tabWatchlist').className = tab === 'watchlist' ? "px-6 py-2 text-xs font-bold rounded-lg bg-blue-600 text-white shadow-lg" : "px-6 py-2 text-xs font-bold rounded-lg text-muted hover:text-blue-500 transition-all";
    applyFilters();
}

function updateWatchlistBadge() {
    const el = document.getElementById('watchlistCount');
    if (el) el.innerText = watchlist.length;
}

function updateGlobalStats(data) {
    const vol = data.reduce((acc, c) => acc + (c.total_volume || 0), 0);
    const el = document.getElementById('globalVol');
    if (el) el.innerText = `$${(vol / 1e9).toFixed(2)} B`;
}