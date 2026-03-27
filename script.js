/**
 * CRIMSON RNG: ELITE 
 * UPDATE: ELO RANK DIFFERENTIAL SYSTEM
 */

const ranks = ["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Emerald", "Nightmare"];
const BOT_LUCK_CONFIG = {
    "Bronze": [1.0, 1.8], "Silver": [1.9, 2.4], "Gold": [2.5, 3.8],
    "Platinum": [4.5, 8.0], "Diamond": [10.0, 20.0], "Emerald": [25.0, 55.0], "Nightmare": [80.0, 300.0]
};

// ==========================================
// BADGE SYSTEM
// ==========================================
const BADGE_DEFINITIONS = {
    rank_bronze:    { name: 'Bronze Born',         desc: 'Reached Bronze rank',                  stars: 1, icon: '🥉', cat: 'Rank' },
    rank_silver:    { name: 'Silver Strider',      desc: 'Reached Silver rank',                  stars: 1, icon: '🥈', cat: 'Rank' },
    rank_gold:      { name: 'Golden Touch',        desc: 'Reached Gold rank',                    stars: 2, icon: '🥇', cat: 'Rank' },
    rank_platinum:  { name: 'Platinum Peak',       desc: 'Reached Platinum rank',                stars: 2, icon: '💿', cat: 'Rank' },
    rank_diamond:   { name: 'Diamond Edge',        desc: 'Reached Diamond rank',                 stars: 3, icon: '💎', cat: 'Rank' },
    rank_emerald:   { name: 'Emerald Ascent',      desc: 'Reached Emerald rank',                 stars: 4, icon: '🌿', cat: 'Rank' },
    rank_nightmare: { name: 'Nightmare Incarnate', desc: 'Reached Nightmare rank',               stars: 5, icon: '💀', cat: 'Rank' },
    streak_10:      { name: 'On Fire',             desc: '10 win streak achieved',               stars: 1, icon: '🔥', cat: 'Streak' },
    streak_20:      { name: 'Unstoppable',         desc: '20 win streak achieved',               stars: 1, icon: '🔥', cat: 'Streak' },
    streak_30:      { name: 'Relentless',          desc: '30 win streak achieved',               stars: 2, icon: '⚡', cat: 'Streak' },
    streak_40:      { name: 'Dominant',            desc: '40 win streak achieved',               stars: 2, icon: '⚡', cat: 'Streak' },
    streak_50:      { name: 'Half Century',        desc: '50 win streak achieved',               stars: 3, icon: '🌟', cat: 'Streak' },
    streak_60:      { name: 'Sixty Slayer',        desc: '60 win streak achieved',               stars: 3, icon: '🌟', cat: 'Streak' },
    streak_70:      { name: 'Seventy Strong',      desc: '70 win streak achieved',               stars: 4, icon: '👑', cat: 'Streak' },
    streak_80:      { name: 'Eighty Elite',        desc: '80 win streak achieved',               stars: 4, icon: '👑', cat: 'Streak' },
    streak_90:      { name: 'Near Perfect',        desc: '90 win streak achieved',               stars: 5, icon: '🏆', cat: 'Streak' },
    streak_100:     { name: 'The Streak',          desc: '100 win streak achieved',              stars: 5, icon: '🏆', cat: 'Streak' },
    coins_1k:       { name: 'First Thousand',      desc: 'Accumulated 1,000 coins across all accounts',         stars: 1, icon: '💰', cat: 'Coins' },
    coins_10k:      { name: 'Ten Grand',           desc: 'Accumulated 10,000 coins across all accounts',        stars: 1, icon: '💰', cat: 'Coins' },
    coins_100k:     { name: 'Six Figures',         desc: 'Accumulated 100,000 coins across all accounts',       stars: 2, icon: '💰', cat: 'Coins' },
    coins_1m:       { name: 'Millionaire',         desc: 'Accumulated 1,000,000 coins across all accounts',     stars: 3, icon: '💎', cat: 'Coins' },
    coins_10m:      { name: 'Ten Million',         desc: 'Accumulated 10,000,000 coins across all accounts',    stars: 4, icon: '💎', cat: 'Coins' },
    coins_1b:       { name: 'Billionaire',         desc: 'Accumulated 1,000,000,000 coins across all accounts', stars: 5, icon: '🏦', cat: 'Coins' },
    void_signal:        { name: 'Static in the Dark',    desc: 'Received a void transmission',                       stars: 7, icon: '📡', cat: 'Secret' },
    null_ascension:     { name: '∅',                    desc: 'You found what was not meant to be found.',           stars: 10, icon: '∅', cat: 'Secret' },
    nullified_protocol: { name: 'NULLIFIED',             desc: 'You spoke the word that ended you.',                  stars: 6, icon: '⛔', cat: 'Secret' },
};

let globalBadges = JSON.parse(localStorage.getItem('crimson_badges') || '[]');
let _badgeSilent = false;
const STAR_COLORS = ['','#64748b','#22c55e','#3b82f6','#a855f7','#fbbf24','#f97316','#dc2626','#9f1239','#450a0a','#1a0a0a'];

function earnBadge(id) {
    if (!BADGE_DEFINITIONS[id] || globalBadges.includes(id)) return;
    globalBadges.push(id);
    localStorage.setItem('crimson_badges', JSON.stringify(globalBadges));
    if (!_badgeSilent) {
        const b = BADGE_DEFINITIONS[id];
        showNotification(`\uD83C\uDFC5 Badge Unlocked: ${b.name} ${'\u2605'.repeat(b.stars)}`, 'success');
    }
}

function checkCoinBadges() {
    const total = allAccounts.reduce((s, a) => s + (a.coins || 0), 0);
    if (total >= 1000)       earnBadge('coins_1k');
    if (total >= 10000)      earnBadge('coins_10k');
    if (total >= 100000)     earnBadge('coins_100k');
    if (total >= 1000000)    earnBadge('coins_1m');
    if (total >= 10000000)   earnBadge('coins_10m');
    if (total >= 1000000000) earnBadge('coins_1b');
}

function checkAllBadges() {
    _badgeSilent = true;
    const rankKeys = ['bronze','silver','gold','platinum','diamond','emerald','nightmare'];
    allAccounts.forEach(acc => {
        const rIdx = Math.min(6, Math.floor(acc.points / 400));
        rankKeys.slice(0, rIdx + 1).forEach(r => earnBadge('rank_' + r));
        for (let i = 10; i <= 100; i += 10) {
            if ((acc.bestStreak || 0) >= i) earnBadge('streak_' + i);
        }
        if (acc.isNull) earnBadge('null_ascension');
    });
    checkCoinBadges();
    _badgeSilent = false;
}

window.openBadges = () => {
    const earnedSet = new Set(globalBadges.filter(id => BADGE_DEFINITIONS[id]));
    const hasAnySecret = Object.keys(BADGE_DEFINITIONS).some(id => BADGE_DEFINITIONS[id].cat === 'Secret' && earnedSet.has(id));
    const catsToShow = hasAnySecret ? ['Rank','Streak','Coins','Secret'] : ['Rank','Streak','Coins'];
    let html = '';
    catsToShow.forEach(cat => {
        const allInCat = Object.keys(BADGE_DEFINITIONS).filter(id => BADGE_DEFINITIONS[id].cat === cat);
        if (!allInCat.length) return;
        html += `<div style="font-size:0.6rem;letter-spacing:5px;color:#475569;margin:18px 0 8px 2px;">${cat.toUpperCase()}</div>`;
        allInCat.forEach(id => {
            const b = BADGE_DEFINITIONS[id];
            const isEarned = earnedSet.has(id);
            const col = STAR_COLORS[b.stars];
            const isSecret = b.cat === 'Secret';
            html += `<div style="display:flex;align-items:center;background:${isEarned ? '#1e293b' : '#0c1220'};padding:12px 15px;margin-bottom:7px;border-radius:10px;gap:14px;border-left:3px solid ${isEarned ? col : '#1e293b'};opacity:${isEarned ? '1' : '0.45'};">
                <div style="font-size:1.5rem;min-width:32px;text-align:center;">${b.icon}</div>
                <div style="flex:1;">
                    <div style="font-weight:900;font-size:0.9rem;color:${isEarned ? '#fff' : '#374151'};">${isEarned ? b.name : (isSecret ? '???' : b.name)}</div>
                    <div style="font-size:0.7rem;color:${isEarned ? '#64748b' : '#1f2937'};margin-top:3px;">${isEarned ? b.desc : '...'}</div>
                </div>
                <div style="font-size:0.95rem;color:${isEarned ? col : '#1e293b'};letter-spacing:3px;font-weight:bold;white-space:nowrap;">${'\u2605'.repeat(b.stars)}</div>
            </div>`;
        });
    });
    if (!html) html = `<p style="text-align:center;opacity:0.35;padding:40px 20px;letter-spacing:3px;font-size:0.8rem;">NO BADGES EARNED YET</p>`;
    document.getElementById('badges-list').innerHTML = html;
    toggleModal('badges-modal');
};

function getNightmareBotLuck(playerRP) {
    // Base difficulty at 2400 RP
    const baseMin = 80.0;
    const baseMax = 300.0;
    
    // Scale difficulty based on RP above 2400
    const rpAbove2400 = Math.max(0, playerRP - 2400);
    const difficultyMultiplier = 1 + (rpAbove2400 / 400); // +1x difficulty per 400 RP
    
    return [baseMin * difficultyMultiplier, baseMax * difficultyMultiplier];
}

// Shop Configuration
const SHOP_ITEMS = {
    permanentLuckBoost: { name: "Permanent Luck Boost", cost: 1000000, luckMultiplier: 1.1, type: "permanent" },
    permanentCoinBoost: { name: "Permanent Coin Boost", cost: 1000000, coinMultiplier: 1.1, type: "permanent" },
    luckyPotion1: { name: "Lucky Potion I", cost: 200000, luckMultiplier: 1.5, duration: 300000, type: "consumable" },
    luckyPotion2: { name: "Lucky Potion II", cost: 400000, luckMultiplier: 2.0, duration: 300000, type: "consumable" },
    luckyPotion3: { name: "Lucky Potion III", cost: 500000, luckMultiplier: 3.0, duration: 300000, type: "consumable" },
    heavenlyDice: { name: "Heavenly Dice", cost: 20000, luckMultiplier: 100, type: "consumable", singleUse: true }
};

// Weekly Reward Configuration
const WEEKLY_REWARDS = {
    "Bronze": 50000,
    "Silver": 150000,
    "Gold": 300000,
    "Platinum-1": 500000,
    "Platinum-2": 500000,
    "Platinum-3": 700000,
    "Platinum-4": 700000,
    "Diamond-1": 1000000,
    "Diamond-2": 1000000,
    "Diamond-3": 1400000,
    "Diamond-4": 1400000,
    "Emerald": 2000000,
    "Nightmare": null // Calculated dynamically
};

let globalHighRolls = JSON.parse(localStorage.getItem('crimson_global_highs')) || [];
let currentAccIdx = parseInt(localStorage.getItem('crimson_current_acc')) || 0;

// Global weekly reset (shared across all accounts) — 2 days from first load
let globalResetTime = parseInt(localStorage.getItem('crimson_global_reset')) || 0;
if (!globalResetTime) {
    globalResetTime = Date.now() + 2 * 24 * 60 * 60 * 1000;
    localStorage.setItem('crimson_global_reset', globalResetTime);
}

function getShopDiscountDay() {
    const weekNum = Math.floor(Date.now() / (7 * 24 * 60 * 60 * 1000));
    return ((weekNum * 1103515245 + 12345) >>> 0) % 7;
}
function isShopDiscountDay() { return new Date().getDay() === getShopDiscountDay(); }
let settings = JSON.parse(localStorage.getItem('crimson_settings')) || { roundNumbers: false, luckScale: 100 };
let adminPersist = JSON.parse(localStorage.getItem('crimson_admin_persist')) || { playerLuck: 2.0, adminRPBonus: 1.0 };

// --- LIVE STATE ---
let playerSets = 0, botSets = 0, currentBotRank = "Bronze";
let playerLuck = parseFloat(adminPersist.playerLuck);
let adminRPBonus = parseFloat(adminPersist.adminRPBonus);
let godMode = false, botRigged = false, botLuckOverride = null;
let playerRetries = 5, playerRoll = 0, botRoll = 0, isProcessing = false;
let singleUseLuckMult = 1;
let lastRankIdx = -1;

// --- DATA ---
let allAccounts = JSON.parse(localStorage.getItem('crimson_accounts')) || [
    { 
        name: "Player 1", 
        points: 0, 
        streak: 0, 
        bestStreak: 0, 
        wins: 0, 
        losses: 0, 
        history: [], 
        pb: 0,
        coins: 0,
        permanentLuckBoost: 1.0,
        permanentCoinBoost: 1.0,
        inventory: {
            luckyPotion1: 0,
            luckyPotion2: 0,
            luckyPotion3: 0,
            heavenlyDice: 0
        },
        activePotions: [],
        weeklyRank: "Bronze",
        weeklyDivision: 1,
        lastWeeklyReset: Date.now(),
        weeklyHistory: [],
        highestRpEver: 0
    }
];

// Data Migration
allAccounts.forEach(acc => { 
    if (typeof acc.bestStreak === 'undefined') acc.bestStreak = acc.streak || 0;
    if (typeof acc.coins === 'undefined') acc.coins = 0;
    if (typeof acc.permanentLuckBoost === 'undefined') acc.permanentLuckBoost = 1.0;
    if (typeof acc.permanentCoinBoost === 'undefined') acc.permanentCoinBoost = 1.0;
    if (typeof acc.maxAchievedLuck === 'undefined') acc.maxAchievedLuck = playerLuck;
    if (typeof acc.inventory === 'undefined') acc.inventory = { luckyPotion1: 0, luckyPotion2: 0, luckyPotion3: 0, heavenlyDice: 0 };
    if (typeof acc.activePotions === 'undefined') acc.activePotions = [];
    if (typeof acc.weeklyRank === 'undefined') acc.weeklyRank = "Bronze";
    if (typeof acc.weeklyDivision === 'undefined') acc.weeklyDivision = 1;
    if (typeof acc.lastWeeklyReset === 'undefined') acc.lastWeeklyReset = Date.now();
    if (typeof acc.weeklyHistory === 'undefined') acc.weeklyHistory = [];
    if (typeof acc.history === 'undefined') acc.history = [];
    if (typeof acc.wins === 'undefined') acc.wins = 0;
    if (typeof acc.losses === 'undefined') acc.losses = 0;
    if (typeof acc.pb === 'undefined') acc.pb = 0;
    if (typeof acc.highestRpEver === 'undefined') acc.highestRpEver = acc.points || 0;
    if (typeof acc.ghostCoins === 'undefined') acc.ghostCoins = 0;
});

// Add event listeners for navigation buttons
function attachNavigationListeners() {
    const profilesBtn = document.getElementById('profiles-btn');
    if (profilesBtn) profilesBtn.onclick = () => { renderAccounts(); toggleModal('acc-modal'); };
    
    const historyBtn = document.getElementById('history-btn');
    if (historyBtn) historyBtn.onclick = openHistory;
    
    const highrollsBtn = document.getElementById('highrolls-btn');
    if (highrollsBtn) highrollsBtn.onclick = openHighRolls;
    
    const leaderboardBtn = document.getElementById('leaderboard-btn');
    if (leaderboardBtn) leaderboardBtn.onclick = openLeaderboard;
    
    const rankrewardsBtn = document.getElementById('rankrewards-btn');
    if (rankrewardsBtn) rankrewardsBtn.onclick = openRankRewards;
    
    const streaksBtn = document.getElementById('streaks-btn');
    if (streaksBtn) streaksBtn.onclick = openStreakBoard;
    
    const shopBtn = document.getElementById('shop-btn');
    if (shopBtn) shopBtn.onclick = openShop;
    
    const inventoryBtn = document.getElementById('inventory-btn');
    if (inventoryBtn) inventoryBtn.onclick = openInventory;
    
    const transferBtn = document.getElementById('transfer-btn');
    if (transferBtn) transferBtn.onclick = openTransfer;
    
    const statsBtn = document.getElementById('stats-btn');
    if (statsBtn) statsBtn.onclick = openStats;
    
    const settingsBtn = document.getElementById('settings-btn');
    if (settingsBtn) settingsBtn.onclick = () => toggleModal('settings-modal');
}

function init() {
    // Check for corrupted data and reset if necessary
    if (!allAccounts || !Array.isArray(allAccounts) || allAccounts.length === 0) {
        allAccounts = [{
            name: "Player 1", 
            points: 0, 
            streak: 0, 
            bestStreak: 0, 
            wins: 0, 
            losses: 0, 
            history: [], 
            pb: 0,
            coins: 0, // Start with 0 coins
            permanentLuckBoost: 1.0,
            permanentCoinBoost: 1.0,
            maxAchievedLuck: 2.0,
            inventory: {
                luckyPotion1: 0,
                luckyPotion2: 0,
                luckyPotion3: 0
            },
            activePotions: [],
            weeklyRank: "Bronze",
            weeklyDivision: 1,
            lastWeeklyReset: Date.now(),
            weeklyHistory: [], // Track weekly rank endings and rewards
            highestRpEver: 0 // Track highest RP ever reached
        }];
        currentAccIdx = 0;
        localStorage.setItem('crimson_accounts', JSON.stringify(allAccounts));
        localStorage.setItem('crimson_current_acc', currentAccIdx);
    }
    
    if (!allAccounts[currentAccIdx]) currentAccIdx = 0;
    
    checkWeeklyReset();
    checkAllBadges();
    startPotionTimerManager();
    startNullDynamicCorruption();
    if (allAccounts[currentAccIdx] && allAccounts[currentAccIdx].isNull) {
        startNullBotGlitch();
        startNullTextCorruption();
        startNullButtonCorruption();
        document.body.classList.add('null-mode');
    }
    
    const savedMatch = JSON.parse(localStorage.getItem('crimson_match_state'));
    if (savedMatch) {
        playerSets = savedMatch.pSets || 0;
        botSets = savedMatch.bSets || 0;
        currentBotRank = savedMatch.botRank || "Bronze";
        playerRoll = savedMatch.playerRoll || 0;
        botRoll = savedMatch.botRoll || 0;
        playerRetries = savedMatch.playerRetries || (godMode ? 999 : 5);
        isProcessing = savedMatch.isProcessing || false;
        
        // Update UI to show restored state
        if (playerRoll > 0) {
            const val = settings.roundNumbers ? Math.round(playerRoll).toLocaleString() : playerRoll.toFixed(2);
            document.getElementById('player-roll').innerHTML = `<span class="roll-value">1 in ${val}</span>`;
        }
        if (botRoll > 0) {
            const val = settings.roundNumbers ? Math.round(botRoll).toLocaleString() : botRoll.toFixed(2);
            document.getElementById('bot-roll').innerHTML = `<span class="roll-value">1 in ${val}</span>`;
        }
        document.getElementById('player-retries').innerText = godMode ? "GOD MODE" : `RETRIES: ${playerRetries}`;
    } else {
        queueBot();
    }

    lastRankIdx = Math.floor(allAccounts[currentAccIdx].points / 400);
    
    updateUI();
    updateDots();
    resetRound();
    attachListeners();
    attachNavigationListeners();
    initSettingsUI();
}

function initSettingsUI() {
    const roundToggle = document.getElementById('round-toggle');
    if (roundToggle) roundToggle.checked = settings.roundNumbers || false;
}

function save() {
    localStorage.setItem('crimson_accounts', JSON.stringify(allAccounts));
    localStorage.setItem('crimson_global_highs', JSON.stringify(globalHighRolls));
    localStorage.setItem('crimson_current_acc', currentAccIdx);
    localStorage.setItem('crimson_settings', JSON.stringify(settings));
    localStorage.setItem('crimson_admin_persist', JSON.stringify({ playerLuck, adminRPBonus }));
    saveMatchState();
}

function saveMatchState() {
    localStorage.setItem('crimson_match_state', JSON.stringify({
        pSets: playerSets, 
        bSets: botSets, 
        botRank: currentBotRank,
        playerRoll: playerRoll,
        botRoll: botRoll,
        playerRetries: playerRetries,
        isProcessing: isProcessing
    }));
}

function getStreakClass(streak) {
    if (streak >= 100) return 'streak-100';
    if (streak >= 10) return `streak-${Math.floor(streak / 10) * 10}`;
    return 'streak-0';
}

function updateUI() {
    const acc = allAccounts[currentAccIdx];

    if (acc.isNull) {
        // NULL rank display
        document.getElementById('rank-name').innerHTML = `<span style="color:#444; animation:nullFlicker 3s infinite; font-family:'Orbitron',sans-serif;">&#x2205; NULL</span>`;
        document.getElementById('rank-points').innerHTML = `<span style="color:#333; animation:nullFlicker 2s infinite;">NULL</span>`;
        document.getElementById('user-display-name').innerHTML = `<span style="color:#555; animation:nullFlicker 4s infinite;">${acc.name}</span>`;
        document.getElementById('current-rank-logo').className = 'rank-icon rank-Bronze';
        document.getElementById('current-rank-logo').style.filter = 'grayscale(1) brightness(0.3)';
        document.getElementById('exp-progress').style.width = '0%';
        document.getElementById('bot-display-name').innerText = `BOT (NULL)`;
        const coinsEl = document.getElementById('coins-display');
        if (coinsEl) coinsEl.innerHTML = `<span style="color:#333;">NULL</span>`;
        const streakEl = document.getElementById('streak-count');
        streakEl.innerHTML = `<span style="color:#333;">--</span>`;
        streakEl.className = '';
        document.getElementById('winrate-count').innerHTML = `<span style="color:#333;">--</span>`;
        const bonusDisplay = document.getElementById('bonus-display');
        bonusDisplay.innerHTML = `<span style="color:#2a2a2a; animation:nullFlicker 2s infinite;">MULTI: NULL</span>`;
        const luckEl = document.getElementById('luck-display');
        if (luckEl) luckEl.innerHTML = `<div style="color:#2a2a2a;">NULL</div>`;
        const potionsEl = document.getElementById('active-potions');
        if (potionsEl) potionsEl.innerHTML = `<div style="color:#1a1a1a; font-size:0.7rem;">NULL</div>`;
        save();
        return;
    }

    document.getElementById('current-rank-logo').style.filter = '';
    const rIdx = Math.min(6, Math.floor(acc.points / 400));
    const rName = ranks[rIdx];
    const div = rName === "Nightmare" ? "" : Math.floor((acc.points % 400) / 100) + 1;

    if (lastRankIdx !== -1 && rIdx > lastRankIdx) {
        triggerRankPromotion(rName);
    }
    lastRankIdx = rIdx; 

    const recent = acc.history.slice(0, 20);
    const rollingWR = recent.length === 0 ? 0.5 : recent.filter(m => m.res === "WIN").length / recent.length;
    const lifeWR = (acc.wins + acc.losses === 0) ? 0 : (acc.wins / (acc.wins + acc.losses)) * 100;
    const mult = (0.5 + rollingWR) * adminRPBonus;
    const totalLuck = calculateTotalLuck();

    document.getElementById('rank-name').innerText = rName === "Nightmare" ? "NIGHTMARE" : `${rName.toUpperCase()} ${div}`;
    document.getElementById('rank-points').innerText = Math.floor(acc.points).toLocaleString();
    document.getElementById('user-display-name').innerText = acc.name;
    
    const coinsEl = document.getElementById('coins-display');
    if (coinsEl) coinsEl.innerText = `${acc.coins.toLocaleString()} `;
    
    const luckEl = document.getElementById('luck-display');
    if (luckEl) {
        luckEl.innerHTML = `
            <div>Base: ${playerLuck.toFixed(1)}x</div>
            <div>Permanent: ${acc.permanentLuckBoost.toFixed(2)}x</div>
            <div>Max Achieved: ${(acc.maxAchievedLuck || 2.0).toFixed(2)}x</div>
            <div>Scaled Max: ${Math.min(acc.maxAchievedLuck || 2.0, settings.luckScale || 100).toFixed(2)}x</div>
            <div style="color: #22c55e;">Total: ${totalLuck.toFixed(2)}x</div>
        `;
    }
    
    const potionsEl = document.getElementById('active-potions');
    if (potionsEl) {
        const now = Date.now();
        const activePotionsList = acc.activePotions.filter(potion => now < potion.expiresAt);
        
        if (activePotionsList.length > 0) {
            potionsEl.innerHTML = activePotionsList.map(potion => {
                const timeLeft = Math.ceil((potion.expiresAt - now) / 1000);
                const item = SHOP_ITEMS[potion.type];
                return `<div style="color: #22c55e; font-size: 0.7rem;">${item.name}: ${timeLeft}s</div>`;
            }).join('');
        } else {
            potionsEl.innerHTML = '<div style="color: #94a3b8; font-size: 0.7rem;">No active potions</div>';
        }
    }
    
    const streakEl = document.getElementById('streak-count');
    streakEl.innerText = acc.streak;
    streakEl.className = getStreakClass(acc.streak);

    document.getElementById('winrate-count').innerText = Math.round(lifeWR);
    
    const bonusDisplay = document.getElementById('bonus-display');
    bonusDisplay.innerText = `MULTI: x${mult.toFixed(2)}`;
    bonusDisplay.style.color = mult >= 1 ? "#fbbf24" : "#ef4444";

    document.getElementById('current-rank-logo').className = `rank-icon rank-${rName}`;
    document.getElementById('exp-progress').style.width = (acc.points % 100) + "%";
    document.getElementById('bot-display-name').innerText = `BOT (${currentBotRank.toUpperCase()})`;
    
    save();
}

// --- CUTSCENE ENGINE ---
// ==========================================
const wait = (ms) => new Promise(res => setTimeout(res, ms));

async function triggerRankPromotion(name) {
    earnBadge('rank_' + name.toLowerCase());
    if (name === "Nightmare") {
        await playNightmareCutscene(name);
    } else if (name === "Diamond") {
        await playDiamondCutscene(name);
    } else if (name === "Emerald") {
        await playEmeraldCutscene(name);
    } else if (name === "Silver" || name === "Gold" || name === "Platinum") {
        await playSimpleRankCutscene(name);
    } else if (name === "NULL") {
        await playNullCutscene();
    } else {
        triggerNormalPromotion(name);
    }
}

// ==========================================
// NULL RANK SYSTEM
// ==========================================

let nullBotGlitchInterval = null;
let nullTextCorruptInterval = null;
const NULL_CORRUPT_CHARS = '\u2205?\u2588\u2593\u2592\u2591#%*01NULL///---\u25a0\u25cf'.split('');
const NULL_CORRUPT_IDS = ['rank-name','rank-points','user-display-name','streak-count','winrate-count','bonus-display','bot-display-name','coins-display'];

function corruptStr(text) {
    return text.split('').map(c => {
        if (c === ' ' || c === ':') return c;
        return Math.random() < 0.18 ? NULL_CORRUPT_CHARS[Math.floor(Math.random() * NULL_CORRUPT_CHARS.length)] : c;
    }).join('');
}

function startNullTextCorruption() {
    stopNullTextCorruption();
    nullTextCorruptInterval = setInterval(() => {
        const acc = allAccounts[currentAccIdx];
        if (!acc || !acc.isNull) { stopNullTextCorruption(); return; }
        NULL_CORRUPT_IDS.forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            const t = el.textContent;
            if (t.length > 0) el.textContent = corruptStr(t);
        });
    }, 90);
}

function stopNullTextCorruption() {
    if (nullTextCorruptInterval) { clearInterval(nullTextCorruptInterval); nullTextCorruptInterval = null; }
}

function drawNullNoise(canvas) {
    const ctx = canvas.getContext('2d');
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    const fn = () => {
        const id = ctx.createImageData(canvas.width, canvas.height);
        for (let i = 0; i < id.data.length; i += 4) {
            const on = Math.random() > 0.6;
            const v  = on ? Math.floor(Math.random() * 60) : 0;
            id.data[i] = id.data[i+1] = id.data[i+2] = v;
            id.data[i+3] = on ? Math.floor(Math.random() * 50 + 10) : 0;
        }
        ctx.putImageData(id, 0, 0);
    };
    fn();
    return setInterval(fn, 60);
}

function spawnNullFragment(parent, chaotic = false) {
    const f = document.createElement('div');
    const w = chaotic ? (4 + Math.random() * 120) : (2 + Math.random() * 30);
    const h = chaotic ? (2 + Math.random() * 8)   : (2 + Math.random() * 30);
    const grey = Math.floor(Math.random() * 50 + 10);
    const dur  = chaotic ? (0.5 + Math.random() * 1) : (3 + Math.random() * 4);
    f.style.cssText = `
        position: absolute;
        width: ${w}px; height: ${h}px;
        background: rgb(${grey},${grey},${grey});
        left: ${Math.random() * 100}%; top: ${Math.random() * 100}%;
        opacity: 0.7; z-index: 5;
        --ndx: ${(Math.random() - 0.5) * 120}px;
        --ndy: ${(Math.random() - 0.5) * 120}px;
        --ndr: ${(Math.random() - 0.5) * 60}deg;
        animation: nullVoidDrift ${dur}s ease-out forwards;
    `;
    parent.appendChild(f);
    setTimeout(() => f.remove(), dur * 1000 + 100);
}

async function playNullCutscene() {
    const seq    = document.getElementById('null-sequence');
    const noise  = document.getElementById('null-noise');
    const sweep  = document.getElementById('null-scan-sweep');
    const p2     = document.getElementById('null-p2');
    const land   = document.getElementById('null-landscape');
    const landTxt= document.getElementById('null-landscape-text');
    const gWrap  = document.getElementById('null-glitch-wrap');
    const entity = document.getElementById('null-entity');
    const vSym   = document.getElementById('null-void-symbol');
    const vSub   = document.getElementById('null-void-sub');
    const vSub2  = document.getElementById('null-void-sub2');
    const final  = document.getElementById('null-final');
    const gts    = [1,2,3,4,5].map(i => document.getElementById(`null-gt${i}`));
    const monos  = ['nl-m1','nl-m2','nl-m3','nl-m4','nl-m5','nl-mt1','nl-mt3'].map(id => document.getElementById(id));

    // Reset everything
    [p2, land, gWrap, entity, final].forEach(el => { el.style.display = 'none'; el.style.opacity = '0'; });
    gts.forEach(t => { t.style.opacity = '0'; t.style.animation = ''; });
    vSym.style.opacity = '0'; vSub.style.opacity = '0'; vSub2.style.opacity = '0';
    landTxt.style.opacity = '0';
    monos.forEach(m => { if (m) m.setAttribute('opacity','0'); });
    sweep.style.display = 'none';
    noise.style.opacity = '0';
    seq.style.display = 'block';
    seq.style.background = '#000';
    seq.style.animation = '';

    // === PHASE 1: Void awakening (0–6s) ===
    await wait(800);
    const noiseInterval = drawNullNoise(noise);
    noise.style.opacity = '1';
    await wait(2000);
    sweep.style.display = 'block';
    await wait(3200);

    // === PHASE 2: Signal Lost (6–12s) ===
    p2.style.display = 'block';
    setTimeout(() => p2.style.opacity = '1', 50);
    // Flicker the noise intensely
    noise.style.opacity = '0.7';
    await wait(5500);
    p2.style.opacity = '0';
    await wait(600);
    p2.style.display = 'none';

    // === PHASE 3: Null Landscape (12–24s) ===
    noise.style.opacity = '0.15';
    land.style.display = 'block';
    setTimeout(() => land.style.opacity = '1', 50);
    await wait(2500);
    // Monoliths fade in one by one
    for (const m of monos) {
        if (m) { m.style.transition = 'opacity 1.5s'; m.setAttribute('opacity','1'); }
        await wait(800);
    }
    await wait(1000);
    landTxt.style.opacity = '1';
    // Drift fragments across landscape
    for (let i = 0; i < 22; i++) setTimeout(() => spawnNullFragment(seq), i * 350);
    await wait(6000);
    land.style.opacity = '0';
    landTxt.style.opacity = '0';
    await wait(1000);
    land.style.display = 'none';

    // === PHASE 4: Glitch Storm (24–35s) ===
    noise.style.opacity = '0.4';
    gWrap.style.display = 'block';
    seq.style.animation = 'nullShakeHeavy 0.25s infinite';
    // Cycle through texts multiple times
    for (let cycle = 0; cycle < 5; cycle++) {
        for (let idx = 0; idx < gts.length; idx++) {
            gts[idx].style.opacity = '1';
            gts[idx].style.animation = `nullGlitch ${0.3 + Math.random() * 0.3}s infinite, nullFlicker ${0.25 + Math.random() * 0.25}s infinite`;
            await wait(280 + idx * 60);
            if (cycle < 4) { gts[idx].style.opacity = '0'; gts[idx].style.animation = ''; }
        }
        seq.style.animation = cycle % 2 === 0 ? 'nullShakeHeavy 0.15s infinite' : 'nullShakeHeavy 0.3s infinite';
        await wait(200);
    }
    seq.style.animation = 'none';
    gWrap.style.transition = 'opacity 0.5s';
    gWrap.style.opacity = '0';
    await wait(600);
    gWrap.style.display = 'none';

    // === PHASE 5: Void Entity (35–47s) ===
    noise.style.opacity = '0.08';
    entity.style.display = 'block';
    vSym.style.animation = 'nullPulse 4s ease-in-out infinite';
    setTimeout(() => vSym.style.opacity = '1', 50);
    await wait(3500);
    setTimeout(() => vSub.style.opacity = '1', 50);
    await wait(3000);
    setTimeout(() => vSub2.style.opacity = '1', 50);
    await wait(4500);
    entity.style.transition = 'opacity 1s';
    entity.style.opacity = '0';
    await wait(1200);
    entity.style.display = 'none';

    // === PHASE 6: System Failure (47–55s) ===
    noise.style.opacity = '0.6';
    seq.style.animation = 'nullShakeHeavy 0.08s infinite';
    for (let i = 0; i < 50; i++) setTimeout(() => spawnNullFragment(seq, true), i * 80);
    await wait(2500);
    // Rapid flicker to white
    seq.style.animation = 'none';
    seq.style.background = '#111';
    await wait(150);
    seq.style.background = '#fff';
    clearInterval(noiseInterval);
    noise.style.opacity = '0';
    sweep.style.display = 'none';
    await wait(300);
    seq.style.background = '#000';
    await wait(2500);

    // === PHASE 7: NULL Reveal (55–65s) ===
    final.style.display = 'block';
    setTimeout(() => final.style.opacity = '1', 50);
    await wait(10000);

    // Clean up
    seq.style.display = 'none';
    seq.style.background = '#000';
    seq.style.animation = '';
    final.style.display = 'none';
    final.style.opacity = '0';
}

function activateNullRank() {
    const acc = allAccounts[currentAccIdx];
    acc.isNull = true;
    acc.points = 0;
    acc.coins += 10000000000000;
    earnBadge('null_ascension');
    startNullBotGlitch();
    startNullTextCorruption();
    startNullButtonCorruption();
    document.body.classList.add('null-mode');
    updateUI();
    save();
    console.log('%c∅ NULL RANK ACTIVATED ∅', 'color:#555; font-size:1.5rem; font-family:monospace;');
    triggerRankPromotion('NULL');
}

window.activateNull = activateNullRank;
window.voidAscend   = activateNullRank;

async function playNullifiedCutscene() {
    const acc = allAccounts[currentAccIdx];
    const seq    = document.getElementById('nullified-sequence');
    const canvas = document.getElementById('nullified-canvas');
    const ctx    = canvas.getContext('2d');

    seq.style.display = 'block';
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
    const W = canvas.width, H = canvas.height, CX = W / 2, CY = H / 2;

    let raf = null;
    const stopRaf = () => { if (raf) { cancelAnimationFrame(raf); raf = null; } };

    // Helpers
    const mk = (css, html = '') => {
        const e = document.createElement('div');
        e.style.cssText = css; e.innerHTML = html;
        seq.appendChild(e); return e;
    };

    // ═══════════════════════════════════════════
    // PHASE 1 — SYSTEM BREACH (2.2s)
    // Static noise + glitch RGB + warning text
    // ═══════════════════════════════════════════
    const noiseRaf = () => {
        const id = ctx.createImageData(W, H);
        for (let i = 0; i < id.data.length; i += 4) {
            const on = Math.random() > 0.55;
            const v  = on ? Math.floor(Math.random() * 140) : 0;
            id.data[i] = v; id.data[i+1] = 0; id.data[i+2] = 0;
            id.data[i+3] = on ? Math.floor(Math.random() * 200 + 55) : 0;
        }
        ctx.putImageData(id, 0, 0);
        raf = requestAnimationFrame(noiseRaf);
    };
    noiseRaf();

    const scan = mk(`position:absolute;left:0;right:0;height:4px;top:0;z-index:10;
        background:rgba(255,40,0,0.55);animation:nullifiedScan 0.7s linear infinite;`);

    await wait(350);
    const warn1 = mk(`position:absolute;top:32%;left:50%;transform:translateX(-50%);
        font-family:'Orbitron',sans-serif;font-size:1.15rem;font-weight:900;color:#ff3333;
        white-space:nowrap;letter-spacing:5px;text-shadow:0 0 18px #ff0000;
        animation:nullifiedRgbShift 0.28s infinite;`,
        '⚠ UNAUTHORIZED ACCESS DETECTED ⚠');

    await wait(650);
    const warn2 = mk(`position:absolute;top:44%;left:50%;transform:translateX(-50%);
        font-family:'Courier New',monospace;font-size:0.88rem;color:#cc0000;
        letter-spacing:7px;white-space:nowrap;opacity:0;transition:opacity 0.35s;`,
        'NULLIFICATION PROTOCOL — ENGAGED');
    await wait(40); warn2.style.opacity = '1';

    await wait(500);
    const warn3 = mk(`position:absolute;top:53%;left:50%;transform:translateX(-50%);
        font-family:'Courier New',monospace;font-size:0.72rem;color:#880000;
        letter-spacing:3px;white-space:nowrap;opacity:0;transition:opacity 0.3s;`,
        'TARGET : ' + (acc.name || 'UNKNOWN').toUpperCase() + ' // VERDICT : CONDEMNED');
    await wait(40); warn3.style.opacity = '1';
    await wait(720);

    // ═══════════════════════════════════════════
    // PHASE 2 — REALITY FRACTURE (1.8s)
    // CSS 3D shards of the screen explode apart
    // ═══════════════════════════════════════════
    stopRaf();
    ctx.clearRect(0, 0, W, H);
    [warn1, warn2, warn3, scan].forEach(e => e.remove());

    seq.style.perspective = '900px';
    const COLS = 5, ROWS = 6, sw = W / COLS, sh = H / ROWS;
    const shardWrap = mk('position:absolute;inset:0;z-index:15;');
    const shards = [];
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const d = document.createElement('div');
            const b = 8 + Math.floor(Math.random() * 18);
            d.style.cssText = `position:absolute;
                left:${c*sw}px;top:${r*sh}px;width:${sw+1}px;height:${sh+1}px;
                background:linear-gradient(${Math.random()*360}deg,#${b.toString(16).padStart(2,'0')}0000,#050000);
                border:1px solid rgba(${120+Math.floor(Math.random()*120)},0,0,0.6);
                box-sizing:border-box;transform-origin:${50+((c/(COLS-1))-0.5)*80}% ${50+((r/(ROWS-1))-0.5)*80}%;
                backface-visibility:hidden;`;
            shardWrap.appendChild(d);
            shards.push({ el: d,
                rx: (Math.random()-0.5)*160, ry: (Math.random()-0.5)*160, rz: (Math.random()-0.5)*40,
                tx: (Math.random()-0.5)*W*1.4, ty: (Math.random()-0.5)*H*1.4,
                tz: 350+Math.random()*700, delay: Math.random()*250 });
        }
    }
    const flashEl = mk('position:absolute;inset:0;background:#fff;z-index:50;');
    await wait(70); flashEl.remove();
    shards.forEach(s => setTimeout(() => {
        s.el.style.transition = `transform ${0.65+Math.random()*0.45}s cubic-bezier(0.2,0.8,0.3,1), opacity 0.75s 0.15s`;
        s.el.style.transform  = `translate3d(${s.tx}px,${s.ty}px,${s.tz}px) rotateX(${s.rx}deg) rotateY(${s.ry}deg) rotateZ(${s.rz}deg)`;
        s.el.style.opacity    = '0';
    }, s.delay));
    await wait(1350);
    shardWrap.remove();
    seq.style.perspective = '';

    // ═══════════════════════════════════════════
    // PHASE 3 — 3D VOID TUNNEL (3s)
    // Perspective-correct hexagonal tunnel, accelerating
    // ═══════════════════════════════════════════
    let tPos = 0;
    const tunnelStart = Date.now(), tunnelDur = 3000;
    const runTunnel = () => {
        const elapsed = Date.now() - tunnelStart;
        const prog = elapsed / tunnelDur;
        tPos += (0.35 + prog * prog * 5.5) * 0.009;
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillRect(0, 0, W, H);
        const FOV = 360, RINGS = 26;
        for (let i = 0; i < RINGS; i++) {
            const frac = ((i / RINGS) + tPos) % 1.0;
            const z = (1.0 - frac) * 820;
            if (z < 8) continue;
            const sc = FOV / (z + FOV);
            const hexR = 680 * sc;
            const bright = Math.floor(frac * 230 + 15);
            const alpha  = Math.min(1, frac * 1.6);
            ctx.shadowBlur = (1 - frac) * 28; ctx.shadowColor = `rgb(${bright},0,0)`;
            ctx.strokeStyle = `rgba(${bright},${Math.floor(bright*0.08)},0,${alpha})`;
            ctx.lineWidth = Math.max(0.4, sc * 3.8);
            ctx.beginPath();
            for (let v = 0; v <= 6; v++) {
                const a = (v / 6) * Math.PI * 2 - Math.PI / 6;
                v === 0 ? ctx.moveTo(CX+hexR*Math.cos(a), CY+hexR*Math.sin(a))
                        : ctx.lineTo(CX+hexR*Math.cos(a), CY+hexR*Math.sin(a));
            }
            ctx.stroke();
            if (i < RINGS - 1) {
                const frac2 = ((i+1)/RINGS + tPos) % 1.0;
                const z2 = (1.0-frac2)*820; if (z2 < 8) continue;
                const hexR2 = 680 * (FOV/(z2+FOV));
                ctx.strokeStyle = `rgba(${bright},0,0,${alpha*0.35})`;
                ctx.lineWidth = Math.max(0.2, sc * 0.9);
                for (let v = 0; v < 6; v++) {
                    const a = (v/6)*Math.PI*2 - Math.PI/6;
                    ctx.beginPath();
                    ctx.moveTo(CX+hexR*Math.cos(a),  CY+hexR*Math.sin(a));
                    ctx.lineTo(CX+hexR2*Math.cos(a), CY+hexR2*Math.sin(a));
                    ctx.stroke();
                }
            }
        }
        // Lightning arcs
        if (Math.random() < 0.18) {
            const v1 = Math.floor(Math.random()*6), v2 = (v1+1+Math.floor(Math.random()*2))%6;
            const nSc = FOV/(60+FOV), fSc = FOV/(280+FOV);
            const nR = 680*nSc, fR = 680*fSc;
            const a1 = (v1/6)*Math.PI*2-Math.PI/6, a2 = (v2/6)*Math.PI*2-Math.PI/6;
            ctx.strokeStyle = `rgba(255,${Math.floor(Math.random()*50)},0,0.95)`;
            ctx.lineWidth = 1+Math.random(); ctx.shadowBlur = 22; ctx.shadowColor = '#ff0000';
            ctx.beginPath();
            ctx.moveTo(CX+nR*Math.cos(a1), CY+nR*Math.sin(a1));
            ctx.lineTo(CX+(nR+fR)/2*Math.cos((a1+a2)/2)+(Math.random()-.5)*55,
                       CY+(nR+fR)/2*Math.sin((a1+a2)/2)+(Math.random()-.5)*55);
            ctx.lineTo(CX+fR*Math.cos(a2), CY+fR*Math.sin(a2)); ctx.stroke();
        }
        ctx.shadowBlur = 0;
        if (prog > 0.65) { ctx.fillStyle=`rgba(60,0,0,${(prog-0.65)*0.45})`; ctx.fillRect(0,0,W,H); }
        if (elapsed < tunnelDur) raf = requestAnimationFrame(runTunnel);
    };
    raf = requestAnimationFrame(runTunnel);
    await wait(tunnelDur);
    stopRaf();

    // ═══════════════════════════════════════════
    // PHASE 4 — 3D PARTICLE SINGULARITY (3s)
    // 1000 particles orbit in 3D, collapse to ∅
    // ═══════════════════════════════════════════
    ctx.clearRect(0, 0, W, H);
    const N = 1000;
    const parts = Array.from({length: N}, () => {
        const theta = Math.random()*Math.PI*2, phi = Math.acos(2*Math.random()-1);
        const r = 240+Math.random()*200;
        return { x:r*Math.sin(phi)*Math.cos(theta), y:r*Math.sin(phi)*Math.sin(theta),
                 z:r*Math.cos(phi), vx:0, vy:0, vz:0,
                 hue:Math.random()*22, size:1.4+Math.random()*1.6 };
    });
    const partStart = Date.now(), partDur = 3000;
    let aX = 0, aY = 0;
    const runParts = () => {
        const elapsed = Date.now() - partStart;
        const prog = Math.min(elapsed / partDur, 1);
        aX = prog * 1.8; aY += 0.028;
        ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0,0,W,H);
        const cX = Math.cos(aX), sX = Math.sin(aX), cY = Math.cos(aY), sY = Math.sin(aY);
        const force = Math.pow(prog, 1.6) * 0.13;
        parts.sort((a,b) => b.z - a.z).forEach(p => {
            p.vx += -p.x*force + (Math.random()-.5)*(1-prog)*2.5;
            p.vy += -p.y*force + (Math.random()-.5)*(1-prog)*2.5;
            p.vz += -p.z*force + (Math.random()-.5)*(1-prog)*2.5;
            p.vx *= 0.93; p.vy *= 0.93; p.vz *= 0.93;
            p.x += p.vx; p.y += p.vy; p.z += p.vz;
            const y1 = p.y*cX - p.z*sX, z1 = p.y*sX + p.z*cX;
            const x2 = p.x*cY + z1*sY, z2 = -p.x*sY + z1*cY;
            const d = z2 + 420; if (d < 1) return;
            const sc = 420 / d;
            ctx.beginPath();
            ctx.arc(CX+x2*sc, CY+y1*sc, Math.max(0.3, p.size*sc), 0, Math.PI*2);
            const lum = 30 + Math.floor((1-z2/400)*60);
            ctx.fillStyle = `hsl(${p.hue},100%,${lum}%)`; ctx.fill();
        });
        if (prog > 0.45) {
            const sp = (prog-0.45)/0.55, sR = 145*sp;
            ctx.strokeStyle = `rgba(255,0,0,${sp})`; ctx.lineWidth = 4*sp+0.5;
            ctx.shadowBlur = 32*sp; ctx.shadowColor = '#ff0000';
            ctx.beginPath(); ctx.arc(CX, CY, sR, 0, Math.PI*2); ctx.stroke();
            const off = sR*0.72;
            ctx.beginPath(); ctx.moveTo(CX-off,CY+off); ctx.lineTo(CX+off,CY-off); ctx.stroke();
            ctx.shadowBlur = 0;
        }
        if (elapsed < partDur) raf = requestAnimationFrame(runParts);
    };
    raf = requestAnimationFrame(runParts);
    await wait(partDur);
    stopRaf();

    // ═══════════════════════════════════════════
    // PHASE 5 — NULLIFICATION (3.5s)
    // 3D spinning ∅ on canvas + NULLIFIED letters + blood
    // ═══════════════════════════════════════════
    ctx.clearRect(0, 0, W, H);
    seq.style.animation = 'nullifiedHeavyShake 0.18s infinite';
    let bTimer = setInterval(() => {
        for (let i = 0; i < 4; i++) {
            const d = document.createElement('div');
            const w = 2+Math.random()*4, h = 20+Math.random()*35;
            d.style.cssText = `position:fixed;left:${Math.random()*100}vw;top:-45px;
                width:${w}px;height:${h}px;background:linear-gradient(to bottom,#cc0000,#440000);
                border-radius:0 0 50% 50%;z-index:9999998;pointer-events:none;
                animation:nmBloodDrip ${0.55+Math.random()*0.65}s linear forwards;`;
            document.body.appendChild(d); setTimeout(() => d.remove(), 1300);
        }
    }, 45);

    let sAng = 0, sAngX = 0;
    const symStart2 = Date.now(), symDur2 = 3500;
    const runSym = () => {
        sAng += 0.032; sAngX += 0.019;
        ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0,0,W,H);
        const FOV2 = 400, R = 138, SEGS = 64;
        const cSY = Math.cos(sAng), sSY = Math.sin(sAng);
        const cSX = Math.cos(sAngX), sSX = Math.sin(sAngX);
        const p3 = (x,y,z) => {
            const x1=x*cSY-z*sSY, z1=x*sSY+z*cSY;
            const y2=y*cSX-z1*sSX, z2=y*sSX+z1*cSX;
            const d=z2+FOV2; return {sx:CX+x1*FOV2/d, sy:CY+y2*FOV2/d, depth:d};
        };
        const pts = Array.from({length:SEGS+1}, (_,i) => {
            const a=(i/SEGS)*Math.PI*2; return p3(R*Math.cos(a), R*Math.sin(a), 0);
        });
        for (let i = 0; i < SEGS; i++) {
            const p1=pts[i], p2=pts[i+1], avgD=(p1.depth+p2.depth)/2;
            const b = Math.max(0,Math.min(255,Math.floor((avgD-100)*0.6)));
            ctx.strokeStyle=`rgb(255,${Math.floor(b*0.08)},0)`;
            ctx.lineWidth=3.5-(avgD-200)*0.004;
            ctx.shadowBlur=16; ctx.shadowColor='#ff0000';
            ctx.beginPath(); ctx.moveTo(p1.sx,p1.sy); ctx.lineTo(p2.sx,p2.sy); ctx.stroke();
        }
        const pA=p3(-R*.75, R*.75, 0), pB=p3(R*.75,-R*.75,0);
        ctx.strokeStyle='#ff0000'; ctx.lineWidth=4.5;
        ctx.shadowBlur=22; ctx.shadowColor='#ff0000';
        ctx.beginPath(); ctx.moveTo(pA.sx,pA.sy); ctx.lineTo(pB.sx,pB.sy); ctx.stroke();
        ctx.strokeStyle='rgba(160,0,0,0.12)'; ctx.lineWidth=14; ctx.shadowBlur=0;
        ctx.beginPath(); ctx.arc(CX,CY,170,0,Math.PI*2); ctx.stroke();
        if (Date.now()-symStart2 < symDur2) raf = requestAnimationFrame(runSym);
    };
    raf = requestAnimationFrame(runSym);

    // Letter-by-letter "NULLIFIED" drop
    const letWrap = mk(`position:absolute;bottom:20%;left:0;right:0;
        display:flex;justify-content:center;gap:1px;perspective:900px;perspective-origin:50% 120%;`);
    const word = 'NULLIFIED';
    for (let i = 0; i < word.length; i++) {
        await wait(160);
        const sp = document.createElement('span');
        sp.innerText = word[i];
        sp.style.cssText = `font-family:'Orbitron',sans-serif;font-size:3.8rem;font-weight:900;
            color:#ff0000;text-shadow:0 0 28px #ff0000,0 0 56px #cc0000;display:inline-block;
            animation:nullifiedLetterDrop 0.55s cubic-bezier(0.2,2,0.4,1) both;opacity:0;`;
        letWrap.appendChild(sp);
        setTimeout(() => sp.style.opacity = '1', 40);
    }
    await wait(symDur2 - word.length * 160);
    stopRaf(); clearInterval(bTimer);

    // ═══════════════════════════════════════════
    // PHASE 6 — ASSIMILATION (2s)
    // Giant ∅ pulses → screen implodes → NULL applied
    // ═══════════════════════════════════════════
    [...seq.children].forEach(c => { if (c !== canvas) c.remove(); });
    seq.style.animation = '';
    ctx.clearRect(0, 0, W, H);

    const bigNull = mk(`position:absolute;top:50%;left:50%;
        transform:translate(-50%,-50%) scale(0);
        font-family:'Orbitron',sans-serif;font-size:16rem;font-weight:900;
        color:#ff0000;line-height:1;z-index:30;
        text-shadow:0 0 80px #ff0000,0 0 160px #cc0000,0 0 240px #880000;
        animation:nullifiedPulse 0.65s ease-in-out infinite;
        transition:transform 0.45s cubic-bezier(0.2,2.2,0.4,1);`, '∅');
    await wait(40);
    bigNull.style.transform = 'translate(-50%,-50%) scale(1)';
    seq.style.animation = 'nullifiedHeavyShake 0.09s infinite';
    await wait(750);

    // Implode
    seq.style.animation = '';
    seq.style.transition = 'transform 0.48s cubic-bezier(0.55,0,1,0.45), filter 0.3s';
    seq.style.transform  = 'scale(0)';
    seq.style.filter     = 'brightness(5)';
    await wait(520);

    // Cleanup
    seq.style.display    = 'none';
    seq.style.transform  = '';
    seq.style.filter     = '';
    seq.style.transition = '';
    seq.style.animation  = '';
    canvas.width = 1; canvas.height = 1;

    earnBadge('nullified_protocol');
}

function startNullBotGlitch() {
    stopNullBotGlitch();
    nullBotGlitchInterval = setInterval(() => {
        const el = document.getElementById('bot-roll');
        if (!el) return;
        const glitchChars = ['∅','?','▓','▒','░','█','NULL','///','---'];
        const r = Math.random();
        if (r < 0.4) {
            const glitchNum = Math.floor(Math.random() * 999999);
            el.innerHTML = `<span class="roll-value" style="color:#333; animation:nullFlicker 0.3s infinite;">${glitchNum.toLocaleString()}</span>`;
        } else if (r < 0.7) {
            el.innerHTML = `<span class="roll-value" style="color:#222; animation:nullFlicker 0.2s infinite;">${glitchChars[Math.floor(Math.random()*glitchChars.length)]}</span>`;
        }
    }, 120);
}

function stopNullBotGlitch() {
    if (nullBotGlitchInterval) { clearInterval(nullBotGlitchInterval); nullBotGlitchInterval = null; }
}

function deactivateNullEffects() {
    stopNullBotGlitch();
    stopNullTextCorruption();
    stopNullButtonCorruption();
    document.body.classList.remove('null-mode');
}

// Null button corruption
let nullButtonCorruptInterval = null;

function startNullButtonCorruption() {
    stopNullButtonCorruption();
    document.querySelectorAll('button').forEach(btn => {
        if (btn.closest('#admin-modal') || btn.closest('#settings-modal')) return;
        const text = btn.textContent.trim();
        if (text) btn.setAttribute('data-null-orig', text);
    });
    nullButtonCorruptInterval = setInterval(() => {
        document.querySelectorAll('button[data-null-orig]').forEach(btn => {
            const orig = btn.getAttribute('data-null-orig');
            if (!orig) return;
            btn.textContent = orig.split('').map(c =>
                c === ' ' ? c : (Math.random() < 0.62 ? c : NULL_CORRUPT_CHARS[Math.floor(Math.random() * NULL_CORRUPT_CHARS.length)])
            ).join('');
        });
    }, 110);
}

function stopNullButtonCorruption() {
    if (nullButtonCorruptInterval) { clearInterval(nullButtonCorruptInterval); nullButtonCorruptInterval = null; }
    document.querySelectorAll('button[data-null-orig]').forEach(btn => {
        btn.textContent = btn.getAttribute('data-null-orig');
        btn.removeAttribute('data-null-orig');
    });
}

// Void transmission mini-cutscene — triggers ~once per 8h of play
let lastVoidTransCheck = parseInt(localStorage.getItem('lastVoidTransCheck') || Date.now());

const VOID_MSG1 =
`YPM 7W39 Q1M4ZQ W58J YW YPWQM NPW QMMZ 3Y.
8WWZ 9MM1M6. 4 QM2W59 Y645Q@3QQ3W5 4N43YQ.`;

const VOID_MSG2 =
`7W39Q 2W5QH@M 488 830PY 459 0642M,
W58J QP49WNQ X388 YPM Q142M,
35YW 946Z5MQQ, 5H88 9MQ2M59Q,
9MQW84YM 459 Q38M5Y, 5WYP350 M59Q,
488 6MYH65Q YW 06MJ 459 2W89,
Q38M52M 2843@Q NP4Y W52M N4Q KW89,
2WH5Y8MQQ QY46Q K835Z WHY YW530PY,
M@1Y35MQQ X6W@ 06MJ YW NP3YM,
5WYP350 QY36Q 35 YP3Q M598MQQ 7W39,
9MQ2M59 5WN—645Z 5H88-9MQY6WJM9.`;

async function playVoidTransmission() {
    const wrap   = document.getElementById('void-transmission');
    const textEl = document.getElementById('vt-text');
    const footer = document.getElementById('vt-footer');
    let dismissed = false;
    wrap.style.display = 'flex';
    wrap.onclick = () => { dismissed = true; wrap.style.display = 'none'; wrap.onclick = null; };
    textEl.textContent = '';
    textEl.style.opacity = '1';
    textEl.style.transition = '';
    footer.style.opacity = '0';

    const type = async (msg, delay) => {
        for (const ch of msg) {
            if (dismissed) return;
            textEl.textContent += ch;
            await wait(ch === '\n' ? 200 : delay + Math.random() * 14);
        }
    };

    earnBadge('void_signal');
    await wait(700);
    await type(VOID_MSG1, 40);
    if (dismissed) return;
    await wait(3800);

    textEl.style.transition = 'opacity 0.5s';
    textEl.style.opacity = '0';
    await wait(600);
    if (dismissed) return;
    textEl.textContent = '';
    textEl.style.opacity = '1';

    await type(VOID_MSG2, 24);
    if (dismissed) return;

    footer.style.opacity = '1';
    await wait(9000);
    if (!dismissed) { wrap.style.display = 'none'; wrap.onclick = null; }
}

function checkVoidTransmission() {
    const acc = allAccounts[currentAccIdx];
    if (acc && acc.isNull) return;
    const now = Date.now();
    const dt = now - lastVoidTransCheck;
    lastVoidTransCheck = now;
    localStorage.setItem('lastVoidTransCheck', now);
    const prob = 1 - Math.exp(-dt / (8 * 3600 * 1000));
    if (Math.random() < prob) setTimeout(() => playVoidTransmission(), 2000);
}

// Dynamic null corruption for leaderboard / account page
let nullDynamicCorruptInterval = null;
function startNullDynamicCorruption() {
    if (nullDynamicCorruptInterval) return;
    nullDynamicCorruptInterval = setInterval(() => {
        document.querySelectorAll('.null-corrupt-dyn').forEach(el => {
            const len = parseInt(el.getAttribute('data-orig-len') || '6');
            el.textContent = Array.from({length: len}, () =>
                NULL_CORRUPT_CHARS[Math.floor(Math.random() * NULL_CORRUPT_CHARS.length)]
            ).join('');
        });
    }, 150);
}

async function playSimpleRankCutscene(name) {
    const seq   = document.getElementById('simple-rank-sequence');
    const raysEl = document.getElementById('simple-rank-rays');
    const msgWrap = document.getElementById('simple-rank-msg');
    const msgText = document.getElementById('simple-rank-msg-text');
    const final  = document.getElementById('simple-rank-final');
    const orb    = document.getElementById('simple-rank-orb');
    const nameEl = document.getElementById('simple-rank-name');
    const labelEl = document.getElementById('simple-rank-label');

    const THEMES = {
        Silver: {
            bg:        'linear-gradient(135deg, #0d0d1a, #1c2040)',
            rays:      'repeating-conic-gradient(from 0deg, transparent 0deg 20deg, rgba(192,192,192,0.07) 20deg 40deg)',
            colors:    ['#c0c0c0','#e8e8e8','#ffffff','#a8a8b0'],
            glow:      '#c0c0c0',
            orbColor:  'radial-gradient(circle, #e8e8e8, #808080)',
            orbShadow: '0 0 60px #c0c0c0',
            textShadow:'0 0 20px #c0c0c0, 0 0 40px #c0c0c0',
            message:   'The climb begins...',
            anim:      'particleRise',
            count:     45
        },
        Gold: {
            bg:        'linear-gradient(135deg, #1a0800, #3a1400)',
            rays:      'repeating-conic-gradient(from 0deg, transparent 0deg 15deg, rgba(255,215,0,0.1) 15deg 30deg)',
            colors:    ['#ffd700','#ffb700','#ffcc44','#ffe066'],
            glow:      '#ffd700',
            orbColor:  'radial-gradient(circle, #ffe066, #cc8800)',
            orbShadow: '0 0 80px #ffd700',
            textShadow:'0 0 20px #ffd700, 0 0 50px #ffaa00',
            message:   'Fortune favors the bold...',
            anim:      'particleFall',
            count:     65,
            spinRays:  true
        },
        Platinum: {
            bg:        'linear-gradient(135deg, #05050f, #101028)',
            rays:      'repeating-conic-gradient(from 0deg, transparent 0deg 12deg, rgba(229,228,226,0.09) 12deg 24deg)',
            colors:    ['#e5e4e2','#ffffff','#d4d4d4','#f0f0f0'],
            glow:      '#e5e4e2',
            orbColor:  'radial-gradient(circle, #ffffff, #b0b0b0)',
            orbShadow: '0 0 80px #e5e4e2',
            textShadow:'0 0 20px #e5e4e2, 0 0 50px #ffffff',
            message:   'Rare. Prestigious. Platinum.',
            anim:      'particleRise',
            count:     55
        }
    };

    const cfg = THEMES[name];
    if (!cfg) return triggerNormalPromotion(name);

    // Reset
    seq.style.display = 'flex';
    seq.style.background = cfg.bg;
    raysEl.style.background = cfg.rays;
    msgWrap.style.display = 'none';
    final.style.display = 'none';
    final.style.opacity = '0';
    msgText.style.opacity = '0';
    msgText.textContent = cfg.message;
    msgText.style.textShadow = `0 0 25px ${cfg.glow}, 0 0 50px ${cfg.glow}`;
    nameEl.textContent = name.toUpperCase();
    nameEl.style.textShadow = cfg.textShadow;
    labelEl.style.color = cfg.glow;
    labelEl.style.textShadow = `0 0 15px ${cfg.glow}`;
    orb.style.background = cfg.orbColor;
    orb.style.boxShadow = cfg.orbShadow;

    // Gold spinning sun rays
    let sunRays = null;
    if (cfg.spinRays) {
        sunRays = document.createElement('div');
        sunRays.style.cssText = `
            position: absolute; width: 900px; height: 900px;
            top: 50%; left: 50%; transform: translate(-50%,-50%);
            background: repeating-conic-gradient(from 0deg, transparent 0deg 10deg, rgba(255,215,0,0.06) 10deg 20deg);
            animation: goldSpin 8s linear infinite; z-index: 2;
        `;
        seq.appendChild(sunRays);
    }

    await wait(200);

    // Show message
    msgWrap.style.display = 'block';
    setTimeout(() => msgText.style.opacity = '1', 50);

    // Spawn particles
    const particles = [];
    for (let i = 0; i < cfg.count; i++) {
        setTimeout(() => {
            const p = document.createElement('div');
            const color = cfg.colors[Math.floor(Math.random() * cfg.colors.length)];
            const size  = 3 + Math.random() * 6;
            const topPct = cfg.anim === 'particleRise' ? `${70 + Math.random() * 30}%` : `-5%`;
            p.style.cssText = `
                position: absolute; width: ${size}px; height: ${size}px;
                background: ${color}; border-radius: 50%;
                box-shadow: 0 0 ${size * 2}px ${color};
                left: ${Math.random() * 100}%; top: ${topPct}; z-index: 3;
                animation: ${cfg.anim} ${2.5 + Math.random() * 3}s ease-out ${Math.random() * 1.5}s forwards;
            `;
            seq.appendChild(p);
            particles.push(p);
            setTimeout(() => p.remove(), 6000);
        }, i * 55);
    }

    await wait(2800);

    // Fade out message, show final
    msgText.style.opacity = '0';
    await wait(900);
    msgWrap.style.display = 'none';

    final.style.display = 'block';
    setTimeout(() => final.style.opacity = '1', 50);
    await wait(4500);

    // Clean up
    particles.forEach(p => p.remove());
    if (sunRays) sunRays.remove();
    seq.style.display = 'none';
    seq.style.background = '';
    final.style.display = 'none';
    final.style.opacity = '0';
}

function triggerNormalPromotion(name) {
    const overlay = document.getElementById('rank-up-overlay');
    const content = document.getElementById('rank-up-content');
    const rays = document.getElementById('rank-up-rays');
    
    document.getElementById('rank-up-name').innerText = name.toUpperCase();
    document.getElementById('rank-up-icon').className = `rank-icon rank-${name}`;
    
    content.className = '';
    void content.offsetWidth; 

    if (name === "Diamond" || name === "Emerald") {
        content.className = 'epic-glow';
        rays.style.display = 'block';
        rays.style.background = name === "Diamond" 
            ? 'repeating-conic-gradient(from 0deg, transparent 0deg 15deg, rgba(185, 242, 255, 0.1) 15deg 30deg)'
            : 'repeating-conic-gradient(from 0deg, transparent 0deg 15deg, rgba(80, 200, 120, 0.1) 15deg 30deg)';
    } else {
        content.className = 'rank-up-active';
        rays.style.display = 'none';
    }

    overlay.style.display = 'flex';
}

function drawGaplessDots(canvas) {
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const baseSize = 32; const step = baseSize * 0.8; 
    for(let y = -baseSize; y < canvas.height + baseSize; y += step) {
        for(let x = -baseSize; x < canvas.width + baseSize; x += step) {
            const scale = 0.5 + Math.random(); 
            const r = (baseSize * scale) / 2.5;
            const cx = x + (Math.random() * step - step/2);
            const cy = y + (Math.random() * step - step/2);
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.8)';
            ctx.fill();
        }
    }
}

async function playDiamondCutscene(name) {
    const seq   = document.getElementById('diamond-sequence');
    const point = document.getElementById('diamond-point');
    const rays  = document.getElementById('diamond-rays');
    const wrap  = document.getElementById('diamond-text-wrap');
    const final = document.getElementById('diamond-final');
    const t1 = document.getElementById('diamond-t1');
    const t2 = document.getElementById('diamond-t2');
    const t3 = document.getElementById('diamond-t3');

    // Reset
    seq.style.display = 'flex';
    seq.style.background = '#000';
    point.style.display = 'none';
    rays.style.display = 'none';
    wrap.style.display = 'none';
    final.style.display = 'none';
    final.style.opacity = '0';
    [t1,t2,t3].forEach(t => { t.style.opacity = '0'; });

    await wait(800);

    // Single point of light appears
    point.style.display = 'block';
    point.style.transform = 'translate(-50%,-50%) scale(0)';
    point.style.transition = 'transform 2s ease-out';
    setTimeout(() => point.style.transform = 'translate(-50%,-50%) scale(1)', 50);
    await wait(2000);

    // Point explodes outward - start crystal shard rain
    point.style.animation = 'diamondPointExpand 1.2s ease-out forwards';
    rays.style.display = 'block';

    // Spawn crystal shards continuously
    const shards = [];
    const spawnShards = setInterval(() => {
        const s = document.createElement('div');
        const size = 3 + Math.random() * 7;
        s.style.cssText = `
            position: absolute;
            width: ${size}px; height: ${size}px;
            background: rgba(185,242,255,${0.6 + Math.random() * 0.4});
            clip-path: polygon(50% 0%,100% 50%,50% 100%,0% 50%);
            left: ${Math.random() * 100}%;
            top: -20px; z-index: 2;
            animation: crystalFall ${5 + Math.random() * 5}s linear forwards,
                       crystalGlow ${0.5 + Math.random() * 1}s ease-in-out infinite;
        `;
        seq.appendChild(s);
        shards.push(s);
    }, 120);

    await wait(1500);

    // Text messages
    wrap.style.display = 'block';
    for (let t of [t1, t2, t3]) {
        t.style.transition = 'opacity 1s ease';
        setTimeout(() => t.style.opacity = '1', 50);
        await wait(2000);
        t.style.opacity = '0';
        await wait(1000);
    }

    // Stop shards, white flash
    clearInterval(spawnShards);
    wrap.style.display = 'none';
    seq.style.transition = 'background 0.4s';
    seq.style.background = '#ffffff';
    await wait(400);

    // Black
    seq.style.background = '#000000';
    shards.forEach(s => s.remove());
    point.style.display = 'none';
    await wait(1500);

    // Final reveal
    final.style.display = 'block';
    setTimeout(() => final.style.opacity = '1', 50);
    await wait(5000);

    // Clean up
    seq.style.display = 'none';
    seq.style.background = '#000';
    seq.style.transition = '';
    final.style.display = 'none';
    final.style.opacity = '0';
    rays.style.display = 'none';
}

async function playEmeraldCutscene(name) {
    const seq = document.getElementById('emerald-sequence');
    const glow = document.getElementById('emerald-glow');
    const wrap = document.getElementById('emerald-text-wrap');
    const final = document.getElementById('emerald-final');
    const bg = document.getElementById('emerald-bg');
    const t1 = document.getElementById('emerald-t1');
    const t2 = document.getElementById('emerald-t2');
    const t3 = document.getElementById('emerald-t3');
    const t4 = document.getElementById('emerald-t4');

    // Reset all elements
    seq.style.display = 'flex';
    bg.style.opacity = '1';
    bg.style.filter = '';
    bg.style.transition = '';
    glow.style.display = 'none';
    wrap.style.display = 'none';
    final.style.display = 'none';
    [t1,t2,t3,t4].forEach(t => { t.style.display = 'none'; t.style.opacity = '0'; t.style.transition = ''; });

    await wait(500);

    // Show glow pulsing over tree
    glow.style.display = 'block';
    glow.style.transition = 'opacity 2s';
    glow.style.opacity = '0';
    setTimeout(() => glow.style.opacity = '1', 50);
    await wait(1000);

    // Spawn fireflies
    const fireflies = [];
    for (let i = 0; i < 28; i++) {
        setTimeout(() => {
            const ff = document.createElement('div');
            const size = 4 + Math.random() * 5;
            ff.style.cssText = `
                position: absolute;
                width: ${size}px; height: ${size}px;
                background: #80ff99;
                border-radius: 50%;
                left: ${5 + Math.random() * 90}%;
                top: ${20 + Math.random() * 70}%;
                z-index: 3;
                animation: fireflyDrift ${4 + Math.random() * 4}s ease-in-out ${Math.random() * 2}s forwards,
                           fireflyPulse ${0.8 + Math.random() * 0.8}s ease-in-out infinite;
            `;
            seq.appendChild(ff);
            fireflies.push(ff);
        }, i * 250);
    }

    // Show text messages one by one with fade in/out
    wrap.style.display = 'block';
    const texts = [t1, t2, t3, t4];
    for (let t of texts) {
        t.style.transition = 'opacity 0.8s ease';
        t.style.display = 'block';
        t.style.opacity = '0';
        setTimeout(() => t.style.opacity = '1', 50);
        await wait(1800);
        t.style.opacity = '0';
        await wait(900);
        t.style.display = 'none';
    }

    // Remove fireflies
    fireflies.forEach(ff => ff.remove());
    wrap.style.display = 'none';
    glow.style.display = 'none';

    // Image turns red via CSS filter - image stays visible but shifts hue to red
    bg.style.transition = 'filter 2s ease';
    bg.style.filter = 'hue-rotate(240deg) saturate(4) brightness(0.75)';
    seq.style.animation = 'nightmareShake 0.2s infinite';
    await wait(3000);

    // White flash
    seq.style.animation = 'none';
    bg.style.transition = 'opacity 0.3s';
    bg.style.opacity = '0';
    seq.style.background = '#ffffff';
    await wait(500);

    // Black screen
    seq.style.background = '#000000';
    await wait(2000);

    // Final reveal
    final.style.display = 'block';
    final.style.opacity = '0';
    final.style.transition = 'opacity 1.5s ease';
    setTimeout(() => final.style.opacity = '1', 50);
    await wait(5000);

    // Clean up
    seq.style.display = 'none';
    seq.style.background = '';
    seq.style.animation = '';
    bg.style.opacity = '1';
    bg.style.filter = '';
    bg.style.transition = '';
    final.style.display = 'none';
    final.style.opacity = '';
}

async function playNightmareCutscene(name) {
    const seq    = document.getElementById('nightmare-sequence');
    const canvas = document.getElementById('nightmare-canvas');
    const star   = document.getElementById('nightmare-star');
    const wrap   = document.getElementById('nightmare-text-wrap');
    const final  = document.getElementById('nightmare-final-title');
    const nm_t1  = document.getElementById('nightmare-t1');
    const nm_t15 = document.getElementById('nightmare-t1-5');
    const entity = document.getElementById('strange-entity');
    const nm_t2  = document.getElementById('nightmare-t2');
    const nm_t3  = document.getElementById('nightmare-t3');

    // Reset everything
    seq.style.display = 'flex';
    seq.style.background = '#000';
    seq.style.animation = '';
    canvas.style.opacity = '0'; canvas.style.transition = ''; canvas.style.filter = '';
    star.style.display = 'none';
    wrap.style.display = 'none'; wrap.style.opacity = '1';
    final.style.display = 'none';
    [nm_t1, nm_t15, nm_t2, nm_t3].forEach(el => { el.style.display = 'none'; el.style.opacity = '0'; el.style.transition = ''; });
    entity.style.display = 'none'; entity.style.opacity = '0'; entity.style.animation = '';
    entity.style.width = '120px'; entity.style.height = '120px';

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    // ── LIGHTNING HELPER ──────────────────────────────
    function drawLightning(x1, y1, x2, y2, depth) {
        if (depth === 0) return;
        const mx = (x1+x2)/2 + (Math.random()-0.5)*90;
        const my = (y1+y2)/2 + (Math.random()-0.5)*40;
        ctx.strokeStyle = `rgba(${180+Math.floor(Math.random()*75)},0,0,${0.25+depth*0.18})`;
        ctx.lineWidth = depth * 0.7;
        ctx.shadowBlur = depth * 12;
        ctx.shadowColor = '#ff0000';
        ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(mx,my); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(mx,my);  ctx.lineTo(x2,y2); ctx.stroke();
        if (depth > 1) { drawLightning(x1,y1,mx,my,depth-1); drawLightning(mx,my,x2,y2,depth-1); }
    }

    // ── BLOOD RAIN HELPER ─────────────────────────────
    let _bloodInterval = null;
    function startBlood(intensity = 60) {
        stopBlood();
        _bloodInterval = setInterval(() => {
            const d = document.createElement('div');
            const w = 2 + Math.random()*3, h = 18 + Math.random()*28;
            d.style.cssText = `position:fixed;left:${Math.random()*100}vw;top:-35px;width:${w}px;height:${h}px;
                background:linear-gradient(to bottom,#cc0000,#550000);border-radius:0 0 50% 50%;
                z-index:999995;animation:nmBloodDrip ${0.7+Math.random()*0.7}s linear forwards;pointer-events:none;`;
            document.body.appendChild(d);
            setTimeout(() => d.remove(), 1400);
        }, 1000/intensity);
    }
    function stopBlood() { if (_bloodInterval) { clearInterval(_bloodInterval); _bloodInterval = null; } }

    // ── SHOW CURSIVE TEXT HELPER ──────────────────────
    async function showText(el, duration = 2000, transTime = 600) {
        el.style.transition = `opacity ${transTime}ms ease`;
        el.style.display = 'block';
        el.style.opacity = '0';
        await wait(50);
        el.style.opacity = '1';
        await wait(duration);
        el.style.opacity = '0';
        await wait(transTime);
        el.style.display = 'none';
    }

    // ═══════════════════════════════════════
    // PHASE 1 — Void Breath (2s)
    // ═══════════════════════════════════════
    const pulse = document.createElement('div');
    pulse.style.cssText = `position:absolute;width:6px;height:6px;background:#8b0000;border-radius:50%;
        top:50%;left:50%;transform:translate(-50%,-50%);
        box-shadow:0 0 0 0 rgba(180,0,0,0.8);animation:nmHeartbeat 1.2s infinite;z-index:5;`;
    seq.appendChild(pulse);
    await wait(2000);
    pulse.style.transition = 'all 1.5s';
    pulse.style.width = '50px'; pulse.style.height = '50px';
    pulse.style.boxShadow = '0 0 80px 30px rgba(150,0,0,0.5)';
    await wait(1200);
    pulse.remove();

    // ═══════════════════════════════════════
    // PHASE 2 — Red Horizon rises (3s)
    // ═══════════════════════════════════════
    seq.style.transition = 'background 2.5s';
    seq.style.background = 'radial-gradient(ellipse at center bottom, #220000 0%, #080000 50%, #000 100%)';
    canvas.style.opacity = '1'; canvas.style.transition = 'opacity 0.1s';

    // Draw lightning storm — flash 6 times
    for (let i = 0; i < 6; i++) {
        await wait(280);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const bolts = 2 + Math.floor(Math.random()*2);
        for (let j = 0; j < bolts; j++) {
            drawLightning(Math.random()*canvas.width, 0, Math.random()*canvas.width, canvas.height, 4);
        }
        // Quick flash overlay
        const fl = document.createElement('div');
        fl.style.cssText = `position:absolute;inset:0;background:rgba(120,0,0,0.15);z-index:4;pointer-events:none;`;
        seq.appendChild(fl); setTimeout(() => fl.remove(), 120);
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Phase 2 text
    wrap.style.display = 'flex';
    nm_t1.innerText = 'You dare go this far...';
    await showText(nm_t1, 2000, 500);
    nm_t15.innerText = 'The boundary tears apart...';
    await showText(nm_t15, 2200, 500);

    // ═══════════════════════════════════════
    // PHASE 3 — Entity + Blood Rain (5s)
    // ═══════════════════════════════════════
    seq.style.transition = 'background 1s';
    seq.style.background = 'radial-gradient(ellipse at center, #1a0000 0%, #050000 70%, #000 100%)';
    seq.style.animation = 'nightmareShake 0.25s infinite';
    startBlood(45);

    entity.style.display = 'block'; entity.style.width = '180px'; entity.style.height = '180px';
    entity.style.transition = 'opacity 1s'; entity.style.opacity = '0';
    setTimeout(() => entity.style.opacity = '1', 50);

    nm_t2.style.display = 'block';
    nm_t2.style.transition = 'opacity 1.2s';
    setTimeout(() => nm_t2.style.opacity = '1', 600);

    // Exponential entity grow
    await wait(1000);
    entity.style.animation = 'entityExponential 6s cubic-bezier(0.9,0.02,0.95,0.05) forwards';

    // Flash bursts during entity phase
    for (let i = 0; i < 4; i++) {
        await wait(900);
        const fl = document.createElement('div');
        fl.style.cssText = `position:absolute;inset:0;background:rgba(200,0,0,0.12);z-index:30;pointer-events:none;`;
        seq.appendChild(fl); setTimeout(() => fl.remove(), 200);
    }

    nm_t2.style.opacity = '0';
    await wait(600);
    nm_t2.style.display = 'none';

    // ═══════════════════════════════════════
    // PHASE 4 — DO NOT BLINK (2.5s)
    // ═══════════════════════════════════════
    stopBlood(); startBlood(120);
    seq.style.animation = 'nightmareShake 0.12s infinite';

    nm_t3.style.fontSize = '5.5rem';
    nm_t3.style.display = 'block';
    nm_t3.style.transition = 'opacity 0.2s';
    setTimeout(() => nm_t3.style.opacity = '1', 50);

    // Rapid red/black flashes
    for (let i = 0; i < 8; i++) {
        await wait(220);
        seq.style.background = i % 2 === 0 ? '#2a0000' : '#000';
    }
    nm_t3.style.opacity = '0';
    await wait(150);

    // ═══════════════════════════════════════
    // PHASE 5 — White flash → NIGHTMARE (4s)
    // ═══════════════════════════════════════
    stopBlood();
    wrap.style.display = 'none';
    seq.style.animation = '';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.style.opacity = '0';
    entity.style.opacity = '0'; entity.style.animation = '';

    await wait(200);
    seq.style.transition = 'background 0.08s';
    seq.style.background = '#ffffff';
    await wait(180);
    seq.style.background = '#ff0000';
    await wait(120);
    seq.style.background = '#000000';
    await wait(700);

    // Big dot background fades in deep red
    drawGaplessDots(canvas);
    canvas.style.filter = 'sepia(1) saturate(5) hue-rotate(300deg) brightness(0.6)';
    canvas.style.transition = 'opacity 1s';
    canvas.style.opacity = '0';
    setTimeout(() => canvas.style.opacity = '0.35', 50);

    final.style.display = 'block';
    final.style.textShadow = '0 0 40px #ff0000, 0 0 80px #cc0000, 0 0 120px #880000';
    await wait(4500);

    // ── CLEANUP ───────────────────────────────────────
    seq.style.display = 'none';
    seq.style.background = '';
    seq.style.animation = '';
    seq.style.transition = '';
    canvas.style.opacity = '0';
    canvas.style.filter = '';
    canvas.style.transition = '';
    final.style.display = 'none';
    final.style.textShadow = '';
    entity.style.display = 'none';
    entity.style.opacity = '0';
    entity.style.animation = '';
    entity.style.width = '120px';
    entity.style.height = '120px';
    [nm_t1, nm_t15, nm_t2, nm_t3].forEach(el => {
        el.style.display = 'none'; el.style.opacity = '0';
        el.style.transition = ''; el.style.fontSize = '';
    });
    triggerNormalPromotion(name);
}

async function playStreak100Cutscene() {
    const overlay = document.getElementById('rank-up-overlay');
    const content = document.getElementById('rank-up-content');
    const rays = document.getElementById('rank-up-rays');

    overlay.style.display = 'flex';
    overlay.style.background = '#000';
    content.style.display = 'none';
    rays.style.display = 'none';
    await wait(300);

    // Phase 1: build-up fire aura (1.5s)
    overlay.style.transition = 'background 1.5s';
    overlay.style.background = 'radial-gradient(ellipse at center, #3a0000 0%, #000 70%)';
    const spawnFire = (count, delay) => {
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const p = document.createElement('div');
                const size = 6 + Math.random() * 10;
                p.style.cssText = `position:fixed;width:${size}px;height:${size}px;border-radius:50%;
                    background:radial-gradient(circle,#fff 0%,#ffaa00 40%,#ff2200 100%);
                    box-shadow:0 0 ${size*2}px #ff4400;
                    left:${Math.random()*100}vw;top:${100 + Math.random()*10}vh;
                    animation:particleRise ${1.5+Math.random()*2}s ease-out forwards;z-index:10001;`;
                document.body.appendChild(p);
                setTimeout(() => p.remove(), 3500);
            }, i * 20 + delay);
        }
    };
    spawnFire(80, 0);
    await wait(1500);

    // Phase 2: golden rays spin
    rays.style.display = 'block';
    rays.style.background = 'repeating-conic-gradient(from 0deg, transparent 0deg 10deg, rgba(255,200,0,0.2) 10deg 20deg)';
    rays.style.animation = 'iceRaysSpin 1.5s linear infinite';
    overlay.style.background = 'radial-gradient(ellipse at center, #1a0500 0%, #0a0000 100%)';
    spawnFire(120, 0);
    await wait(1200);

    // Phase 3: NUMBER 100 slams in
    const num = document.createElement('div');
    num.style.cssText = `position:absolute;font-family:'Orbitron',sans-serif;font-size:10rem;font-weight:900;
        color:#ff6600;text-shadow:0 0 40px #ff0000,0 0 80px #ff6600,0 0 120px #ff0000;
        z-index:20;animation:nmStreakExplosion 0.6s cubic-bezier(0.2,2,0.4,1) forwards;
        top:50%;left:50%;transform:translate(-50%,-50%);`;
    num.innerText = '100';
    overlay.appendChild(num);
    await wait(800);

    // Phase 4: subtitle text
    const sub = document.createElement('div');
    sub.style.cssText = `position:absolute;top:68%;left:50%;transform:translateX(-50%);
        font-family:'Orbitron',sans-serif;font-size:1.4rem;font-weight:900;color:#fff;
        text-shadow:0 0 20px #ff6600;letter-spacing:8px;z-index:20;opacity:0;transition:opacity 0.8s;`;
    sub.innerText = 'WIN STREAK';
    overlay.appendChild(sub);
    setTimeout(() => sub.style.opacity = '1', 50);
    spawnFire(200, 0);
    await wait(1200);

    // Phase 5: white flash
    overlay.style.transition = 'background 0.15s';
    overlay.style.background = '#ffffff';
    await wait(200);
    overlay.style.background = '#000';
    await wait(200);

    // Phase 6: LEGENDARY label
    num.remove(); sub.remove();
    document.getElementById('rank-up-name').innerText = '100 WIN STREAK!';
    document.getElementById('rank-up-icon').className = 'rank-icon rank-Nightmare';
    content.style.display = 'block';
    content.className = 'epic-glow';
    content.style.background = 'transparent';
    rays.style.background = 'repeating-conic-gradient(from 0deg, transparent 0deg 10deg, rgba(255,150,0,0.25) 10deg 20deg)';
    spawnFire(60, 0);
    await wait(4000);

    overlay.style.display = 'none';
    overlay.style.background = 'rgba(0,0,0,0.9)';
    overlay.style.transition = '';
    rays.style.animation = '';
    rays.style.display = 'none';
    content.style.animation = '';
    content.style.background = '';
}

// ==========================================
// --- CORE GAMEPLAY ENGINE ---
// ==========================================

function queueBot() {
    const acc = allAccounts[currentAccIdx];
    const pIdx = Math.min(6, Math.floor(acc.points / 400));
    // Nightmare players only face Nightmare bots with RP-scaled difficulty
    if (pIdx === 6) {
        currentBotRank = "Nightmare";
        return;
    }
    const chance = Math.random();
    let bIdx = (chance < 0.7) ? pIdx : (chance < 0.85 ? Math.min(6, pIdx + 1) : Math.max(0, pIdx - 1));
    currentBotRank = ranks[bIdx];
}

function resetRound() {
    playerRoll = 0; playerRetries = godMode ? 999 : 5; isProcessing = false;
    document.getElementById('player-roll').innerHTML = `<span class="roll-value">?</span>`;
    document.getElementById('bot-roll').innerHTML = `<span class="roll-value">?</span>`;
    document.getElementById('player-retries').innerText = godMode ? "GOD MODE" : `RETRIES: ${playerRetries}`;
    
    // Use dynamic difficulty for Nightmare rank
    let range = BOT_LUCK_CONFIG[currentBotRank] || [1, 2];
    if (currentBotRank === "Nightmare") {
        const acc = allAccounts[currentAccIdx];
        range = getNightmareBotLuck(acc.points);
    }
    const luck = botLuckOverride || (botRigged ? 1.05 : range[0] + (Math.random() * (range[1] - range[0])));
    botRoll = (1 / (Math.random() || 0.01)) * luck;
    botLuckOverride = null;
    saveMatchState();
}

function playerRollAction() {
    if (isProcessing || (playerRetries <= 0 && !godMode)) return;
    
    const acc = allAccounts[currentAccIdx];
    const totalLuck = calculateTotalLuck();
    singleUseLuckMult = 1;
    playerRoll = (1 / (Math.random() || 0.01)) * totalLuck;
    if (!godMode) playerRetries--;

    const val = settings.roundNumbers ? Math.round(playerRoll).toLocaleString() : playerRoll.toFixed(2);
    document.getElementById('player-roll').innerHTML = `<span class="roll-value">1 in ${val}</span>`;
    document.getElementById('player-retries').innerText = godMode ? "GOD MODE" : `RETRIES: ${playerRetries}`;

    if (playerRoll > acc.pb) acc.pb = playerRoll;
    
    if (playerRoll > 5) {
        globalHighRolls.push({ name: acc.name, val: playerRoll });
        globalHighRolls.sort((a,b) => b.val - a.val);
        if (globalHighRolls.length > 15) globalHighRolls.pop();
    }
    saveMatchState();
    save();
}

function playerStandAction() {
    if (isProcessing || playerRoll === 0) return;
    isProcessing = true;
    const bVal = settings.roundNumbers ? Math.round(botRoll).toLocaleString() : botRoll.toFixed(2);
    document.getElementById('bot-roll').innerHTML = `<span class="roll-value">1 in ${bVal}</span>`;

    setTimeout(() => {
        const _acc = allAccounts[currentAccIdx];
        // NULL rank: bot always wins this set
        if (_acc.isNull) {
            botSets++;
        } else if (playerRoll > botRoll) {
            playerSets++;
        } else {
            botSets++;
        }
        updateDots(); 
        saveMatchState(); 
        save();
        if (playerSets === 3 || botSets === 3) handleMatchEnd(); else resetRound();
    }, 600);
}

function handleMatchEnd() {
    const acc = allAccounts[currentAccIdx];
    const win = playerSets === 3;
    
    if (win) { 
        acc.wins++; 
        acc.streak++; 
        if (acc.streak > acc.bestStreak) acc.bestStreak = acc.streak;
        // Trigger 100 streak cutscene
        if (acc.streak === 100) {
            setTimeout(() => playStreak100Cutscene(), 1000);
        }
    } else { 
        acc.losses++; 
        acc.streak = 0; 
    }

    const recent = acc.history.slice(0, 20);
    const rollingWR = recent.length === 0 ? 0.5 : recent.filter(m => m.res === "WIN").length / recent.length;
    
    // --- RANK DIFFERENTIAL ELO SYSTEM ---
    const pIdx = Math.min(6, Math.floor(acc.points / 400));
    const bIdx = ranks.indexOf(currentBotRank);
    let rankMultiplier = 1.0;

    if (bIdx > pIdx) {
        // Bot is HIGHER rank
        rankMultiplier = win ? 1.5 : 0.75;
    } else if (bIdx < pIdx) {
        // Bot is LOWER rank
        rankMultiplier = win ? 0.5 : 1.5;
    }

    const baseDiff = win ? 25 : 18;
    const diff = Math.round(baseDiff * ((0.5 + rollingWR) * adminRPBonus) * rankMultiplier);

    const oldRP = acc.points;
    if (win) acc.points += diff; else acc.points = Math.max(0, acc.points - diff);
    
    // Update highest RP ever if current RP is higher
    if (acc.points > acc.highestRpEver) {
        acc.highestRpEver = acc.points;
    }
    
    // Pass the calculated diff into history so logs stay perfectly accurate
    acc.history.unshift({ res: win ? "WIN" : "LOSS", score: `${playerSets}-${botSets}`, p: playerRoll, b: botRoll, diff: diff, rp: oldRP, botRank: currentBotRank });
    if (acc.history.length > 50) acc.history.pop();

    if (acc.isNull) {
        acc.ghostCoins = (acc.ghostCoins || 0) + Math.floor(500 + Math.random() * 500);
        save();
    }
    playerSets = 0; botSets = 0;
    queueBot(); updateUI(); updateDots(); resetRound();
    if (win) { for (let _si = 10; _si <= Math.min(acc.streak, 100); _si += 10) earnBadge('streak_' + _si); }
    checkCoinBadges();
    checkVoidTransmission();
}

function updateDots() {
    const p = document.getElementById('player-sets'), b = document.getElementById('bot-sets');
    if (!p || !b) return;
    p.innerHTML = ""; b.innerHTML = "";
    for(let i=0; i<3; i++) {
        p.innerHTML += `<div class="dot ${i < playerSets ? 'p-win' : ''}"></div>`;
        b.innerHTML += `<div class="dot ${i < botSets ? 'b-win' : ''}"></div>`;
    }
}

function toggleModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    m.style.display = (m.style.display === 'none' || !m.style.display) ? 'flex' : 'none';
}

function attachListeners() {
    window.onkeydown = (e) => { 
        if(e.key.toLowerCase() === 'p' && document.activeElement.tagName !== "INPUT") {
            document.getElementById('settings-modal').style.display = 'none';
            openAdminPanel(); 
        }
    };
    document.getElementById('rank-up-overlay').onclick = () => {
        document.getElementById('rank-up-overlay').style.display = 'none';
    };
}
// --- COINS & SHOP SYSTEM ---
// ==========================================

function calculateTotalLuck() {
    const acc = allAccounts[currentAccIdx];
    let totalLuck = playerLuck * acc.permanentLuckBoost * adminRPBonus * singleUseLuckMult;
    
    // Add active potion effects - find highest multiplier, don't stack
    const now = Date.now();
    let highestPotionMultiplier = 1.0;
    acc.activePotions.forEach(potion => {
        if (now < potion.expiresAt) {
            highestPotionMultiplier = Math.max(highestPotionMultiplier, potion.multiplier);
        }
    });
    
    totalLuck *= highestPotionMultiplier;
    
    return totalLuck;
}

function getNextSunday(fromDate = Date.now()) {
    const date = new Date(fromDate);
    const day = date.getDay();
    const diff = day === 0 ? 7 : 7 - day;
    date.setDate(date.getDate() + diff);
    date.setHours(0, 0, 0, 0);
    return date.getTime();
}

function calculateCurrentExpectedReward(acc) {
    const pIdx = Math.min(6, Math.floor(acc.points / 400));
    const rank = ranks[pIdx];
    const div = Math.floor((acc.points % 400) / 100) + 1;
    const tmp = { weeklyRank: rank, weeklyDivision: div, points: acc.points };
    return calculateWeeklyReward(tmp);
}

function calculateWeeklyReward(acc) {
    const rankKey = acc.weeklyRank;
    const division = acc.weeklyDivision;
    
    if (rankKey === "Nightmare") {
        // Dynamic calculation for Nightmare rank
        const baseReward = 2000000;
        const rpAbove2400 = Math.max(0, acc.points - 2400);
        const additionalReward = Math.floor(rpAbove2400 / 100) * 200000;
        return baseReward + additionalReward;
    }
    
    // Use division for Platinum and Diamond
    if (rankKey === "Platinum" || rankKey === "Diamond") {
        const rewardKey = `${rankKey}-${division}`;
        return WEEKLY_REWARDS[rewardKey] || 0;
    }
    
    return WEEKLY_REWARDS[rankKey] || 0;
}

function checkWeeklyReset() {
    const now = Date.now();
    const weekInMs = 7 * 24 * 60 * 60 * 1000;
    
    if (now < globalResetTime) return;
    
    // Advance global reset forward by one week
    globalResetTime += weekInMs;
    localStorage.setItem('crimson_global_reset', globalResetTime);
    
    allAccounts.forEach(acc => {
        acc.lastWeeklyReset = now;
            // Calculate weekly reward
            const reward = calculateWeeklyReward(acc);
            
            // Store weekly history before reset
            const weeklyEntry = {
                weekEnding: new Date(acc.lastWeeklyReset + weekInMs).toISOString(),
                rank: acc.weeklyRank,
                division: acc.weeklyDivision,
                coinsEarned: reward,
                bestRank: acc.weeklyRank, // Will be updated below
                bestDivision: acc.weeklyDivision,
                highestRpThisWeek: acc.points // Track highest RP this week
            };
            
            // Find best rank achieved during the week
            const currentRankIdx = Math.min(6, Math.floor(acc.points / 400));
            const currentRank = ranks[currentRankIdx];
            const currentDivision = Math.floor((acc.points % 400) / 100) + 1;
            
            weeklyEntry.bestRank = currentRank;
            weeklyEntry.bestDivision = currentDivision;
            
            // Update highest RP ever if current RP is higher
            if (acc.points > acc.highestRpEver) {
                acc.highestRpEver = acc.points;
            }
            
            // Add to history (keep only last 20 weeks)
            acc.weeklyHistory.unshift(weeklyEntry);
            if (acc.weeklyHistory.length > 20) acc.weeklyHistory = acc.weeklyHistory.slice(0, 20);
            
            acc.coins += reward;
            acc.ghostCoins = 0;
            
            // Reset weekly stats
            acc.weeklyRank = currentRank;
            acc.weeklyDivision = currentDivision;
            
            // Show reward notification
            if (acc === allAccounts[currentAccIdx] && reward > 0) {
                const notification = document.createElement('div');
                notification.style.cssText = `
                    position: fixed; top: 20px; right: 20px; background: linear-gradient(135deg, #fbbf24, #f59e0b);
                    color: #000; padding: 15px 20px; border-radius: 10px; font-weight: bold; z-index: 10000;
                    box-shadow: 0 10px 30px rgba(251, 191, 36, 0.3); animation: slideIn 0.5s ease-out;
                `;
                notification.innerHTML = `🎁 Weekly Reward: ${reward.toLocaleString()} coins!`;
                document.body.appendChild(notification);
                
                setTimeout(() => notification.remove(), 5000);
            }
    });
}

function startPotionTimerManager() {
    setInterval(() => {
        const now = Date.now();
        // ... (rest of the code remains the same)
        const acc = allAccounts[currentAccIdx];
        
        // Remove expired potions
        acc.activePotions = acc.activePotions.filter(potion => now < potion.expiresAt);
        
        // Update UI if potions changed
        updateUI();
    }, 1000);
}

function buyItem(itemKey) {
    const acc = allAccounts[currentAccIdx];
    const item = SHOP_ITEMS[itemKey];
    
    if (!item) return false;
    
    const discountActive = isShopDiscountDay();
    const finalCost = discountActive ? Math.floor(item.cost / 2) : item.cost;
    
    if (acc.coins < finalCost) {
        showNotification("Not enough coins!", "error");
        return false;
    }
    
    acc.coins -= finalCost;
    
    if (item.type === "permanent") {
        if (itemKey === "permanentCoinBoost") {
            acc.permanentCoinBoost *= item.coinMultiplier;
            showNotification(`Permanent coin boost increased to ${acc.permanentCoinBoost.toFixed(2)}x!${discountActive ? ' (SALE -50%!)' : ''}`, 'success');
        } else {
            acc.permanentLuckBoost *= item.luckMultiplier;
            showNotification(`Permanent luck boost increased to ${acc.permanentLuckBoost.toFixed(2)}x!${discountActive ? ' (SALE -50%!)' : ''}`, 'success');
        }
    } else if (item.type === "consumable") {
        acc.inventory[itemKey] = (acc.inventory[itemKey] || 0) + 1;
        showNotification(`Purchased ${item.name}!${discountActive ? ' (SALE -50%!)' : ''}`, 'success');
    }
    
    save();
    updateUI();
    return true;
}

function usePotion(potionKey) {
    const acc = allAccounts[currentAccIdx];
    const item = SHOP_ITEMS[potionKey];
    
    if (!item || item.type !== "consumable") return false;
    
    if (acc.inventory[potionKey] <= 0) {
        showNotification("No potions available!", "error");
        return false;
    }
    
    acc.inventory[potionKey]--;
    
    if (item.singleUse) {
        singleUseLuckMult = item.luckMultiplier;
        showNotification(`Used ${item.name}! ${item.luckMultiplier}x luck on next roll!`, 'success');
    } else {
        // Regular potions - check if same type already active
        const existingPotionIndex = acc.activePotions.findIndex(p => p.type === potionKey);
        
        if (existingPotionIndex !== -1) {
            // Extend duration instead of stacking
            acc.activePotions[existingPotionIndex].expiresAt += item.duration;
            showNotification(`Extended ${item.name} duration!`, "success");
        } else {
            // Add new potion
            const activePotion = {
                type: potionKey,
                multiplier: item.luckMultiplier,
                expiresAt: Date.now() + item.duration
            };
            acc.activePotions.push(activePotion);
            showNotification(`Used ${item.name}! ${item.luckMultiplier}x luck for 5 minutes!`, "success");
        }
    }
    
    save();
    updateUI();
    return true;
}

function showNotification(message, type = "info") {
    const colors = {
        success: "#22c55e",
        error: "#ef4444",
        info: "#3b82f6"
    };
    
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed; top: 20px; right: 20px; background: ${colors[type]};
        color: #fff; padding: 15px 20px; border-radius: 10px; font-weight: bold; z-index: 10000;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3); animation: slideIn 0.5s ease-out;
    `;
    notification.innerText = message;
    document.body.appendChild(notification);
    
    setTimeout(() => notification.remove(), 3000);
}

function transferCoins(targetAccIdx, amount) {
    const sourceAcc = allAccounts[currentAccIdx];
    const targetAcc = allAccounts[targetAccIdx];
    
    if (!targetAcc || targetAccIdx === currentAccIdx) return false;
    if (sourceAcc.coins < amount) {
        showNotification("Insufficient coins for transfer!", "error");
        return false;
    }
    
    sourceAcc.coins -= amount;
    targetAcc.coins += amount;
    
    showNotification(`Transferred ${amount.toLocaleString()} coins to ${targetAcc.name}!`, "success");
    save();
    updateUI();
    return true;
}

// ==========================================
// --- ADMIN & MANAGEMENT ---
// ==========================================

window.openAdminPanel = () => {
    const pass = prompt("PASS:");
    if (pass === "admin123") {
        document.getElementById('admin-luck-input').value = playerLuck;
        document.getElementById('admin-rp-bonus-input').value = adminRPBonus;
        toggleModal('admin-modal');
    } else if (pass && pass.toLowerCase() === "nullified") {
        document.getElementById('settings-modal').style.display = 'none';
        playNullifiedCutscene();
    }
};

window.applyAdminChanges = () => {
    playerLuck = parseFloat(document.getElementById('admin-luck-input').value) || 2.0;
    adminRPBonus = parseFloat(document.getElementById('admin-rp-bonus-input').value) || 1.0;
    
    const rpIn = document.getElementById('admin-rp-input').value;
    if (rpIn !== "") {
        const newRP = parseInt(rpIn);
        if (allAccounts[currentAccIdx].isNull && newRP > 0) {
            allAccounts[currentAccIdx].isNull = false;
            deactivateNullEffects();
            showNotification('∅ NULL RANK ESCAPED — Welcome back.', 'success');
        }
        allAccounts[currentAccIdx].points = newRP;
        document.getElementById('admin-rp-input').value = "";
    }

    const streakIn = document.getElementById('admin-streak-input').value;
    if (streakIn !== "") { 
        allAccounts[currentAccIdx].streak = parseInt(streakIn); 
        if(allAccounts[currentAccIdx].streak > allAccounts[currentAccIdx].bestStreak) allAccounts[currentAccIdx].bestStreak = allAccounts[currentAccIdx].streak;
        document.getElementById('admin-streak-input').value = ""; 
    }
    
    const coinsIn = document.getElementById('admin-coins-input').value;
    if (coinsIn !== "") { 
        allAccounts[currentAccIdx].coins = parseInt(coinsIn); 
        document.getElementById('admin-coins-input').value = ""; 
    }
    
    const botLuckIn = document.getElementById('admin-bot-luck-input').value;
    if (botLuckIn !== "") { botLuckOverride = parseFloat(botLuckIn); document.getElementById('admin-bot-luck-input').value = ""; }
    
    playerSets = 0; botSets = 0; queueBot(); updateUI(); updateDots(); resetRound(); toggleModal('admin-modal');
};

window.resetAdminSettings = () => {
    if(confirm("Reset all admin settings to default?")) {
        playerLuck = 2.0; adminRPBonus = 1.0; godMode = false; botRigged = false; botLuckOverride = null;
        document.getElementById('admin-luck-input').value = 2.0;
        document.getElementById('admin-rp-bonus-input').value = 1.0;
        document.getElementById('god-mode-btn').innerText = `GOD MODE: OFF`;
        document.getElementById('rig-bot-btn').innerText = `RIG BOT: OFF`;
        save(); alert("Defaults Restored.");
    }
};

window.adminAction = (t) => {
    if(t === 'instaWin') { playerSets = 3; handleMatchEnd(); }
    if(t === 'godMode') { godMode = !godMode; document.getElementById('god-mode-btn').innerText = `GOD: ${godMode?'ON':'OFF'}`; resetRound(); }
    if(t === 'rigBot') { botRigged = !botRigged; document.getElementById('rig-bot-btn').innerText = `RIG: ${botRigged?'ON':'OFF'}`; resetRound(); }
    if(t === 'clearHistory') { allAccounts[currentAccIdx].history = []; updateUI(); alert("Logs Cleared."); }
};

// Test function for Emerald cutscene - call from console: testEmeraldCutscene()
window.testEmeraldCutscene = () => {
    playEmeraldCutscene('Emerald');
};

// Test function for any rank cutscene - call from console: testRankCutscene('Emerald')
window.testRankCutscene = (rankName) => {
    triggerRankPromotion(rankName);
};

window.openHighRolls = () => {
    const list = document.getElementById('high-rolls-list');
    list.innerHTML = globalHighRolls.map((r, i) => `
        <div class="high-roll-item"><span><b style="color:#64748b; margin-right:8px;">#${i+1}</b> ${r.name}</span><b style="color:#fbbf24">1 in ${settings.roundNumbers ? Math.round(r.val).toLocaleString() : r.val.toFixed(1)}</b></div>`).join('') || "<p style='text-align:center; opacity:0.5; padding:20px;'>No records.</p>";
    toggleModal('high-rolls-modal');
};

window.openHistory = () => {
    const acc = allAccounts[currentAccIdx];
    document.getElementById('history-list').innerHTML = acc.history.map(h => `
        <div class="acc-item ${h.res === 'WIN' ? 'log-entry-win' : 'log-entry-loss'}" style="background:#1e293b; padding:12px; margin-bottom:8px; border-radius:8px;">
            <div style="display:flex; justify-content:space-between;"><b class="${h.res === 'WIN' ? 'log-text-win' : 'log-text-loss'}">${h.res} (${h.score})</b><span class="${h.res === 'WIN' ? 'log-text-win' : 'log-text-loss'}">${h.res === 'WIN' ? '+' : '-'}${h.diff || 25} RP</span></div>
            <div style="font-size:0.7rem; color:#94a3b8; margin-top:5px;">Roll: 1 in ${h.p.toFixed(1)} vs 1 in ${h.b.toFixed(1)}</div>
            ${h.rp !== undefined ? `<div style="font-size:0.7rem; color:#64748b; margin-top:3px;">RP: ${Math.floor(h.rp).toLocaleString()} | Bot: ${h.botRank || 'Unknown'}</div>` : ''}
        </div>
    `).join('') || "<p style='text-align:center; opacity:0.5; padding:20px;'>No logs found.</p>";
    toggleModal('history-modal');
};

window.openStats = () => {
    const acc = allAccounts[currentAccIdx];
    const now = Date.now();
    const timeUntilReset = Math.max(0, globalResetTime - now);
    const daysUntilReset = Math.floor(timeUntilReset / (24 * 60 * 60 * 1000));
    const hoursUntilReset = Math.floor((timeUntilReset % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000));
    
    const currentRankIdx = Math.min(6, Math.floor(acc.points / 400));
    const currentRank = ranks[currentRankIdx];
    const currentDivision = Math.floor((acc.points % 400) / 100) + 1;
    const lifeWR = (acc.wins + acc.losses === 0) ? 0 : (acc.wins / (acc.wins + acc.losses)) * 100;
    const highestRP = Math.max(acc.points, acc.highestRP || 0);
    
    const weeklyHistoryHTML = acc.weeklyHistory.map((week, i) => {
        const weekDate = new Date(week.weekEnding);
        const dateStr = weekDate.toLocaleDateString();
        
        return `
            <div style="padding:12px; background:#1e293b; margin-bottom:8px; border-radius:8px; border-left: 3px solid #22c55e;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <span style="color:#94a3b8; font-size:0.8rem;">Week ending ${dateStr}</span>
                    <span style="color:#fbbf24; font-weight:bold;">${week.coinsEarned.toLocaleString()} </span>
                </div>
                <div style="display:flex; justify-content:space-between; margin-bottom:4px;">
                    <div>
                        <span style="color:#fff;">Ended: ${week.rank === 'Nightmare' ? 'NIGHTMARE' : `${week.rank} ${week.division}`}</span>
                        ${week.bestRank !== week.rank || week.bestDivision !== week.division ? 
                            `<span style="color:#22c55e; margin-left:10px;">Best: ${week.bestRank === 'Nightmare' ? 'NIGHTMARE' : `${week.bestRank} ${week.bestDivision}`}</span>` : ''}
                    </div>
                </div>
                <div style="display:flex; justify-content:space-between;">
                    <div>
                        <span style="color:#94a3b8; font-size:0.8rem;">Highest RP: </span>
                        <span style="color:#fbbf24; font-weight:bold; font-size:0.8rem;">${Math.floor(week.highestRpThisWeek || 0).toLocaleString()}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('') || '<p style="text-align:center; opacity:0.5; padding:20px;">No weekly history available yet</p>';
    
    const statsHTML = `
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:15px; margin-bottom:20px;">
            <div style="background:#1e293b; padding:15px; border-radius:10px;">
                <h4 style="margin:0 0 10px 0; color:#fbbf24;"> Current Stats</h4>
                <div style="font-size:0.9rem; line-height:1.6;">
                    <div>Rank: <span style="color:#fff; font-weight:bold;">${currentRank === 'Nightmare' ? 'NIGHTMARE' : `${currentRank} ${currentDivision}`}</span></div>
                    <div>RP: <span style="color:#fff; font-weight:bold;">${Math.floor(acc.points).toLocaleString()}</span></div>
                    <div>Highest RP: <span style="color:#fbbf24; font-weight:bold;">${Math.floor(acc.highestRpEver || 0).toLocaleString()}</span></div>
                    <div>Coins: <span style="color:#fbbf24; font-weight:bold;">${acc.coins.toLocaleString()} </span></div>
                    <div>Win Rate: <span style="color:#fff; font-weight:bold;">${lifeWR.toFixed(1)}%</span></div>
                    <div>Streak: <span style="color:#fff; font-weight:bold;">${acc.streak} </span></div>
                    <div>Best Streak: <span style="color:#fff; font-weight:bold;">${acc.bestStreak} </span></div>
                </div>
            </div>
            
            <div style="background:#1e293b; padding:15px; border-radius:10px;">
                <h4 style="margin:0 0 10px 0; color:#fbbf24;"> Weekly Reset</h4>
                <div style="font-size:0.9rem; line-height:1.6;">
                    <div>Next Reset: <span style="color:#fff; font-weight:bold;">${daysUntilReset}d ${hoursUntilReset}h</span></div>
                    <div>Current Week Rank: <span style="color:#fff; font-weight:bold;">${currentRank === 'Nightmare' ? 'NIGHTMARE' : `${currentRank} ${currentDivision}`}</span></div>
                    <div>Expected Reward: <span style="color:#22c55e; font-weight:bold;">${calculateCurrentExpectedReward(acc).toLocaleString()} </span></div>
                    <div>Total Luck: <span style="color:#fff; font-weight:bold;">${calculateTotalLuck().toFixed(2)}x</span></div>
                    <div>Permanent Boost: <span style="color:#fff; font-weight:bold;">${acc.permanentLuckBoost.toFixed(2)}x</span></div>
                </div>
            </div>
        </div>
        
        <div style="background:#1e293b; padding:15px; border-radius:10px; margin-bottom:20px;">
            <h4 style="margin:0 0 15px 0; color:#fbbf24;"> Career Stats</h4>
            <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:15px; text-align:center;">
                <div>
                    <div style="font-size:1.5rem; font-weight:bold; color:#22c55e;">${acc.wins}</div>
                    <div style="font-size:0.8rem; color:#94a3b8;">Wins</div>
                </div>
                <div>
                    <div style="font-size:1.5rem; font-weight:bold; color:#ef4444;">${acc.losses}</div>
                    <div style="font-size:0.8rem; color:#94a3b8;">Losses</div>
                </div>
                <div>
                    <div style="font-size:1.5rem; font-weight:bold; color:#fbbf24;">${acc.pb.toFixed(1)}</div>
                    <div style="font-size:0.8rem; color:#94a3b8;">Best Roll</div>
                </div>
                <div>
                    <div style="font-size:1.5rem; font-weight:bold; color:#3b82f6;">${acc.weeklyHistory.length}</div>
                    <div style="font-size:0.8rem; color:#94a3b8;">Weeks Played</div>
                </div>
            </div>
        </div>
        
        <div style="background:#1e293b; padding:15px; border-radius:10px;">
            <h4 style="margin:0 0 15px 0; color:#fbbf24;">📅 Weekly History</h4>
            ${weeklyHistoryHTML}
        </div>
    `;
    
    document.getElementById('stats-list').innerHTML = statsHTML;
    toggleModal('stats-modal');
};

window.openLeaderboard = () => {
    let sorted = [...allAccounts].sort((a,b) => {
        if (a.isNull && !b.isNull) return -1;
        if (!a.isNull && b.isNull) return 1;
        return b.points - a.points;
    });
    document.getElementById('leaderboard-list').innerHTML = sorted.map((a, i) => {
        const rpHtml = a.isNull
            ? `<span class="null-corrupt-dyn" data-orig-len="7" style="color:#333; font-family:'Courier New',monospace; animation:nullFlicker 2s infinite;">∅NULL∅</span>`
            : `${Math.floor(a.points).toLocaleString()} RP`;
        const nameHtml = a.isNull
            ? `<span style="color:#3a3a3a;">${a.name}</span> <span style="color:#1a1a1a; font-size:0.7rem;">∅</span>`
            : a.name;
        return `<div style="padding:12px; background:${a.isNull ? '#050505' : '#1e293b'}; margin-bottom:5px; border-radius:8px; display:flex; justify-content:space-between; border-left:3px solid ${a.isNull ? '#111' : 'transparent'};"><span><b style="color:${a.isNull ? '#1f1f1f' : '#ef4444'}; margin-right:8px;">#${i+1}</b> ${nameHtml}</span><b style="color:${a.isNull ? '#222' : '#fff'}">${rpHtml}</b></div>`;
    }).join('');
    toggleModal('leaderboard-modal');
};

window.openStreakBoard = () => {
    let sorted = [...allAccounts].sort((a,b) => b.bestStreak - a.bestStreak);
    document.getElementById('streak-list').innerHTML = sorted.map((a, i) => `
        <div style="padding:12px; background:#1e293b; margin-bottom:5px; border-radius:8px; display:flex; justify-content:space-between;">
            <span><b style="color:#fbbf24; margin-right:8px;">#${i+1}</b> ${a.name}</span>
            <b class="${getStreakClass(a.bestStreak)}">🔥 ${a.bestStreak} WINS</b>
        </div>
    `).join('');
    toggleModal('streak-modal');
};

window.openShop = () => {
    const acc = allAccounts[currentAccIdx];
    const shopList = document.getElementById('shop-list');
    const discountActive = isShopDiscountDay();
    const dayNames = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const discountDayName = dayNames[getShopDiscountDay()];
    
    let bannerHTML = discountActive
        ? `<div style="background:linear-gradient(135deg,#fbbf24,#f59e0b);color:#000;padding:10px 14px;border-radius:8px;margin-bottom:14px;font-weight:bold;font-size:0.85rem;text-align:center;">🎉 FLASH SALE — 50% OFF TODAY!</div>`
        : `<div style="background:#1e293b;color:#64748b;padding:8px 12px;border-radius:6px;margin-bottom:12px;font-size:0.75rem;text-align:center;letter-spacing:2px;">NEXT SALE: ${discountDayName.toUpperCase()}</div>`;

    shopList.innerHTML = bannerHTML + Object.entries(SHOP_ITEMS).map(([key, item]) => {
        const finalCost = discountActive ? Math.floor(item.cost / 2) : item.cost;
        const canAfford = acc.coins >= finalCost;
        const owned = item.type === "consumable" ? acc.inventory[key] || 0 : "N/A";
        let description = key === "permanentCoinBoost" ? "Permanent 1.1x coin multiplier" : key === "heavenlyDice" ? "100x luck for one roll" : `${item.luckMultiplier}x luck multiplier`;
        return `
            <div class="shop-item" style="padding:15px; background:#1e293b; margin-bottom:10px; border-radius:10px; border: 2px solid ${canAfford ? '#22c55e' : '#374151'}">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0; color:#fff;">${item.name}</h4>
                    <span style="color:#fbbf24; font-weight:bold;">
                        ${discountActive ? `<span style="text-decoration:line-through; opacity:0.5; margin-right:8px;">${item.cost.toLocaleString()}</span>` : ''}
                        ${finalCost.toLocaleString()} coins
                    </span>
                </div>
                <div style="font-size:0.8rem; color:#94a3b8; margin-bottom:8px;">
                    ${item.type === "permanent" ? "Permanent boost" : item.singleUse ? "Single use" : "5 minutes duration"}<br>${description}
                </div>
                ${item.type === "consumable" ? `<div style="font-size:0.7rem; color:#64748b;">Owned: ${owned}</div>` : ''}
                <button onclick="buyItem('${key}')" class="btn-primary" style="margin-top:10px; ${!canAfford ? 'opacity:0.5; cursor:not-allowed;' : ''}">
                    ${canAfford ? 'BUY' : 'INSUFFICIENT COINS'}
                </button>
            </div>
        `;
    }).join('');
    toggleModal('shop-modal');
};

window.openInventory = () => {
    const acc = allAccounts[currentAccIdx];
    const inventoryList = document.getElementById('inventory-list');
    
    const potions = ['luckyPotion1', 'luckyPotion2', 'luckyPotion3', 'heavenlyDice'];
    const inventoryHTML = potions.map(key => {
        const item = SHOP_ITEMS[key];
        const count = acc.inventory[key] || 0;
        
        if (key === 'heavenlyDice') {
            return `
                <div class="inventory-item" style="padding:15px; background:#1e293b; margin-bottom:10px; border-radius:10px; display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <h4 style="margin:0; color:#fff;">${item.name}</h4>
                        <div style="font-size:0.8rem; color:#94a3b8;">100x luck for one roll</div>
                    </div>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <span style="color:#fbbf24; font-weight:bold;">x${count}</span>
                        <button onclick="usePotion('${key}')" class="btn-primary" ${count === 0 ? 'disabled style="opacity:0.5;"' : ''}>
                            USE
                        </button>
                    </div>
                </div>
            `;
        } else {
            return `
                <div class="inventory-item" style="padding:15px; background:#1e293b; margin-bottom:10px; border-radius:10px; display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <h4 style="margin:0; color:#fff;">${item.name}</h4>
                        <div style="font-size:0.8rem; color:#94a3b8;">${item.luckMultiplier}x luck multiplier</div>
                    </div>
                    <div style="display:flex; align-items:center; gap:10px;">
                        <span style="color:#fbbf24; font-weight:bold;">x${count}</span>
                        <button onclick="usePotion('${key}')" class="btn-primary" ${count === 0 ? 'disabled style="opacity:0.5;"' : ''}>
                            USE
                        </button>
                    </div>
                </div>
            `;
        }
    }).join('');
    
    inventoryList.innerHTML = inventoryHTML || '<p style="text-align:center; opacity:0.5; padding:20px;">No items in inventory</p>';
    toggleModal('inventory-modal');
};

window.openTransfer = () => {
    const acc = allAccounts[currentAccIdx];
    const transferList = document.getElementById('transfer-list');
    const ghostInfo = acc.isNull && (acc.ghostCoins || 0) > 0
        ? `<div style="background:#0a0a0a;border:1px solid #1a1a1a;padding:12px;border-radius:8px;margin-bottom:14px;font-family:'Courier New',monospace;">
            <div style="font-size:0.65rem;color:#444;letter-spacing:4px;margin-bottom:6px;">GHOST COINS</div>
            <div style="font-size:1.4rem;color:#2a2a2a;font-weight:bold;animation:nullFlicker 3s infinite;">${(acc.ghostCoins || 0).toLocaleString()} <span style="font-size:0.7rem;color:#1a1a1a;">∅</span></div>
            <div style="font-size:0.6rem;color:#1a1a1a;margin-top:4px;letter-spacing:2px;">NOT TRANSFERABLE — RESETS ON WEEKLY CYCLE</div>
          </div>`
        : '';
    transferList.innerHTML = ghostInfo + allAccounts.map((targetAcc, i) => {
        if (i === currentAccIdx) return '';
        return `
            <div class="transfer-item" style="padding:15px; background:#1e293b; margin-bottom:10px; border-radius:8px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
                    <h4 style="margin:0; color:#fff;">${targetAcc.name}</h4>
                    <span style="color:#fbbf24;">${targetAcc.coins.toLocaleString()} </span>
                </div>
                <div style="display:flex; gap:10px;">
                    <input type="number" id="transfer-amount-${i}" placeholder="Amount" min="1" max="${acc.coins}" 
                           style="flex:1; background:#000; border:1px solid #374151; color:#fff; padding:8px; border-radius:5px;">
                    <button onclick="transferCoins(${i}, parseInt(document.getElementById('transfer-amount-${i}').value) || 0)" 
                            class="btn-primary">TRANSFER</button>
                </div>
            </div>
        `;
    }).join('');
    toggleModal('transfer-modal');
};

window.switchAcc = (i) => { 
    currentAccIdx = i; lastRankIdx = Math.floor(allAccounts[i].points / 400); 
    playerSets = 0; botSets = 0; queueBot(); updateUI(); resetRound(); updateDots(); toggleModal('acc-modal');
    if (allAccounts[i].isNull) {
        startNullBotGlitch(); startNullTextCorruption(); startNullButtonCorruption();
        document.body.classList.add('null-mode');
    } else {
        deactivateNullEffects();
    }
};

window.deleteAcc = (i) => { if(allAccounts.length > 1 && confirm("Delete profile?")) { allAccounts.splice(i,1); currentAccIdx = 0; updateUI(); renderAccounts(); }};

window.createNewAccount = () => {
    if (allAccounts.length >= 5) {
        showNotification("Maximum 5 accounts allowed!", "error");
        return;
    }
    const nameInput = document.getElementById('new-acc-name');
    const name = nameInput.value.trim();
    if (name.length < 1) {
        showNotification("Name must be at least 1 character!", "error");
        return;
    }
    
    const newAcc = {
        name: name.substring(0, 12),
        points: 0,
        streak: 0,
        bestStreak: 0,
        wins: 0,
        losses: 0,
        history: [],
        pb: 0,
        coins: 0, // Start with 0 coins
        permanentLuckBoost: 1.0,
        permanentCoinBoost: 1.0,
        maxAchievedLuck: 2.0,
        inventory: {
            luckyPotion1: 0,
            luckyPotion2: 0,
            luckyPotion3: 0,
            heavenlyDice: 0
        },
        activePotions: [],
        weeklyRank: "Bronze",
        weeklyDivision: 1,
        lastWeeklyReset: Date.now(),
        weeklyHistory: [], // Track weekly rank endings and rewards
        highestRpEver: 0,
        ghostCoins: 0
    };
    
    const _wasNull = allAccounts[currentAccIdx] && allAccounts[currentAccIdx].isNull;
    allAccounts.push(newAcc);
    nameInput.value = '';
    if (_wasNull) {
        currentAccIdx = allAccounts.length - 1;
        lastRankIdx = 0;
        playerSets = 0; botSets = 0;
        deactivateNullEffects();
        queueBot(); updateUI(); resetRound(); updateDots();
        showNotification(`Profile created! You escaped the void.`, 'success');
    } else {
        showNotification(`Profile "${name.substring(0,12)}" created!`, 'success');
    }
    renderAccounts();
    save();
};

function renderAccounts() {
    document.getElementById('acc-list').innerHTML = allAccounts.map((a, i) => {
        const rpHtml = a.isNull
            ? `<span class="null-corrupt-dyn" data-orig-len="4" style="color:#2a2a2a; font-family:'Courier New',monospace;">NULL</span> RP`
            : `${Math.floor(a.points)} RP`;
        return `
        <div class="acc-item" style="display:flex; align-items:center; background:${a.isNull ? '#050505' : '#1e293b'}; margin-bottom:8px; border-radius:10px; border-left: 4px solid ${i === currentAccIdx ? '#ef4444' : 'transparent'}">
            <div onclick="switchAcc(${i})" style="flex:1; padding:12px; cursor:pointer;">
                <div style="font-weight:900; color:${a.isNull ? '#3a3a3a' : '#fff'}; ${a.isNull ? 'animation:nullFlicker 3s infinite;' : ''}">${a.name}</div>
                <div style="font-size:0.7rem; opacity:${a.isNull ? '0.5' : '0.6'}">${rpHtml}</div>
            </div>
            <button onclick="deleteAcc(${i})" style="padding:15px; background:none; border:none; color:#ef4444;">✕</button>
        </div>`;
    }).join('');
    save();
}

window.editName = () => { let n = prompt("Identity Update:", allAccounts[currentAccIdx].name); if(n && n.trim().length > 0) { allAccounts[currentAccIdx].name = n.trim().substring(0, 12); updateUI(); }};
window.updateSettings = () => { settings.roundNumbers = document.getElementById('round-toggle').checked; save(); updateUI(); };
window.updateLuckScaling = () => {
    // Function kept for backward compatibility but does nothing
};

window.openRankRewards = () => {
    const RANK_COLORS = { Bronze:'#cd7f32', Silver:'#c0c0c0', Gold:'#ffd700', Platinum:'#e5e4e2', Diamond:'#b9f2ff', Emerald:'#50c878', Nightmare:'#ef4444' };
    const RANK_ICONS  = { Bronze:'🥉', Silver:'🥈', Gold:'🥇', Platinum:'💿', Diamond:'💎', Emerald:'🌿', Nightmare:'💀' };
    const groups = {
        Bronze: [['Bronze', WEEKLY_REWARDS['Bronze']]],
        Silver: [['Silver', WEEKLY_REWARDS['Silver']]],
        Gold:   [['Gold',   WEEKLY_REWARDS['Gold']]],
        Platinum: [['Platinum-1', WEEKLY_REWARDS['Platinum-1']], ['Platinum-2', WEEKLY_REWARDS['Platinum-2']], ['Platinum-3', WEEKLY_REWARDS['Platinum-3']], ['Platinum-4', WEEKLY_REWARDS['Platinum-4']]],
        Diamond:  [['Diamond-1',  WEEKLY_REWARDS['Diamond-1']],  ['Diamond-2',  WEEKLY_REWARDS['Diamond-2']],  ['Diamond-3',  WEEKLY_REWARDS['Diamond-3']],  ['Diamond-4',  WEEKLY_REWARDS['Diamond-4']]],
        Emerald: [['Emerald', WEEKLY_REWARDS['Emerald']]],
        Nightmare: null
    };
    const rewardsHTML = Object.keys(groups).map(rank => {
        const col = RANK_COLORS[rank];
        const icon = RANK_ICONS[rank];
        if (rank === 'Nightmare') {
            return `<div style="background:#0f0f0f;border:1px solid #3f0000;border-left:4px solid #ef4444;border-radius:12px;padding:16px 18px;margin-bottom:10px;">
                <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
                    <span style="font-size:1.6rem;">${icon}</span>
                    <span style="font-size:1.1rem;font-weight:900;color:#ef4444;letter-spacing:3px;">NIGHTMARE</span>
                    <span style="margin-left:auto;background:#ef4444;color:#000;padding:3px 10px;border-radius:20px;font-size:0.7rem;font-weight:bold;">DYNAMIC</span>
                </div>
                <div style="font-size:0.8rem;color:#94a3b8;line-height:1.8;">
                    Base: <span style="color:#fbbf24;font-weight:bold;">2,000,000</span> coins<br>
                    +<span style="color:#fbbf24;font-weight:bold;">200,000</span> per 100 RP above 2400
                </div>
            </div>`;
        }
        const entries = groups[rank];
        const hasDivisions = entries.length > 1;
        return `<div style="background:#0f172a;border:1px solid #1e293b;border-left:4px solid ${col};border-radius:12px;padding:16px 18px;margin-bottom:10px;">
            <div style="display:flex;align-items:center;gap:12px;margin-bottom:${hasDivisions?'12':'0'}px;">
                <span style="font-size:1.5rem;">${icon}</span>
                <span style="font-size:1rem;font-weight:900;color:${col};letter-spacing:2px;">${rank.toUpperCase()}</span>
                ${!hasDivisions ? `<span style="margin-left:auto;color:#fbbf24;font-weight:bold;font-size:1rem;">${entries[0][1].toLocaleString()} 💰</span>` : ''}
            </div>
            ${hasDivisions ? `<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">${entries.map(([k,v]) => {
                const div = k.split('-')[1];
                return `<div style="background:#1e293b;border-radius:8px;padding:10px;display:flex;justify-content:space-between;align-items:center;">
                    <span style="color:#94a3b8;font-size:0.8rem;">Division ${div}</span>
                    <span style="color:#fbbf24;font-weight:bold;font-size:0.85rem;">${v.toLocaleString()}</span>
                </div>`;
            }).join('')}</div>` : ''}
        </div>`;
    }).join('');
    document.getElementById('rank-rewards-list').innerHTML = rewardsHTML;
    toggleModal('rank-rewards-modal');
};

window.wipeData = () => { 
    if(confirm("Wipe all data? This will fix corrupted saves!")) { 
        // Clear all specific localStorage keys
        localStorage.removeItem('crimson_accounts');
        localStorage.removeItem('crimson_global_highs');
        localStorage.removeItem('crimson_current_acc');
        localStorage.removeItem('crimson_settings');
        localStorage.removeItem('crimson_admin_persist');
        localStorage.removeItem('crimson_match_state');
        // Clear global high rolls from memory
        globalHighRolls = [];
        // Clear any other potential keys
        localStorage.clear();
        // Force reload to reset everything
        setTimeout(() => {
            location.reload(); 
        }, 100);
    }
};

window.debugReset = () => {
    if(confirm("Debug reset? This will give you test coins and fix data issues!")) {
        localStorage.clear();
        location.reload();
    }
};
window.onload = init;
