const glyphInk = {
  characters: '.:;+i1tfLC0G8W@',
  blue: '#006eff',
  blueGlow: 'rgba(0, 110, 255, .5)',

  level(value) {
    return Math.round(Math.min(1, value) * (this.characters.length - 1));
  },

  paint(ctx, level, value, x, y, opacity = 1, blur = opacity === 1 && value > .75 ? 7 : 0) {
    ctx.shadowBlur = blur;
    ctx.globalAlpha = Math.min(1, .16 + value * .89) * opacity;
    ctx.fillText(this.characters[level], x, y);
  },
};

function createGlyphGrid(width, height, subjectWidth) {
  const dotSize = Math.min(12.5, 9 + subjectWidth * .00525);
  const font = '"Cascadia Mono", Consolas, monospace';
  const cellWidth = dotSize * .69;
  const cellHeight = dotSize * .91;
  const cols = Math.max(1, Math.floor(width / cellWidth));
  const rows = Math.max(1, Math.floor(height / cellHeight));
  const originX = (width - (cols - 1) * cellWidth) / 2;
  const originY = (height - (rows - 1) * cellHeight) / 2;
  const spacing = 2.7;
  const dots = [];

  for (let row = 0; row * spacing <= rows - 1; row++) {
    const y = originY + row * spacing * cellHeight;
    const rowIndex = Math.round(row * spacing) * cols;
    for (let col = 0; col * spacing <= cols - 1; col++) {
      dots.push({
        x: originX + col * spacing * cellWidth,
        y,
        index: rowIndex + Math.round(col * spacing),
        glyph: row % 5 === 0 && col % 5 === 0 ? '+' : '·',
      });
    }
  }

  return {
    cellWidth, cellHeight, cols, rows, originX, originY, dots,
    dotFont: `600 ${dotSize}px ${font}`,
    glyphFont: `600 ${dotSize + .75}px ${font}`,
  };
}

function glyphBackdrop(ctx, x, y, subjectWidth) {
  const gradient = ctx.createRadialGradient(x, y, 10, x, y, Math.max(10, subjectWidth * .66));
  gradient.addColorStop(0, '#e8f2ff');
  gradient.addColorStop(1, '#ffffff');
  return gradient;
}

function paintGlyphDots(ctx, grid, ripples, occupied) {
  ctx.font = grid.dotFont;
  ctx.fillStyle = glyphInk.blue;
  for (const dot of grid.dots) {
    if (occupied?.[dot.index] > 0) continue;
    ctx.globalAlpha = Math.min(1, .24 + ripples.at(dot.x, dot.y) * .6);
    ctx.fillText(dot.glyph, dot.x, dot.y);
  }
  ctx.globalAlpha = 1;
}

function createGlyphRipples() {
  const duration = 1.55;
  let pulses = [];

  return {
    get active() { return pulses.length > 0; },

    add(x, y, time) {
      pulses = [...pulses.slice(-3), { x, y, start: time, radius: 0, opacity: 1 }];
    },

    advance(time) {
      pulses = pulses.filter((pulse) => time - pulse.start < duration);
      for (const pulse of pulses) {
        const age = Math.max(0, time - pulse.start);
        pulse.radius = age * 340;
        pulse.opacity = 1 - age / duration;
      }
    },

    at(x, y) {
      let strength = 0;
      for (const pulse of pulses) {
        const distance = Math.hypot(x - pulse.x, y - pulse.y);
        const band = (distance - pulse.radius) / 33;
        strength += Math.exp(-band * band) * pulse.opacity;
      }
      return strength;
    },
  };
}

function listenForGlyphClicks(canvas, onClick) {
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented) return;
    const bounds = canvas.getBoundingClientRect();
    const target = event.detail === 0 && event.target instanceof Element
      ? event.target.getBoundingClientRect()
      : null;
    const x = target ? target.left + target.width / 2 : event.clientX;
    const y = target ? target.top + target.height / 2 : event.clientY;
    onClick(x - bounds.left, y - bounds.top, event);
  });
}

function initGlyphBackground(canvas) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const ripples = createGlyphRipples();
  let width, height, grid;
  let frame = 0;

  function paint(now) {
    ripples.advance(now / 1000);
    ctx.clearRect(0, 0, width, height);
    paintGlyphDots(ctx, grid, ripples);
    frame = ripples.active ? requestAnimationFrame(paint) : 0;
  }

  function resize() {
    ({ width, height } = canvas.getBoundingClientRect());
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    grid = createGlyphGrid(width, height, width);
    if (!frame) paint(performance.now());
  }

  listenForGlyphClicks(canvas, (x, y) => {
    ripples.add(x, y, performance.now() / 1000);
    if (!frame) frame = requestAnimationFrame(paint);
  });
  resize();
  new ResizeObserver(resize).observe(canvas);
}

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.querySelector('.glyph-field[data-glyph-background]');
  if (canvas) initGlyphBackground(canvas);
});
