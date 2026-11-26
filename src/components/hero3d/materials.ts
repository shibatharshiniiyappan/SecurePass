import * as THREE from 'three';

/**
 * Creates a procedural CanvasTexture for the 3D laptop screen showing the `</>` code symbol
 * in glowing antique gold on a deep forest-green display.
 */
export function createLaptopScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep emerald display background
    const grad = ctx.createLinearGradient(0, 0, 512, 320);
    grad.addColorStop(0, '#0E2419');
    grad.addColorStop(1, '#173D2D');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 320);

    // Subtle terminal header bar
    ctx.fillStyle = 'rgba(212, 173, 112, 0.12)';
    ctx.fillRect(0, 0, 512, 32);

    // Window dots in gold/emerald
    const dots = ['#D4AD70', '#3d8b63', '#244B38'];
    dots.forEach((color, idx) => {
      ctx.beginPath();
      ctx.arc(24 + idx * 18, 16, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });

    // Subtle code lines
    ctx.fillStyle = 'rgba(212, 173, 112, 0.18)';
    ctx.fillRect(42, 62, 140, 6);
    ctx.fillRect(42, 80, 96, 6);
    ctx.fillRect(42, 232, 190, 6);
    ctx.fillRect(42, 250, 120, 6);

    // Central glowing `</>` glyph
    ctx.font = 'bold 94px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(212, 173, 112, 0.55)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#D4AD70';
    ctx.fillText('</>', 256, 164);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a procedural CanvasTexture for the subtle circuit-etched emerald floor plane.
 */
export function createCircuitFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#112A1F';
    ctx.fillRect(0, 0, 1024, 1024);

    // Faint orthogonal grid lines
    ctx.strokeStyle = 'rgba(212, 173, 112, 0.05)';
    ctx.lineWidth = 1.5;
    const step = 64;
    for (let i = 0; i <= 1024; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 1024);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(1024, i);
      ctx.stroke();
    }

    // Subtle diagonal PCB trace accents
    ctx.strokeStyle = 'rgba(212, 173, 112, 0.085)';
    ctx.lineWidth = 2;
    const traces: Array<Array<[number, number]>> = [
      [
        [128, 128],
        [256, 128],
        [320, 192],
        [320, 320],
      ],
      [
        [896, 192],
        [768, 192],
        [704, 256],
        [704, 384],
      ],
      [
        [192, 832],
        [320, 832],
        [384, 768],
        [384, 640],
      ],
      [
        [832, 832],
        [704, 832],
        [640, 768],
        [640, 640],
      ],
    ];

    traces.forEach((path) => {
      ctx.beginPath();
      path.forEach(([x, y], idx) => {
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();

      const last = path[path.length - 1];
      ctx.beginPath();
      ctx.arc(last[0], last[1], 4, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(212, 173, 112, 0.2)';
      ctx.fill();
    });
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a rounded rectangle THREE.Shape centered at (0, 0).
 */
export function createRoundedRectShape(
  width: number,
  height: number,
  radius: number
): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

/**
 * Creates a sculpted heraldic shield THREE.Shape centered vertically near (0, 0).
 */
export function createShieldShape(scale = 1): THREE.Shape {
  const shape = new THREE.Shape();
  const s = scale;
  // Start at top-center crest peak
  shape.moveTo(0, 1.32 * s);
  // Top-right curved shoulder
  shape.quadraticCurveTo(0.56 * s, 1.16 * s, 1.02 * s, 1.04 * s);
  // Right sweeping flank down to bottom tip
  shape.bezierCurveTo(1.04 * s, 0.18 * s, 0.78 * s, -0.78 * s, 0, -1.28 * s);
  // Left sweeping flank up from bottom tip
  shape.bezierCurveTo(-0.78 * s, -0.78 * s, -1.04 * s, 0.18 * s, -1.02 * s, 1.04 * s);
  // Top-left curved shoulder back to peak
  shape.quadraticCurveTo(-0.56 * s, 1.16 * s, 0, 1.32 * s);
  return shape;
}

/**
 * Creates a 3D cloud silhouette THREE.Shape centered near (0, 0).
 */
export function createCloudShape(scale = 1): THREE.Shape {
  const s = scale;
  const shape = new THREE.Shape();
  shape.moveTo(-0.78 * s, -0.36 * s);
  shape.lineTo(0.76 * s, -0.36 * s);
  shape.bezierCurveTo(1.12 * s, -0.36 * s, 1.18 * s, 0.22 * s, 0.78 * s, 0.26 * s);
  shape.bezierCurveTo(0.84 * s, 0.72 * s, 0.34 * s, 0.92 * s, 0.06 * s, 0.68 * s);
  shape.bezierCurveTo(-0.18 * s, 0.96 * s, -0.76 * s, 0.82 * s, -0.72 * s, 0.34 * s);
  shape.bezierCurveTo(-1.14 * s, 0.28 * s, -1.12 * s, -0.36 * s, -0.78 * s, -0.36 * s);
  return shape;
}
