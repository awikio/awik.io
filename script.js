(() => {
  const copy = {
    sv: {
      skip: 'Till innehållet', navigation: 'Huvudnavigation', language: 'Välj språk',
      home: 'Hem', projects: 'Projekt', about: 'Om mig', contact: 'Kontakt',
      intro: "Från idé till verklighet.",
      description: "Jag är utvecklare med en förkärlek för nya idéer, kreativa projekt och digitala lösningar på vardagliga problem.",
      portrait: 'Illustration av Andreas Wik',
      aboutInvitation: 'Hör av dig om du vill bygga nåt kul!',
      aboutHello: 'Säg hej!',
      contactTelephone: 'Skicka e-post till hej@awik.io',
      vapePuff: 'Visa ett tecknat rökmoln',
      aboutScene: 'Andreas lagar mat och Yasmine planterar om en växt',
      deskLamp: 'Skrivbordslampa',
      paperBall: 'Kasta pappersbollen i papperskorgen',
      sadlaOmDescription: "Vad skulle du kunna jobba med istället? Sadla om hjälper människor att upptäcka nya karriärmöjligheter utifrån vilka de är, vad de kan och vad de vill göra framöver.",
      jennyDescription: "En webbplats för en personlig tränare som själv gjort en fantastisk resa och idag hjälper andra att förändra sina liv genom träning och hälsa.",
      jennyLink: 'Till projektet',
      sadlaOmStatus: 'Vilken sekund som helst …',
      moreProjects: 'Mer är på gång.',
      eraserNote: '13 av 14 symboler. AI drog gränsen där.',
      eraserVideo: 'Öppna en YouTube-video i en ny flik',
      candySour: 'Sur flaska', candyRaspberry: 'Hallongodis', candyCola: 'Colaflaska',
      candyLiquorice: 'Lakritsskalle', candyRaspberrySkull: 'Hallonskalle', candyChocolate: 'Chokladbit',
      meta: 'Andreas Wiks lilla hörn av internet. Nyfikenhet, digitala idéer och annat som blir till.',
      logo: 'awik.io — startsida'
    },
    en: {
      skip: 'Skip to content', navigation: 'Main navigation', language: 'Choose language',
      home: 'Home', projects: 'Projects', about: 'About me', contact: 'Contact',
      intro: "From idea to reality.",
      description: "I'm a developer with a passion for new ideas, creative projects and digital solutions to everyday problems.",
      portrait: 'Illustration of Andreas Wik',
      aboutInvitation: 'Get in touch if you fancy building something fun!',
      aboutHello: 'Say hello!',
      contactTelephone: 'Send an email to hej@awik.io',
      vapePuff: 'Show a cartoon smoke puff',
      aboutScene: 'Andreas is cooking and Yasmine is repotting a plant',
      deskLamp: 'Desk lamp',
      paperBall: 'Toss the paper ball into the bin',
      sadlaOmDescription: "What else could you do for a living? Sadla om helps people discover new career opportunities based on who they are, what they know and where they want to go next.",
      jennyDescription: "A website for a personal trainer who has been on an incredible journey herself and now helps others transform their lives through fitness and health.",
      jennyLink: 'Visit project',
      sadlaOmStatus: 'Any minute now …',
      moreProjects: 'More in the making.',
      eraserNote: '13 out of 14 symbols. AI drew the line there.',
      eraserVideo: 'Open a YouTube video in a new tab',
      candySour: 'Sour bottle', candyRaspberry: 'Raspberry candy', candyCola: 'Cola bottle',
      candyLiquorice: 'Liquorice skull', candyRaspberrySkull: 'Raspberry skull', candyChocolate: 'Chocolate',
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
    document.querySelector('[data-alt=portrait]').alt = strings.portrait;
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
  document.querySelectorAll('.nav-projects, .nav-about, .nav-contact, .about-contact-link').forEach(link => {
    const section = document.getElementById(link.hash.slice(1));
    link.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !section) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      section.focus({ preventScroll: true });
      section.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
      });
    });
  });
})();
