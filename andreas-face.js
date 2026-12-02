(() => {
  const figure = document.querySelector('.workspace-andreas');
  if (!figure) return;

  const expressions = new Map(
    [...figure.querySelectorAll('[data-andreas-expression]')]
      .map(layer => [layer.dataset.andreasExpression, layer])
  );
  const blinkFrames = [
    { expression: 'half', duration: 45 },
    { expression: 'closed', duration: 70 },
    { expression: 'half', duration: 45 }
  ];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let timer;

  function showExpression(expression) {
    for (const [name, layer] of expressions) {
      layer.hidden = name !== expression;
    }
  }

  function canBlink() {
    return visible && !document.hidden && !motion.matches;
  }

  function scheduleBlink() {
    clearTimeout(timer);
    showExpression();
    if (canBlink()) {
      timer = setTimeout(() => blink(Math.random() < .1), 4000 + Math.random() * 5000);
    }
  }

  function blink(repeat, index = 0) {
    if (!canBlink()) {
      showExpression();
      return;
    }

    const frame = blinkFrames[index];
    if (frame) {
      showExpression(frame.expression);
      timer = setTimeout(() => blink(repeat, index + 1), frame.duration);
    } else if (repeat) {
      showExpression();
      timer = setTimeout(() => blink(false), 115);
    } else {
      scheduleBlink();
    }
  }

  if (!blinkFrames.every(frame => expressions.has(frame.expression))) return;
  Promise.all([...expressions.values()].map(layer => layer.decode())).then(() => {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      scheduleBlink();
    });
    observer.observe(figure);
    document.addEventListener('visibilitychange', scheduleBlink);
    motion.addEventListener('change', scheduleBlink);
  }, () => {
    // Keep the original open-eyed illustration if an overlay cannot be decoded.
  });
})();
