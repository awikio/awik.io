(() => {
  const targets = document.querySelectorAll('[data-candy], [data-paper-ball], .vape-button, [data-lamp-switch]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  const pulses = new Map();
  const active = button => visible.has(button) && !document.hidden && !motion.matches
    && !button.matches(':disabled, [data-glow-paused], [data-lamp-switch][aria-pressed="false"]');

  function start(button) {
    if (!active(button) || pulses.has(button)) return;
    const duration = 2200 + Math.random() * 650;
    const animation = button.firstElementChild.animate([
      { '--object-glow-pulse': '0', easing: 'ease-in-out' },
      { '--object-glow-pulse': '1', offset: .5, easing: 'ease-in-out' },
      { '--object-glow-pulse': '0' }
    ], { duration, delay: -Math.random() * duration, iterations: Infinity });
    pulses.set(button, animation);
  }

  function stop(button) {
    pulses.get(button)?.cancel();
    pulses.delete(button);
  }

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) {
        visible.add(target);
        start(target);
      } else {
        visible.delete(target);
        stop(target);
      }
    }
  });

  function refresh() {
    for (const button of visible) {
      if (active(button)) start(button);
      else stop(button);
    }
  }

  const state = new MutationObserver(entries => {
    for (const { target } of entries) {
      if (active(target)) start(target);
      else stop(target);
    }
  });
  for (const button of targets) {
    button.classList.add('object-glow');
    observer.observe(button);
    state.observe(button, { attributeFilter: ['disabled', 'data-glow-paused', 'aria-pressed'] });
  }
  motion.addEventListener('change', refresh);
  document.addEventListener('visibilitychange', refresh);
})();
