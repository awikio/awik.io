const buttons = new Map(
  [...document.querySelectorAll('[data-candy]')].map(button => [button.dataset.candy, button])
);
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const poofImage = new Image(295, 220);
poofImage.className = 'candy-poof';
poofImage.alt = '';
poofImage.src = 'assets/illustrations/candy/poof.webp';

export function eatCandy(id) {
  const button = buttons.get(id);
  if (!button || button.disabled) return false;

  if (button.matches(':focus-visible')) {
    const pieces = [...button.closest('section').querySelectorAll('[data-candy]')];
    const index = pieces.indexOf(button);
    const next = [...pieces.slice(index + 1), ...pieces.slice(0, index)].find(piece => !piece.disabled);
    next?.focus({ preventScroll: true });
  }
  button.disabled = true;

  if (motion.matches) {
    button.style.visibility = 'hidden';
    return true;
  }

  const piece = button.querySelector('img');
  const poof = poofImage.cloneNode();
  button.after(poof);
  const shrink = piece.animate([
    { scale: 1, opacity: 1 },
    { scale: .2, opacity: 0 }
  ], { duration: 105, easing: 'ease-in', fill: 'forwards' });
  const burst = poof.animate([
    { scale: .65, opacity: 1 },
    { scale: 1.2, opacity: 0 }
  ], { delay: 105, duration: 245, easing: 'ease-out', fill: 'forwards' });

  shrink.onfinish = () => {
    button.style.visibility = 'hidden';
    shrink.cancel();
  };
  burst.onfinish = () => poof.remove();
  return true;
}

for (const [id, button] of buttons) {
  button.addEventListener('click', () => eatCandy(id));
}
