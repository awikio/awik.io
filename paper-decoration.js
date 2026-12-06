(() => {
  const layer = document.querySelector('.paper-decorations');
  if (!layer) return;

  const illustrations = {
    'pencil-strokes': [
      'quick-test-lines', 'parallel-hatching', 'rough-circles', 'unfinished-star',
      'crossed-strokes', 'unfinished-spiral', 'curved-guidelines', 'angular-scribble',
      'pressure-tests', 'crosshatch', 'looped-scribble', 'open-oval'
    ],
    'pencil-symbols': [
      'star-of-david', 'christian-cross', 'hammer-and-sickle', 'crescent-and-star',
      'circled-a', 'peace-symbol', 'inverted-pentagram', 'yin-yang', 'all-seeing-eye',
      'atom', 'question-mark', 'skull', 'unfinished-smiley',
      'ouroboros', 'eye-of-horus', 'inverted-cross', 'square-and-compasses',
      'alchemical-sulfur', 'chaos-star', 'ankh', 'labyrinth', 'ufo'
    ],
    'graphite-smudges': [
      'hand-transfer', 'erased-pencil-strokes', 'fingerprint-fragments',
      'erased-crossing-arcs', 'graphite-dust', 'eraser-passes', 'sideways-fingerprint',
      'diagonal-transfer', 'erased-guidelines', 'smudge-with-eraser-swipe'
    ]
  };
  const [stroke, symbol, smudge] = Object.keys(illustrations);
  const random = (min, max) => min + Math.random() * (max - min);
  // PNG alpha already varies across each stroke. Element opacity multiplies that alpha.
  const opacity = { [stroke]: [.34, .58], [symbol]: [.29, .50], [smudge]: [.44, .68] };

  // Each position is keyed to an existing whitespace area and follows its layout.
  // Entries give the horizontal fraction, vertical edge and offset, and width range.
  const slots = [
    { anchor: '.hero', x: .36, edge: 'top', offset: 17, type: symbol, motif: 'yin-yang', size: [22, 30], opacity: [.20, .31] },
    { anchor: '.hero-copy', x: .79, edge: 'bottom', offset: 18, type: symbol, size: [17, 22], density: 'mobile', opacity: [.21, .34] },
    { anchor: '.hero', x: .93, edge: 'top', offset: 57, type: symbol, size: [30, 43], density: 'tablet' },
    { anchor: '.hero', x: .51, gutter: 'left', edge: 'bottom', offset: -148, type: symbol, size: [28, 38], density: 'desktop' },
    { anchor: '.hero', x: .79, edge: 'top', offset: 23, type: smudge, size: [23, 42] },
    { anchor: '.hero', x: .12, edge: 'bottom', offset: -27, type: stroke, size: [36, 58], density: 'tablet' },
    { anchor: '.hero', x: .73, edge: 'bottom', offset: -33, type: smudge, size: [62, 94], density: 'desktop', chance: .7 },
    { anchor: '.hero', x: .48, edge: 'bottom', offset: -46, type: symbol, size: [23, 35], density: 'desktop', opacity: [.16, .29] },
    { anchor: '#projects', x: .43, gutter: 'right', edge: 'top', offset: 320, type: symbol, size: [34, 41], density: 'desktop' },
    { anchor: '#projects', x: .88, edge: 'top', offset: 67, type: stroke, size: [53, 91], density: 'tablet' },
    { anchor: '.project-feature', x: .74, edge: 'bottom', offset: 37, type: stroke, size: [23, 37] },
    { anchor: '.project-feature', x: .23, edge: 'bottom', offset: 80, type: symbol, size: [28, 45], density: 'desktop', chance: .8 },
    { anchor: '.project-feature-reversed', x: .28, edge: 'bottom', offset: 43, type: smudge, size: [28, 49] },
    { anchor: '.project-feature-reversed', x: .93, edge: 'bottom', offset: 89, type: stroke, size: [45, 70], density: 'desktop', chance: .8 },
    { anchor: '.projects-sign', x: -.27, edge: 'top', offset: 71, type: symbol, size: [32, 54], density: 'tablet' },
    { anchor: '#projects', x: .55, gutter: 'left', edge: 'bottom', offset: -405, type: symbol, size: [24, 33], density: 'desktop', opacity: [.17, .30] },
    { anchor: '#projects', x: .19, edge: 'bottom', offset: -66, type: stroke, size: [42, 69], density: 'tablet' },
    { anchor: '#projects', x: .78, edge: 'bottom', offset: -95, type: symbol, size: [24, 41], density: 'tablet' },
    { anchor: '#about', x: .50, gutter: 'right', edge: 'top', offset: 344, type: symbol, size: [29, 38], density: 'desktop' },
    { anchor: '#about', x: .83, edge: 'top', offset: 68, type: smudge, size: [55, 81], density: 'desktop' },
    { anchor: '#about', x: .91, edge: 'top', offset: 127, type: symbol, size: [26, 43], density: 'tablet', opacity: [.22, .38] },
    { anchor: '.about-feature', x: .77, edge: 'bottom', offset: 37, type: smudge, size: [29, 47] },
    { anchor: '.projects-sign', x: .12, edge: 'top', offset: -14, type: symbol, size: [17, 24], density: 'mobile', opacity: [.20, .32] },
    { anchor: '.about-feature', x: .58, edge: 'bottom', offset: 57, type: symbol, size: [19, 30], opacity: [.18, .32] },
    { anchor: '#about', x: .89, edge: 'top', offset: 45, type: symbol, size: [17, 26], density: 'mobile', opacity: [.20, .33] },
    { anchor: '#contact', x: .90, edge: 'top', offset: 52, type: symbol, size: [23, 31], opacity: [.36, .51] },
    { anchor: '.contact-feature', x: .24, edge: 'bottom', offset: 43, type: symbol, size: [20, 27], opacity: [.34, .48] },
    { anchor: '.contact-feature', x: .79, gutter: 'left', edge: 'bottom', offset: -105, type: symbol, size: [25, 34], density: 'tablet', opacity: [.39, .53] },
    { anchor: '.contact-feature', x: .94, edge: 'bottom', offset: -85, type: symbol, size: [29, 38], density: 'tablet', opacity: [.36, .55] },
    { anchor: '.contact-feature', x: .89, edge: 'bottom', offset: -42, type: symbol, size: [16, 23], density: 'mobile', opacity: [.39, .54] },
    { anchor: '.about-feature', x: .19, edge: 'bottom', offset: 79, type: stroke, size: [41, 74], density: 'desktop', chance: .8 }
  ];

  const marks = [];
  for (const slot of slots) {
    if (slot.chance && Math.random() > slot.chance) continue;
    const anchor = document.querySelector(slot.anchor);
    if (!anchor) continue;

    const pool = illustrations[slot.type];
    const index = slot.motif ? pool.indexOf(slot.motif) : Math.floor(Math.random() * pool.length);
    const [name] = pool.splice(index, 1);
    const mark = new Image();
    mark.src = `assets/illustrations/decorations/${slot.type}/${name}.png`;
    mark.alt = '';
    mark.loading = 'lazy';
    mark.decoding = 'async';
    mark.className = 'paper-mark';
    mark.dataset.density = slot.density ?? 'all';
    const width = random(...slot.size) * (slot.type === symbol ? 1.4 : 1);
    mark.style.setProperty('--mark-width', `${width}px`);
    mark.style.setProperty('--mark-opacity', random(...(slot.opacity ?? opacity[slot.type])));
    mark.style.setProperty('--mark-angle', `${random(-24, 21)}deg`);
    layer.append(mark);
    marks.push({ anchor, mark, x: slot.x + random(-.025, .025), edge: slot.edge, offset: slot.offset, gutter: slot.gutter });
  }

  function placeMarks() {
    const bounds = layer.getBoundingClientRect();
    const pageHeight = document.body.getBoundingClientRect().height;
    const positions = marks.map(({ anchor, x, edge, offset, gutter }) => {
      const area = anchor.getBoundingClientRect();
      let left = area.left - bounds.left;
      let width = area.width;
      if (gutter === 'left') {
        width = left;
        left = 0;
      } else if (gutter === 'right') {
        left = area.right - bounds.left;
        width = bounds.right - area.right;
      }
      return { x: left + width * x, y: area[edge] - bounds.top + offset, limit: gutter ? width * .62 : null };
    });
    layer.style.setProperty('--paper-page-height', `${pageHeight}px`);
    for (const [index, { mark }] of marks.entries()) {
      const { x, y, limit } = positions[index];
      mark.style.left = `${x}px`;
      mark.style.top = `${y}px`;
      if (limit !== null) mark.style.maxWidth = `${limit}px`;
    }
  }

  const layout = new ResizeObserver(placeMarks);
  for (const anchor of new Set([document.body, ...marks.map(mark => mark.anchor)])) layout.observe(anchor);
  window.addEventListener('resize', placeMarks);
  document.fonts.ready.then(placeMarks);
  placeMarks();
})();
