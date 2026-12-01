(() => {
  const copy = {
    sv: {
      skip: 'Till innehållet', navigation: 'Huvudnavigation', language: 'Välj språk',
      home: 'Hem', projects: 'Projekt', soon: 'snart!', about: 'Om mig', contact: 'Kontakt',
      edition: 'En personlig liten hörna av internet',
      intro: 'Nyfiken av naturen. Skapare av digitala saker. Och en och annan omväg.',
      description: 'Hej, jag är Andreas! Här samlar jag så småningom det jag bygger, funderar på och inte riktigt kan låta bli att testa.',
      portrait: 'Plats för en framtida tecknad Andreas',
      meta: 'Andreas Wiks lilla hörn av internet. Nyfikenhet, digitala idéer och annat som blir till.',
      logo: 'awik.io — startsida'
    },
    en: {
      skip: 'Skip to content', navigation: 'Main navigation', language: 'Choose language',
      home: 'Home', projects: 'Projects', soon: 'soon!', about: 'About me', contact: 'Contact',
      edition: 'A personal little corner of the internet',
      intro: 'Curious by nature. Maker of digital things. With the occasional detour.',
      description: 'Hi, I’m Andreas! This will be a home for the things I build, think about, and just can’t resist trying.',
      portrait: 'Space for a future cartoon Andreas',
      meta: 'Andreas Wik’s little corner of the internet. Curiosity, digital ideas, and things in the making.',
      logo: 'awik.io — home'
    }
  };
  function setLanguage(language) {
    const strings = copy[language];
    document.documentElement.lang = language;
    document.querySelectorAll('[data-i18n]').forEach(element => {
      element.textContent = strings[element.dataset.i18n];
    });
    document.querySelectorAll('[data-label]').forEach(element => {
      element.setAttribute('aria-label', strings[element.dataset.label]);
    });
    document.querySelectorAll('[data-language]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    });
    document.querySelector('#portrait-title').textContent = strings.portrait;
    document.querySelector('.wordmark').setAttribute('aria-label', strings.logo);
    document.querySelector('meta[name="description"]').content = strings.meta;
  }
  let saved;
  try { saved = localStorage.getItem('awik-language'); } catch { /* Private storage may be unavailable. */ }
  const preferred = (navigator.languages?.[0] || navigator.language || 'en').toLowerCase();
  setLanguage(saved === 'sv' || saved === 'en' ? saved : preferred.startsWith('sv') ? 'sv' : 'en');
  document.querySelectorAll('[data-language]').forEach(button => {
    button.addEventListener('click', () => {
      const language = button.dataset.language;
      setLanguage(language);
      try { localStorage.setItem('awik-language', language); } catch { /* Switching still works without storage. */ }
    });
  });
})();
