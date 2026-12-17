import * as THREE from 'three';

const studGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.07, 14);
const unitBoxGeo = new THREE.BoxGeometry(1, 1, 1);

const materialCache = new Map();

export function getLegoMaterial(hex, opts = {}) {
  const key = `${hex}_${opts.roughness ?? 0.24}_${opts.metalness ?? 0.05}_${opts.emissive ?? 0}`;
  if (materialCache.has(key)) return materialCache.get(key);
  const mat = new THREE.MeshStandardMaterial({
    color: hex,
    roughness: opts.roughness ?? 0.24,
    metalness: opts.metalness ?? 0.05,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissive ? (opts.emissiveIntensity ?? 0.5) : 0,
  });
  materialCache.set(key, mat);
  return mat;
}

export function createLegoBrick(w, h, d, colorHex, studsX = 0, studsZ = 0, matOpts = {}) {
  const group = new THREE.Group();
  const mat = getLegoMaterial(colorHex, matOpts);

  const body = new THREE.Mesh(unitBoxGeo, mat);
  body.scale.set(w, h, d);
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  if (studsX > 0 && studsZ > 0) {
    const spacingX = w / studsX;
    const spacingZ = d / studsZ;
    for (let ix = 0; ix < studsX; ix++) {
      for (let iz = 0; iz < studsZ; iz++) {
        const stud = new THREE.Mesh(studGeo, mat);
        stud.position.set(
          -w / 2 + spacingX * (ix + 0.5),
          h / 2 + 0.032,
          -d / 2 + spacingZ * (iz + 0.5)
        );
        stud.castShadow = true;
        group.add(stud);
      }
    }
  }
  return group;
}

/**
 * Create a fully articulated 3D LEGO Character (10 skins/characters with realistic moving legs & accessories)
 */
export function createLegoCat(skin) {
  const { primary, secondary, belly, earInner, nose, eyeIris, collar, bell, pattern, accessory } = skin.colors;
  const root = new THREE.Group();

  const addBrick = (parent, x, y, z, w, h, d, color, sx = 0, sz = 0, opts = {}) => {
    const b = createLegoBrick(w, h, d, color, sx, sz, opts);
    b.position.set(x, y, z);
    parent.add(b);
    return b;
  };

  // --- RIG ROOT (for squash & stretch + bounce) ---
  const rigRoot = new THREE.Group();
  root.add(rigRoot);

  // --- BODY ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.56, 0);
  rigRoot.add(bodyGroup);

  addBrick(bodyGroup, 0, -0.04, -0.06, 0.98, 0.42, 0.88, primary, 2, 2);
  addBrick(bodyGroup, 0, 0.34, -0.02, 0.90, 0.36, 0.80, primary, 2, 2);
  addBrick(bodyGroup, 0, 0.64, 0.02, 0.80, 0.28, 0.70, primary, 2, 1);

  if (pattern === 'calico') {
    addBrick(bodyGroup, -0.42, 0.08, -0.14, 0.22, 0.44, 0.50, secondary);
    addBrick(bodyGroup, -0.36, 0.44, -0.08, 0.22, 0.30, 0.42, secondary);
    addBrick(bodyGroup, 0.40, 0.02, -0.18, 0.20, 0.32, 0.38, secondary);
  } else if (pattern === 'tabby') {
    addBrick(bodyGroup, -0.44, 0.14, -0.06, 0.14, 0.14, 0.52, secondary);
    addBrick(bodyGroup, 0.44, 0.14, -0.06, 0.14, 0.14, 0.52, secondary);
    addBrick(bodyGroup, -0.40, 0.42, -0.02, 0.14, 0.12, 0.44, secondary);
    addBrick(bodyGroup, 0.40, 0.42, -0.02, 0.14, 0.12, 0.44, secondary);
  } else if (pattern === 'snow_leopard') {
    // Rosette leopard spots
    addBrick(bodyGroup, -0.45, 0.18, 0.08, 0.14, 0.16, 0.18, secondary);
    addBrick(bodyGroup, 0.45, 0.36, -0.10, 0.14, 0.16, 0.18, secondary);
    addBrick(bodyGroup, -0.42, 0.46, -0.18, 0.14, 0.14, 0.16, secondary);
    addBrick(bodyGroup, 0.44, 0.04, 0.12, 0.14, 0.16, 0.18, secondary);
  } else if (pattern === 'skeleton') {
    // White LEGO ribcage bars!
    for (let r = 0; r < 3; r++) {
      addBrick(bodyGroup, 0, 0.04 + r * 0.22, 0.42, 0.64, 0.10, 0.10, secondary);
      addBrick(bodyGroup, 0, 0.04 + r * 0.22, -0.46, 0.44, 0.10, 0.10, secondary);
    }
  } else if (pattern === 'santa') {
    // Black Santa belt + gold buckle
    addBrick(bodyGroup, 0, 0.06, 0.0, 1.02, 0.16, 0.92, 0x18181b);
    addBrick(bodyGroup, 0, 0.06, 0.47, 0.24, 0.20, 0.08, 0xfacc15, 0, 0, { metalness: 0.6 });
  } else if (pattern === 'pumpkin') {
    // Vertical pumpkin ridges
    addBrick(bodyGroup, -0.36, 0.22, 0.0, 0.18, 0.78, 0.86, secondary);
    addBrick(bodyGroup, 0.36, 0.22, 0.0, 0.18, 0.78, 0.86, secondary);
  }

  // Chest/belly bib (skip for skeleton so ribs stay crisp)
  if (pattern !== 'skeleton') {
    addBrick(bodyGroup, 0, 0.16, 0.36, 0.54, 0.40, 0.16, belly);
    addBrick(bodyGroup, 0, 0.50, 0.35, 0.50, 0.30, 0.16, belly);
  }

  // --- BODY ACCESSORIES ---
  if (accessory === 'collar' || collar) {
    addBrick(bodyGroup, 0, 0.78, 0.04, 0.88, 0.12, 0.76, collar || 0xd9232e);
    const bellMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 14, 14),
      getLegoMaterial(bell || 0xf5c431, { roughness: 0.15, metalness: 0.65 })
    );
    bellMesh.position.set(0, 0.72, 0.46);
    bodyGroup.add(bellMesh);
  } else if (accessory === 'scarf_green' || accessory === 'scarf_blue') {
    const scarfColor = accessory === 'scarf_green' ? 0x22c55e : 0x3b82f6;
    addBrick(bodyGroup, 0, 0.78, 0.04, 0.94, 0.15, 0.82, scarfColor);
    const scarfTail = addBrick(bodyGroup, 0.36, 0.58, 0.42, 0.22, 0.34, 0.10, scarfColor);
    scarfTail.rotation.z = 0.22;
  } else if (accessory === 'crown') {
    // Royal cape on back
    const capeColor = skin.id === 'galaxy' ? 0x7c3aed : 0xdc2626;
    const cape = addBrick(bodyGroup, 0, 0.24, -0.46, 0.82, 0.82, 0.08, capeColor);
    cape.rotation.x = 0.22;
  }

  // --- ARTICULATED 4 LEGS (pivoted at shoulder/hip for realistic walk/run/jump) ---
  const pawTipColor = pattern === 'fox' ? secondary : belly;
  const makeLeg = (x, y, z, isFront) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(x, y, z);
    const upperH = isFront ? 0.40 : 0.38;
    addBrick(legPivot, 0, -upperH * 0.5, 0, 0.26, upperH, 0.26, primary);
    addBrick(legPivot, 0, -upperH - 0.07, 0.05, 0.28, 0.16, 0.34, pawTipColor);
    rigRoot.add(legPivot);
    return legPivot;
  };

  const frontLeftLeg = makeLeg(-0.28, 0.54, 0.28, true);
  const frontRightLeg = makeLeg(0.28, 0.54, 0.28, true);
  const backLeftLeg = makeLeg(-0.34, 0.52, -0.26, false);
  const backRightLeg = makeLeg(0.34, 0.52, -0.26, false);

  // --- ARTICULATED HEAD ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.96, 0.08);
  bodyGroup.add(headGroup);

  addBrick(headGroup, 0, 0.10, 0, 1.06, 0.82, 0.90, primary, 3, 2);

  if (pattern === 'calico') {
    addBrick(headGroup, -0.29, 0.16, 0.02, 0.52, 0.72, 0.92, secondary, 1, 2);
    addBrick(headGroup, 0, 0.22, 0.45, 0.20, 0.52, 0.08, belly);
  } else if (pattern === 'tuxedo') {
    addBrick(headGroup, 0, 0.20, 0.44, 0.22, 0.42, 0.08, belly);
  } else if (pattern === 'tabby') {
    addBrick(headGroup, 0, 0.38, 0.44, 0.14, 0.22, 0.07, secondary);
    addBrick(headGroup, -0.22, 0.36, 0.44, 0.10, 0.18, 0.07, secondary);
    addBrick(headGroup, 0.22, 0.36, 0.44, 0.10, 0.18, 0.07, secondary);
  } else if (pattern === 'fox') {
    // White fox cheeks
    addBrick(headGroup, -0.34, -0.14, 0.28, 0.44, 0.30, 0.40, belly);
    addBrick(headGroup, 0.34, -0.14, 0.28, 0.44, 0.30, 0.40, belly);
  }

  // Muzzle & nose
  const muzzleDepth = pattern === 'fox' ? 0.26 : 0.16;
  addBrick(headGroup, -0.17, -0.14, 0.47, 0.32, 0.24, muzzleDepth, belly);
  addBrick(headGroup, 0.17, -0.14, 0.47, 0.32, 0.24, muzzleDepth, belly);
  addBrick(headGroup, 0, -0.22, 0.45, 0.26, 0.14, muzzleDepth, belly);
  addBrick(headGroup, 0, -0.04, 0.49 + muzzleDepth * 0.5, 0.16, 0.11, 0.10, nose);

  // Expressive Eyes
  const makeEye = (side) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.27, 0.12, 0.46);
    const iris = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.07, 20),
      getLegoMaterial(eyeIris, { roughness: 0.15 })
    );
    iris.rotation.x = Math.PI / 2;
    eyeGroup.add(iris);

    const pupil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 0.08, 18),
      getLegoMaterial(0x0c0c10, { roughness: 0.1 })
    );
    pupil.rotation.x = Math.PI / 2;
    pupil.position.z = 0.01;
    eyeGroup.add(pupil);

    const glint = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 10, 10),
      getLegoMaterial(0xffffff, { roughness: 0.05 })
    );
    glint.position.set(0.045, 0.045, 0.05);
    eyeGroup.add(glint);
    return eyeGroup;
  };
  headGroup.add(makeEye(-1));
  headGroup.add(makeEye(1));

  // Pointed LEGO Ears
  const makeEar = (side) => {
    const ear = new THREE.Group();
    ear.position.set(side * 0.36, 0.58, 0.02);
    ear.rotation.z = -side * 0.16;
    const outerColor = pattern === 'calico' ? secondary : (pattern === 'fox' ? primary : primary);
    addBrick(ear, 0, 0.06, 0, 0.34, 0.26, 0.22, outerColor, 1, 1);
    addBrick(ear, 0, 0.26, 0, 0.22, 0.22, 0.18, pattern === 'fox' ? secondary : outerColor);
    addBrick(ear, 0, 0.40, 0, 0.12, 0.12, 0.14, pattern === 'fox' ? secondary : outerColor);
    addBrick(ear, 0, 0.12, 0.10, 0.18, 0.24, 0.06, earInner);
    return ear;
  };
  headGroup.add(makeEar(-1));
  headGroup.add(makeEar(1));

  // Whiskers
  const whiskerMat = getLegoMaterial(pattern === 'tuxedo' ? 0xf5f5f5 : 0xfff8eb, { roughness: 0.3 });
  const whiskerGeo = new THREE.CylinderGeometry(0.012, 0.008, 0.54, 6);
  for (const side of [-1, 1]) {
    for (let i = -1; i <= 1; i++) {
      const w = new THREE.Mesh(whiskerGeo, whiskerMat);
      w.position.set(side * 0.48, -0.12 + i * 0.06, 0.48);
      w.rotation.z = Math.PI / 2 + side * (i * 0.18);
      w.rotation.y = -side * 0.18;
      headGroup.add(w);
    }
  }

  // --- HEAD ACCESSORIES ---
  if (accessory === 'ninja') {
    addBrick(headGroup, 0, 0.36, 0, 1.12, 0.16, 0.96, 0xdc2626);
    const knot = addBrick(headGroup, -0.22, 0.32, -0.58, 0.16, 0.38, 0.08, 0xdc2626);
    knot.rotation.x = 0.5;
    knot.rotation.z = 0.3;
  } else if (accessory === 'visor') {
    addBrick(headGroup, 0, 0.14, 0.52, 0.96, 0.22, 0.12, 0x00e5ff, 0, 0, {
      emissive: 0x00e5ff,
      emissiveIntensity: 0.75,
      roughness: 0.1,
    });
  } else if (accessory === 'wizard_hat') {
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 0.88, 0.08, 20),
      getLegoMaterial(0x3b0764)
    );
    brim.position.set(0, 0.56, 0);
    headGroup.add(brim);
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.54, 0.95, 16),
      getLegoMaterial(0x4c1d95)
    );
    cone.position.set(0, 1.04, -0.04);
    cone.rotation.x = -0.12;
    headGroup.add(cone);
    addBrick(headGroup, 0, 0.64, 0.36, 0.20, 0.14, 0.12, 0xfacc15, 0, 0, { emissive: 0xfacc15, emissiveIntensity: 0.4 });
  } else if (accessory === 'crown') {
    addBrick(headGroup, 0, 0.58, 0.02, 0.64, 0.16, 0.56, 0xfacc15, 0, 0, { metalness: 0.55, roughness: 0.2 });
    addBrick(headGroup, -0.24, 0.72, 0.22, 0.14, 0.18, 0.12, 0xfacc15, 0, 0, { metalness: 0.55 });
    addBrick(headGroup, 0, 0.76, 0.22, 0.16, 0.24, 0.12, 0xfacc15, 0, 0, { metalness: 0.55 });
    addBrick(headGroup, 0.24, 0.72, 0.22, 0.14, 0.18, 0.12, 0xfacc15, 0, 0, { metalness: 0.55 });
    addBrick(headGroup, 0, 0.62, 0.31, 0.12, 0.12, 0.06, 0xef232a, 0, 0, { emissive: 0xef232a, emissiveIntensity: 0.5 });
  } else if (accessory === 'santa_hat') {
    // Fluffy white brim + red Santa cone + white pom-pom + Santa beard!
    addBrick(headGroup, 0, 0.54, 0, 1.14, 0.18, 0.96, 0xffffff);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.85, 14), getLegoMaterial(0xdc2626));
    cone.position.set(0.08, 0.98, -0.04);
    cone.rotation.z = -0.24;
    headGroup.add(cone);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), getLegoMaterial(0xffffff));
    pom.position.set(0.24, 1.38, -0.04);
    headGroup.add(pom);
    // Cute Santa beard
    addBrick(headGroup, 0, -0.34, 0.48, 0.62, 0.26, 0.18, 0xffffff);
  } else if (accessory === 'pumpkin_stem') {
    // Curly green pumpkin stem + leaf on top of head
    const stem = addBrick(headGroup, 0, 0.68, 0, 0.22, 0.38, 0.22, 0x16a34a, 1, 1);
    stem.rotation.z = -0.18;
    const leaf = addBrick(headGroup, 0.24, 0.58, 0.10, 0.34, 0.08, 0.24, 0x22c55e);
    leaf.rotation.z = -0.28;
  } else if (accessory === 'skull_glow') {
    // Crisp bone-white LEGO skull mask on face
    addBrick(headGroup, 0, 0.08, 0.44, 0.96, 0.68, 0.08, 0xf8fafc);
  } else if (accessory === 'pirate_hat') {
    // Pirate captain hat + eyepatch
    addBrick(headGroup, 0, 0.58, 0, 1.36, 0.16, 0.94, 0x18181b);
    addBrick(headGroup, 0, 0.80, -0.02, 0.86, 0.32, 0.72, 0x18181b);
    addBrick(headGroup, 0, 0.78, 0.36, 0.24, 0.18, 0.06, 0xfacc15);
    addBrick(headGroup, -0.27, 0.12, 0.52, 0.28, 0.26, 0.06, 0x09090b); // eyepatch
  } else if (accessory === 'bee_antennae') {
    for (const side of [-1, 1]) {
      const ant = addBrick(headGroup, side * 0.22, 0.72, 0.15, 0.08, 0.36, 0.08, 0x18181b);
      ant.rotation.z = -side * 0.25;
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), getLegoMaterial(0xfacc15));
      tip.position.set(side * 0.30, 0.92, 0.15);
      headGroup.add(tip);
    }
    // Cute translucent bee wings on back
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.7, roughness: 0.1 });
    for (const side of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.06), wingMat);
      wing.position.set(side * 0.48, 0.52, -0.48);
      wing.rotation.y = side * 0.4;
      bodyGroup.add(wing);
    }
  }

  // --- ARTICULATED TAIL ---
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.06, -0.46);
  bodyGroup.add(tailPivot);

  const tailSegs = [
    { pos: [0, 0.02, -0.16], color: primary },
    { pos: [0, 0.12, -0.34], color: pattern === 'calico' ? secondary : primary },
    { pos: [0, 0.28, -0.46], color: primary },
    { pos: [0, 0.48, -0.52], color: pattern === 'fox' ? belly : (pattern === 'calico' ? secondary : belly) },
    { pos: [0, 0.66, -0.48], color: belly },
  ];
  tailSegs.forEach((seg) => {
    addBrick(tailPivot, seg.pos[0], seg.pos[1], seg.pos[2], 0.20, 0.20, 0.22, seg.color);
  });

  root.userData = {
    rigRoot,
    headGroup,
    tailPivot,
    bodyGroup,
    frontLeftLeg,
    frontRightLeg,
    backLeftLeg,
    backRightLeg,
    skinId: skin.id,
    walkPhase: 0,
    attackAnim: 0,
    landSquash: 0,
    flipAngle: 0,
  };

  return root;
}

/**
 * Realistic procedural animation for our articulated LEGO character:
 * handles idle breathing, realistic 4-legged walking/running gait, jumping, double-jump 360 flip, falling, landing squash, and throw swipe!
 */
export function animateLegoCharacter(charRoot, { speed = 0, isGrounded = true, vy = 0, dt = 0.016, time = 0 }) {
  const u = charRoot?.userData;
  if (!u) return;

  const absSpeed = Math.abs(speed);
  const moving = absSpeed > 0.25;

  // Decay attack, landing squash, and double-jump flip
  u.attackAnim = Math.max(0, u.attackAnim - dt * 5.2);
  u.landSquash = Math.max(0, u.landSquash - dt * 6.0);
  if (u.flipAngle > 0) {
    u.flipAngle = Math.max(0, u.flipAngle - dt * 13.5);
  }

  if (isGrounded) {
    u.flipAngle = 0;
    if (moving) {
      // Realistic quadruped/platformer running gait
      u.walkPhase += dt * (9.5 + absSpeed * 1.25);
      const swing = Math.sin(u.walkPhase) * 0.85;
      const bounce = Math.abs(Math.sin(u.walkPhase)) * 0.14;

      u.frontLeftLeg.rotation.x = swing;
      u.backRightLeg.rotation.x = swing * 0.92;
      u.frontRightLeg.rotation.x = -swing;
      u.backLeftLeg.rotation.x = -swing * 0.92;

      u.bodyGroup.position.y = 0.56 + bounce;
      u.bodyGroup.rotation.x = 0.16; // lean forward into run
      u.bodyGroup.rotation.z = Math.cos(u.walkPhase) * 0.08;
      u.headGroup.rotation.x = -0.10;
      u.headGroup.rotation.z = Math.sin(u.walkPhase) * 0.05;
      u.tailPivot.rotation.y = Math.sin(u.walkPhase * 0.9) * 0.56;
      u.tailPivot.rotation.x = -0.28;
    } else {
      // Natural breathing idle
      const breath = Math.sin(time * 2.8);
      u.frontLeftLeg.rotation.x = THREE.MathUtils.lerp(u.frontLeftLeg.rotation.x, 0, dt * 10);
      u.frontRightLeg.rotation.x = THREE.MathUtils.lerp(u.frontRightLeg.rotation.x, 0, dt * 10);
      u.backLeftLeg.rotation.x = THREE.MathUtils.lerp(u.backLeftLeg.rotation.x, 0, dt * 10);
      u.backRightLeg.rotation.x = THREE.MathUtils.lerp(u.backRightLeg.rotation.x, 0, dt * 10);

      u.bodyGroup.position.y = 0.56 + breath * 0.03;
      u.bodyGroup.rotation.x = THREE.MathUtils.lerp(u.bodyGroup.rotation.x, 0, dt * 8);
      u.bodyGroup.rotation.z = THREE.MathUtils.lerp(u.bodyGroup.rotation.z, 0, dt * 8);
      u.headGroup.rotation.z = THREE.MathUtils.lerp(u.headGroup.rotation.z, 0, dt * 8);
      u.tailPivot.rotation.y = Math.sin(time * 3.0) * 0.38;
      u.tailPivot.rotation.x = 0.05;
    }
  } else {
    // Expressive airborne jump / fall pose + double-jump front flip!
    const rise = THREE.MathUtils.clamp(vy * 0.09, -0.75, 0.85);
    u.frontLeftLeg.rotation.x = -0.82 - rise * 0.45;
    u.frontRightLeg.rotation.x = -0.72 - rise * 0.45;
    u.backLeftLeg.rotation.x = 0.72 - rise * 0.35;
    u.backRightLeg.rotation.x = 0.82 - rise * 0.35;

    u.bodyGroup.rotation.x = -rise * 0.42 + u.flipAngle;
    u.tailPivot.rotation.x = rise * 0.5;
    u.tailPivot.rotation.y = Math.sin(time * 12) * 0.3;
  }

  // Attack paw swipe override
  if (u.attackAnim > 0) {
    u.frontRightLeg.rotation.x = -1.45 * u.attackAnim;
    u.headGroup.rotation.x = -0.24 * u.attackAnim;
  }

  // Squash & stretch on landing/jumping
  const sq = u.landSquash;
  const stretchY = isGrounded ? 1 - sq * 0.26 : 1 + Math.min(0.18, Math.abs(vy) * 0.018);
  const stretchXZ = isGrounded ? 1 + sq * 0.20 : 1 - Math.min(0.10, Math.abs(vy) * 0.012);
  u.rigRoot.scale.set(stretchXZ, stretchY, stretchXZ);
}

/**
 * Create a breakable stack of LEGO bricks for the Smash-Everything Intro Cutscene!
 */
export function createBreakableTower(colors = [0xef232a, 0xffd524, 0x1685e5, 0x3ec728], layers = 4) {
  const group = new THREE.Group();
  const bricks = [];
  for (let i = 0; i < layers; i++) {
    const col = colors[i % colors.length];
    const b = createLegoBrick(1.05 - i * 0.08, 0.48, 0.85, col, 2, 2);
    b.position.set((Math.random() - 0.5) * 0.08, 0.24 + i * 0.48, 0);
    group.add(b);
    bricks.push(b);
  }
  group.userData = { bricks, smashed: false };
  return group;
}

/**
 * Create a 3D Swirling LEGO Portal for the Intro Cutscene & Dimension Teleport!
 */
export function createLegoPortal() {
  const group = new THREE.Group();

  // Colorful LEGO arch frame
  const archColors = [0xef232a, 0xffd524, 0x3ec728, 0x1685e5, 0x9333ea, 0xff62a8];
  const segments = 16;
  const radius = 2.05;
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const brick = createLegoBrick(0.56, 0.38, 0.56, archColors[i % archColors.length], 2, 2);
    brick.position.set(Math.cos(a) * radius, Math.sin(a) * radius + 2.15, 0);
    brick.rotation.z = a + Math.PI / 2;
    group.add(brick);
  }

  // Glowing inner energy disc
  const vortexMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const vortexDisc = new THREE.Mesh(new THREE.CircleGeometry(1.78, 32), vortexMat);
  vortexDisc.position.set(0, 2.15, 0);
  group.add(vortexDisc);

  // Spinning concentric neon rings
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.08, 10, 36),
    new THREE.MeshBasicMaterial({ color: 0x00ffff })
  );
  ring1.position.set(0, 2.15, 0.08);
  group.add(ring1);

  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.07, 10, 32),
    new THREE.MeshBasicMaterial({ color: 0xe879f9 })
  );
  ring2.position.set(0, 2.15, 0.14);
  group.add(ring2);

  // Pedestal base
  const base = createLegoBrick(3.4, 0.32, 1.4, 0x1e293b, 4, 2);
  base.position.set(0, 0.16, 0);
  group.add(base);

  group.userData = { vortexDisc, ring1, ring2 };
  return group;
}

/**
 * Create a 3D Red (or Blue) Yarn Ball with wrapped yarn strands
 */
export function createYarnBall(colorHex = 0xef232a, radius = 0.28) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.72,
    metalness: 0.04,
  });

  const core = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 16), mat);
  core.castShadow = true;
  group.add(core);

  const darkColor = new THREE.Color(colorHex).multiplyScalar(0.55);
  const ribMat = new THREE.MeshStandardMaterial({ color: darkColor, roughness: 0.8 });
  const ringGeo = new THREE.TorusGeometry(radius * 0.99, radius * 0.055, 8, 24);

  const angles = [
    [0.4, 0.2, 0],
    [-0.5, 0.9, 0.3],
    [1.1, -0.4, 0.7],
    [0.1, 1.5, -0.4],
  ];
  for (const [rx, ry, rz] of angles) {
    const ring = new THREE.Mesh(ringGeo, ribMat);
    ring.rotation.set(rx, ry, rz);
    group.add(ring);
  }

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, radius * 0.85, 0),
    new THREE.Vector3(radius * 0.45, radius * 1.15, radius * 0.2),
    new THREE.Vector3(radius * 0.85, radius * 0.95, -radius * 0.1),
  ]);
  const tailMesh = new THREE.Mesh(
    new THREE.TubeGeometry(tailCurve, 10, radius * 0.09, 6, false),
    mat
  );
  group.add(tailMesh);

  return group;
}

/**
 * Create a golden LEGO Coin / Stud collectible for platformer exploration
 */
export function createLegoCoin() {
  const group = new THREE.Group();
  const mat = getLegoMaterial(0xffd524, { roughness: 0.18, metalness: 0.65, emissive: 0xffa000, emissiveIntensity: 0.22 });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.12, 18), mat);
  disc.rotation.x = Math.PI / 2;
  group.add(disc);
  const stud = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.18, 16), mat);
  stud.rotation.x = Math.PI / 2;
  group.add(stud);
  return group;
}

/**
 * Create a bouncy LEGO Spring Pad for platformer vertical exploration
 */
export function createSpringPad() {
  const group = new THREE.Group();
  const base = createLegoBrick(1.1, 0.16, 1.1, 0x334155, 2, 2);
  base.position.y = 0.08;
  group.add(base);
  const pad = createLegoBrick(0.92, 0.18, 0.92, 0xef232a, 2, 2, { emissive: 0xef232a, emissiveIntensity: 0.25 });
  pad.position.y = 0.28;
  group.add(pad);
  group.userData = { pad, bounceTimer: 0 };
  return group;
}

/**
 * Create a cute LEGO toy mouse & blue cat food bowl (props from 3.jpg)
 */
export function createCatProps() {
  const group = new THREE.Group();

  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.38, 0.24, 20),
    getLegoMaterial(0x1f8be8)
  );
  bowl.position.set(-1.5, 0.12, 1.3);
  group.add(bowl);

  const kibbleMat = getLegoMaterial(0x6b3a1e, { roughness: 0.5 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const k = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), kibbleMat);
    k.position.set(-1.5 + Math.cos(a) * 0.2, 0.23, 1.3 + Math.sin(a) * 0.2);
    group.add(k);
  }

  const blueYarn = createYarnBall(0x1f8be8, 0.32);
  blueYarn.position.set(1.4, 0.32, 1.1);
  group.add(blueYarn);

  const mouse = new THREE.Group();
  mouse.position.set(-0.6, 0.16, 1.45);
  mouse.rotation.y = 0.6;
  mouse.add(createLegoBrick(0.45, 0.26, 0.28, 0x868c94, 2, 1));
  const mEarL = createLegoBrick(0.12, 0.14, 0.06, 0xf497a9);
  mEarL.position.set(0.16, 0.18, 0.12);
  mouse.add(mEarL);
  const mEarR = createLegoBrick(0.12, 0.14, 0.06, 0xf497a9);
  mEarR.position.set(0.16, 0.18, -0.12);
  mouse.add(mEarR);
  const mTail = createLegoBrick(0.32, 0.05, 0.05, 0xf497a9);
  mTail.position.set(-0.36, -0.02, 0);
  mouse.add(mTail);
  group.add(mouse);

  const brickColors = [0xef232a, 0x1f8be8, 0x3ec728, 0xffd524, 0xff62a8];
  const brickPositions = [
    [-2.1, 0.15, 0.7, 0.4],
    [-0.1, 0.15, 1.7, -0.3],
    [0.7, 0.15, 1.5, 0.8],
    [2.1, 0.15, 0.8, -0.6],
    [1.8, 0.15, 1.6, 0.2],
  ];
  brickPositions.forEach(([x, y, z, ry], i) => {
    const b = createLegoBrick(0.64, 0.28, 0.36, brickColors[i % brickColors.length], 2, 1);
    b.position.set(x, y, z);
    b.rotation.y = ry;
    group.add(b);
  });

  return group;
}
