import * as THREE from 'three';
import { createLegoBrick, createCatProps } from '../models/legoCat.js';

/**
 * Builds stylized 3D environments for all screens and platformer biomes:
 * - 'loading'      : Yellow LEGO brick studio (1.jpg)
 * - 'menu'         : Sunny lush forest clearing (2.jpg) & Cutscene start
 * - 'skins'        : Deep starry galaxy + LEGO props (3.jpg)
 * - 'index'        : Soft pastel sky (4.jpg)
 * - 'misty_forest' : Atmospheric dark misty forest (5-9.jpg)
 * - 'sakura_glade' : Pink blooming Sakura LEGO forest
 * - 'boss_forest'  : Twilight misty arena for Blue Boss (10.jpg)
 * - 'crystal_cave' : Glowing cyan/indigo crystal cavern
 * - 'volcano'      : Fiery volcanic canyon for Phoenix Boss
 * - 'neon_lego'    : Futuristic glowing LEGO cyber-dimension
 * - 'cosmic_arena' : Starry galaxy temple for Final Cosmic Queen Boss
 */
export function buildEnvironment(type) {
  const group = new THREE.Group();
  const updaters = [];

  if (type === 'loading') {
    const colors = [0xef233c, 0x3ec728, 0x1685e5, 0xef233c, 0x1685e5, 0x3ec728];
    const bricks = [];
    for (let i = 0; i < 24; i++) {
      const is2x4 = i % 2 === 0;
      const b = createLegoBrick(
        is2x4 ? 1.35 : 0.72,
        0.52,
        0.72,
        colors[i % colors.length],
        is2x4 ? 4 : 2,
        2
      );
      b.position.set(
        (Math.random() - 0.5) * 18,
        (Math.random() - 0.5) * 9 + 1.8,
        -3.5 - Math.random() * 7
      );
      b.rotation.set(Math.random() * 1.4, Math.random() * Math.PI * 2, Math.random() * 1.2);
      b.userData = {
        baseY: b.position.y,
        speed: 0.6 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.6,
      };
      group.add(b);
      bricks.push(b);
    }

    updaters.push((t, dt) => {
      for (const b of bricks) {
        b.position.y = b.userData.baseY + Math.sin(t * b.userData.speed + b.userData.phase) * 0.35;
        b.rotation.y += b.userData.rotSpeed * dt;
        b.rotation.x += b.userData.rotSpeed * 0.4 * dt;
      }
    });

    return {
      group, updaters,
      bgHex: 0xffd717, fogColor: 0xffd717, fogDensity: 0.015,
      ambientIntensity: 0.9, dirIntensity: 1.2,
    };
  }

  if (type === 'skins') {
    const starCount = 900;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const palette = [
      new THREE.Color(0xffffff), new THREE.Color(0xb8d4ff),
      new THREE.Color(0xd6a8ff), new THREE.Color(0xfff1c1),
    ];
    for (let i = 0; i < starCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 26 + 3;
      positions[i * 3 + 2] = -5 - Math.random() * 24;
      const c = palette[i % palette.length];
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 0.14, vertexColors: true, transparent: true, opacity: 0.95 }));
    group.add(stars);

    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.9, 0.32, 32),
      new THREE.MeshStandardMaterial({ color: 0x1b1e42, roughness: 0.4, metalness: 0.35 })
    );
    pedestal.position.set(0, -0.16, 0);
    pedestal.receiveShadow = true;
    group.add(pedestal);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(2.65, 0.05, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0x7b61ff })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.01;
    group.add(ring);

    group.add(createCatProps());

    updaters.push((t, dt) => {
      stars.rotation.y += dt * 0.025;
      stars.rotation.z = Math.sin(t * 0.15) * 0.03;
    });

    return {
      group, updaters,
      bgHex: 0x090b22, fogColor: 0x090b22, fogDensity: 0.022,
      ambientIntensity: 0.78, dirIntensity: 1.35,
    };
  }

  if (type === 'index') {
    return {
      group, updaters,
      bgHex: 0xc5daf0, fogColor: 0xc5daf0, fogDensity: 0.01,
      ambientIntensity: 1.0, dirIntensity: 1.0,
    };
  }

  // BIOME PRESETS FOR PLATFORMER & MENU
  const presets = {
    menu: {
      ground: 0x4ca634, path: 0x5ab83f, trunk: 0xd9d5cc, leaf1: 0x2f8c2c, leaf2: 0x3ea634,
      bg: 0x6ec3f4, fog: 0x9bd9f7, fogD: 0.022, amb: 0.95, dir: 1.45, pCol: 0xfff5a8, shape: 'tree',
    },
    misty_forest: {
      ground: 0x1f2d21, path: 0x2a402e, trunk: 0x29211d, leaf1: 0x1a3324, leaf2: 0x23422e,
      bg: 0x263532, fog: 0x334743, fogD: 0.042, amb: 0.74, dir: 1.2, pCol: 0xbef5c8, shape: 'tree',
    },
    sakura_glade: {
      ground: 0x3e8842, path: 0x519e54, trunk: 0x5c3a2e, leaf1: 0xf472b6, leaf2: 0xf9a8d4,
      bg: 0xfbcfe8, fog: 0xfdf2f8, fogD: 0.026, amb: 0.92, dir: 1.35, pCol: 0xffc0cb, shape: 'tree',
    },
    candy_kingdom: {
      ground: 0xf9a8d4, path: 0xfde047, trunk: 0xffffff, leaf1: 0xfb7185, leaf2: 0x67e8f9,
      bg: 0xfce7f3, fog: 0xfff1f2, fogD: 0.022, amb: 0.95, dir: 1.35, pCol: 0xfde047, shape: 'tower',
    },
    tropical_beach: {
      ground: 0xfde68a, path: 0xf59e0b, trunk: 0x92400e, leaf1: 0x16a34a, leaf2: 0x22c55e,
      bg: 0x38bdf8, fog: 0xbae6fd, fogD: 0.020, amb: 0.96, dir: 1.45, pCol: 0xfef08a, shape: 'tree',
    },
    pumpkin_woods: {
      ground: 0x271936, path: 0x4c1d95, trunk: 0x291715, leaf1: 0xf97316, leaf2: 0x7e22ce,
      bg: 0x1a102b, fog: 0x2e1065, fogD: 0.036, amb: 0.76, dir: 1.25, pCol: 0xfb923c, shape: 'tree',
    },
    winter_land: {
      ground: 0xe2e8f0, path: 0xbae6fd, trunk: 0x475569, leaf1: 0xf8fafc, leaf2: 0x7dd3fc,
      bg: 0x0ea5e9, fog: 0xe0f2fe, fogD: 0.026, amb: 0.95, dir: 1.38, pCol: 0xffffff, shape: 'tree',
    },
    boss_forest: {
      ground: 0x18231d, path: 0x20322b, trunk: 0x231d1a, leaf1: 0x152b27, leaf2: 0x1d3b37,
      bg: 0x1a282c, fog: 0x22363c, fogD: 0.044, amb: 0.7, dir: 1.25, pCol: 0x7ae2ff, shape: 'tree',
    },
    crystal_cave: {
      ground: 0x172554, path: 0x1e3a8a, trunk: 0x38bdf8, leaf1: 0x0ea5e9, leaf2: 0x818cf8,
      bg: 0x0f172a, fog: 0x1e1b4b, fogD: 0.036, amb: 0.75, dir: 1.3, pCol: 0x7dd3fc, shape: 'crystal',
    },
    volcano: {
      ground: 0x291715, path: 0x451a03, trunk: 0x7c2d12, leaf1: 0xea580c, leaf2: 0xfacc15,
      bg: 0x2a100c, fog: 0x451a03, fogD: 0.038, amb: 0.75, dir: 1.35, pCol: 0xfb923c, shape: 'crystal',
    },
    neon_lego: {
      ground: 0x0f172a, path: 0x1e293b, trunk: 0x00e5ff, leaf1: 0xe040fb, leaf2: 0x00ffaa,
      bg: 0x090b22, fog: 0x131136, fogD: 0.03, amb: 0.78, dir: 1.25, pCol: 0x00ffff, shape: 'tower',
    },
    cosmic_arena: {
      ground: 0x1e1038, path: 0x3b0764, trunk: 0x9333ea, leaf1: 0x38bdf8, leaf2: 0xe879f9,
      bg: 0x08051a, fog: 0x170b3b, fogD: 0.028, amb: 0.8, dir: 1.35, pCol: 0xfde047, shape: 'tower',
    },
  };

  const cfg = presets[type] || presets.misty_forest;

  // Wide scrolling ground for platformer exploration (x from -20 to +46)
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(86, 40),
    new THREE.MeshStandardMaterial({ color: cfg.ground, roughness: 0.9 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(12, 0, 0);
  ground.receiveShadow = true;
  group.add(ground);

  // LEGO-stud platformer floor tiles spanning the whole scrolling world
  for (let x = -12; x <= 36; x += 2.2) {
    const pad = createLegoBrick(2.1, 0.1, 2.0, cfg.path, 2, 2);
    pad.position.set(x, 0.02, 0);
    group.add(pad);
  }

  // Background landmarks (Trees, Giant Crystals, or Neon LEGO Towers) across x = -14..38
  const props = [];
  const matTrunk = new THREE.MeshStandardMaterial({ color: cfg.trunk, roughness: 0.8 });
  const mat1 = new THREE.MeshStandardMaterial({
    color: cfg.leaf1,
    roughness: cfg.shape === 'tree' ? 0.8 : 0.25,
    emissive: cfg.shape === 'tree' ? 0x000000 : cfg.leaf1,
    emissiveIntensity: cfg.shape === 'tree' ? 0 : 0.25,
  });
  const mat2 = new THREE.MeshStandardMaterial({
    color: cfg.leaf2,
    roughness: cfg.shape === 'tree' ? 0.8 : 0.25,
    emissive: cfg.shape === 'tree' ? 0x000000 : cfg.leaf2,
    emissiveIntensity: cfg.shape === 'tree' ? 0 : 0.22,
  });

  for (let i = 0; i < 28; i++) {
    const px = -14 + i * 2.0 + (Math.random() - 0.5) * 1.4;
    const pz = -3.6 - Math.random() * 8.5;
    const sc = 0.95 + Math.random() * 0.65;
    const obj = new THREE.Group();

    if (cfg.shape === 'tree') {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * sc, 0.28 * sc, 3.6 * sc, 7), matTrunk);
      trunk.position.y = 1.8 * sc;
      obj.add(trunk);
      for (let tier = 0; tier < 3; tier++) {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry((1.5 - tier * 0.32) * sc, (2.2 - tier * 0.2) * sc, 7),
          tier % 2 === 0 ? mat1 : mat2
        );
        cone.position.y = (2.5 + tier * 1.2) * sc;
        obj.add(cone);
      }
    } else if (cfg.shape === 'crystal') {
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.75 * sc, 4.8 * sc, 5), i % 2 === 0 ? mat1 : mat2);
      spire.position.y = 2.4 * sc;
      spire.rotation.z = (Math.random() - 0.5) * 0.25;
      obj.add(spire);
    } else {
      // Neon / Cosmic LEGO Brick Towers!
      const hBricks = 3 + (i % 4);
      for (let b = 0; b < hBricks; b++) {
        const col = (i + b) % 2 === 0 ? cfg.leaf1 : cfg.leaf2;
        const brick = createLegoBrick(1.4 * sc, 0.9 * sc, 1.4 * sc, col, 2, 2, {
          emissive: col,
          emissiveIntensity: 0.2,
        });
        brick.position.y = (0.45 + b * 0.9) * sc;
        obj.add(brick);
      }
    }

    obj.position.set(px, 0, pz);
    obj.userData = { phase: Math.random() * Math.PI * 2 };
    group.add(obj);
    props.push(obj);
  }

  // Ambient floating fireflies / petals / stars across the scrolling level
  const pCount = 220;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = -14 + Math.random() * 52;
    pPos[i * 3 + 1] = 0.4 + Math.random() * 8.0;
    pPos[i * 3 + 2] = -7 + Math.random() * 9;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: cfg.pCol, size: 0.11, transparent: true, opacity: 0.82 })
  );
  group.add(particles);

  updaters.push((t) => {
    if (cfg.shape === 'tree') {
      for (const p of props) {
        p.rotation.z = Math.sin(t * 0.8 + p.userData.phase) * 0.015;
      }
    }
    particles.position.y = Math.sin(t * 0.9) * 0.24;
  });

  return {
    group, updaters,
    bgHex: cfg.bg, fogColor: cfg.fog, fogDensity: cfg.fogD,
    ambientIntensity: cfg.amb, dirIntensity: cfg.dir,
  };
}
