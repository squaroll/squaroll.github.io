const root = document.documentElement;
root.classList.add('intro-pending');

function initIntro(revealOrbit) {
  const start = document.querySelector('.wordmark-start');
  const end = document.querySelector('.wordmark-end');
  const caret = document.querySelector('.wordmark-caret');
  const startLength = start.textContent.length;
  const endLength = end.textContent.length;
  let column = 0;
  let part = start;
  let timer;

  function finish() {
    caret.classList.remove('caret-blinking');
    root.classList.remove('intro-pending');
    root.classList.add('intro-complete');
  }

  function typeCharacter() {
    if (part === start && column === startLength) {
      part = end;
      column = 0;
      end.append(caret);
      caret.style.setProperty('--column', column);
      return;
    }

    column++;
    part.style.setProperty('--typed', column);
    caret.style.setProperty('--column', column);
    if (part === end && column === endLength - 3) {
      root.classList.add('orbit-ready');
      revealOrbit();
    }
    if (part === end && column === endLength) {
      clearInterval(timer);
      caret.classList.add('caret-blinking');
      setTimeout(finish, 320);
    }
  }

  requestAnimationFrame(() => requestAnimationFrame(() => {
    timer = setInterval(typeCharacter, 34);
  }));
}

function initGlyphField() {
  const canvas = document.querySelector('.glyph-field');
  const orbitRegion = document.querySelector('.orbit');
  const navigation = document.querySelector('.orbit-nav');
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const glyphs = '.:;+i1tfLC0G8W@';
  const tau = Math.PI * 2;
  const perspectiveDepth = .24;
  const radius = 1 + .36 * 1.047;
  const projectedRadius = radius / Math.sqrt(1 - (radius * perspectiveDepth) ** 2);
  const maxRippleShift = 6;
  const dotSpacing = 2.7;
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const previousEdges = {};
  let width, height, cellWidth, cellHeight, cols, rows, originX, originY;
  let orbitX, orbitY, orbitSize, orbitWidth, orbitHeight;
  let glyphFont, dotFont, glyphMetrics;
  let depths, values, backdrop;
  let time = 0;
  let lastFrame = 0;
  let dragTilt = 0;
  let dragYaw = 0;
  let drag;
  let ignoreOrbitClick = false;
  let orbitVisible = false;
  let fadeStart = -Infinity;
  let pulses = [];

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    ({ width, height } = bounds);
    const orbitBounds = orbitRegion.getBoundingClientRect();
    ({ width: orbitWidth, height: orbitHeight } = orbitBounds);
    orbitX = orbitBounds.left - bounds.left + orbitBounds.width / 2;
    orbitY = orbitBounds.top - bounds.top + orbitBounds.height / 2;

    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);

    const dotSize = Math.min(12.5, 9 + orbitBounds.width * .00525);
    const fontFamily = '"Cascadia Mono", Consolas, monospace';
    dotFont = `600 ${dotSize}px ${fontFamily}`;
    glyphFont = `600 ${dotSize + .75}px ${fontFamily}`;
    cellWidth = dotSize * .69;
    cellHeight = dotSize * .91;
    cols = Math.max(1, Math.floor(width / cellWidth));
    rows = Math.max(1, Math.floor(height / cellHeight));
    originX = (width - (cols - 1) * cellWidth) / 2;
    originY = (height - (rows - 1) * cellHeight) / 2;
    ctx.font = glyphFont;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    glyphMetrics = Array.from(glyphs, (glyph) => ctx.measureText(glyph));
    const glyphInset = Math.max(...glyphMetrics.map((metrics) => Math.max(
      cellWidth / 2 + metrics.actualBoundingBoxLeft,
      cellWidth / 2 + metrics.actualBoundingBoxRight,
      cellHeight / 2 + metrics.actualBoundingBoxAscent,
      cellHeight / 2 + metrics.actualBoundingBoxDescent,
    )));
    // Leave room for perspective, grid rounding, and the largest ripple.
    const availableRadius = Math.min(orbitWidth, orbitHeight) / 2 - glyphInset - radius * maxRippleShift;
    orbitSize = Math.max(0, availableRadius / projectedRadius);
    ctx.shadowColor = 'rgba(0, 110, 255, .5)';
    const backdropY = orbitY - orbitBounds.height * .02;
    const backdropRadius = Math.max(10, orbitBounds.width * .66);
    backdrop = ctx.createRadialGradient(orbitX, backdropY, 10, orbitX, backdropY, backdropRadius);
    backdrop.addColorStop(0, '#e8f2ff');
    backdrop.addColorStop(1, '#ffffff');
    depths = new Float32Array(cols * rows);
    values = new Float32Array(cols * rows);
    render();
  }

  function ripple(x, y) {
    let strength = 0;
    for (const pulse of pulses) {
      const age = time - pulse.start;
      const distance = Math.hypot(x - pulse.x, y - pulse.y);
      const band = (distance - age * 340) / 33;
      strength += Math.exp(-band * band) * Math.max(0, 1 - age / 1.55);
    }
    return strength;
  }

  function plot(x, y, z, light) {
    const col = Math.round((x - originX) / cellWidth);
    const row = Math.round((y - originY) / cellHeight);
    if (col < 0 || col >= cols || row < 0 || row >= rows) return;
    const index = row * cols + col;
    if (z <= depths[index]) return;
    depths[index] = z;
    values[index] = light;
  }

  function drawDots() {
    ctx.font = dotFont;
    for (let row = 0; row * dotSpacing <= rows - 1; row++) {
      const y = originY + row * dotSpacing * cellHeight;
      const rowIndex = Math.round(row * dotSpacing) * cols;
      for (let col = 0; col * dotSpacing <= cols - 1; col++) {
        if (values[rowIndex + Math.round(col * dotSpacing)] > 0) continue;
        const x = originX + col * dotSpacing * cellWidth;
        ctx.globalAlpha = Math.min(1, .24 + ripple(x, y) * .6);
        ctx.fillText(row % 5 === 0 && col % 5 === 0 ? '+' : '·', x, y);
      }
    }
  }

  function orbit(spin) {
    const tilt = Math.max(.46, .69 + Math.sin(time * .68) * .21 + pointer.y * .32) + dragTilt;
    const yaw = .32 + Math.sin(time * .37) * .32 + pointer.x * .57 + dragYaw;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const cb = Math.cos(yaw), sb = Math.sin(yaw);

    for (let i = 0; i < 186; i++) {
      const u = i * tau / 186;
      const cu = Math.cos(u), su = Math.sin(u);
      const tube = .36 * (1 + .047 * Math.sin(u * 3 - spin * 3));
      for (let j = 0; j < 76; j++) {
        const v = j * tau / 76;
        const cv = Math.cos(v), sv = Math.sin(v);
        const px = (1 + tube * cv) * cu;
        const py = (1 + tube * cv) * su;
        const pz = tube * sv;
        const y = ca * py - sa * pz;
        const az = sa * py + ca * pz;
        const x = cb * px + sb * az;
        const z = cb * az - sb * px;
        const perspective = 1 / (1 - z * perspectiveDepth);
        const sx = orbitX + x * orbitSize * perspective;
        const sy = orbitY + y * orbitSize * perspective;
        const lightY = ca * (cv * su) - sa * sv;
        const lightZ = cb * (sa * (cv * su) + ca * sv) - sb * (cv * cu);
        const highlight = Math.max(0, lightZ * .74 - lightY * .64);
        const shimmer = .045 * Math.sin(u * 11 + v * 4 - time * 3.8);
        const kick = ripple(sx, sy);
        const shift = Math.min(1, kick) * maxRippleShift;
        plot(sx + x * shift, sy + y * shift, z, .19 + highlight * .76 + shimmer + kick * .45);
      }
    }
  }

  function render() {
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, width, height);
    depths.fill(-Infinity);
    values.fill(0);
    const opacity = orbitVisible ? Math.min(1, Math.max(0, (performance.now() - fadeStart) / 140)) : 0;
    if (orbitVisible) orbit(time * .32);
    let left = Infinity;
    let right = -Infinity;
    let top = Infinity;
    let bottom = -Infinity;

    ctx.fillStyle = '#006eff';
    drawDots();
    ctx.font = glyphFont;
    for (let row = 0; row < rows; row++) {
      const y = originY + row * cellHeight;
      for (let col = 0; col < cols; col++) {
        const value = values[row * cols + col];
        const x = originX + col * cellWidth;

        if (value > 0) {
          const level = Math.round(Math.min(1, value) * (glyphs.length - 1));
          const metrics = glyphMetrics[level];
          left = Math.min(left, x - metrics.actualBoundingBoxLeft);
          right = Math.max(right, x + metrics.actualBoundingBoxRight);
          top = Math.min(top, y - metrics.actualBoundingBoxAscent);
          bottom = Math.max(bottom, y + metrics.actualBoundingBoxDescent);
          if (opacity > 0) {
            ctx.shadowBlur = opacity === 1 && value > .75 ? 7 : 0;
            ctx.globalAlpha = Math.min(1, .16 + value * .89) * opacity;
            ctx.fillText(glyphs[level], x, y);
          }
        }
      }
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    if (Number.isFinite(left)) {
      updateEdge('left', left - (orbitX - orbitWidth / 2));
      updateEdge('right', orbitX + orbitWidth / 2 - right);
      updateEdge('top', top - (orbitY - orbitHeight / 2));
      updateEdge('bottom', orbitY + orbitHeight / 2 - bottom);
    }
  }

  function updateEdge(side, inset) {
    const rounded = Math.floor(Math.max(0, inset));
    if (rounded === previousEdges[side]) return;
    previousEdges[side] = rounded;
    navigation.style.setProperty(`--edge-${side}`, `${rounded}px`);
  }

  function animate(now) {
    const delta = lastFrame ? Math.min(.03, (now - lastFrame) / 1000) : 1 / 60;
    lastFrame = now;
    time += delta;
    const ease = 1 - Math.exp(-delta * 9);
    pointer.x += (pointer.targetX - pointer.x) * ease;
    pointer.y += (pointer.targetY - pointer.y) * ease;
    pulses = pulses.filter((pulse) => time - pulse.start < 1.55);
    render();
    requestAnimationFrame(animate);
  }

  function releasePulse(x, y) {
    if (orbitVisible) pulses = [...pulses.slice(-3), { x, y, start: time }];
  }

  orbitRegion.addEventListener('pointerdown', (event) => {
    if (drag || event.button !== 0 || !event.isPrimary) return;
    ignoreOrbitClick = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    orbitRegion.setPointerCapture(event.pointerId);
    orbitRegion.classList.add('is-dragging');
  });
  orbitRegion.addEventListener('pointermove', (event) => {
    if (drag) {
      if (event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!ignoreOrbitClick && Math.hypot(dx, dy) < 4) return;
      ignoreOrbitClick = true;
      const sensitivity = Math.PI / Math.max(1, Math.min(orbitWidth, orbitHeight));
      dragTilt = (dragTilt - dy * sensitivity) % tau;
      dragYaw = (dragYaw + dx * sensitivity) % tau;
      drag.x = event.clientX;
      drag.y = event.clientY;
      return;
    }
    const bounds = orbitRegion.getBoundingClientRect();
    pointer.targetX = (event.clientX - bounds.left) / bounds.width * 2 - 1;
    pointer.targetY = (event.clientY - bounds.top) / bounds.height * 2 - 1;
  });
  orbitRegion.addEventListener('lostpointercapture', (event) => {
    if (event.pointerId !== drag?.id) return;
    drag = undefined;
    orbitRegion.classList.remove('is-dragging');
  });
  orbitRegion.addEventListener('pointerleave', () => {
    pointer.targetX = pointer.targetY = 0;
  });
  document.addEventListener('click', (event) => {
    if (event.target === orbitRegion && event.detail > 0 && ignoreOrbitClick) return;
    const bounds = canvas.getBoundingClientRect();
    releasePulse(event.clientX - bounds.left, event.clientY - bounds.top);
  });
  orbitRegion.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.repeat) return;
    orbitRegion.classList.add('is-focus-outline-hidden');
    releasePulse(orbitX, orbitY);
  });
  orbitRegion.addEventListener('blur', () => {
    orbitRegion.classList.remove('is-focus-outline-hidden');
  });
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  observer.observe(orbitRegion);
  return () => {
    orbitVisible = true;
    fadeStart = performance.now();
    requestAnimationFrame(animate);
    render();
  };
}

document.addEventListener('DOMContentLoaded', () => initIntro(initGlyphField()));
