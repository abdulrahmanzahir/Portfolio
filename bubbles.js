/* Floating tech-logo bubbles in the page background (used by variant 2). */
(function () {
    const bg = document.querySelector('.global-background');
    if (!bg) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // [label, simpleicons slug or null for a text badge, text-badge content]
    const items = [
        ['Python', 'python'], ['Informatica', null, 'INFA'], ['SQL', null, 'SQL'],
        ['TensorFlow', 'tensorflow'], ['MongoDB', 'mongodb'], ['Pandas', 'pandas'],
        ['NumPy', 'numpy'], ['Scikit-learn', 'scikitlearn'], ['IDMC', null, 'IDMC'],
        ['Git', 'git'], ['Plotly', 'plotly'], ['R', 'r'], ['Oracle', null, 'ORCL'],
        ['Jupyter', 'jupyter'], ['ETL', null, 'ETL'], ['GitHub', 'github'],
        ['Axon', null, 'AXON'], ['CDGC', null, 'CDGC']
    ];

    const layer = document.createElement('div');
    layer.className = 'logo-bubbles';
    bg.appendChild(layer);

    // spread bubbles across a jittered grid so they don't clump
    const cols = 6, rows = Math.ceil(items.length / cols);
    items.forEach(([label, slug, text], i) => {
        const b = document.createElement('div');
        b.className = 'logo-bubble' + (slug ? '' : ' logo-bubble--text');
        b.title = label;
        // 78-144px on desktop (25% up from 62-115); scaled down on phones so they do not crowd
        const size = Math.round((78 + Math.random() * 66) * (window.innerWidth < 700 ? .7 : 1));
        const col = i % cols, row = Math.floor(i / cols);
        const left = (col + .15 + Math.random() * .7) / cols * 100;
        const top = (row + .15 + Math.random() * .7) / rows * 100;
        b.style.cssText = `--s:${size}px;left:${left}%;top:${top}%;` +
            `--dur:${16 + Math.random() * 14}s;--delay:${-Math.random() * 20}s;` +
            `--dx:${(Math.random() * 60 - 30).toFixed(0)}px;--dy:${(Math.random() * 70 - 35).toFixed(0)}px;`;
        if (slug) {
            const img = document.createElement('img');
            img.src = `https://cdn.simpleicons.org/${slug}`;
            img.alt = label;
            img.loading = 'lazy';
            b.appendChild(img);
        } else {
            b.textContent = text;
        }
        layer.appendChild(b);
    });
    // Bubbles only float on their own (CSS animation); they do not follow the mouse.
})();
