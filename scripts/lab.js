const canvas = document.querySelector('.experiment canvas');
const ctx = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let target = 0, tilt = 0, frame;

function draw(time) {
  const scale = canvas.width / 800;
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2);
  ctx.clearRect(-400, -230, 800, 460);
  ctx.font = 'bold 13px monospace';
  ctx.fillStyle = glyphInk.blue;
  ctx.textAlign = 'center';
  tilt += (target - tilt) * .08;
  const phase = motion.matches ? 0 : time * .001;
  // Project rows of glyphs onto a travelling wave.
  for (let row = -18; row <= 18; row++) {
    for (let col = -30; col <= 30; col++) {
      const x = col / 30, z = row / 18;
      const height = Math.sin(5*x + 2*z + phase) * Math.cos(2*z - phase*.45);
      const light = .48 + height*.34 + .16*Math.cos(8*x - phase);
      glyphInk.paint(ctx, glyphInk.level(light), light,
        292*x + 77*z, 110*z - 84*height + x*(35 + tilt*45), .98, 0);
    }
  }
  if (!motion.matches) frame = requestAnimationFrame(draw);
}
canvas.onpointermove = e => target = e.offsetX / canvas.clientWidth * 2 - 1;
canvas.onpointerleave = () => target = 0;
function resize() {
  cancelAnimationFrame(frame);
  canvas.width = canvas.clientWidth * Math.min(2, devicePixelRatio);
  canvas.height = canvas.clientHeight * Math.min(2, devicePixelRatio);
  draw(performance.now());
}
motion.onchange = resize;
new ResizeObserver(resize).observe(canvas);
