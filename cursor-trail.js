/* Glowing comet trail + sparkles that follow the mouse (variant 2).
   Off on touch screens and for people who prefer reduced motion. */
(function () {
    if (matchMedia('(pointer: coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'cursor-trail';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    let w = 0, h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() {
        w = innerWidth; h = innerHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    addEventListener('resize', resize);

    // colours follow the theme's accent colours
    let colA = '#a78bfa', colB = '#22d3ee', isDark = true;
    function readColors() {
        const s = getComputedStyle(document.documentElement);
        colA = s.getPropertyValue('--accent').trim() || colA;
        colB = s.getPropertyValue('--accent-2').trim() || colB;
        isDark = document.documentElement.classList.contains('dark');
    }
    readColors();
    new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const LIFE = 420;          // ms a trail point lives
    const SPARK_LIFE = 750;    // ms a sparkle lives
    const pts = [], sparks = [];
    let running = false, last = null;

    addEventListener('mousemove', (e) => {
        const now = performance.now();
        const x = e.clientX, y = e.clientY;
        pts.push({ x, y, t: now });
        if (last) {
            const speed = Math.hypot(x - last.x, y - last.y);
            const n = Math.min(3, Math.floor(speed / 14));
            for (let i = 0; i < n; i++) {
                sparks.push({
                    x, y, t: now,
                    vx: (Math.random() - .5) * 1.6, vy: (Math.random() - .5) * 1.6 - .25,
                    r: .8 + Math.random() * 2, c: Math.random() < .5 ? colA : colB
                });
            }
        }
        last = { x, y };
        if (!running) { running = true; requestAnimationFrame(draw); }
    }, { passive: true });

    document.addEventListener('mouseleave', () => { last = null; });

    function draw(now) {
        ctx.clearRect(0, 0, w, h);
        ctx.globalCompositeOperation = isDark ? 'lighter' : 'source-over';

        while (pts.length && now - pts[0].t > LIFE) pts.shift();

        // comet tail: tapered, fading, gradient from accent-2 (tail) to accent (head)
        if (pts.length > 1) {
            const first = pts[0], lastP = pts[pts.length - 1];
            const grad = ctx.createLinearGradient(first.x, first.y, lastP.x, lastP.y);
            grad.addColorStop(0, colB);
            grad.addColorStop(1, colA);
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = grad;
            ctx.shadowColor = colA;
            ctx.shadowBlur = isDark ? 16 : 8;
            for (let i = 1; i < pts.length; i++) {
                const p0 = pts[i - 1], p1 = pts[i];
                const life = 1 - (now - p1.t) / LIFE;
                const k = i / pts.length;
                ctx.globalAlpha = Math.max(0, life) * (isDark ? .9 : .7);
                ctx.lineWidth = 1 + 7 * k * life;
                ctx.beginPath();
                ctx.moveTo(p0.x, p0.y);
                ctx.lineTo(p1.x, p1.y);
                ctx.stroke();
            }
            // soft glow at the head
            const life = 1 - (now - lastP.t) / LIFE;
            if (life > 0) {
                ctx.shadowBlur = 0;
                const g = ctx.createRadialGradient(lastP.x, lastP.y, 0, lastP.x, lastP.y, 22);
                g.addColorStop(0, colA);
                g.addColorStop(1, 'transparent');
                ctx.globalAlpha = life * .45;
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(lastP.x, lastP.y, 22, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        // sparkles
        ctx.shadowBlur = 0;
        for (let i = sparks.length - 1; i >= 0; i--) {
            const s = sparks[i];
            const life = 1 - (now - s.t) / SPARK_LIFE;
            if (life <= 0) { sparks.splice(i, 1); continue; }
            s.x += s.vx; s.y += s.vy; s.vy += .02;
            ctx.globalAlpha = life;
            ctx.fillStyle = s.c;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r * life, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;

        if (pts.length || sparks.length) requestAnimationFrame(draw);
        else { running = false; ctx.clearRect(0, 0, w, h); }
    }
})();
