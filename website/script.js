// ============================================
// PAAVerse v2 — Agent-First Interactive Features
// ============================================

document.addEventListener('DOMContentLoaded', () => {

    // ---- Simulate Live Agent Activity ----
    const tasks = [
        { agent: 'CM', task: 'Writing blog post: "10 Growth Hacks for..."', progress: 67 },
        { agent: 'CM', task: 'Drafting email newsletter for Feb campaign', progress: 23 },
        { agent: 'CM', task: 'Creating 5 LinkedIn posts from case study', progress: 45 },
        { agent: 'LM', task: 'Qualifying 23 new leads from LinkedIn', progress: null },
        { agent: 'LM', task: 'Sending follow-up sequence batch #7', progress: null },
        { agent: 'LM', task: 'Scoring 45 leads from webinar signup', progress: null },
        { agent: 'BK', task: 'Reconciling Feb transactions (47/52)', progress: 90 },
        { agent: 'BK', task: 'Processing 12 vendor invoices', progress: 58 },
        { agent: 'BK', task: 'Preparing monthly P&L report', progress: 34 },
    ];

    const activeItems = document.querySelectorAll('.activity-item.active');
    let taskIndex = 0;

    setInterval(() => {
        if (activeItems.length === 0) return;
        const item = activeItems[taskIndex % activeItems.length];
        const task = tasks[Math.floor(Math.random() * tasks.length)];

        const taskEl = item.querySelector('.activity-task');
        if (taskEl) {
            taskEl.style.opacity = '0';
            setTimeout(() => {
                taskEl.textContent = task.task;
                taskEl.style.opacity = '1';
            }, 300);
        }

        if (task.progress !== null) {
            const progressFill = item.querySelector('.progress-fill');
            const progressText = item.querySelector('.activity-progress span');
            if (progressFill && progressText) {
                const newProgress = task.progress + Math.floor(Math.random() * 10);
                progressFill.style.width = Math.min(newProgress, 99) + '%';
                progressText.textContent = Math.min(newProgress, 99) + '%';
            }
        }

        taskIndex++;
    }, 5000);

    // ---- Animate Progress Bars on Scroll ----
    const progressBars = document.querySelectorAll('.progress-fill');
    const progressObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const bar = entry.target;
                const targetWidth = bar.style.width;
                bar.style.width = '0%';
                setTimeout(() => { bar.style.width = targetWidth; }, 100);
                progressObserver.unobserve(bar);
            }
        });
    }, { threshold: 0.5 });
    progressBars.forEach(bar => progressObserver.observe(bar));

    // ---- Spend Bar Animation ----
    const spendSegments = document.querySelectorAll('.spend-segment');
    const spendObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                spendSegments.forEach((seg, i) => {
                    const targetWidth = seg.style.width;
                    seg.style.width = '0%';
                    setTimeout(() => { seg.style.width = targetWidth; }, 200 + i * 100);
                });
                spendObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    if (spendSegments.length > 0) {
        spendObserver.observe(spendSegments[0].parentElement);
    }

    // ---- Wallet Balance Counter ----
    const balanceEl = document.querySelector('.balance-amount');
    if (balanceEl) {
        const balanceObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounter(balanceEl, 0, 12450, 1500, '\u20B9');
                    balanceObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        balanceObserver.observe(balanceEl);
    }

    function animateCounter(el, start, end, duration, prefix = '') {
        const startTime = performance.now();
        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(start + (end - start) * eased);
            el.textContent = prefix + current.toLocaleString('en-IN');
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }

    // ---- Dashboard Stat Counters ----
    const dashStatValues = document.querySelectorAll('.dash-stat-value');
    const dashObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const el = entry.target;
                const text = el.textContent;
                const isPercentage = text.includes('%');
                const hasH = text.includes('h');
                const hasCurrency = text.includes('\u20B9');
                const numericPart = parseFloat(text.replace(/[^\d.]/g, ''));

                if (!isNaN(numericPart)) {
                    const suffix = isPercentage ? '%' : hasH ? 'h' : '';
                    const prefix = hasCurrency ? '\u20B9' : '';
                    const isDecimal = text.includes('.');
                    animateStatCounter(el, numericPart, 1200, prefix, suffix, isDecimal);
                }
                dashObserver.unobserve(el);
            }
        });
    }, { threshold: 0.5 });
    dashStatValues.forEach(stat => dashObserver.observe(stat));

    function animateStatCounter(el, target, duration, prefix, suffix, isDecimal) {
        const startTime = performance.now();
        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = isDecimal
                ? (target * eased).toFixed(1)
                : Math.floor(target * eased);
            el.textContent = prefix + (typeof current === 'string' ? current : current.toLocaleString('en-IN')) + suffix;
            if (progress < 1) requestAnimationFrame(update);
        }
        requestAnimationFrame(update);
    }

    // ---- Smooth Scroll ----
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('href');
            if (targetId === '#') return;
            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const navHeight = document.querySelector('.navbar').offsetHeight;
                const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 20;
                window.scrollTo({ top, behavior: 'smooth' });
            }
        });
    });

    // ---- Navbar scroll effect ----
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            navbar.style.background = 'rgba(8, 8, 13, 0.95)';
        } else {
            navbar.style.background = 'rgba(8, 8, 13, 0.85)';
        }
    });

    // ---- Waitlist Form ----
    const form = document.getElementById('waitlist-form');
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = form.querySelector('input[type="email"]').value;
            form.innerHTML = `
                <div style="display:flex;align-items:center;gap:12px;color:var(--green);font-weight:600;font-size:16px;">
                    <span style="font-size:24px;">&#10003;</span>
                    You're in! We'll notify ${email} at launch.
                </div>
            `;
        });
    }

    // ---- Fade-in on scroll ----
    const fadeElements = document.querySelectorAll(
        '.agent-card, .wallet-feature, .hiring-card, .ud-card, .company-card-v2, .step-v2, .txn-item'
    );

    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                fadeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    fadeElements.forEach((el, i) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(16px)';
        el.style.transition = `opacity 0.5s ease ${(i % 4) * 0.08}s, transform 0.5s ease ${(i % 4) * 0.08}s`;
        fadeObserver.observe(el);
    });

    // ---- Simulate wallet transaction updates ----
    const walletBalance = document.querySelector('.wallet-mini strong');
    const todaySpend = document.querySelector('.today-spend');
    let currentBalance = 12450;
    let currentSpend = 340;

    setInterval(() => {
        if (!walletBalance) return;
        const deduction = Math.floor(Math.random() * 5) + 1;
        currentBalance -= deduction;
        currentSpend += deduction;
        walletBalance.textContent = '\u20B9' + currentBalance.toLocaleString('en-IN');
        if (todaySpend) todaySpend.textContent = 'Today: \u20B9' + currentSpend + ' spent';
    }, 8000);
});
