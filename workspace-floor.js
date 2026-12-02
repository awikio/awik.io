const motion = matchMedia('(prefers-reduced-motion: reduce)');
const ball = document.querySelector('[data-paper-ball]');
const bin = document.querySelector('[data-trash-bin]');
const leaves = document.querySelector('.plant-leaves');

function settlePaper() {
  ball.style.visibility = 'hidden';
  bin.setAttribute('data-filled', '');
}

function tossPaper() {
  if (ball.disabled) return;
  ball.disabled = true;

  if (motion.matches) {
    settlePaper();
    return;
  }

  const ballBounds = ball.getBoundingClientRect();
  const binBounds = bin.getBoundingClientRect();
  const startX = ballBounds.left + ballBounds.width / 2;
  const startY = ballBounds.top + ballBounds.height / 2;
  const openingX = binBounds.left + binBounds.width * .5;
  const openingY = binBounds.top + binBounds.height * .145;
  const dx = (openingX - startX) / ballBounds.width * 100;
  const rim = (openingY - startY) / ballBounds.height * 100;
  const dy = rim + 53;

  const flight = Array.from({ length: 31 }, (_, index) => {
    const t = index / 30;
    const x = t * dx + Math.sin(Math.PI * t) * 55;
    const y = t * dy - 4 * t * (1 - t) * 380;
    const covered = t > .5 ? Math.max(0, Math.min(100, 50 + y - rim)) : 0;
    return {
      translate: `${x}% ${y}%`,
      clipPath: `inset(0 0 ${covered}% 0)`
    };
  });

  const spin = ball.firstElementChild.animate(
    [{ rotate: '0deg' }, { rotate: '-120deg' }],
    { duration: 580, fill: 'forwards' }
  );
  const toss = ball.animate(flight, { duration: 580, fill: 'forwards' });
  let wobble;
  const stop = () => {
    settlePaper();
    toss.cancel();
    spin.cancel();
    wobble?.cancel();
    motion.removeEventListener('change', stopForReducedMotion);
  };
  const stopForReducedMotion = () => {
    if (motion.matches) stop();
  };
  motion.addEventListener('change', stopForReducedMotion);

  toss.onfinish = () => {
    settlePaper();
    toss.cancel();
    spin.cancel();
    wobble = bin.firstElementChild.animate([
      { rotate: '0deg' },
      { rotate: '-4deg', offset: .24 },
      { rotate: '2deg', offset: .52 },
      { rotate: '-.8deg', offset: .75 },
      { rotate: '0deg' }
    ], { duration: 260, easing: 'ease-out' });
    wobble.onfinish = stop;
  };
}

if (ball && bin) ball.addEventListener('click', tossPaper);

if (leaves) {
  let timer;
  let sway;

  function scheduleSway() {
    clearTimeout(timer);
    sway?.cancel();
    if (motion.matches || document.hidden) return;
    timer = setTimeout(() => {
      const direction = Math.random() < .5 ? -1 : 1;
      sway = leaves.animate([
        { transform: 'skewX(0deg)' },
        { transform: `skewX(${direction * 1.35}deg)`, offset: .38 },
        { transform: `skewX(${direction * -.55}deg)`, offset: .73 },
        { transform: 'skewX(0deg)' }
      ], { duration: 2500, easing: 'ease-in-out' });
      sway.onfinish = scheduleSway;
    }, 8500 + Math.random() * 17000);
  }

  motion.addEventListener('change', scheduleSway);
  document.addEventListener('visibilitychange', scheduleSway);
  scheduleSway();
}
