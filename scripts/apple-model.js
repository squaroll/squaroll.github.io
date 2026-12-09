import {
  AmbientLight, BoxGeometry, ExtrudeGeometry, Group, Mesh, MeshLambertMaterial, OrthographicCamera,
  PointLight, Scene, Shape, SphereGeometry, WebGLRenderer, WebGLRenderTarget,
} from './vendor/three.module.min.js';

export function createAppleRenderer() {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: false });
  if (!context) return;

  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setClearColor(0x000000, 0);
  return renderer;
}

function createBody(square) {
  const exponent = square ? .48 : 1;
  const depth = square ? .29 : .47;
  const geometry = new SphereGeometry(1, 64, 40);
  const positions = geometry.attributes.position;
  const normals = geometry.attributes.normal;
  const power = 2 / exponent - 1;
  const shapeAxis = (value) => Math.sign(value) * Math.abs(value) ** exponent;

  for (let i = 0; i < positions.count; i++) {
    const x = shapeAxis(positions.getX(i));
    const y = shapeAxis(positions.getY(i));
    const z = shapeAxis(positions.getZ(i));
    positions.setXYZ(i, x * .5, y * .5, z * depth);

    // The gradient of the superellipsoid gives smooth normals across the poles and seams.
    const nx = Math.sign(x) * Math.abs(x) ** power / .5;
    const ny = Math.sign(y) * Math.abs(y) ** power / .5;
    const nz = Math.sign(z) * Math.abs(z) ** power / depth;
    const length = Math.hypot(nx, ny, nz);
    normals.setXYZ(i, nx / length, ny / length, nz / length);
  }

  return { geometry, depth, supportPower: 2 / (2 - exponent) };
}

export function createAppleModel(renderer, square) {
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 2, 0, .1, 10);
  camera.position.z = 4;
  const light = new PointLight(0xffffff, 8.8);
  const fill = new PointLight(0xffffff, 3);
  fill.position.set(-1.35, 1.65, 1.95);
  const model = new Group();
  scene.add(model, new AmbientLight(0xffffff, .39), light, fill);
  const body = createBody(square);

  // Separate diffuse channels let the sampler identify each part while reading its brightness.
  model.add(new Mesh(body.geometry, new MeshLambertMaterial({ color: 0x0000ff })));
  const stem = new Mesh(new BoxGeometry(.061, .166, .084), new MeshLambertMaterial({ color: 0xff0000 }));
  stem.position.set(0, .573, .075);
  model.add(stem);

  const leafShape = new Shape();
  leafShape.moveTo(.032, .58);
  leafShape.lineTo(.216, .58);
  leafShape.lineTo(.332, .744);
  leafShape.lineTo(.148, .744);
  leafShape.closePath();
  const leaf = new Mesh(new ExtrudeGeometry(leafShape, {
    depth: .025, bevelSize: .005, bevelThickness: .007, bevelSegments: 2, steps: 1,
  }), new MeshLambertMaterial({ color: 0x00ff00 }));
  leaf.position.z = .097;
  model.add(leaf);

  const target = new WebGLRenderTarget(1, 1);
  let nextPixels;
  let latest;
  let reading = false;

  return {
    resize(columns, rows, width, height) {
      target.setSize(columns, rows);
      nextPixels = new Uint8Array(columns * rows * 4);
      latest = undefined;
      camera.left = -width / 2;
      camera.right = width / 2;
      camera.top = height;
      camera.updateProjectionMatrix();
    },

    sample(time, pullX, pullY) {
      if (reading || renderer.getContext().isContextLost()) return latest;
      const orbit = time * .34;
      light.position.set(
        2.05 * Math.cos(orbit),
        .55 + 1.85 * Math.sin(orbit),
        1.05 + 1.35 * Math.cos(2 * orbit + .65),
      );

      const stretch = pullY * .16 - Math.abs(pullX) * .055;
      model.rotation.set(pullY * .17, pullX * .37, -pullX * .77);
      model.scale.set(1 - stretch * .48, 1 + stretch, 1 - stretch * .32);
      model.position.x = pullX * .145;
      model.updateMatrix();

      // Support distance along world Y keeps the deformed body sitting on the floor.
      const matrix = model.matrix.elements;
      const q = body.supportPower;
      model.position.y = (Math.abs(matrix[1] * .5) ** q + Math.abs(matrix[5] * .5) ** q
        + Math.abs(matrix[9] * body.depth) ** q) ** (1 / q);

      renderer.setRenderTarget(target);
      try {
        renderer.render(scene, camera);
        const buffer = nextPixels;
        reading = true;
        renderer.readRenderTargetPixelsAsync(target, 0, 0, target.width, target.height, buffer).then((pixels) => {
          // A resize replaces the buffer. Keep drawing only samples from the current grid.
          if (!pixels || nextPixels !== buffer) return;
          nextPixels = latest?.pixels ?? new Uint8Array(buffer.length);
          latest = { pixels, pullX };
        }, () => {
          // A lost context can interrupt a read. Use the latest complete sample while retrying.
        }).finally(() => { reading = false; });
      } finally {
        renderer.setRenderTarget(null);
      }
      return latest;
    },
  };
}
