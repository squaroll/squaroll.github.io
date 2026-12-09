function initPlaneCursor() {
  document.body.insertAdjacentHTML('beforeend', `
  <svg class="plane-cursor" width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <defs>
      <!-- Match the shapes in the static cursor assets in src/. -->
      <path id="cursor-plane-shape" transform="translate(4 4) rotate(20) scale(.95) translate(-4 -4)" d="M5.45 4.45 27.1 12.8
        Q29.65 13.8 26.8 15.25
        C19.7 18 17.15 18.85 14.9 25.2
        Q13.9 28.1 12.8 25.35
        L4.25 5.55
        Q3.5 3.7 5.45 4.45Z"/>
      <path id="cursor-text-shape" d="M10 4.5C13.8 4.5 16 6.7 16 10.4C16 6.7 18.2 4.5 22 4.5
        M16 10.4V21.6
        M10 27.5C13.8 27.5 16 25.3 16 21.6C16 25.3 18.2 27.5 22 27.5
        M13 16H19"/>
      <mask id="cursor-ink-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32">
        <use class="cursor-plane-geometry" href="#cursor-plane-shape" fill="white"/>
        <use class="cursor-text-geometry" href="#cursor-text-shape" fill="none" stroke="white"
          stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>
      </mask>
      <radialGradient id="cursor-wave-blue">
        <stop offset=".5"/>
        <stop offset="1" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <g class="cursor-plane-geometry" fill="none" stroke-linejoin="round">
      <use href="#cursor-plane-shape" stroke="#000" stroke-width="7"/>
      <use href="#cursor-plane-shape" stroke="#fff" stroke-width="3.8"/>
    </g>
    <g class="cursor-text-geometry" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <use href="#cursor-text-shape" stroke="#000" stroke-width="7"/>
      <use href="#cursor-text-shape" stroke="#fff" stroke-width="4.2"/>
    </g>
    <g mask="url(#cursor-ink-mask)">
      <rect class="plane-cursor-ink" width="32" height="32"/>
      <g class="plane-cursor-waves">
        <circle r="0" fill="url(#cursor-wave-blue)"/>
      </g>
    </g>
  </svg>`);
  const cursor = document.querySelector('.plane-cursor');
  const base = cursor.querySelector('.plane-cursor-ink');
  const waveLayer = cursor.querySelector('.plane-cursor-waves');
  const wave = waveLayer.querySelector('circle');
  // The solid inner half of each wave must cover the farthest point of its shape.
  const plane = { x: 2, y: 3, radius: 56 };
  const text = { x: 16, y: 16, radius: 30 };
  const releaseRadius = 6;
  const duration = 200;
  let mode;
  let frame = 0;
  let releasedAt;
  let visible = false;
  let pressed = false;

  function setMode(next) {
    if (mode === next) return;
    mode = next;
    cursor.classList.toggle('is-text-mode', mode === text);
    cursor.style.transformOrigin = `${mode.x}px ${mode.y}px`;
    waveLayer.setAttribute('transform', `translate(${mode.x} ${mode.y}) scale(${mode.radius / plane.radius})`);
  }

  function stopWave() {
    cancelAnimationFrame(frame);
    frame = 0;
    wave.setAttribute('r', 0);
  }

  function animate(now) {
    const progress = Math.max(0, (now - releasedAt) / duration);
    if (progress >= 1) {
      base.classList.remove('is-pressed');
      stopWave();
      return;
    }
    wave.setAttribute('r', releaseRadius + progress * (plane.radius - releaseRadius));
    frame = requestAnimationFrame(animate);
  }

  function setPressed(next) {
    if (pressed === next) return;
    pressed = next;
    cursor.classList.toggle('is-pressed', pressed);
    if (pressed) {
      stopWave();
      base.classList.add('is-pressed');
      return;
    }
    releasedAt = performance.now();
    wave.setAttribute('r', releaseRadius);
    frame = requestAnimationFrame(animate);
  }

  function reset() {
    if (!visible) return;
    visible = pressed = false;
    document.body.classList.remove('is-plane-cursor-visible');
    cursor.classList.remove('is-pressed');
    base.classList.remove('is-pressed');
    stopWave();
  }

  function trackPointer(event) {
    if (event.pointerType !== 'mouse') {
      if (event.type === 'pointerdown') reset();
      return;
    }
    const { clientX: x, clientY: y } = event;
    if (x < 0 || y < 0 || x >= window.innerWidth || y >= window.innerHeight) {
      reset();
      return;
    }
    const textTarget = event.target?.closest?.('.text-cursor');
    const control = event.target?.closest?.('a[href], button, summary');
    setMode(textTarget && !control ? text : plane);
    cursor.style.translate = `${x - mode.x}px ${y - mode.y}px`;
    if (!visible) {
      visible = true;
      document.body.classList.add('is-plane-cursor-visible');
    }
    setPressed((event.buttons & 1) !== 0);
  }

  const pointerOptions = { capture: true, passive: true };
  for (const type of ['pointerover', 'pointermove', 'pointerdown', 'pointerup']) {
    window.addEventListener(type, trackPointer, pointerOptions);
  }
  window.addEventListener('pointerout', (event) => {
    if (event.pointerType === 'mouse' && !event.relatedTarget) reset();
  }, pointerOptions);
  window.addEventListener('pointercancel', (event) => {
    if (event.pointerType === 'mouse') reset();
  }, pointerOptions);
  window.addEventListener('blur', reset);
}

initPlaneCursor();
