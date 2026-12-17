import * as THREE from 'three';

const wingTextureCache = new Map();

/**
 * Generates a high-detail single-side butterfly wing CanvasTexture
 * tailored to each species from 4.jpg and 10.jpg.
 */
function generateWingCanvas(species) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const { base, accent, edge, spots, style } = species.palette;

  ctx.clearRect(0, 0, size, size);

  // Draw right-side upper + lower wing silhouette anchored at x=10 (body side)
  const drawUpperWingPath = () => {
    ctx.beginPath();
    ctx.moveTo(8, 128);
    ctx.bezierCurveTo(30, 42, 138, 12, 232, 26);
    ctx.bezierCurveTo(248, 56, 224, 114, 184, 134);
    ctx.bezierCurveTo(132, 148, 58, 146, 8, 128);
    ctx.closePath();
  };

  const drawLowerWingPath = () => {
    ctx.beginPath();
    ctx.moveTo(8, 132);
    ctx.bezierCurveTo(68, 132, 154, 136, 190, 166);
    ctx.bezierCurveTo(206, 204, 152, 246, 98, 242);
    ctx.bezierCurveTo(46, 236, 18, 188, 8, 132);
    ctx.closePath();
  };

  const paintWing = (pathFn, isUpper) => {
    ctx.save();
    pathFn();
    ctx.clip();

    // Rich radial/linear gradient fill
    const grad = ctx.createRadialGradient(54, isUpper ? 98 : 170, 12, 145, isUpper ? 92 : 185, 195);
    grad.addColorStop(0, accent);
    grad.addColorStop(0.55, base);
    grad.addColorStop(1, edge);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle organic wing veins
    ctx.strokeStyle = 'rgba(0,0,0,0.38)';
    ctx.lineWidth = style === 'paper' ? 4.5 : 2.2;
    const veinTargets = isUpper
      ? [[190, 42], [220, 68], [208, 102], [176, 126]]
      : [[176, 168], [166, 206], [122, 232], [74, 224]];
    for (const [vx, vy] of veinTargets) {
      ctx.beginPath();
      ctx.moveTo(14, 130);
      ctx.quadraticCurveTo(vx * 0.55, (vy + 130) * 0.5, vx, vy);
      ctx.stroke();
    }

    // Species-specific markings
    if (style === 'boss_blue') {
      // Golden/yellow luminescent bands + dark sapphire border (like 10.jpg!)
      ctx.fillStyle = spots;
      const dots = isUpper
        ? [[165, 58, 16], [196, 48, 11], [142, 84, 18], [178, 88, 13], [156, 115, 12]]
        : [[138, 174, 16], [166, 190, 12], [116, 208, 14], [88, 218, 10]];
      for (const [dx, dy, r] of dots) {
        ctx.beginPath();
        ctx.ellipse(dx, dy, r, r * 0.65, -0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      // Iridescent cyan sheen
      ctx.fillStyle = 'rgba(130, 235, 255, 0.35)';
      ctx.beginPath();
      ctx.ellipse(92, isUpper ? 92 : 168, 56, 28, isUpper ? -0.3 : 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (style === 'peacock') {
      // Iconic blue-black-cream peacock eyespots!
      const ex = isUpper ? 176 : 132;
      const ey = isUpper ? 66 : 196;
      const er = isUpper ? 28 : 24;
      ctx.fillStyle = '#fff3c4';
      ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1b1b24';
      ctx.beginPath(); ctx.arc(ex, ey, er * 0.72, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = spots;
      ctx.beginPath(); ctx.arc(ex, ey, er * 0.46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(ex - 5, ey - 5, er * 0.16, 0, Math.PI * 2); ctx.fill();
    } else if (style === 'paper') {
      // Black lace spots on white wing
      ctx.fillStyle = '#18181c';
      const dots = isUpper
        ? [[120, 74, 9], [165, 62, 11], [198, 52, 9], [148, 108, 10], [186, 98, 8]]
        : [[108, 166, 9], [148, 184, 10], [122, 212, 9], [76, 198, 8]];
      for (const [dx, dy, r] of dots) {
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (style === 'pastel') {
      // Soft cream rim spots
      ctx.fillStyle = spots;
      const dots = isUpper ? [[198, 52, 8], [212, 78, 7], [192, 108, 7]] : [[164, 198, 8], [136, 224, 7]];
      for (const [dx, dy, r] of dots) {
        ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
      }
    }

    ctx.restore();

    // Crisp dark border outline
    ctx.save();
    pathFn();
    ctx.strokeStyle = edge;
    ctx.lineWidth = style === 'boss_blue' ? 11 : 7;
    ctx.stroke();
    ctx.restore();
  };

  paintWing(drawLowerWingPath, false);
  paintWing(drawUpperWingPath, true);

  return canvas;
}

function getWingTexture(species) {
  if (wingTextureCache.has(species.id)) return wingTextureCache.get(species.id);
  const canvas = generateWingCanvas(species);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  wingTextureCache.set(species.id, tex);
  return tex;
}

/**
 * Create a 2D DataURL of the full symmetric butterfly for the Index Encyclopedia cards (4.jpg)
 */
const previewCache = new Map();
export function getButterflyPreviewDataUrl(species) {
  if (previewCache.has(species.id)) return previewCache.get(species.id);
  const single = generateWingCanvas(species);
  const out = document.createElement('canvas');
  out.width = 280;
  out.height = 200;
  const ctx = out.getContext('2d');

  // Right wing
  ctx.drawImage(single, 140, 12, 124, 176);
  // Left wing (mirrored)
  ctx.save();
  ctx.translate(140, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(single, 0, 12, 124, 176);
  ctx.restore();

  // Body & antennae
  ctx.fillStyle = '#18181f';
  ctx.beginPath();
  ctx.ellipse(140, 106, 5.5, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(140, 68, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#18181f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(138, 64); ctx.quadraticCurveTo(126, 38, 118, 30);
  ctx.moveTo(142, 64); ctx.quadraticCurveTo(154, 38, 162, 30);
  ctx.stroke();

  const url = out.toDataURL('image/png');
  previewCache.set(species.id, url);
  return url;
}

/**
 * Create a 3D animated butterfly with hinged left & right wings
 */
export function createButterfly3D(species) {
  const root = new THREE.Group();
  const tex = getWingTexture(species);

  const wingMat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.15,
    side: THREE.DoubleSide,
    roughness: 0.35,
    metalness: species.isBoss ? 0.25 : 0.08,
    emissive: new THREE.Color(species.palette.base),
    emissiveIntensity: species.isBoss ? 0.24 : 0.14,
  });

  const wingW = 1.05;
  const wingH = 1.25;
  const wingGeo = new THREE.PlaneGeometry(wingW, wingH);

  // Right wing pivot at x = 0
  const rightPivot = new THREE.Group();
  const rightMesh = new THREE.Mesh(wingGeo, wingMat);
  rightMesh.position.x = wingW * 0.5;
  rightPivot.add(rightMesh);
  root.add(rightPivot);

  // Left wing pivot mirrored
  const leftPivot = new THREE.Group();
  const leftMesh = new THREE.Mesh(wingGeo, wingMat);
  leftMesh.position.x = -wingW * 0.5;
  leftMesh.scale.x = -1;
  leftPivot.add(leftMesh);
  root.add(leftPivot);

  // Dark sleek body
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x191922, roughness: 0.4 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.54, 6, 12), bodyMat);
  torso.position.y = -0.05;
  root.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), bodyMat);
  head.position.set(0, 0.32, 0.02);
  root.add(head);

  // Antennae
  const antGeo = new THREE.CylinderGeometry(0.01, 0.014, 0.36, 5);
  for (const side of [-1, 1]) {
    const ant = new THREE.Mesh(antGeo, bodyMat);
    ant.position.set(side * 0.11, 0.48, 0.05);
    ant.rotation.z = -side * 0.45;
    ant.rotation.x = 0.25;
    root.add(ant);
  }

  root.scale.setScalar(species.scale);

  root.userData = {
    species,
    leftPivot,
    rightPivot,
    wingMat,
    flapPhase: Math.random() * Math.PI * 2,
    flapSpeed: species.isBoss ? 7.5 : 11 + Math.random() * 4,
  };

  return root;
}
