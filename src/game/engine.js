import * as THREE from 'three';
import { CAT_SKINS, BUTTERFLY_SPECIES, LEVELS } from './data.js';
import {
  createLegoCat,
  animateLegoCharacter,
  createLegoPortal,
  createBreakableTower,
  createCatProps,
  createYarnBall,
  createLegoBrick,
  createLegoCoin,
  createSpringPad,
} from '../models/legoCat.js';
import { createButterfly3D } from '../models/butterfly.js';
import { buildEnvironment } from './environments.js';
import { sfx } from '../audio/sfx.js';

export class LegoMeowEngine {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.callbacks = callbacks;

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.1, 120);
    this.camera.position.set(0, 2.7, 9.5);
    this.camera.lookAt(0, 2.1, 0);

    // Lights
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
    this.scene.add(this.ambientLight);

    this.dirLight = new THREE.DirectionalLight(0xfff8e8, 1.3);
    this.dirLight.position.set(5, 11, 7);
    this.dirLight.castShadow = true;
    this.dirLight.shadow.mapSize.set(1024, 1024);
    this.scene.add(this.dirLight);

    this.rimLight = new THREE.DirectionalLight(0x88ccff, 0.45);
    this.rimLight.position.set(-6, 5, -5);
    this.scene.add(this.rimLight);

    // Scene containers
    this.envGroup = new THREE.Group();
    this.actorGroup = new THREE.Group();
    this.fxGroup = new THREE.Group();
    this.scene.add(this.envGroup, this.actorGroup, this.fxGroup);

    this.envUpdaters = [];
    this.mode = 'loading';
    this.selectedSkinId = 'calico';
    this.previewSkinId = 'calico';

    // Shared runtime refs
    this.playerCat = null;
    this.loadingButterfly = null;
    this.skinShowcaseCat = null;
    this.portalMesh = null;
    this.pointerNDC = new THREE.Vector2(0, 0);

    // Cutscene state
    this.cutscene = null;

    // Platformer Gameplay state
    this.currentLevel = null;
    this.gameActive = false;
    this.playerX = -4.0;
    this.playerY = 0;
    this.playerVX = 0;
    this.playerVY = 0;
    this.isGrounded = true;
    this.jumpsLeft = 2;
    this.facingDir = 1;
    this.jumpPressedPrev = false;

    this.playerHearts = 3;
    this.maxHearts = 3;
    this.invulnTimer = 0;
    this.shootCooldown = 0;
    this.score = 0;
    this.levelCoins = 0;
    this.coinsCollected = 0;
    this.totalCoins = 0;
    this.yarnAmmo = 3;
    this.yarnRespawnTimer = 0;
    this.dustTimer = 0;
    this.exitPortal = null;
    this.endingCutscene = null;
    this.caughtCount = 0;
    this.totalTargets = 0;
    this.shakeTimer = 0;
    this.smashDebris = [];

    this.platforms = [];
    this.springs = [];
    this.coins = [];
    this.yarnPickups = [];
    this.butterflies = [];
    this.yarnBalls = [];
    this.enemyOrbs = [];
    this.particles = [];
    this.victoryBricks = [];

    // Input state
    this.keys = { left: false, right: false, jump: false, shoot: false };
    this.touch = { left: false, right: false, jump: false, shoot: false };

    this.clock = new THREE.Clock();
    this.elapsed = 0;

    this._bindEvents();
    this._loop();
  }

  _bindEvents() {
    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
    });

    window.addEventListener('pointermove', (e) => {
      this.pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
      this.pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    window.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || e.target.closest('.skin-card') || e.target.closest('.index-card')) return;
      if (this.mode === 'game' && this.gameActive) {
        this.shootYarn();
      } else if (this.mode === 'menu' && this.playerCat) {
        sfx.playMeow();
        if (this.callbacks.onCatPetted) this.callbacks.onCatPetted();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = true;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = true;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') this.keys.jump = true;
      if (e.code === 'Space') {
        if (this.mode === 'game' && this.gameActive) {
          e.preventDefault();
          this.keys.shoot = true;
          this.shootYarn();
        }
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
      if (e.code === 'ArrowUp' || e.code === 'KeyW') this.keys.jump = false;
      if (e.code === 'Space') this.keys.shoot = false;
    });
  }

  _clearGroup(group) {
    while (group.children.length > 0) {
      group.remove(group.children[0]);
    }
  }

  _setEnvironment(type) {
    this._clearGroup(this.envGroup);
    const built = buildEnvironment(type);
    this.envGroup.add(built.group);
    this.envUpdaters = built.updaters;
    this.scene.background = new THREE.Color(built.bgHex);
    this.scene.fog = new THREE.FogExp2(built.fogColor, built.fogDensity);
    this.ambientLight.intensity = built.ambientIntensity;
    this.dirLight.intensity = built.dirIntensity;
  }

  getSkinById(id) {
    return CAT_SKINS.find((s) => s.id === id) || CAT_SKINS[0];
  }

  setSelectedSkin(skinId) {
    this.selectedSkinId = skinId;
    if (this.mode === 'menu') {
      this.enterMenu();
    }
  }

  // --- SCENE MODES ---

  enterLoading() {
    this.mode = 'loading';
    this.gameActive = false;
    this._clearGroup(this.actorGroup);
    this._clearGroup(this.fxGroup);
    this._setEnvironment('loading');

    this.camera.position.set(0, 1.8, 8.2);
    this.camera.lookAt(0, 1.5, 0);

    this.playerCat = createLegoCat(this.getSkinById('calico'));
    this.playerCat.position.set(-3.3, -0.35, 1.2);
    this.playerCat.rotation.y = 0.42;
    this.playerCat.scale.setScalar(1.22);
    this.actorGroup.add(this.playerCat);

    const monarch = BUTTERFLY_SPECIES.find((b) => b.id === 'peacock') || BUTTERFLY_SPECIES[0];
    this.loadingButterfly = createButterfly3D(monarch);
    this.loadingButterfly.position.set(3.2, 0.7, 1.4);
    this.loadingButterfly.rotation.set(-0.25, -0.35, 0.25);
    this.loadingButterfly.scale.setScalar(1.55);
    this.actorGroup.add(this.loadingButterfly);
  }

  enterMenu() {
    this.mode = 'menu';
    this.gameActive = false;
    this.cutscene = null;
    this._clearGroup(this.actorGroup);
    this._clearGroup(this.fxGroup);
    this._setEnvironment('menu');

    this.camera.position.set(0, 2.0, 7.6);
    this.camera.lookAt(0, 1.6, 0);

    this.playerCat = createLegoCat(this.getSkinById(this.selectedSkinId));
    this.playerCat.position.set(-3.0, 0.06, 1.4);
    this.playerCat.rotation.y = 0.48;
    this.playerCat.scale.setScalar(1.26);
    this.actorGroup.add(this.playerCat);

    this.butterflies = [];
    [BUTTERFLY_SPECIES[0], BUTTERFLY_SPECIES[1]].forEach((sp, i) => {
      const bf = createButterfly3D(sp);
      bf.position.set(2.5 + i * 1.4, 3.0 + i * 0.7, -1.5 - i);
      bf.userData.ambientBase = bf.position.clone();
      bf.userData.ambientPhase = i * 2.1;
      this.actorGroup.add(bf);
      this.butterflies.push(bf);
    });
  }

  enterSkins(skinId) {
    this.mode = 'skins';
    this.gameActive = false;
    this.previewSkinId = skinId || this.selectedSkinId;
    this._clearGroup(this.actorGroup);
    this._clearGroup(this.fxGroup);
    this._setEnvironment('skins');

    this.camera.position.set(0, 2.2, 6.2);
    this.camera.lookAt(0, 1.1, 0);

    this.showPreviewSkin(this.previewSkinId);
  }

  showPreviewSkin(skinId) {
    this.previewSkinId = skinId;
    this._clearGroup(this.actorGroup);
    this.skinShowcaseCat = createLegoCat(this.getSkinById(skinId));
    this.skinShowcaseCat.position.set(0, 0.04, 0);
    this.skinShowcaseCat.scale.setScalar(1.32);
    this.actorGroup.add(this.skinShowcaseCat);
  }

  enterIndex() {
    this.mode = 'index';
    this.gameActive = false;
    this._clearGroup(this.actorGroup);
    this._clearGroup(this.fxGroup);
    this._setEnvironment('index');
  }

  enterExit() {
    this.mode = 'exit';
    this.gameActive = false;
    this._clearGroup(this.actorGroup);
    this._clearGroup(this.fxGroup);
    this._setEnvironment('menu');
    this.camera.position.set(0, 1.9, 6.5);
    this.camera.lookAt(0, 1.0, 0);

    this.playerCat = createLegoCat(this.getSkinById(this.selectedSkinId));
    this.playerCat.position.set(0, 0.06, 0.8);
    this.playerCat.scale.setScalar(1.1);
    this.actorGroup.add(this.playerCat);
  }

  // --- 3D SMASH-EVERYTHING + LEGO PORTAL INTRO CUTSCENE ---

  startPortalCutscene(levelId, onComplete) {
    this.mode = 'cutscene';
    this.gameActive = false;
    this._clearGroup(this.actorGroup);
    this._clearGroup(this.fxGroup);
    this._setEnvironment('menu');
    this.smashDebris = [];

    // Spawn 3 breakable LEGO towers that the cat will SMASH!
    const t1 = createBreakableTower([0xef232a, 0xffd524, 0x1685e5, 0x3ec728], 4);
    t1.position.set(-1.5, 0.04, 0);
    this.actorGroup.add(t1);

    const t2 = createBreakableTower([0x3ec728, 0xf472b6, 0xffd524, 0xef232a], 4);
    t2.position.set(1.0, 0.04, 0);
    this.actorGroup.add(t2);

    const t3 = createBreakableTower([0x9333ea, 0x38bdf8, 0xffd524, 0xef232a, 0x3ec728], 5);
    t3.position.set(3.4, 0.04, 0);
    this.actorGroup.add(t3);

    // Hidden LEGO Portal at x = 3.4 that erupts once Tower 3 is smashed!
    this.portalMesh = createLegoPortal();
    this.portalMesh.position.set(3.4, 0.05, 0);
    this.portalMesh.rotation.y = -0.35;
    this.portalMesh.scale.setScalar(0.001);
    this.actorGroup.add(this.portalMesh);

    // Place selected LEGO character on the left ready to wreck everything!
    this.playerCat = createLegoCat(this.getSkinById(this.selectedSkinId));
    this.playerCat.position.set(-4.6, 0.08, 0);
    this.playerCat.rotation.y = Math.PI / 2;
    this.playerCat.scale.setScalar(1.05);
    this.actorGroup.add(this.playerCat);

    this.camera.position.set(-1.2, 2.5, 9.2);
    this.camera.lookAt(0, 1.8, 0);

    sfx.playMeow();

    this.cutscene = {
      timer: 0,
      levelId,
      onComplete,
      warped: false,
      stage: 0,
      towers: [t1, t2, t3],
      portalOpenedAt: null,
    };

    if (this.callbacks.onCutsceneSubtitle) {
      this.callbacks.onCutsceneSubtitle('Кіт розігрався і крушить усе навколо! 💥');
    }
  }

  _smashTower(tower) {
    if (!tower || tower.userData.smashed) return;
    tower.userData.smashed = true;
    sfx.playHit();
    this.shakeTimer = 0.28;

    const worldPos = new THREE.Vector3();
    for (const brick of [...tower.userData.bricks]) {
      brick.getWorldPosition(worldPos);
      tower.remove(brick);
      brick.position.copy(worldPos);
      this.fxGroup.add(brick);
      this.smashDebris.push({
        mesh: brick,
        vx: (Math.random() - 0.25) * 9.5,
        vy: 4.5 + Math.random() * 5.5,
        vz: (Math.random() - 0.5) * 5.5,
        rx: (Math.random() - 0.5) * 12,
        ry: (Math.random() - 0.5) * 12,
      });
    }
    this._spawnBurst(tower.position.clone().add(new THREE.Vector3(0, 1.2, 0)), 0xffd524, 18);
  }

  skipCutscene() {
    if (this.cutscene) {
      const cb = this.cutscene.onComplete;
      const lid = this.cutscene.levelId;
      this.cutscene = null;
      if (cb) cb(lid);
    } else if (this.endingCutscene) {
      const cb = this.endingCutscene.onComplete;
      this.endingCutscene = null;
      if (cb) cb();
    }
  }

  // --- 3D HOMECOMING ENDING CUTSCENE (Returning to Normal World!) ---

  startEndingCutscene(onComplete) {
    this.mode = 'ending';
    this.gameActive = false;
    this._clearGroup(this.actorGroup);
    this._clearGroup(this.fxGroup);
    this._setEnvironment('menu');

    // Cozy home props (bowl, mouse, yarn, bricks)
    const homeProps = createCatProps();
    homeProps.position.set(1.8, 0.04, 0.6);
    this.actorGroup.add(homeProps);

    // Swirling LEGO Portal on the left from which the cat returns home!
    this.portalMesh = createLegoPortal();
    this.portalMesh.position.set(-3.2, 0.05, 0);
    this.portalMesh.rotation.y = 0.35;
    this.portalMesh.scale.setScalar(1.0);
    this.actorGroup.add(this.portalMesh);

    // Cat starts inside the portal and steps out into home!
    this.playerCat = createLegoCat(this.getSkinById(this.selectedSkinId));
    this.playerCat.position.set(-3.1, 0.6, 0);
    this.playerCat.rotation.y = Math.PI / 2;
    this.playerCat.scale.setScalar(0.1);
    this.actorGroup.add(this.playerCat);

    this.camera.position.set(0, 2.4, 8.6);
    this.camera.lookAt(0, 1.5, 0);

    sfx.playPortal();
    this._spawnBurst(new THREE.Vector3(-3.0, 1.8, 0), 0xffd524, 24);

    this.endingCutscene = {
      timer: 0,
      stage: 0,
      done: false,
      onComplete,
    };

    if (this.callbacks.onCutsceneSubtitle) {
      this.callbacks.onCutsceneSubtitle('Портал переносить котика назад у звичайний світ... 🌀');
    }
  }

  // --- PLATFORMER LEVEL START ---

  startLevel(levelId) {
    const level = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    this.currentLevel = level;
    this.mode = 'game';
    this.gameActive = true;
    this.cutscene = null;

    this._clearGroup(this.actorGroup);
    this._clearGroup(this.fxGroup);
    this._setEnvironment(level.environment);

    // Reset player platformer physics
    this.playerX = level.isBoss ? -4.2 : -4.6;
    this.playerY = 0;
    this.playerVX = 0;
    this.playerVY = 0;
    this.isGrounded = true;
    this.jumpsLeft = 2;
    this.facingDir = 1;
    this.jumpPressedPrev = false;

    this.maxHearts = level.isBoss ? 5 : 4;
    this.playerHearts = this.maxHearts;
    this.invulnTimer = 0;
    this.shootCooldown = 0;
    this.score = 0;
    this.levelCoins = 0;
    this.coinsCollected = 0;
    this.totalCoins = (level.coins || []).length;
    this.yarnAmmo = level.isBoss ? 5 : 3;
    this.yarnRespawnTimer = 0;
    this.exitPortal = null;
    this.caughtCount = 0;
    this.totalTargets = level.spawns.length;

    this.platforms = [];
    this.springs = [];
    this.coins = [];
    this.yarnPickups = [];
    this.butterflies = [];
    this.yarnBalls = [];
    this.enemyOrbs = [];
    this.particles = [];
    this.victoryBricks = [];

    this.camera.position.set(this.playerX + 1.5, 3.0, 10.6);
    this.camera.lookAt(this.playerX + 1.5, 2.2, 0);

    // Spawn player character
    this.playerCat = createLegoCat(this.getSkinById(this.selectedSkinId));
    this.playerCat.position.set(this.playerX, 0.08, 0);
    this.playerCat.rotation.y = Math.PI / 2;
    this.playerCat.scale.setScalar(0.92);
    this.actorGroup.add(this.playerCat);

    // Spawn LEGO Platforms
    (level.platforms || []).forEach((p, idx) => {
      const studsX = Math.max(2, Math.round(p.w * 1.4));
      const mesh = createLegoBrick(p.w, 0.42, 1.5, p.color || 0x3ec728, studsX, 2);
      mesh.position.set(p.x, p.y - 0.21, 0);
      this.actorGroup.add(mesh);
      this.platforms.push({
        mesh,
        baseX: p.x,
        baseY: p.y,
        x: p.x,
        y: p.y,
        prevX: p.x,
        prevY: p.y,
        w: p.w,
        moveX: p.moveX || 0,
        moveY: p.moveY || 0,
        moveSpeed: p.moveSpeed || 1.2,
        phase: idx * 1.3,
      });
    });

    // Spawn Bouncy LEGO Springs
    (level.springs || []).forEach((s) => {
      const mesh = createSpringPad();
      mesh.position.set(s.x, s.y, 0);
      this.actorGroup.add(mesh);
      this.springs.push({ mesh, x: s.x, y: s.y });
    });

    // Spawn Collectible Golden LEGO Coins
    (level.coins || []).forEach((c, idx) => {
      const mesh = createLegoCoin();
      mesh.position.set(c.x, c.y, 0);
      this.actorGroup.add(mesh);
      this.coins.push({ mesh, x: c.x, y: c.y, phase: idx * 0.9, collected: false });
    });

    // Spawn Collectible 3D Red Yarn Balls (ammo for attacks!)
    const yarnSpots = level.isBoss
      ? [
          { x: -4.8, y: 0.9 },
          { x: 0.0, y: 0.9 },
          { x: 4.8, y: 0.9 },
        ]
      : [
          { x: -2.4, y: 0.9 },
          { x: 3.4, y: 0.9 },
          { x: 9.2, y: 0.9 },
          { x: Math.min(level.worldMaxX - 2.0, 15.2), y: 0.9 },
        ];
    yarnSpots.forEach((ys, idx) => this._spawnYarnPickup(ys.x, ys.y, idx));

    // Spawn Butterflies
    level.spawns.forEach((sp, idx) => {
      const species = BUTTERFLY_SPECIES.find((b) => b.id === sp.species) || BUTTERFLY_SPECIES[0];
      const mesh = createButterfly3D(species);
      mesh.position.set(sp.x, sp.y, 0);
      this.actorGroup.add(mesh);

      this.butterflies.push({
        mesh,
        species,
        hp: species.hp,
        maxHp: species.hp,
        baseX: sp.x,
        baseY: sp.y,
        phase: idx * 1.45,
        hitFlash: 0,
        shootTimer: 1.4 + Math.random() * 1.4,
        radius: species.isBoss ? 1.6 : 0.82 * species.scale,
      });
    });

    // Arrival teleport burst
    this._spawnBurst(new THREE.Vector3(this.playerX, 1.0, 0), 0x38bdf8, 22);
    this._notifyHud();
  }

  _spawnYarnPickup(x, y, idx = 0) {
    const mesh = createYarnBall(0xef232a, 0.30);
    // Glowing golden halo ring around pickup so players spot it instantly!
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.04, 8, 22),
      new THREE.MeshBasicMaterial({ color: 0xffd524 })
    );
    mesh.add(ring);
    mesh.position.set(x, y, 0);
    this.actorGroup.add(mesh);
    this.yarnPickups.push({ mesh, ring, x, y, phase: idx * 1.1, collected: false });
  }

  _spawnExitPortal() {
    if (this.exitPortal) return;
    const portal = createLegoPortal();
    const px = this.currentLevel.isBoss ? 2.8 : Math.min(this.currentLevel.worldMaxX - 1.5, this.playerX + 3.5);
    portal.position.set(px, 0.05, 0);
    portal.rotation.y = -0.25;
    portal.scale.setScalar(0.01);
    this.actorGroup.add(portal);
    this.exitPortal = { mesh: portal, x: px, scale: 0.01 };
    sfx.playPortal();
    this._spawnBurst(new THREE.Vector3(px, 2.0, 0), 0x00ffff, 26);

    const isFinal = this.currentLevel.id === LEVELS[LEVELS.length - 1].id;
    if (this.callbacks.onPortalSpawned) {
      this.callbacks.onPortalSpawned(isFinal);
    }
  }

  shootYarn() {
    if (!this.gameActive || this.shootCooldown > 0) return;
    if (this.yarnAmmo <= 0) {
      sfx.playClick();
      if (this.callbacks.onNoYarn) this.callbacks.onNoYarn();
      return;
    }
    this.yarnAmmo -= 1;
    this.shootCooldown = 0.24;
    sfx.playShoot();
    this._notifyHud();

    const yarn = createYarnBall(0xef232a, 0.27);
    const startPos = new THREE.Vector3(this.playerX + this.facingDir * 0.35, this.playerY + 1.35, 0.15);
    yarn.position.copy(startPos);
    this.fxGroup.add(yarn);

    let vx = this.facingDir * 8.5;
    let vy = 7.2;

    if (this.butterflies.length > 0) {
      let closest = null;
      let bestDist = Infinity;
      for (const b of this.butterflies) {
        const d = startPos.distanceTo(b.mesh.position);
        if (d < bestDist) {
          bestDist = d;
          closest = b;
        }
      }
      if (closest && bestDist < 14) {
        const dx = closest.mesh.position.x - startPos.x;
        const dy = closest.mesh.position.y - startPos.y;
        const dir = new THREE.Vector2(dx, dy).normalize();
        const speed = 12.2;
        vx = dir.x * speed;
        vy = dir.y * speed;
      }
    }

    this.yarnBalls.push({ mesh: yarn, vx, vy, life: 2.2 });

    // Trigger realistic paw throw swipe
    if (this.playerCat?.userData) {
      this.playerCat.userData.attackAnim = 1.0;
    }
  }

  _spawnBurst(pos, colorHex, count = 16) {
    const geo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.copy(pos);
      this.fxGroup.add(m);
      this.particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 6.5,
        vy: (Math.random() - 0.2) * 6.5,
        vz: (Math.random() - 0.5) * 3.5,
        life: 0.65 + Math.random() * 0.4,
      });
    }
  }

  _spawnEnemyOrb(origin, targetX, targetY, speed = 4.6, colorHex = 0x38d2ff) {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 12, 12),
      new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 0.8,
        roughness: 0.2,
      })
    );
    orb.position.copy(origin);
    this.fxGroup.add(orb);

    const dx = targetX - origin.x;
    const dy = targetY - origin.y;
    const len = Math.hypot(dx, dy) || 1;
    this.enemyOrbs.push({
      mesh: orb,
      vx: (dx / len) * speed,
      vy: (dy / len) * speed,
      life: 4.0,
    });
  }

  _triggerVictory() {
    this.gameActive = false;
    this.mode = 'victory';
    sfx.playVictory();

    const colors = [0xef232a, 0xffd524, 0x3ec728, 0x1f8be8, 0xf252c2];
    for (let i = 0; i < 28; i++) {
      const b = createLegoBrick(0.45, 0.24, 0.24, colors[i % colors.length], 2, 1);
      b.position.set(this.playerX + (Math.random() - 0.5) * 10, 6 + Math.random() * 5, (Math.random() - 0.5) * 3);
      this.fxGroup.add(b);
      this.victoryBricks.push({
        mesh: b,
        vy: -1.8 - Math.random() * 2.2,
        rx: (Math.random() - 0.5) * 4,
        ry: (Math.random() - 0.5) * 4,
      });
    }

    const stars = this.playerHearts >= this.maxHearts ? 3 : (this.playerHearts >= 2 ? 2 : 1);
    if (this.callbacks.onVictory) {
      this.callbacks.onVictory({
        level: this.currentLevel,
        score: this.score,
        coinsEarned: this.levelCoins + this.currentLevel.rewardCoins,
        stars,
      });
    }
  }

  _triggerDefeat() {
    this.gameActive = false;
    this.mode = 'gameover';
    if (this.callbacks.onDefeat) {
      this.callbacks.onDefeat({ level: this.currentLevel, score: this.score });
    }
  }

  _notifyHud() {
    if (!this.callbacks.onHudUpdate || !this.currentLevel) return;
    const boss = this.currentLevel.isBoss ? this.butterflies[0] : null;
    this.callbacks.onHudUpdate({
      level: this.currentLevel,
      hearts: this.playerHearts,
      maxHearts: this.maxHearts,
      caught: this.caughtCount,
      total: this.totalTargets,
      coinsCollected: this.coinsCollected,
      totalCoins: this.totalCoins,
      yarnAmmo: this.yarnAmmo,
      score: this.score,
      bossHp: boss ? boss.hp : 0,
      bossMaxHp: boss ? boss.maxHp : 1,
    });
  }

  // --- MAIN ANIMATION LOOP ---

  _loop() {
    requestAnimationFrame(() => this._loop());
    const dt = Math.min(this.clock.getDelta(), 0.05);
    this.elapsed += dt;

    for (const fn of this.envUpdaters) {
      fn(this.elapsed, dt);
    }

    if (this.mode === 'loading') {
      this._updateLoading(dt);
    } else if (this.mode === 'menu') {
      this._updateMenu(dt);
    } else if (this.mode === 'skins') {
      this._updateSkins(dt);
    } else if (this.mode === 'cutscene') {
      this._updateCutscene(dt);
    } else if (this.mode === 'ending') {
      this._updateEndingCutscene(dt);
    } else if (this.mode === 'game') {
      this._updateGame(dt);
    } else if (this.mode === 'victory') {
      this._updateVictory(dt);
    } else if (this.mode === 'exit' && this.playerCat) {
      animateLegoCharacter(this.playerCat, { speed: 0, isGrounded: true, dt, time: this.elapsed });
      this.playerCat.userData.headGroup.rotation.x = 0.25 + Math.sin(this.elapsed * 1.4) * 0.08;
    }

    this.renderer.render(this.scene, this.camera);
  }

  _animateButterflyWings(mesh, dt) {
    const u = mesh.userData;
    u.flapPhase += dt * u.flapSpeed;
    const angle = Math.sin(u.flapPhase) * 0.68;
    u.leftPivot.rotation.y = angle;
    u.rightPivot.rotation.y = -angle;
  }

  _updateLoading(dt) {
    if (this.playerCat) {
      animateLegoCharacter(this.playerCat, { speed: 0, isGrounded: true, dt, time: this.elapsed });
      this.playerCat.userData.headGroup.rotation.y = Math.sin(this.elapsed * 1.8) * 0.16;
    }
    if (this.loadingButterfly) {
      this._animateButterflyWings(this.loadingButterfly, dt);
      this.loadingButterfly.position.y = 0.7 + Math.sin(this.elapsed * 2.4) * 0.22;
    }
  }

  _updateMenu(dt) {
    if (this.playerCat) {
      animateLegoCharacter(this.playerCat, { speed: 0, isGrounded: true, dt, time: this.elapsed });
      const head = this.playerCat.userData.headGroup;
      head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, THREE.MathUtils.clamp(this.pointerNDC.x * 0.45, -0.45, 0.55), dt * 6);
      head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, THREE.MathUtils.clamp(-this.pointerNDC.y * 0.28, -0.25, 0.25), dt * 6);
    }
    for (const bf of this.butterflies) {
      this._animateButterflyWings(bf, dt);
      const base = bf.userData.ambientBase;
      const ph = bf.userData.ambientPhase;
      bf.position.x = base.x + Math.sin(this.elapsed * 0.9 + ph) * 1.2;
      bf.position.y = base.y + Math.cos(this.elapsed * 1.4 + ph) * 0.5;
    }
  }

  _updateSkins(dt) {
    if (this.skinShowcaseCat) {
      animateLegoCharacter(this.skinShowcaseCat, { speed: 1.8, isGrounded: true, dt, time: this.elapsed });
      this.skinShowcaseCat.rotation.y = Math.sin(this.elapsed * 0.8) * 0.65 + this.pointerNDC.x * 0.8;
    }
  }

  _updateCutscene(dt) {
    if (!this.cutscene || !this.playerCat || !this.portalMesh) return;
    const cs = this.cutscene;
    cs.timer += dt;

    // Update flying smashed LEGO brick debris with bouncy floor physics!
    for (const d of this.smashDebris) {
      d.vy -= 18 * dt;
      d.mesh.position.x += d.vx * dt;
      d.mesh.position.y += d.vy * dt;
      d.mesh.position.z += d.vz * dt;
      d.mesh.rotation.x += d.rx * dt;
      d.mesh.rotation.y += d.ry * dt;
      if (d.mesh.position.y < 0.25) {
        d.mesh.position.y = 0.25;
        d.vy = Math.abs(d.vy) * 0.42;
        d.vx *= 0.72;
        d.vz *= 0.72;
      }
    }

    // Spin portal rings once open
    const pu = this.portalMesh.userData;
    pu.ring1.rotation.z += dt * 3.5;
    pu.ring2.rotation.z -= dt * 5.0;
    if (cs.portalOpenedAt !== null) {
      const openScale = THREE.MathUtils.clamp((cs.timer - cs.portalOpenedAt) / 0.55, 0.01, 1);
      this.portalMesh.scale.setScalar(openScale);
      pu.vortexDisc.scale.setScalar(1 + Math.sin(this.elapsed * 9) * 0.05);
    }

    // Stage 0 -> 2: Cat dashes across smashing all 3 LEGO towers!
    if (cs.timer < 2.8) {
      const dashSpeed = 3.4;
      this.playerCat.position.x = Math.min(2.6, this.playerCat.position.x + dashSpeed * dt);
      // Playful hops when smashing each tower
      const hop = Math.abs(Math.sin(cs.timer * 5.2)) * 0.55;
      this.playerCat.position.y = 0.08 + hop;
      animateLegoCharacter(this.playerCat, {
        speed: dashSpeed * 1.4,
        isGrounded: hop < 0.12,
        vy: Math.cos(cs.timer * 5.2) * 4,
        dt,
        time: this.elapsed,
      });

      // Trigger smashes as cat hits each tower!
      if (!cs.towers[0].userData.smashed && this.playerCat.position.x >= -2.1) {
        this._smashTower(cs.towers[0]);
        this.playerCat.userData.attackAnim = 1.0;
      }
      if (!cs.towers[1].userData.smashed && this.playerCat.position.x >= 0.35) {
        this._smashTower(cs.towers[1]);
        this.playerCat.userData.attackAnim = 1.0;
        if (this.callbacks.onCutsceneSubtitle) {
          this.callbacks.onCutsceneSubtitle('БАБАХ! Усі LEGO-вежі розлетілися вщент! 🧱');
        }
      }
      if (!cs.towers[2].userData.smashed && this.playerCat.position.x >= 2.35) {
        this._smashTower(cs.towers[2]);
        this.playerCat.userData.attackAnim = 1.0;
        cs.portalOpenedAt = cs.timer;
        sfx.playPortal();
        this._spawnBurst(new THREE.Vector3(3.4, 2.0, 0), 0x00ffff, 26);
        if (this.callbacks.onCutsceneSubtitle) {
          this.callbacks.onCutsceneSubtitle('Ой! З-під уламків з’явився портал у LEGO-вимір! ✨');
        }
      }

      const camShakeX = this.shakeTimer > 0 ? (Math.random() - 0.5) * 0.35 : 0;
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, this.playerCat.position.x + 1.1, dt * 3.5) + camShakeX;
      this.camera.lookAt(this.playerCat.position.x + 1.5, 1.8, 0);
    } else if (cs.timer < 3.65) {
      // Brief amazed pause looking at the glowing portal
      this.playerCat.position.y = 0.08;
      animateLegoCharacter(this.playerCat, { speed: 0, isGrounded: true, dt, time: this.elapsed });
      if (cs.portalOpenedAt === null) {
        this._smashTower(cs.towers[2]);
        cs.portalOpenedAt = cs.timer;
        sfx.playPortal();
      }
      this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, 3.0, dt * 3.0);
      this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, 6.8, dt * 2.5);
      this.camera.lookAt(3.3, 2.0, 0);
    } else if (cs.timer < 4.65) {
      // Cat leaps into the LEGO Portal!
      if (cs.stage === 0) {
        cs.stage = 1;
        sfx.playPortal();
        if (this.callbacks.onCutsceneSubtitle) {
          this.callbacks.onCutsceneSubtitle('Телепортація на Перший рівень LEGO-виміру! 🌀');
        }
        this._spawnBurst(new THREE.Vector3(3.4, 2.0, 0), 0xe879f9, 24);
      }
      const p = (cs.timer - 3.65) / 1.0;
      this.playerCat.position.x = THREE.MathUtils.lerp(2.6, 3.45, p);
      this.playerCat.position.y = 0.08 + Math.sin(p * Math.PI) * 1.9;
      this.playerCat.scale.setScalar(Math.max(0.02, 1.05 * (1 - p * 0.92)));
      this.playerCat.rotation.y += dt * 11;
      animateLegoCharacter(this.playerCat, { speed: 0, isGrounded: false, vy: 5 - p * 8, dt, time: this.elapsed });

      this.camera.position.z = THREE.MathUtils.lerp(this.camera.position.z, 4.4, dt * 3.5);
      this.camera.lookAt(3.4, 2.0, 0);

      if (this.callbacks.onCutsceneFlash && p > 0.65) {
        this.callbacks.onCutsceneFlash((p - 0.65) / 0.35);
      }
    } else if (!cs.warped) {
      cs.warped = true;
      const cb = cs.onComplete;
      const lid = cs.levelId;
      this.cutscene = null;
      if (cb) cb(lid);
    }

    this._updateParticles(dt);
  }

  _updateEndingCutscene(dt) {
    if (!this.endingCutscene || !this.playerCat || !this.portalMesh) return;
    const ec = this.endingCutscene;
    ec.timer += dt;

    const pu = this.portalMesh.userData;
    pu.ring1.rotation.z += dt * 3.5;
    pu.ring2.rotation.z -= dt * 4.8;

    if (ec.timer < 1.6) {
      // Cat hops out of the LEGO Portal back into its sunny home!
      const p = ec.timer / 1.6;
      this.playerCat.position.x = THREE.MathUtils.lerp(-3.1, -0.4, p);
      this.playerCat.position.y = 0.08 + Math.sin(p * Math.PI) * 1.4;
      this.playerCat.scale.setScalar(THREE.MathUtils.lerp(0.15, 1.18, Math.min(1, p * 1.4)));
      animateLegoCharacter(this.playerCat, { speed: 2.5, isGrounded: false, vy: 4 - p * 7, dt, time: this.elapsed });
    } else if (ec.timer < 3.6) {
      // Portal shrinks & closes behind the cat; cat walks happily to center & faces camera!
      if (ec.stage === 0) {
        ec.stage = 1;
        sfx.playMeow();
        if (this.callbacks.onCutsceneSubtitle) {
          this.callbacks.onCutsceneSubtitle('Ура! Котик повернувся додому у звичайний світ! 🏠🐾');
        }
        this._spawnBurst(new THREE.Vector3(-0.2, 1.2, 0), 0xffd524, 20);
      }
      const closeP = Math.min(1, (ec.timer - 1.6) / 0.8);
      this.portalMesh.scale.setScalar(Math.max(0.001, 1 - closeP));

      this.playerCat.position.x = THREE.MathUtils.lerp(this.playerCat.position.x, 0.2, dt * 2.5);
      this.playerCat.position.y = 0.08 + Math.abs(Math.sin(this.elapsed * 6)) * 0.45;
      this.playerCat.rotation.y = THREE.MathUtils.lerp(this.playerCat.rotation.y, 0.15, dt * 4);
      animateLegoCharacter(this.playerCat, { speed: 0, isGrounded: false, vy: 2, dt, time: this.elapsed });
    } else if (ec.timer < 5.0) {
      if (ec.stage === 1) {
        ec.stage = 2;
        sfx.playVictory();
        this.playerCat.userData.flipAngle = Math.PI * 2;
        if (this.callbacks.onCutsceneSubtitle) {
          this.callbacks.onCutsceneSubtitle('Вітаємо! Ти пройшов усю пригоду LEGO МЯВ! 🏆✨');
        }
      }
      this.playerCat.position.y = 0.08 + Math.abs(Math.sin(this.elapsed * 5.5)) * 0.65;
      animateLegoCharacter(this.playerCat, { speed: 0, isGrounded: false, vy: 3, dt, time: this.elapsed });
    } else if (!ec.done) {
      ec.done = true;
      const cb = ec.onComplete;
      this.endingCutscene = null;
      if (cb) cb();
    }

    this._updateParticles(dt);
  }

  _updateVictory(dt) {
    if (this.playerCat) {
      this.playerCat.position.y = 0.08 + Math.abs(Math.sin(this.elapsed * 6.5)) * 0.55;
      this.playerCat.rotation.y = Math.sin(this.elapsed * 3) * 0.5;
      animateLegoCharacter(this.playerCat, { speed: 0, isGrounded: false, vy: 3, dt, time: this.elapsed });
    }
    for (const item of this.victoryBricks) {
      item.mesh.position.y += item.vy * dt;
      item.mesh.rotation.x += item.rx * dt;
      item.mesh.rotation.y += item.ry * dt;
      if (item.mesh.position.y < -1) item.mesh.position.y = 7.5;
    }
    this._updateParticles(dt);
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.vy -= 9.5 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.x += 5 * dt;
      p.mesh.scale.setScalar(Math.max(0.01, p.life));
      if (p.life <= 0) {
        this.fxGroup.remove(p.mesh);
        this.particles.splice(i, 1);
      }
    }
  }

  _updateGame(dt) {
    if (!this.gameActive || !this.currentLevel) return;

    this.shootCooldown = Math.max(0, this.shootCooldown - dt);
    this.invulnTimer = Math.max(0, this.invulnTimer - dt);

    // 1. Update Moving LEGO Platforms
    for (const p of this.platforms) {
      p.prevX = p.x;
      p.prevY = p.y;
      if (p.moveX) p.x = p.baseX + Math.sin(this.elapsed * p.moveSpeed + p.phase) * p.moveX;
      if (p.moveY) p.y = p.baseY + Math.sin(this.elapsed * p.moveSpeed + p.phase) * p.moveY;
      p.mesh.position.set(p.x, p.y - 0.21, 0);
    }

    // 2. Player Horizontal Movement
    const moveSpeed = 8.4;
    let moveDir = 0;
    if (this.keys.left || this.touch.left) moveDir -= 1;
    if (this.keys.right || this.touch.right) moveDir += 1;

    if (moveDir !== 0) {
      this.facingDir = moveDir;
      this.playerVX = THREE.MathUtils.lerp(this.playerVX, moveDir * moveSpeed, dt * 16);
    } else {
      this.playerVX = THREE.MathUtils.lerp(this.playerVX, 0, dt * 14);
    }

    this.playerX = THREE.MathUtils.clamp(
      this.playerX + this.playerVX * dt,
      this.currentLevel.worldMinX,
      this.currentLevel.worldMaxX
    );

    // 3. Jump & Double Jump (with Mario-style 360 front flip!)
    const jumpPressed = this.keys.jump || this.touch.jump;
    if (jumpPressed && !this.jumpPressedPrev && this.jumpsLeft > 0) {
      this.playerVY = this.jumpsLeft === 2 ? 9.6 : 8.8;
      this.isGrounded = false;
      this.jumpsLeft -= 1;
      sfx.playClick();
      if (this.jumpsLeft === 0) {
        if (this.playerCat?.userData) this.playerCat.userData.flipAngle = Math.PI * 2;
        this._spawnBurst(new THREE.Vector3(this.playerX, this.playerY + 0.25, 0), 0xffffff, 10);
      } else {
        this._spawnBurst(new THREE.Vector3(this.playerX, this.playerY + 0.1, 0), 0xe2e8f0, 5);
      }
    }
    this.jumpPressedPrev = jumpPressed;

    // 4. Gravity & Platform Top-Down Collision
    const prevY = this.playerY;
    this.playerVY -= 23.0 * dt;
    this.playerY += this.playerVY * dt;

    let landedThisFrame = false;
    const wasGrounded = this.isGrounded;
    this.isGrounded = false;

    // Ground floor collision (y = 0)
    if (this.playerY <= 0) {
      this.playerY = 0;
      if (this.playerVY < -3) landedThisFrame = true;
      this.playerVY = 0;
      this.isGrounded = true;
      this.jumpsLeft = 2;
    }

    // LEGO Platform landing collision (forgiving swept check for moving platforms!)
    if (this.playerVY <= 0.3) {
      for (const p of this.platforms) {
        const halfW = p.w * 0.5 + 0.38;
        if (Math.abs(this.playerX - p.x) <= halfW) {
          if (prevY >= p.prevY - 0.32 && this.playerY <= p.y + 0.16) {
            this.playerY = p.y;
            if (!wasGrounded && this.playerVY < -3) landedThisFrame = true;
            this.playerVY = 0;
            this.isGrounded = true;
            this.jumpsLeft = 2;
            // Carry player along with moving platform
            this.playerX += (p.x - p.prevX);
            break;
          }
        }
      }
    }

    if (landedThisFrame && this.playerCat?.userData) {
      this.playerCat.userData.landSquash = 1.0;
      this._spawnBurst(new THREE.Vector3(this.playerX, this.playerY + 0.1, 0), 0xe2e8f0, 6);
    }

    // Running paw dust puffs
    if (this.isGrounded && Math.abs(this.playerVX) > 3.2) {
      this.dustTimer -= dt;
      if (this.dustTimer <= 0) {
        this.dustTimer = 0.16;
        this._spawnBurst(new THREE.Vector3(this.playerX - this.facingDir * 0.35, this.playerY + 0.12, 0), 0xdbeafe, 2);
      }
    }

    // 5. Bouncy LEGO Spring Pads
    for (const s of this.springs) {
      const su = s.mesh.userData;
      if (su.bounceTimer > 0) {
        su.bounceTimer = Math.max(0, su.bounceTimer - dt * 5);
        su.pad.position.y = 0.28 + Math.sin(su.bounceTimer * Math.PI) * 0.28;
      }
      if (Math.abs(this.playerX - s.x) < 0.72 && Math.abs(this.playerY - s.y) < 0.45 && this.playerVY <= 0) {
        this.playerVY = 13.8;
        this.isGrounded = false;
        this.jumpsLeft = 1;
        su.bounceTimer = 1.0;
        sfx.playSpring();
        this._spawnBurst(new THREE.Vector3(s.x, s.y + 0.3, 0), 0xffd524, 12);
      }
    }

    // 6. Collectible Golden LEGO Coins (100% reachable with generous pickup radius!)
    for (const c of this.coins) {
      if (c.collected) continue;
      c.mesh.rotation.y += dt * 3.4;
      c.mesh.position.y = c.y + Math.sin(this.elapsed * 3.5 + c.phase) * 0.14;
      if (Math.hypot(this.playerX - c.x, (this.playerY + 0.9) - c.y) < 1.08) {
        c.collected = true;
        c.mesh.visible = false;
        this.coinsCollected += 1;
        this.levelCoins += 5;
        this.score += 15;
        sfx.playCoin();
        this._spawnBurst(new THREE.Vector3(c.x, c.y, 0), 0xffd524, 10);
        if (this.coinsCollected === this.totalCoins && this.totalCoins > 0) {
          this.levelCoins += 25;
          if (this.callbacks.onAllCoinsCollected) this.callbacks.onAllCoinsCollected();
        }
        this._notifyHud();
      }
    }

    // 6b. Collectible 3D Red Yarn Balls (Ammo for throwing!)
    for (const yp of this.yarnPickups) {
      if (yp.collected) continue;
      yp.mesh.rotation.y += dt * 2.6;
      yp.ring.rotation.x += dt * 3.0;
      yp.mesh.position.y = yp.y + Math.sin(this.elapsed * 3.2 + yp.phase) * 0.16;
      if (Math.hypot(this.playerX - yp.x, (this.playerY + 0.9) - yp.y) < 1.15) {
        yp.collected = true;
        yp.mesh.visible = false;
        this.yarnAmmo += 3;
        sfx.playCoin();
        this._spawnBurst(new THREE.Vector3(yp.x, yp.y, 0), 0xef232a, 10);
        this._notifyHud();
      }
    }

    // Auto-respawn yarn ball pickups on Boss arenas or when ammo is low so player never softlocks!
    const activePickups = this.yarnPickups.filter((yp) => !yp.collected).length;
    if ((this.currentLevel.isBoss || this.yarnAmmo <= 1) && activePickups < 2 && !this.exitPortal) {
      this.yarnRespawnTimer += dt;
      if (this.yarnRespawnTimer >= 3.6) {
        this.yarnRespawnTimer = 0;
        const rx = THREE.MathUtils.clamp(
          this.playerX + (Math.random() > 0.5 ? 2.8 : -2.8),
          this.currentLevel.worldMinX + 1.4,
          this.currentLevel.worldMaxX - 1.4
        );
        this._spawnYarnPickup(rx, 0.9, Math.random() * 5);
        this._spawnBurst(new THREE.Vector3(rx, 0.9, 0), 0xffd524, 8);
      }
    }

    // 6c. Post-Boss Exit Portal interaction!
    if (this.exitPortal) {
      const ep = this.exitPortal;
      ep.scale = Math.min(1, ep.scale + dt * 2.2);
      ep.mesh.scale.setScalar(ep.scale);
      ep.mesh.userData.ring1.rotation.z += dt * 3.6;
      ep.mesh.userData.ring2.rotation.z -= dt * 5.0;
      if (Math.abs(this.playerX - ep.x) < 1.25 && this.playerY < 2.8) {
        const isFinal = this.currentLevel.id === LEVELS[LEVELS.length - 1].id;
        this.exitPortal = null;
        sfx.playPortal();
        if (isFinal && this.callbacks.onFinalPortalEntered) {
          this.gameActive = false;
          const stars = this.playerHearts >= this.maxHearts ? 3 : (this.playerHearts >= 2 ? 2 : 1);
          this.callbacks.onFinalPortalEntered({
            level: this.currentLevel,
            score: this.score,
            coinsEarned: this.levelCoins + this.currentLevel.rewardCoins,
            stars,
          });
          return;
        } else {
          this._triggerVictory();
          return;
        }
      }
    }

    // Auto-shoot while holding Space / touch shoot
    if (this.keys.shoot || this.touch.shoot) {
      this.shootYarn();
    }

    // 7. Animate Articulated LEGO Character
    if (this.playerCat) {
      this.playerCat.position.set(this.playerX, 0.08 + this.playerY, 0);
      const targetRotY = this.facingDir > 0 ? Math.PI * 0.36 : -Math.PI * 0.36;
      this.playerCat.rotation.y = THREE.MathUtils.lerp(this.playerCat.rotation.y, targetRotY, dt * 12);
      animateLegoCharacter(this.playerCat, {
        speed: this.playerVX,
        isGrounded: this.isGrounded,
        vy: this.playerVY,
        dt,
        time: this.elapsed,
      });
      this.playerCat.visible = this.invulnTimer <= 0 || Math.floor(this.elapsed * 18) % 2 === 0;
    }

    // 8. Smooth Side-Scrolling 3D Camera Follow
    const camMinX = this.currentLevel.worldMinX + 4.2;
    const camMaxX = Math.max(camMinX, this.currentLevel.worldMaxX - 4.2);
    const targetCamX = this.currentLevel.isBoss
      ? THREE.MathUtils.clamp(this.playerX * 0.22, -1.8, 1.8)
      : THREE.MathUtils.clamp(this.playerX + this.facingDir * 1.4, camMinX, camMaxX);
    const targetCamY = 2.85 + Math.max(0, this.playerY * 0.42);

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      this.camera.position.x = targetCamX + (Math.random() - 0.5) * 0.32;
      this.camera.position.y = targetCamY + (Math.random() - 0.5) * 0.24;
    } else {
      this.camera.position.x = THREE.MathUtils.lerp(this.camera.position.x, targetCamX, dt * 5.2);
      this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, targetCamY, dt * 4.5);
    }
    this.camera.position.z = this.currentLevel.isBoss ? 10.6 : 10.8;
    this.camera.lookAt(this.camera.position.x, this.camera.position.y - 0.55, 0);

    // 9. Update Butterflies & Bosses
    const catCenter = new THREE.Vector3(this.playerX, this.playerY + 0.95, 0);
    for (let i = this.butterflies.length - 1; i >= 0; i--) {
      const b = this.butterflies[i];
      this._animateButterflyWings(b.mesh, dt);

      const t = this.elapsed * b.species.speed * 0.55 + b.phase;
      const prevBX = b.mesh.position.x;
      if (b.species.isBoss) {
        const hpRatio = b.hp / b.maxHp;
        const rage = hpRatio < 0.5 ? 1.42 : 1.0;
        const span = b.species.id === 'cosmic_boss' ? 4.8 : 4.1;
        b.mesh.position.x = Math.sin(t * rage) * span;
        b.mesh.position.y = 3.9 + Math.sin(t * 2 * rage) * 1.1;
      } else {
        b.mesh.position.x = b.baseX + Math.sin(t) * 1.45;
        b.mesh.position.y = b.baseY + Math.sin(t * 1.7) * 0.55;
      }
      // Expressive butterfly banking & flutter tilt
      const bvx = (b.mesh.position.x - prevBX) / Math.max(0.001, dt);
      b.mesh.rotation.z = THREE.MathUtils.lerp(b.mesh.rotation.z, THREE.MathUtils.clamp(-bvx * 0.08, -0.35, 0.35), dt * 8);
      b.mesh.rotation.y = Math.sin(t * 1.2) * 0.25;

      if (b.hitFlash > 0) {
        b.hitFlash -= dt;
        b.mesh.userData.wingMat.emissiveIntensity = 1.4;
      } else {
        b.mesh.userData.wingMat.emissiveIntensity = b.species.isBoss ? 0.24 : 0.14;
      }

      // Mario-style Stomp-Bounce OR Mid-air Catch!
      const distToCat = catCenter.distanceTo(b.mesh.position);
      if (distToCat < b.radius + 0.65) {
        const isStompFromAbove = this.playerVY < 1.2 && (this.playerY + 0.6) > b.mesh.position.y;
        if (!b.species.isBoss) {
          if (isStompFromAbove) {
            // Mario stomp bounce!!
            this.playerVY = 8.8;
            this.jumpsLeft = 1;
            sfx.playSpring();
          }
          this._damageButterfly(i, 99);
          continue;
        } else if (isStompFromAbove && this.invulnTimer <= 0) {
          // Mario-bounce off Boss head for bonus damage!
          this.playerVY = 10.2;
          this.jumpsLeft = 1;
          this.invulnTimer = 0.65;
          sfx.playSpring();
          this._damageButterfly(i, 2);
          continue;
        }
      }

      // Enemy Attacks (only when within screen distance)
      if (this.currentLevel.enemyShoots && Math.abs(b.mesh.position.x - this.playerX) < 12) {
        b.shootTimer -= dt;
        if (b.shootTimer <= 0) {
          const baseInt = this.currentLevel.shootInterval || 2.5;
          b.shootTimer = baseInt + Math.random() * 1.0;
          if (b.species.id === 'blue_boss') {
            this._spawnEnemyOrb(b.mesh.position, this.playerX, this.playerY + 0.7, 5.2, 0x38d2ff);
            if (b.hp / b.maxHp < 0.65) {
              this._spawnEnemyOrb(b.mesh.position, this.playerX - 2.4, this.playerY + 0.7, 4.7, 0xffe45c);
              this._spawnEnemyOrb(b.mesh.position, this.playerX + 2.4, this.playerY + 0.7, 4.7, 0xffe45c);
            }
          } else if (b.species.id === 'frost_boss') {
            this._spawnEnemyOrb(b.mesh.position, this.playerX, this.playerY + 0.7, 5.4, 0x7dd3fc);
            this._spawnEnemyOrb(b.mesh.position, this.playerX - 2.0, this.playerY + 0.7, 4.9, 0xffffff);
            this._spawnEnemyOrb(b.mesh.position, this.playerX + 2.0, this.playerY + 0.7, 4.9, 0xffffff);
          } else if (b.species.id === 'phoenix_boss') {
            this._spawnEnemyOrb(b.mesh.position, this.playerX, this.playerY + 0.7, 6.0, 0xf97316);
            this._spawnEnemyOrb(b.mesh.position, this.playerX - 1.8, this.playerY + 0.7, 5.4, 0xfacc15);
            this._spawnEnemyOrb(b.mesh.position, this.playerX + 1.8, this.playerY + 0.7, 5.4, 0xfacc15);
          } else if (b.species.id === 'cosmic_boss') {
            for (let k = -2; k <= 2; k++) {
              const col = k % 2 === 0 ? 0xe879f9 : 0x38bdf8;
              this._spawnEnemyOrb(b.mesh.position, this.playerX + k * 1.9, this.playerY + 0.6, 5.6, col);
            }
          } else {
            this._spawnEnemyOrb(b.mesh.position, this.playerX, this.playerY + 0.7, 4.2, 0xff8ff7);
          }
        }
      }
    }

    // 10. Update Yarn Ball Projectiles
    for (let i = this.yarnBalls.length - 1; i >= 0; i--) {
      const y = this.yarnBalls[i];
      y.life -= dt;
      y.mesh.position.x += y.vx * dt;
      y.mesh.position.y += y.vy * dt;
      y.mesh.rotation.z -= 12 * dt;
      y.mesh.rotation.x += 8 * dt;

      let hit = false;
      for (let j = this.butterflies.length - 1; j >= 0; j--) {
        const b = this.butterflies[j];
        if (y.mesh.position.distanceTo(b.mesh.position) < b.radius + 0.36) {
          this._damageButterfly(j, 1);
          hit = true;
          break;
        }
      }

      if (hit || y.life <= 0 || y.mesh.position.y > 11) {
        this.fxGroup.remove(y.mesh);
        this.yarnBalls.splice(i, 1);
      }
    }

    // 11. Update Enemy Orbs
    for (let i = this.enemyOrbs.length - 1; i >= 0; i--) {
      const o = this.enemyOrbs[i];
      o.life -= dt;
      o.mesh.position.x += o.vx * dt;
      o.mesh.position.y += o.vy * dt;

      if (this.invulnTimer <= 0 && o.mesh.position.distanceTo(catCenter) < 0.72) {
        this.playerHearts -= 1;
        this.invulnTimer = 1.4;
        this.shakeTimer = 0.25;
        sfx.playHurt();
        this._spawnBurst(catCenter, 0xff4455, 14);
        this.fxGroup.remove(o.mesh);
        this.enemyOrbs.splice(i, 1);
        this._notifyHud();
        if (this.playerHearts <= 0) {
          this._triggerDefeat();
          return;
        }
        continue;
      }

      if (o.life <= 0 || o.mesh.position.y < -0.5) {
        this.fxGroup.remove(o.mesh);
        this.enemyOrbs.splice(i, 1);
      }
    }

    this._updateParticles(dt);
  }

  _damageButterfly(index, dmg) {
    const b = this.butterflies[index];
    if (!b) return;
    b.hp -= dmg;
    b.hitFlash = 0.14;
    this._spawnBurst(b.mesh.position, b.species.palette.base, b.hp <= 0 ? 22 : 8);

    if (b.hp <= 0) {
      sfx.playCatch();
      this.score += b.species.points;
      this.levelCoins += b.species.coins;
      this.caughtCount += 1;
      if (this.callbacks.onButterflyCaught) {
        this.callbacks.onButterflyCaught(b.species);
      }
      this.actorGroup.remove(b.mesh);
      this.butterflies.splice(index, 1);
      this._notifyHud();

      if (this.butterflies.length === 0) {
        if (this.currentLevel.isBoss) {
          // Spawn Exit Portal in the boss arena so player enters it to proceed (or return home after final boss!)
          this._spawnExitPortal();
        } else {
          this._triggerVictory();
        }
      }
    } else {
      sfx.playHit();
      this._notifyHud();
    }
  }
}
