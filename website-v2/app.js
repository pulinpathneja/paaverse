// ========================================
// PAAVerse — Micro-SaaS Marketplace Engine
// ========================================

// UNIVERSES is loaded from registry.json at init, with inline fallback
let UNIVERSES = [];

const RECIPES = [
    {
        id: 'ecom-stack',
        name: 'E-commerce Intelligence Stack',
        desc: 'Full competitive intelligence across Blinkit, Zepto, Swiggy Instamart, and Flipkart. Price monitoring, inventory tracking, cross-platform analytics.',
        products: ['ecom-1', 'ecom-2', 'ecom-3'],
        individual: '₹23K/mo',
        bundled: '₹20K/mo',
        save: '15%',
    },
    {
        id: 'trading-pipeline',
        name: 'Algorithmic Trading Pipeline',
        desc: 'End-to-end trading: signal detection → order execution → prediction markets → multi-agent competition. All integrated with Zerodha.',
        products: ['fin-1', 'fin-4', 'fin-3', 'fin-2'],
        individual: '₹41K/mo',
        bundled: '₹35K/mo',
        save: '20%',
    },
    {
        id: 'content-factory',
        name: 'Content Factory',
        desc: 'AI comedy shows, thriller video series, and sports analytics videos — all auto-generated and published to YouTube.',
        products: ['con-1', 'con-2', 'con-3'],
        individual: '₹8.5K/mo',
        bundled: '₹7K/mo',
        save: '18%',
    },
    {
        id: 'growth-engine',
        name: 'Growth Engine',
        desc: 'Instagram DM automation paired with Reddit market research. Find opportunities, then convert them automatically.',
        products: ['mkt-1', 'inf-1'],
        individual: '₹9K/mo',
        bundled: '₹8K/mo',
        save: '11%',
    },
];

const CHANNEL_META = {
    api:       { label: 'API',       icon: '{ }' },
    webhook:   { label: 'Webhook',   icon: '↗' },
    slack:     { label: 'Slack',     icon: '#' },
    whatsapp:  { label: 'WhatsApp',  icon: '✆' },
    email:     { label: 'Email',     icon: '@' },
    dashboard: { label: 'Dashboard', icon: '▦' },
};

// ============ STATE ============
let currentAgent = null;
let activeFilter = 'all';
let chatHistory = {};

// ============ HELPERS ============
function getAllAgents() {
    const agents = [];
    UNIVERSES.forEach(u => u.agents.forEach(a => agents.push({ ...a, universe: u })));
    return agents;
}

function findAgent(aid) {
    return getAllAgents().find(a => a.id === aid);
}

// ============ REGISTRY LOADER ============
async function loadRegistry() {
    try {
        const resp = await fetch('registry.json');
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const registry = await resp.json();
        if (registry.domains && registry.domains.length > 0) {
            UNIVERSES = registry.domains;
            return;
        }
    } catch (e) {
        console.warn('Failed to load registry.json, using inline fallback:', e.message);
    }
    // Inline fallback — keeps the site working even without registry.json
    UNIVERSES = [
        { id: 'finance', name: 'Finance', agents: [
            { id: 'fin-1', name: 'AlgoTrader', title: 'Algorithmic Trading', status: 'live', stack: ['Python', 'Flask', 'Breeze API', 'WebSocket'], channels: ['api', 'webhook', 'slack', 'dashboard'], personality: 'I detect patterns in live market data — doji candles, hammer patterns, EMA crossovers — and execute trades before you blink.', skills: ['Pattern Detection', 'Heikin-Ashi Analysis', 'EMA Crossovers'], tasksDone: 4200, rating: '4.8', price: '\u20b98K/mo', greetings: ['Markets are open. What patterns should I track?', 'Breeze API connected. What\'s the strategy?'] },
            { id: 'fin-2', name: 'StockRace', title: 'Multi-Agent Trading Arena', status: 'live', stack: ['Go', 'Python', 'GPT-4', 'Claude', 'Gemini'], channels: ['api', 'dashboard'], personality: 'I run a trading competition between 5 AI agents — each powered by different LLMs. Live leaderboard, real market data.', skills: ['Multi-Agent Competition', 'Strategy Backtesting', 'Live Leaderboard'], tasksDone: 1800, rating: '4.9', price: '\u20b912K/mo', greetings: ['5 AI traders. 5 strategies. 1 winner. Ready to watch?', 'GPT-4, Claude, and Gemini competing live.'] },
            { id: 'fin-3', name: 'BetPredict', title: 'Prediction Market Engine', status: 'beta', stack: ['TypeScript', 'React', 'Socket.io', 'Coinbase API'], channels: ['api', 'whatsapp', 'webhook', 'dashboard'], personality: 'I watch BTC-USD feeds in real-time, compute Heikin-Ashi candles, EMA, VWAP, and emit prediction signals.', skills: ['BTC Price Tracking', 'Technical Indicators', 'Signal Generation'], tasksDone: 2400, rating: '4.7', price: '\u20b96K/mo', greetings: ['BTC feed is live. Want my analysis?', 'My backtest accuracy is 73%.'] },
            { id: 'fin-4', name: 'TradePlatform', title: 'Retail Trading Platform', status: 'live', stack: ['Go', 'PostgreSQL', 'TimescaleDB', 'Redis', 'Zerodha'], channels: ['api', 'dashboard'], personality: 'Full-featured trading platform integrated with Zerodha. Real-time WebSocket market data, order execution, portfolio tracking.', skills: ['Zerodha Integration', 'Order Execution', 'Portfolio Tracking'], tasksDone: 6200, rating: '4.8', price: '\u20b915K/mo', greetings: ['Connected to Zerodha. What would you like to trade?', 'Orders, positions, analytics \u2014 all in one place.'] },
        ]},
        { id: 'content', name: 'Content', agents: [
            { id: 'con-1', name: 'Meme Panchayat', title: 'AI Comedy Show Engine', status: 'live', stack: ['React', 'TypeScript', 'Gemini API', 'Deepgram', 'Hume AI'], channels: ['api', 'dashboard'], personality: '5 Hinglish-speaking characters roast memes with unique voices via Hume AI and Deepgram TTS.', skills: ['Meme Analysis', 'Multi-voice TTS', 'Hinglish Banter'], tasksDone: 3100, rating: '4.9', price: '\u20b95K/mo', greetings: ['Got a meme? My 5 characters are ready to roast!', 'Hinglish comedy on demand.'] },
            { id: 'con-2', name: 'DramaSeries', title: 'AI Thriller Video Generator', status: 'beta', stack: ['Python', 'ElevenLabs', 'DALL-E 3', 'MoviePy'], channels: ['api', 'email', 'dashboard'], personality: 'I create YouTube thriller episodes autonomously. Story \u2192 comic panels \u2192 narration \u2192 video.', skills: ['Story Generation', 'AI Image Creation', 'Voice Narration'], tasksDone: 890, rating: '4.6', price: '\u20b9500/ep', greetings: ['Give me a theme and I\'ll create a full thriller episode.', 'Story \u2192 images \u2192 voice \u2192 video.'] },
            { id: 'con-3', name: 'CricketStats', title: 'Sports Analytics Videos', status: 'live', stack: ['Python', 'Pandas', 'Pillow', 'MoviePy', 'YouTube API'], channels: ['api', 'email', 'dashboard'], personality: 'I scrape ESPN Cricinfo, aggregate batting data, create animated leaderboard graphics, render HD videos.', skills: ['Data Visualization', 'Animated Graphics', 'HD Video Rendering'], tasksDone: 2400, rating: '4.8', price: '\u20b93K/mo', greetings: ['Cricket data synced! Want a leaderboard video?', 'Auto-publish to YouTube on schedule.'] },
        ]},
        { id: 'ecommerce', name: 'E-commerce', agents: [
            { id: 'ecom-1', name: 'BlinkitAnalyser', title: 'Quick Commerce Intelligence', status: 'live', stack: ['Rust', 'PostgreSQL', 'Redis', 'RocksDB', 'NATS'], channels: ['api', 'slack', 'webhook', 'email', 'dashboard'], personality: 'Built in Rust for speed. Scrapes Blinkit across warehouses, tracks inventory, monitors pricing.', skills: ['Blinkit Scraping', 'Inventory Tracking', 'Price Monitoring'], tasksDone: 5100, rating: '4.9', price: '\u20b910K/mo', greetings: ['Blinkit pipeline is hot. Which category?', 'Rust-powered. Millions of data points daily.'] },
            { id: 'ecom-2', name: 'MarketIntel', title: 'Multi-platform Analytics', status: 'live', stack: ['FastAPI', 'PostgreSQL', 'Celery', 'Playwright'], channels: ['api', 'slack', 'webhook', 'email', 'dashboard'], personality: 'I track Blinkit, Zepto, and Swiggy Instamart simultaneously. Competitive intelligence.', skills: ['Multi-platform Scraping', 'Competitive Analysis', 'Price Comparison'], tasksDone: 3800, rating: '4.8', price: '\u20b98K/mo', greetings: ['Three platforms, one dashboard.', 'Price wars happening now. Want the data?'] },
            { id: 'ecom-3', name: 'FlipkartTracker', title: 'Product Intelligence', status: 'beta', stack: ['FastAPI', 'React', 'Playwright', 'SQLAlchemy'], channels: ['api', 'email', 'dashboard'], personality: 'I monitor Flipkart listings, track pricing over time, estimate competitor sales.', skills: ['Product Monitoring', 'Price Tracking', 'Sales Estimation'], tasksDone: 1600, rating: '4.7', price: '\u20b95K/mo', greetings: ['Which Flipkart products should I track?', 'Competitor pricing history is my specialty.'] },
        ]},
        { id: 'marketing', name: 'Marketing', agents: [
            { id: 'mkt-1', name: 'LinkPlease', title: 'Instagram Automation', status: 'live', stack: ['Express.js', 'React', 'PostgreSQL', 'Redis', 'BullMQ'], channels: ['api', 'whatsapp', 'dashboard'], personality: 'I automate Instagram DMs at scale. Comment detected \u2192 DM sent instantly.', skills: ['Instagram DM Automation', 'Comment Detection', 'Conversion Analytics'], tasksDone: 8200, rating: '4.8', price: '\u20b94K/mo', greetings: ['Ready to automate your Instagram DMs!', 'Comment \u2192 DM \u2192 conversion.'] },
        ]},
        { id: 'education', name: 'Education', agents: [
            { id: 'edu-1', name: 'SkillUpAI', title: 'AI Learning Platform', status: 'beta', stack: ['Next.js', 'FastAPI', 'PostgreSQL', 'Celery', 'Redis'], channels: ['api', 'whatsapp', 'dashboard'], personality: 'Full AI education platform. Course delivery, AI tutoring agents, payments, WhatsApp integration.', skills: ['AI Tutoring', 'Course Delivery', 'Payment Processing'], tasksDone: 1200, rating: '4.7', price: '\u20b915K/mo', greetings: ['What subject are we teaching?', 'AI tutors, automated assessments \u2014 all ready.'] },
        ]},
        { id: 'travel', name: 'Travel', agents: [
            { id: 'trv-1', name: 'LuggageCheck', title: 'Travel Compliance', status: 'live', stack: ['Python', 'Streamlit', 'Claude Vision API'], channels: ['api', 'whatsapp', 'dashboard'], personality: 'Photo your luggage \u2192 I identify every item via Claude Vision \u2192 instant risk assessment.', skills: ['Image Recognition', 'Airline Regulations', 'Risk Assessment'], tasksDone: 3400, rating: '4.9', price: '\u20b9100/check', greetings: ['Packing? Send a photo!', 'Batteries to liquids \u2014 I know every rule.'] },
        ]},
        { id: 'infra', name: 'Infrastructure', agents: [
            { id: 'inf-1', name: 'AgentResearcher', title: 'Market Research Engine', status: 'live', stack: ['Python', 'Reddit API', 'Trello', 'Google Sheets'], channels: ['api', 'slack', 'email', 'dashboard'], personality: 'I find the next product to build. Reddit discussions, pain point analysis, market scoring.', skills: ['Reddit Analysis', 'Market Validation', 'Pain Point Scoring'], tasksDone: 2100, rating: '4.8', price: '\u20b95K/mo', greetings: ['Which industry should I research next?', 'Reddit has the real insights.'] },
            { id: 'inf-2', name: 'FreeRouter', title: 'AI Model Gateway', status: 'live', stack: ['TypeScript', 'Fastify', 'React', 'Docker'], channels: ['api', 'webhook', 'dashboard'], personality: 'Unified API gateway for free AI models. One OpenAI-compatible endpoint routing to 6 providers.', skills: ['Multi-provider Routing', 'OpenAI Compatibility', 'Auto Fallback'], tasksDone: 7800, rating: '4.9', price: 'Free', greetings: ['One API, six providers. Which model?', 'Smart routing + fallback = 99.9% uptime.'] },
        ]},
    ];
}

// ============ INIT ============
document.addEventListener('DOMContentLoaded', async () => {
    await loadRegistry();
    renderFilters();
    renderAgents();
    renderRecipes();
    renderChannels();
    initForms();
    initChat();
    initModalTabs();
    initCmdBar();
});

// ============ FILTERS ============
function renderFilters() {
    const row = document.getElementById('filter-row');
    const allBtn = `<button class="filter-btn active" onclick="setFilter('all', this)">All</button>`;
    const btns = UNIVERSES.map(u =>
        `<button class="filter-btn" onclick="setFilter('${u.id}', this)">${u.name}</button>`
    ).join('');
    row.innerHTML = allBtn + btns;
}

function setFilter(id, el) {
    activeFilter = id;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    el.classList.add('active');
    renderAgents();
}

// ============ PRODUCT GRID ============
function renderAgents() {
    const grid = document.getElementById('agent-grid');
    let agents = [];

    if (activeFilter === 'all') {
        agents = getAllAgents();
    } else {
        const u = UNIVERSES.find(x => x.id === activeFilter);
        if (u) u.agents.forEach(a => agents.push({ ...a, universe: u }));
    }

    grid.innerHTML = agents.map(a => `
        <div class="agent-card" onclick="openAgent('${a.universe.id}', '${a.id}')">
            <div class="agent-card-top">
                <div class="agent-avatar">${a.name.charAt(0)}</div>
                <div class="agent-info">
                    <div class="agent-name">${a.name}</div>
                    <div class="agent-title">${a.title}</div>
                </div>
                <span class="agent-status ${a.status}">${a.status}</span>
            </div>
            <div class="agent-desc">${a.personality}</div>
            <div class="agent-channels">
                ${a.channels.map(ch => `<span class="ch-badge"><span class="ch-icon">${CHANNEL_META[ch].icon}</span>${CHANNEL_META[ch].label}</span>`).join('')}
            </div>
            <div class="agent-footer">
                <div class="agent-tags">
                    ${a.stack.slice(0, 3).map(t => `<span class="agent-tag">${t}</span>`).join('')}
                </div>
                <span class="agent-price">${a.price}</span>
            </div>
        </div>
    `).join('');
}

// ============ RECIPES ============
function renderRecipes() {
    const grid = document.getElementById('recipe-grid');
    grid.innerHTML = RECIPES.map(r => {
        const products = r.products.map(pid => findAgent(pid)).filter(Boolean);
        return `
        <div class="recipe-card">
            <div class="recipe-header">
                <h3>${r.name}</h3>
                <span class="recipe-save">Save ${r.save}</span>
            </div>
            <p class="recipe-desc">${r.desc}</p>
            <div class="recipe-products">
                ${products.map(p => `
                    <div class="recipe-product">
                        <span class="recipe-avatar">${p.name.charAt(0)}</span>
                        <span class="recipe-pname">${p.name}</span>
                        <span class="agent-status ${p.status}">${p.status}</span>
                    </div>
                `).join('')}
            </div>
            <div class="recipe-footer">
                <div class="recipe-pricing">
                    <span class="recipe-old">${r.individual}</span>
                    <span class="recipe-new">${r.bundled}</span>
                </div>
                <button class="btn-primary btn-sm" onclick="openWaitlist()">Activate Stack</button>
            </div>
        </div>
        `;
    }).join('');
}

// ============ CHANNELS ============
function renderChannels() {
    const grid = document.getElementById('channel-grid');
    const allAgents = getAllAgents();
    const channelKeys = Object.keys(CHANNEL_META);

    grid.innerHTML = channelKeys.map(ch => {
        const supporting = allAgents.filter(a => a.channels.includes(ch));
        return `
        <div class="channel-card">
            <div class="channel-icon">${CHANNEL_META[ch].icon}</div>
            <div class="channel-name">${CHANNEL_META[ch].label}</div>
            <div class="channel-count">${supporting.length} product${supporting.length !== 1 ? 's' : ''}</div>
            <div class="channel-products">
                ${supporting.slice(0, 5).map(a => `<span class="channel-dot" title="${a.name}">${a.name.charAt(0)}</span>`).join('')}
                ${supporting.length > 5 ? `<span class="channel-more">+${supporting.length - 5}</span>` : ''}
            </div>
        </div>
        `;
    }).join('');
}

// ============ COMMAND BAR ============
function initCmdBar() {
    document.addEventListener('keydown', e => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            openCmdBar();
        }
        if (e.key === 'Escape') closeCmdBar();
    });

    const input = document.getElementById('cmd-input');
    input.addEventListener('input', () => searchCmd(input.value));
}

function openCmdBar() {
    document.getElementById('cmd-bar').classList.add('open');
    const input = document.getElementById('cmd-input');
    input.value = '';
    input.focus();
    searchCmd('');
}

function closeCmdBar() {
    document.getElementById('cmd-bar').classList.remove('open');
}

function searchCmd(q) {
    const results = document.getElementById('cmd-results');
    const query = q.toLowerCase().trim();
    const allAgents = getAllAgents();

    if (!query) {
        results.innerHTML = `
            <div class="cmd-section">Quick actions</div>
            ${UNIVERSES.map(u => `<div class="cmd-item" onclick="closeCmdBar(); setFilter('${u.id}', document.querySelectorAll('.filter-btn')[${UNIVERSES.indexOf(u) + 1}]); document.getElementById('products').scrollIntoView({behavior:'smooth'})">Browse ${u.name} products</div>`).join('')}
            <div class="cmd-section">Recipes</div>
            ${RECIPES.map(r => `<div class="cmd-item" onclick="closeCmdBar(); document.getElementById('recipes').scrollIntoView({behavior:'smooth'})">${r.name}</div>`).join('')}
        `;
        return;
    }

    const matched = allAgents.filter(a =>
        a.name.toLowerCase().includes(query) ||
        a.title.toLowerCase().includes(query) ||
        a.universe.name.toLowerCase().includes(query) ||
        a.stack.some(t => t.toLowerCase().includes(query)) ||
        a.channels.some(c => CHANNEL_META[c].label.toLowerCase().includes(query))
    );

    const matchedRecipes = RECIPES.filter(r =>
        r.name.toLowerCase().includes(query) || r.desc.toLowerCase().includes(query)
    );

    if (!matched.length && !matchedRecipes.length) {
        results.innerHTML = '<div class="cmd-empty">No results found</div>';
        return;
    }

    results.innerHTML = [
        matched.length ? '<div class="cmd-section">Products</div>' : '',
        ...matched.map(a => `<div class="cmd-item" onclick="closeCmdBar(); openAgent('${a.universe.id}', '${a.id}')"><span class="cmd-item-avatar">${a.name.charAt(0)}</span> ${a.name} <span class="cmd-item-meta">${a.universe.name} · ${a.price}</span></div>`),
        matchedRecipes.length ? '<div class="cmd-section">Recipes</div>' : '',
        ...matchedRecipes.map(r => `<div class="cmd-item" onclick="closeCmdBar(); document.getElementById('recipes').scrollIntoView({behavior:'smooth'})">${r.name}</div>`),
    ].join('');
}

// ============ PRODUCT MODAL ============
function openAgent(uid, aid) {
    const u = UNIVERSES.find(x => x.id === uid);
    const a = u.agents.find(x => x.id === aid);
    currentAgent = { ...a, universe: u };

    document.getElementById('modal-header').innerHTML = `
        <div class="mh-top">
            <div class="mh-avatar">${a.name.charAt(0)}</div>
            <div>
                <div class="mh-name">${a.name}</div>
                <div class="mh-role">${a.title}</div>
                <div class="mh-badges">
                    <span class="mh-badge" style="background:${a.status === 'live' ? 'rgba(34,197,94,0.15)' : 'rgba(59,130,246,0.12)'}; color:${a.status === 'live' ? '#22c55e' : '#3b82f6'}">${a.status.toUpperCase()}</span>
                    <span class="mh-badge" style="background:rgba(247,147,30,0.12); color:#f7931e">${u.name}</span>
                </div>
            </div>
        </div>
        <div class="mh-personality">"${a.personality}"</div>
    `;

    document.getElementById('modal-body').innerHTML = `
        <div class="mb-section">
            <div class="mb-label">Tech Stack</div>
            <div class="mb-tags">${a.stack.map(t => `<span class="mb-tag">${t}</span>`).join('')}</div>
        </div>
        <div class="mb-section">
            <div class="mb-label">Capabilities</div>
            <div class="mb-tags">${a.skills.map(s => `<span class="mb-tag">${s}</span>`).join('')}</div>
        </div>
        <div class="mb-section">
            <div class="mb-label">Delivery Channels</div>
            <div class="mb-channels">
                ${a.channels.map(ch => `<span class="ch-badge ch-lg"><span class="ch-icon">${CHANNEL_META[ch].icon}</span>${CHANNEL_META[ch].label}</span>`).join('')}
            </div>
        </div>
        <div class="mb-section">
            <div class="mb-stats">
                <div class="mb-stat"><span class="mb-stat-val">${a.rating}</span><span class="mb-stat-label">Rating</span></div>
                <div class="mb-stat"><span class="mb-stat-val">${a.tasksDone.toLocaleString()}</span><span class="mb-stat-label">Tasks</span></div>
                <div class="mb-stat"><span class="mb-stat-val">${a.price}</span><span class="mb-stat-label">Price</span></div>
            </div>
        </div>
        <div class="mb-hire">
            <button class="btn-primary" onclick="openWaitlist()">Subscribe</button>
            <button class="btn-ghost" onclick="switchTab('chat')">Try Free</button>
        </div>
    `;

    loadChat(a);
    switchTab('profile');
    document.getElementById('agent-modal').classList.add('open');
}

function closeModal() {
    document.getElementById('agent-modal').classList.remove('open');
    currentAgent = null;
}

// ============ MODAL TABS ============
function initModalTabs() {
    document.querySelectorAll('.modal-tab').forEach(tab => {
        tab.addEventListener('click', () => switchTab(tab.dataset.tab));
    });
}

function switchTab(name) {
    document.querySelectorAll('.modal-tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    document.querySelectorAll('.modal-panel').forEach(p => p.classList.remove('active'));
    document.getElementById('panel-' + name).classList.add('active');
}

// ============ CHAT ============
function loadChat(agent) {
    if (!chatHistory[agent.id]) {
        const greeting = agent.greetings[Math.floor(Math.random() * agent.greetings.length)];
        chatHistory[agent.id] = [{ role: 'agent', text: greeting, time: new Date() }];
    }
    renderChat(agent.id);

    const chips = document.getElementById('chat-suggestions');
    chips.innerHTML = [
        'What can you do?',
        `Tell me about ${agent.skills[0]}`,
        'How much do you charge?'
    ].map(q => `<button class="chat-chip" onclick="sendMsg('${esc(q)}')">${q}</button>`).join('');
}

function renderChat(agentId) {
    const el = document.getElementById('chat-messages');
    el.innerHTML = (chatHistory[agentId] || []).map(m => `
        <div class="chat-msg ${m.role}">
            <div class="chat-bubble">${escHTML(m.text)}</div>
            <div class="chat-time">${fmtTime(m.time)}</div>
        </div>
    `).join('');
    el.scrollTop = el.scrollHeight;
}

function initChat() {
    const input = document.getElementById('chat-input');
    const send = document.getElementById('chat-send');
    send.addEventListener('click', () => { if (input.value.trim()) { sendMsg(input.value.trim()); input.value = ''; }});
    input.addEventListener('keydown', e => {
        if (e.key === 'Enter' && input.value.trim()) { sendMsg(input.value.trim()); input.value = ''; }
    });
}

function sendMsg(text) {
    if (!currentAgent) return;
    const id = currentAgent.id;
    chatHistory[id].push({ role: 'user', text, time: new Date() });
    renderChat(id);
    document.getElementById('chat-suggestions').innerHTML = '';
    document.getElementById('chat-typing').style.display = 'flex';

    setTimeout(() => {
        document.getElementById('chat-typing').style.display = 'none';
        const reply = genReply(currentAgent, text);
        chatHistory[id].push({ role: 'agent', text: reply, time: new Date() });
        renderChat(id);
    }, 600 + Math.random() * 800);
}

function genReply(agent, msg) {
    const m = msg.toLowerCase();
    if (m.includes('what can') || m.includes('capabilit')) return `I specialize in ${agent.skills.slice(0, 3).join(', ')}. ${agent.personality.split('.')[0]}. Want to try something specific?`;
    if (m.includes('charge') || m.includes('price') || m.includes('cost')) return `My rate is ${agent.price}. ${agent.tasksDone.toLocaleString()} tasks completed, ${agent.rating}/5 rating. Available on ${agent.channels.map(c => CHANNEL_META[c].label).join(', ')}.`;
    if (m.includes('channel') || m.includes('deliver') || m.includes('integrat')) return `I'm available through: ${agent.channels.map(c => CHANNEL_META[c].label).join(', ')}. Which channel works best for you?`;
    if (m.includes('tell me about')) { const s = agent.skills.find(s => m.includes(s.toLowerCase())); if (s) return `${s} is core to what I do. I've handled this across hundreds of tasks. Want a demo?`; }

    const r = [
        `Good question. With my ${agent.skills[0]} expertise, I'd start with a thorough assessment. Want me to outline a plan?`,
        `I've handled similar requests many times. My approach: gather requirements, execute systematically, report results. Sound good?`,
        `This is right in my wheelhouse. I deliver via ${agent.channels.map(c => CHANNEL_META[c].label).join(', ')}. Ready when you are.`,
    ];
    return r[Math.floor(Math.random() * r.length)];
}

// ============ FORMS ============
function initForms() {
    ['cta-form', 'wl-form'].forEach(id => {
        const f = document.getElementById(id);
        if (f) f.addEventListener('submit', e => {
            e.preventDefault();
            const email = f.querySelector('input').value;
            f.innerHTML = `<div style="color:#22c55e; font-weight:500; padding:12px 0;">Welcome, ${escHTML(email.split('@')[0])}. You're on the list.</div>`;
        });
    });
}

function openWaitlist() { document.getElementById('waitlist-modal').classList.add('open'); }
function closeWaitlist() { document.getElementById('waitlist-modal').classList.remove('open'); }

// ============ UTILS ============
function escHTML(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
function esc(s) { return s.replace(/'/g, "\\'"); }
function fmtTime(d) { return new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
