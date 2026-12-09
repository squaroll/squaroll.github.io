function initPlaneCursor() {
  const cursor = document.querySelector('.plane-cursor');
  const base = cursor.querySelector('.plane-cursor-ink');
  const waveLayer = cursor.querySelector('.plane-cursor-waves');
  const hotspot = { x: 2, y: 3 };
  const duration = 200;
  // The solid inner half must cover the 27 px between the hotspot and the far tip.
  const fullRadius = 56;
  const waves = [];
  let frame = 0;
  let visible = false;
  let pressed = false;
  cursor.style.transformOrigin = `${hotspot.x}px ${hotspot.y}px`;

  function animate(now) {
    // Completed waves become the base. Newer waves keep covering them in order.
    while (waves.length && now - waves[0].start >= duration) {
      const wave = waves.shift();
      base.classList.toggle('is-pressed', wave.pressed);
      wave.circle.remove();
    }
    for (const { circle, start } of waves) {
      circle.setAttribute('r', Math.max(0, (now - start) / duration) * fullRadius);
    }
    frame = waves.length ? requestAnimationFrame(animate) : 0;
  }

  function setPressed(next) {
    if (pressed === next) return;
    pressed = next;
    cursor.classList.toggle('is-pressed', pressed);
    const circle = document.createElementNS(cursor.namespaceURI, 'circle');
    circle.setAttribute('cx', hotspot.x);
    circle.setAttribute('cy', hotspot.y);
    circle.setAttribute('r', 0);
    circle.setAttribute('fill', pressed ? 'url(#cursor-wave-green)' : 'url(#cursor-wave-blue)');
    waveLayer.append(circle);
    waves.push({ circle, pressed, start: performance.now() });
    if (!frame) frame = requestAnimationFrame(animate);
  }

  function reset() {
    if (!visible) return;
    visible = pressed = false;
    document.body.classList.remove('is-plane-cursor-visible');
    cursor.classList.remove('is-pressed');
    base.classList.remove('is-pressed');
    waveLayer.replaceChildren();
    waves.length = 0;
    cancelAnimationFrame(frame);
    frame = 0;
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
    cursor.style.translate = `${x - hotspot.x}px ${y - hotspot.y}px`;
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
