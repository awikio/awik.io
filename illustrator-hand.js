(() => {
  const paper = document.querySelector('.paper-decorations');
  const hand = document.querySelector('.illustrator-hand');
  if (!paper || !hand) return;

  const sway = hand.querySelector('.illustrator-hand-sway');
  const pencilTip = hand.querySelector('.illustrator-pencil-tip');
  const image = hand.querySelector('img');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const random = (min, max) => min + Math.random() * (max - min);
  const namespace = 'http://www.w3.org/2000/svg';
  const sketches = [
    ['M0 0 Q7 -3 13 -3 T25 -8'],
    ['M0 0 C-8 9 10 16 19 9 C29 -1 18 -13 8 -8 C-1 -4 5 7 12 5 Q16 4 14 0'],
    ['M0 0 Q5 8 15 15', 'M15 0 Q9 7 0 14'],
    ['M0 0 C6 -14 15 7 7 6 C0 6 13 -11 18 -7 Q22 -3 26 -6']
  ];
  const finished = [];
  let previousSketch;
  let timer;
  let active;
  let drawingId = 0;
  let hasDrawn = false;

  function svgElement(tag, attributes = {}) {
    const element = document.createElementNS(namespace, tag);
    for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    return element;
  }

  function schedule(delay = hasDrawn ? random(5000, 10000) : random(3000, 4000)) {
    clearTimeout(timer);
    if (motion.matches && !document.hidden) timer = setTimeout(draw, delay);
  }

  function stop(complete = false) {
    if (!active) return;
    cancelAnimationFrame(active.frame);
    if (complete) {
      finished.push(active.svg);
      if (finished.length > 6) finished.shift().remove();
    } else {
      active.svg.remove();
    }
    active = null;
    hand.style.removeProperty('transform');
    sway.style.removeProperty('animation-play-state');
  }

  function draw() {
    if (!motion.matches || document.hidden) return;
    if (active || !image.complete || !image.naturalWidth) {
      schedule(500);
      return;
    }

    hasDrawn = true;
    schedule();
    sway.style.animationPlayState = 'paused';
    const tip = pencilTip.getBoundingClientRect();
    const sheet = paper.getBoundingClientRect();
    const mobile = hand.offsetWidth < 100;
    const scale = mobile ? random(.59, .82) : random(.8, 1.12);
    const candidates = sketches.filter(sketch => sketch !== previousSketch);
    const sketch = candidates[Math.floor(random(0, candidates.length))];
    const svg = svgElement('svg', { width: 1, height: 1 });
    svg.classList.add('illustrator-drawing');
    const ink = svgElement('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    const paths = sketch.map(d => svgElement('path', { d }));
    ink.append(...paths);
    svg.append(ink);
    paper.append(svg);

    previousSketch = sketch;
    const left = tip.x - sheet.left;
    const top = tip.y - sheet.top;
    const startScrollX = window.scrollX;
    const startScrollY = window.scrollY;
    svg.style.left = `${left}px`;
    svg.style.top = `${top}px`;
    ink.setAttribute('transform', `scale(${scale})`);
    const textureId = `illustrator-graphite-${++drawingId}`;
    const texture = svgElement('pattern', { id: textureId, width: 6, height: 6, patternUnits: 'userSpaceOnUse' });
    // Sample the thick bottom stroke of the original graphite test lines.
    texture.append(svgElement('image', {
      href: 'assets/illustrations/decorations/pencil-strokes/quick-test-lines.png',
      x: -103, y: -127, width: 244, height: 178
    }));
    const defs = svgElement('defs');
    defs.append(texture);
    svg.prepend(defs);
    ink.setAttribute('stroke', `url(#${textureId})`);
    ink.setAttribute('stroke-width', random(1.45, 2.15));
    ink.setAttribute('opacity', random(.36, .51));

    const stages = [];
    let last = { x: 0, y: 0 };
    for (const path of paths) {
      const length = path.getTotalLength();
      const start = path.getPointAtLength(0);
      path.style.strokeDasharray = `${length} ${length}`;
      path.style.strokeDashoffset = length;
      path.style.visibility = 'hidden';
      stages.push({ from: last, to: start, duration: 145 });
      stages.push({ path, length, duration: Math.max(230, length * 13) });
      last = path.getPointAtLength(length);
    }
    stages.push({ from: last, to: { x: 0, y: 0 }, duration: 280 });
    active = { svg };

    let stageStart;
    function frame(time) {
      stageStart ??= time;
      const stage = stages[0];
      const progress = Math.min(1, (time - stageStart) / stage.duration);
      const eased = .5 - .5 * Math.cos(Math.PI * progress);
      let point;
      if (stage.path) {
        const distance = stage.length * eased;
        stage.path.style.visibility = '';
        stage.path.style.strokeDashoffset = stage.length - distance;
        point = stage.path.getPointAtLength(distance);
      } else {
        const { from, to } = stage;
        point = { x: from.x + (to.x - from.x) * eased, y: from.y + (to.y - from.y) * eased };
      }
      // Keep the active sketch under the fixed pencil during scrolling.
      svg.style.left = `${left + window.scrollX - startScrollX}px`;
      svg.style.top = `${top + window.scrollY - startScrollY}px`;
      hand.style.transform = `translate(${point.x * scale}px, ${point.y * scale}px)`;

      if (progress === 1) {
        stages.shift();
        stageStart = time;
      }
      if (stages.length) active.frame = requestAnimationFrame(frame);
      else stop(true);
    }
    active.frame = requestAnimationFrame(frame);
  }

  function reset() {
    stop();
    schedule();
  }

  window.addEventListener('resize', () => stop());
  motion.addEventListener('change', reset);
  document.addEventListener('visibilitychange', reset);
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', () => schedule(), { once: true });
})();
