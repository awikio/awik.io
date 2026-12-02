const lampSwitch = document.querySelector('[data-lamp-switch]');

lampSwitch?.addEventListener('click', () => {
  const isOn = lampSwitch.getAttribute('aria-pressed') === 'true';
  lampSwitch.setAttribute('aria-pressed', String(!isOn));
});
