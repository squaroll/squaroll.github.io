import { createAppleModel, createAppleRenderer } from './apple-model.js';

// Stagger glyph changes across the grid without changing the sampled lighting.
const glyphThresholds = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

const disclosure = document.querySelector('.about-disclosure');
const trigger = disclosure.querySelector('button');
const links = disclosure.querySelector('ul');

function showLinks(open) {
  trigger.setAttribute('aria-expanded', String(open));
  links.hidden = !open;
}

disclosure.addEventListener('pointerenter', (event) => {
  if (event.pointerType === 'mouse') showLinks(true);
});
disclosure.addEventListener('pointerleave', (event) => {
  if (event.pointerType === 'mouse' && !links.contains(document.activeElement)) showLinks(false);
});
trigger.addEventListener('click', (event) => {
  // Hover already opened the list for a mouse. Touch and keyboard toggle it.
  showLinks(event.pointerType === 'mouse' || links.hidden);
});
disclosure.addEventListener('focusout', (event) => {
  if (!disclosure.contains(event.relatedTarget) && !disclosure.matches(':hover')) showLinks(false);
});
document.addEventListener('pointerdown', (event) => {
  if (!disclosure.contains(event.target)) showLinks(false);
});
disclosure.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || links.hidden) return;
  trigger.focus();
  showLinks(false);
});

function initApple(button, renderer) {
  const canvas = button.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const model = createAppleModel(renderer, button.dataset.shape === 'square');
  const colors = getComputedStyle(button);
  const body = { color: glyphInk.blue, glow: glyphInk.blueGlow };
  const leafColor = colors.getPropertyValue('--lime');
  const stemColor = colors.getPropertyValue('--ink');
  const leaf = { color: leafColor, glow: `color-mix(in srgb, ${leafColor} 50%, transparent)` };
  const stem = { color: stemColor, glow: `color-mix(in srgb, ${stemColor} 50%, transparent)` };
  const horizontal = { position: 0, velocity: 0, target: 0 };
  const vertical = { position: 0, velocity: 0, target: 0 };
  let buttonWidth, width, height, columns, rows;
  let drag;
  let suppressClick = false;

  function resize() {
    buttonWidth = button.getBoundingClientRect().width;
    ({ width, height } = canvas.getBoundingClientRect());
    if (!buttonWidth || !width || !height) return;

    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    const fontSize = Math.max(4.75, Math.min(18, buttonWidth / 22));
    ctx.font = `600 ${fontSize}px "Cascadia Mono", Consolas, monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    columns = Math.ceil(width / (fontSize * .69));
    rows = Math.ceil(height / (fontSize * .91));
    model.resize(columns, rows, width / buttonWidth, height / buttonWidth);
  }

  function draw(time, ripples, fieldBounds) {
    if (!columns || !rows) return;
    const pixels = model.sample(time, horizontal.position, vertical.position);
    if (!pixels) return;

    const bounds = fieldBounds && canvas.getBoundingClientRect();
    const originX = bounds ? bounds.left - fieldBounds.left : 0;
    const originY = bounds ? bounds.top - fieldBounds.top : 0;
    const cellWidth = width / columns;
    const cellHeight = height / rows;
    const rowStride = columns * 4;
    ctx.clearRect(0, 0, width, height);
    let material;
    for (let row = 0; row < rows; row++) {
      const y = (row + .5) * cellHeight;
      for (let col = 0; col < columns; col++) {
        const index = ((rows - row - 1) * columns + col) * 4;
        const alpha = index + 3;
        if (!pixels[alpha]) continue;

        const red = pixels[index];
        const green = pixels[index + 1];
        const blue = pixels[index + 2];
        const part = blue ? body : green ? leaf : stem;
        if (material !== part) {
          material = part;
          ctx.fillStyle = part.color;
          ctx.shadowColor = part.glow;
        }
        const x = (col + .5) * cellWidth;
        // Only shade cells surrounded by the model, so the wave leaves the silhouette intact.
        const interior = bounds && col > 0 && col < columns - 1
          && pixels[alpha - 4] && pixels[alpha + 4]
          && pixels[alpha - rowStride] && pixels[alpha + rowStride];
        const ripple = interior ? ripples.at(originX + x, originY + y) : 0;
        const brightness = Math.max(red, green, blue) / 255;
        const exposure = Math.max(0, (brightness - .085) / .8);
        const shade = 1 - Math.min(1, exposure ** .63);
        const ink = .24 + shade * .73 + ripple * .24;
        const offset = glyphThresholds[(row % 4) * 4 + col % 4] / 16;
        const threshold = (offset + time * 1.6 + row * .07 + col * .11) % 1;
        const level = Math.floor(Math.min(1, ink) * (glyphInk.characters.length - 1) + threshold);
        const blur = Math.round(Math.max(0, shade - .43) * 16);
        glyphInk.paint(ctx, level, ink, x, y, 1, blur);
      }
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  function rock(step) {
    const stiffness = drag ? 280 : 30;
    const damping = drag ? 32.5 : 11.6;
    for (const axis of [horizontal, vertical]) {
      const displacement = axis.target - axis.position;
      axis.velocity += (stiffness * displacement - damping * axis.velocity) * step;
      axis.position += axis.velocity * step;
      if (Math.abs(displacement) < .0005 && Math.abs(axis.velocity) < .003) {
        axis.position = axis.target;
        axis.velocity = 0;
      }
    }
    return drag?.moved || horizontal.position !== horizontal.target || vertical.position !== vertical.target;
  }

  function resist(distance) {
    return distance / (1 + .95 * Math.abs(distance));
  }

  function unresist(pull) {
    return pull / Math.max(.01, 1 - .95 * Math.abs(pull));
  }

  button.addEventListener('pointerdown', (event) => {
    if (drag || event.button !== 0 || !event.isPrimary) return;
    suppressClick = false;
    drag = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      pullX: unresist(horizontal.position), pullY: unresist(vertical.position), moved: false,
    };
    horizontal.target = horizontal.position;
    vertical.target = vertical.position;
    button.setPointerCapture(event.pointerId);
  });

  button.addEventListener('pointermove', (event) => {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.x;
    const dy = drag.y - event.clientY;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    horizontal.target = resist(drag.pullX + dx / buttonWidth);
    vertical.target = resist(drag.pullY + dy / buttonWidth);
  });

  function release(event) {
    if (event.pointerId !== drag?.id) return;
    suppressClick = drag.moved;
    drag = undefined;
    horizontal.target = 0;
    vertical.target = 0;
  }

  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
  button.addEventListener('click', (event) => {
    if (event.detail > 0 && suppressClick) event.preventDefault();
  });

  resize();
  new ResizeObserver(resize).observe(button);
  return { draw, rock };
}

function initAboutArtwork() {
  const canvas = document.querySelector('.glyph-field');
  const ctx = canvas.getContext('2d');
  const group = document.querySelector('.about-apples');
  const renderer = createAppleRenderer();
  const apples = renderer
    ? Array.from(group.querySelectorAll('.about-apple'), (button) => initApple(button, renderer)).filter(Boolean)
    : [];
  if (!renderer) {
    group.hidden = true;
    document.querySelector('.about-art-status').hidden = false;
  }
  const ripples = createGlyphRipples();
  let width, height, grid, backdrop;
  let previousTime = performance.now();
  let lastPaint = -Infinity;
  let dotsNeedPaint = true;

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const subject = group.getBoundingClientRect();
    ({ width, height } = bounds);
    if (ctx) {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      grid = createGlyphGrid(width, height, subject.width);
      const x = subject.left - bounds.left + subject.width / 2;
      const y = subject.top - bounds.top + subject.height * .48;
      backdrop = glyphBackdrop(ctx, x, y, subject.width);
      dotsNeedPaint = true;
    }
  }

  function animate(now) {
    const step = Math.min(.032, (now - previousTime) / 1000);
    previousTime = now;
    let moving = false;
    for (const apple of apples) moving = apple.rock(step) || moving;

    if (now - lastPaint >= (moving ? 14 : 30)) {
      lastPaint = now;
      const hadRipple = ripples.active;
      ripples.advance(now / 1000);
      if (ctx && (dotsNeedPaint || hadRipple)) {
        ctx.fillStyle = backdrop;
        ctx.fillRect(0, 0, width, height);
        paintGlyphDots(ctx, grid, ripples);
        dotsNeedPaint = false;
      }
      const fieldBounds = ripples.active && canvas.getBoundingClientRect();
      for (const apple of apples) apple.draw(now / 1000, ripples, fieldBounds);
    }
    requestAnimationFrame(animate);
  }

  document.addEventListener('click', (event) => {
    if (event.defaultPrevented) return;
    const bounds = canvas.getBoundingClientRect();
    let x = event.clientX;
    let y = event.clientY;
    if (event.detail === 0 && event.target instanceof Element) {
      const target = event.target.getBoundingClientRect();
      x = target.left + target.width / 2;
      y = target.top + target.height / 2;
    }
    ripples.add(x - bounds.left, y - bounds.top, performance.now() / 1000);
  });

  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  observer.observe(group);
  requestAnimationFrame(animate);
}

initAboutArtwork();
