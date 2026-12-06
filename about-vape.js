(() => {
  const button = document.querySelector('.vape-button');
  const puff = document.querySelector('.vape-puff');
  if (!button || !puff) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let animation;

  button.addEventListener('click', () => {
    animation?.cancel();
    button.setAttribute('data-glow-paused', '');
    animation = puff.animate(motion.matches
      ? [{ visibility: 'visible', opacity: .8 }, { visibility: 'visible', opacity: .8 }]
      : [
          { visibility: 'visible', opacity: 0, transform: 'translate(-8%, -78%) scale(.3)' },
          { visibility: 'visible', opacity: .95, transform: 'translate(0%, -91%) scale(.78)', offset: .24 },
          { visibility: 'visible', opacity: 0, transform: 'translate(25%, -116%) scale(1.1)' }
        ],
    { duration: motion.matches ? 220 : 950, easing: 'ease-out' });
    const current = animation;
    const restoreGlow = () => {
      if (animation === current) button.removeAttribute('data-glow-paused');
    };
    current.finished.then(restoreGlow, restoreGlow);
  });

  motion.addEventListener('change', () => animation?.cancel());
})();
