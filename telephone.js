(() => {
  const telephone = document.querySelector('.contact-telephone img');
  if (!telephone) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let timer;
  let ring;

  function scheduleRing() {
    clearTimeout(timer);
    ring?.cancel();
    if (!visible || motion.matches || document.hidden) return;
    timer = setTimeout(() => {
      ring = telephone.animate([
        { transform: 'none' },
        { transform: 'translateX(-1px) rotate(-1.3deg)' },
        { transform: 'translateX(1px) rotate(1.2deg)' },
        { transform: 'translateX(-1px) rotate(-.9deg)' },
        { transform: 'translateX(.8px) rotate(.7deg)' },
        { transform: 'none' }
      ], { duration: 450, easing: 'ease-in-out' });
      ring.onfinish = scheduleRing;
    }, 10000 + Math.random() * 15000);
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .25;
    scheduleRing();
  }, { threshold: .25 });

  observer.observe(telephone);
  motion.addEventListener('change', scheduleRing);
  document.addEventListener('visibilitychange', scheduleRing);
})();
