(() => {
  const layer = document.querySelector('.bird-layer');
  if (!layer) return;

  // Anchor fractions refer to the visible artwork: feet when perched, body in flight.
  const poses = {
    idle: { width: 0.88, anchor: [0.69, 0.94] },
    curious: { width: 0.88, anchor: [0.68, 0.94] },
    'flying-up': { width: 1.19, anchor: [0.55, 0.64] },
    'flying-down': { width: 0.94, anchor: [0.56, 0.36] }
  };

  async function loadSprite(name, { width, anchor: [anchorX, anchorY] }) {
    const image = new Image();
    image.alt = '';
    image.src = `assets/characters/bird/${name}.webp`;
    await image.decode();

    // Measure a small sample so transparent image margins do not affect scale or alignment.
    const canvas = document.createElement('canvas');
    const scale = 256 / Math.max(image.naturalWidth, image.naturalHeight);
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    let left = canvas.width;
    let right = 0;
    let top = canvas.height;
    let bottom = 0;
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        if (pixels[(y * canvas.width + x) * 4 + 3] < 48) continue;
        left = Math.min(left, x);
        right = Math.max(right, x + 1);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y + 1);
      }
    }
    if (right <= left) throw new Error(`Empty bird sprite: ${name}`);

    const units = 100 * width / (right - left);
    image.dataset.sprite = name;
    image.style.width = `${canvas.width * units}%`;
    image.style.left = `${-(left + (right - left) * anchorX) * units}%`;
    image.style.top = `${-(top + (bottom - top) * anchorY) * units}%`;
    return image;
  }

  const randomBetween = (min, max) => min + Math.random() * (max - min);
  const position = ({ x, y }) => ({ left: `${x}px`, top: `${y}px` });

  function arc(start, firstControl, secondControl, end) {
    return Array.from({ length: 25 }, (_, index) => {
      const t = index / 24;
      const inverse = 1 - t;
      const coordinate = axis => inverse ** 3 * start[axis]
        + 3 * inverse ** 2 * t * firstControl[axis]
        + 3 * inverse * t ** 2 * secondControl[axis]
        + t ** 3 * end[axis];
      return position({ x: coordinate('x'), y: coordinate('y') });
    });
  }

  class SceneBird {
    constructor(layer, sprites, perches) {
      this.layer = layer;
      this.perches = perches;
      this.sections = perches.map(perch => perch.closest('section'));
      this.scenes = [...new Set(this.sections)];
      this.perchIndex = 0;
      this.element = document.createElement('div');
      this.element.className = 'workspace-bird';
      this.element.hidden = true;
      this.element.append(...sprites);
      this.layer.append(this.element);
      this.scaleReference = document.querySelector('[data-bird-scale]') ?? perches[0];
      // The entrance starts with the entire bird outside the right edge.
      this.entranceClearance = Math.max(...sprites.map(sprite =>
        (parseFloat(sprite.style.left) + parseFloat(sprite.style.width)) / 100
      ));

      const layout = new ResizeObserver(() => this.updatePosition());
      for (const element of new Set([document.body, this.scaleReference, ...perches])) {
        layout.observe(element);
      }
      window.addEventListener('resize', () => this.updatePosition());
      document.fonts.ready.then(() => this.updatePosition());

      this.motion = matchMedia('(prefers-reduced-motion: reduce)');
      this.motion.addEventListener('change', () => this.updateMotion());
      document.addEventListener('visibilitychange', () => this.updateVisibility());
      window.addEventListener('scroll', () => this.queueSectionCheck(), { passive: true });
      this.updatePosition();
      this.updateMotion();
    }

    visibleSection() {
      // Compare how much viewport space each section occupies, even if it is taller than the viewport.
      let section = null;
      let largest = 0;
      for (const scene of this.scenes) {
        const { top, bottom } = scene.getBoundingClientRect();
        const visible = Math.min(bottom, window.innerHeight) - Math.max(top, 0);
        if (visible <= largest) continue;
        largest = visible;
        section = scene;
      }
      return section;
    }

    queueSectionCheck() {
      if (this.sectionFrame || document.hidden || this.motion.matches) return;
      this.sectionFrame = requestAnimationFrame(() => {
        this.sectionFrame = null;
        this.checkSection();
      });
    }

    checkSection() {
      const section = this.visibleSection();
      if (section === this.candidate) return;
      this.candidate = section;
      clearTimeout(this.dwellTimer);
      if (!section) return;
      if (section === this.activeSection) {
        this.followSection();
        return;
      }
      this.dwellTimer = setTimeout(() => {
        if (document.hidden || this.motion.matches) return;
        if (this.visibleSection() !== section) {
          this.checkSection();
          return;
        }
        this.activeSection = section;
        this.followSection();
      }, 2800);
    }

    followSection() {
      if (this.flight || this.motion.matches || document.hidden
        || this.activeSection !== this.candidate) return;
      if (!this.element.hidden && this.sections[this.perchIndex] === this.activeSection) return;
      const destination = this.choosePerch();
      if (destination === undefined) return;
      clearTimeout(this.timer);
      this.pending = null;
      if (this.element.hidden) this.enter(destination);
      else this.travel(destination);
    }

    choosePerch(visibleOnly = false) {
      const options = [];
      let nearest;
      let nearestDistance = Infinity;
      this.perches.forEach((perch, index) => {
        if (this.sections[index] !== this.activeSection || (!this.element.hidden && index === this.perchIndex)) return;
        const rect = perch.getBoundingClientRect();
        const y = rect.top + rect.height * Number(perch.dataset.birdPerch.split(' ')[1]) / 100;
        if (y >= 0 && y <= window.innerHeight) options.push(index);
        const distance = Math.abs(y - window.innerHeight / 2);
        if (distance < nearestDistance) {
          nearest = index;
          nearestDistance = distance;
        }
      });
      if (options.length) return options[Math.floor(Math.random() * options.length)];
      if (!visibleOnly) return nearest;
    }

    schedule(delay, action) {
      this.pending = { delay, action };
      this.resumeTimer();
    }

    resumeTimer() {
      if (!this.pending || document.hidden) return;
      const task = this.pending;
      task.deadline = performance.now() + task.delay;
      this.timer = setTimeout(() => {
        if (document.hidden) return;
        this.pending = null;
        task.action();
      }, task.delay);
    }

    updateVisibility() {
      const paused = document.hidden;
      this.element.toggleAttribute('data-paused', paused || this.motion.matches);
      if (paused) {
        this.resetSectionCheck();
        clearTimeout(this.timer);
        if (this.pending?.deadline !== undefined) {
          this.pending.delay = Math.max(0, this.pending.deadline - performance.now());
          delete this.pending.deadline;
        }
        this.flight?.pause();
      } else if (!this.motion.matches) {
        this.flight?.play();
        this.resumeTimer();
        this.queueSectionCheck();
      }
    }

    resetSectionCheck() {
      clearTimeout(this.dwellTimer);
      cancelAnimationFrame(this.sectionFrame);
      this.sectionFrame = null;
      this.candidate = undefined;
    }

    updateMotion() {
      this.element.toggleAttribute('data-paused', this.motion.matches || document.hidden);
      if (this.motion.matches) {
        this.resetSectionCheck();
        clearTimeout(this.timer);
        this.pending = null;
        if (this.flight) this.flight.pause();
        else this.settle();
      } else if (!document.hidden) {
        if (this.flight) this.flight.play();
        else if (!this.element.hidden) this.lookAround();
        this.queueSectionCheck();
      }
    }

    point(index) {
      const perch = this.perches[index];
      const rect = perch.getBoundingClientRect();
      const bounds = this.layer.getBoundingClientRect();
      const [x, y] = perch.dataset.birdPerch.split(' ').map(Number);
      return {
        x: rect.left - bounds.left + rect.width * x / 100,
        y: rect.top - bounds.top + rect.height * y / 100
      };
    }

    turn(facingRight) {
      this.element.style.transform = facingRight ? '' : 'scaleX(-1)';
    }

    updatePosition() {
      this.layer.style.setProperty('--bird-page-height', `${document.body.getBoundingClientRect().height}px`);
      this.size = this.scaleReference.getBoundingClientRect().width * .075;
      this.element.style.width = `${this.size}px`;
      if (this.flight) {
        const { frames, facingRight } = this.flightPath();
        this.turn(facingRight);
        this.flight.effect.setKeyframes(frames);
      } else if (!this.element.hidden) {
        Object.assign(this.element.style, position(this.point(this.perchIndex)));
      }
      this.queueSectionCheck();
    }

    settle() {
      Object.assign(this.element.style, position(this.point(this.perchIndex)));
      this.element.dataset.pose = 'idle';
      this.element.hidden = false;
    }

    fly(destination, path, duration) {
      this.flightPath = path;
      const { frames, facingRight } = path();
      this.turn(facingRight);
      this.element.dataset.pose = 'flight';
      this.element.hidden = false;
      const flight = this.element.animate(frames, {
        duration,
        easing: 'cubic-bezier(.36,.13,.43,1)',
        fill: 'both'
      });
      this.flight = flight;
      flight.onfinish = () => {
        if (this.flight !== flight) return;
        this.flight = null;
        this.perchIndex = destination;
        this.settle();
        flight.cancel();
        this.followSection();
        if (!this.flight) this.lookAround();
      };
    }

    enter(destination) {
      this.fly(destination, () => {
        const end = this.point(destination);
        const right = this.layer.clientWidth + this.size * this.entranceClearance + 2;
        return {
          facingRight: false,
          frames: arc(
            { x: right, y: end.y - this.size * 3.5 },
            { x: right - this.size * 2.5, y: end.y - this.size * 5 },
            { x: end.x - this.size * 2, y: end.y - this.size * 2 },
            end
          )
        };
      }, 1850);
    }

    lookAround() {
      this.schedule(randomBetween(2900, 6500), () => {
        this.element.dataset.pose = 'curious';
        this.schedule(randomBetween(950, 1750), () => {
          this.element.dataset.pose = 'idle';
          const destination = this.activeSection === this.candidate
            && this.sections[this.perchIndex] === this.activeSection
            && Math.random() < .4
            ? this.choosePerch(true)
            : undefined;
          if (destination === undefined) this.lookAround();
          else this.travel(destination);
        });
      });
    }

    travel(to) {
      const from = this.perchIndex;
      const start = this.point(from);
      const end = this.point(to);
      const distance = Math.hypot(end.x - start.x, end.y - start.y);
      const duration = Math.min(2900, 1400 + distance * .85) * randomBetween(.9, 1.1);
      const firstBend = randomBetween(.19, .32);
      const secondBend = randomBetween(.64, .83);
      const lift = randomBetween(1.7, 3.1);

      this.fly(to, () => {
        const start = this.point(from);
        const end = this.point(to);
        const dx = end.x - start.x;
        const rise = this.size * lift;
        return {
          facingRight: dx >= 0,
          frames: arc(
            start,
            { x: start.x + dx * firstBend, y: start.y - rise },
            { x: start.x + dx * secondBend, y: end.y - rise * .75 },
            end
          )
        };
      }, duration);
    }
  }

  const perches = [...document.querySelectorAll('[data-bird-perch]')];
  if (!perches.length) return;
  const pageReady = document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise(resolve => window.addEventListener('load', resolve, { once: true }));
  const spritesReady = Promise.all(Object.entries(poses).map(([name, pose]) => loadSprite(name, pose)));
  Promise.all([pageReady, spritesReady])
    .then(([, sprites]) => new SceneBird(layer, sprites, perches))
    .catch(() => {
      // The scene remains usable while one or more bird assets are unavailable.
    });
})();
