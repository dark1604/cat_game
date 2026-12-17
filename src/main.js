import { CAT_SKINS, BUTTERFLY_SPECIES, LEVELS, QUESTS } from './game/data.js';
import { loadSave, writeSave } from './game/storage.js';
import { LegoMeowEngine } from './game/engine.js';
import { getButterflyPreviewDataUrl } from './models/butterfly.js';
import { sfx } from './audio/sfx.js';

const save = loadSave();
sfx.setMuted(save.muted);

let selectedLevelId = Math.min(save.unlockedLevel, LEVELS.length);
let previewSkinId = save.selectedSkin;

const screens = {
  loading: document.getElementById('screen-loading'),
  menu: document.getElementById('screen-menu'),
  cutscene: document.getElementById('screen-cutscene'),
  skins: document.getElementById('screen-skins'),
  index: document.getElementById('screen-index'),
  quests: document.getElementById('screen-quests'),
  game: document.getElementById('screen-game'),
  victory: document.getElementById('screen-victory'),
  gameover: document.getElementById('screen-gameover'),
  exit: document.getElementById('screen-exit'),
};

function showScreen(name) {
  Object.entries(screens).forEach(([key, el]) => {
    el.classList.toggle('active', key === name);
  });
}

function updateCoinDisplays() {
  document.getElementById('menu-coins').textContent = save.coins;
  document.getElementById('skins-coins').textContent = save.coins;
  document.getElementById('quests-coins').textContent = save.coins;
}

function getQuestMetricValue(metric) {
  if (metric === 'totalCaught') return save.totalCaught;
  if (metric === 'discoveredCount') return save.discoveredSpecies.length;
  if (metric === 'bossDefeated') return save.bossDefeated;
  if (metric === 'skinsOwned') return save.unlockedSkins.length;
  return 0;
}

function updateQuestsBadge() {
  const hasClaimable = QUESTS.some(
    (q) => !save.claimedQuests.includes(q.id) && getQuestMetricValue(q.metric) >= q.target
  );
  document.getElementById('quests-badge').classList.toggle('hidden', !hasClaimable);
}

function renderLevelPills() {
  const container = document.getElementById('level-pills');
  const biomeBadge = document.getElementById('level-biome-badge');
  container.innerHTML = '';
  const curLvl = LEVELS.find((l) => l.id === selectedLevelId) || LEVELS[0];
  if (biomeBadge) biomeBadge.textContent = curLvl.biome || curLvl.name;

  LEVELS.forEach((lvl) => {
    const btn = document.createElement('button');
    btn.className = `level-pill ${lvl.isBoss ? 'boss-pill' : ''} ${lvl.id === selectedLevelId ? 'selected' : ''}`;
    btn.textContent = lvl.shortName;
    btn.title = `${lvl.name} (${lvl.biome})`;
    btn.addEventListener('click', () => {
      sfx.playClick();
      selectedLevelId = lvl.id;
      renderLevelPills();
    });
    container.appendChild(btn);
  });
}

// --- SKINS UI (3.jpg) ---
function renderSkinsUI() {
  const carousel = document.getElementById('skins-carousel');
  carousel.innerHTML = '';

  CAT_SKINS.forEach((skin) => {
    const owned = save.unlockedSkins.includes(skin.id);
    const equipped = save.selectedSkin === skin.id;
    const card = document.createElement('div');
    card.className = `skin-card ${skin.id === previewSkinId ? 'active' : ''}`;

    const c1 = `#${skin.colors.primary.toString(16).padStart(6, '0')}`;
    const c2 = `#${skin.colors.secondary.toString(16).padStart(6, '0')}`;
    const c3 = `#${skin.colors.belly.toString(16).padStart(6, '0')}`;

    card.innerHTML = `
      <div class="skin-swatch" style="background: linear-gradient(135deg, ${c1} 45%, ${c2} 45%, ${c2} 72%, ${c3} 72%)"></div>
      <div class="skin-card-name">${skin.name}</div>
      <div class="skin-card-tag ${owned ? 'owned' : ''}">
        ${equipped ? 'Обрано' : (owned ? 'Відкрито' : `🧶 ${skin.price}`)}
      </div>
    `;

    card.addEventListener('click', () => {
      sfx.playClick();
      previewSkinId = skin.id;
      engine.showPreviewSkin(skin.id);
      renderSkinsUI();
    });
    carousel.appendChild(card);
  });

  const activeSkin = CAT_SKINS.find((s) => s.id === previewSkinId) || CAT_SKINS[0];
  document.getElementById('skin-active-name').textContent = `${activeSkin.name} • ${activeSkin.role || 'Герой'}`;
  document.getElementById('skin-active-desc').textContent = activeSkin.desc;

  const actionBtn = document.getElementById('btn-skin-action');
  const label = actionBtn.querySelector('.btn-label');
  const owned = save.unlockedSkins.includes(activeSkin.id);
  const equipped = save.selectedSkin === activeSkin.id;

  if (equipped) {
    label.textContent = '✓ Обрано';
    actionBtn.disabled = true;
  } else if (owned) {
    label.textContent = 'Обрати скін';
    actionBtn.disabled = false;
  } else {
    label.textContent = `Купити за 🧶 ${activeSkin.price}`;
    actionBtn.disabled = save.coins < activeSkin.price;
  }
}

document.getElementById('btn-skin-action').addEventListener('click', () => {
  const skin = CAT_SKINS.find((s) => s.id === previewSkinId);
  if (!skin) return;
  const owned = save.unlockedSkins.includes(skin.id);
  if (!owned) {
    if (save.coins < skin.price) return;
    save.coins -= skin.price;
    save.unlockedSkins.push(skin.id);
    sfx.playCatch();
  } else {
    sfx.playMeow();
  }
  save.selectedSkin = skin.id;
  writeSave(save);
  engine.setSelectedSkin(skin.id);
  updateCoinDisplays();
  updateQuestsBadge();
  renderSkinsUI();
});

// --- INDEX / BESTIARY UI (4.jpg) ---
function renderIndexUI() {
  const grid = document.getElementById('index-grid');
  grid.innerHTML = '';
  document.getElementById('index-progress-text').textContent =
    `Відкрито: ${save.discoveredSpecies.length} / ${BUTTERFLY_SPECIES.length}`;

  BUTTERFLY_SPECIES.forEach((sp) => {
    const discovered = save.discoveredSpecies.includes(sp.id);
    const caught = save.caughtBySpecies[sp.id] || 0;
    const rarityClass = sp.isBoss ? 'boss' : (sp.rarity === 'Епічна' ? 'epic' : (sp.rarity === 'Рідкісна' ? 'rare' : ''));

    const card = document.createElement('div');
    card.className = `index-card ${discovered ? '' : 'locked'}`;
    card.innerHTML = `
      <span class="index-rarity ${rarityClass}">${sp.rarity}</span>
      <img src="${getButterflyPreviewDataUrl(sp)}" alt="${sp.name}" />
      <div class="index-name">${discovered ? sp.name : '???'}</div>
      <div class="index-desc">${discovered ? sp.desc : 'Злови цього метелика у лісі, щоб відкрити запис в Індексі!'}</div>
      <div class="index-meta">${discovered ? `HP: ${sp.hp} • Зловлено: ${caught}` : 'Ще не відкрито'}</div>
    `;
    grid.appendChild(card);
  });
}

// --- QUESTS UI (Завдання) ---
function renderQuestsUI() {
  const list = document.getElementById('quests-list');
  list.innerHTML = '';
  QUESTS.forEach((q) => {
    const val = Math.min(getQuestMetricValue(q.metric), q.target);
    const pct = Math.round((val / q.target) * 100);
    const claimed = save.claimedQuests.includes(q.id);
    const ready = !claimed && val >= q.target;

    const row = document.createElement('div');
    row.className = 'quest-row';
    row.innerHTML = `
      <div class="quest-info">
        <div class="quest-title">${q.title}</div>
        <div class="quest-desc">${q.desc} (${val}/${q.target})</div>
        <div class="quest-bar"><div class="quest-bar-fill" style="width:${pct}%"></div></div>
      </div>
      <button class="quest-claim-btn" ${ready ? '' : 'disabled'}>
        ${claimed ? '✓ Отримано' : `+🧶 ${q.reward}`}
      </button>
    `;

    const btn = row.querySelector('button');
    if (ready) {
      btn.addEventListener('click', () => {
        sfx.playCatch();
        save.coins += q.reward;
        save.claimedQuests.push(q.id);
        writeSave(save);
        updateCoinDisplays();
        updateQuestsBadge();
        renderQuestsUI();
      });
    }
    list.appendChild(row);
  });
}

// --- TOAST HELPER ---
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('hud-toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 1800);
}

// --- INITIALIZE 3D ENGINE ---
const canvas = document.getElementById('game-canvas');
const cutsceneFlashEl = document.getElementById('cutscene-flash');
const cutsceneSubEl = document.getElementById('cutscene-subtitle');

const engine = new LegoMeowEngine(canvas, {
  onCutsceneSubtitle: (text) => {
    if (cutsceneSubEl) cutsceneSubEl.textContent = text;
  },
  onCutsceneFlash: (alpha) => {
    if (cutsceneFlashEl) cutsceneFlashEl.style.opacity = String(Math.min(1, Math.max(0, alpha)));
  },
  onCatPetted: () => {
    const bubble = document.getElementById('cat-bubble');
    const lines = ['Мяв! 🐾', 'Муррр! 🧶', 'Зловімо крилаток! 🦋', 'LEGO-сила! 🧱'];
    bubble.textContent = lines[Math.floor(Math.random() * lines.length)];
    bubble.classList.add('show');
    setTimeout(() => bubble.classList.remove('show'), 1500);
  },
  onButterflyCaught: (species) => {
    save.totalCaught += 1;
    save.caughtBySpecies[species.id] = (save.caughtBySpecies[species.id] || 0) + 1;
    if (!save.discoveredSpecies.includes(species.id)) {
      save.discoveredSpecies.push(species.id);
      showToast(`Новий вид в Індексі: ${species.name}! 🦋`);
    }
    if (species.isBoss) {
      save.bossDefeated += 1;
    }
    writeSave(save);
    updateQuestsBadge();
  },
  onAllCoinsCollected: () => {
    sfx.playCatch();
    showToast('Усі монетки на рівні зібрано! +25 🪙✨');
  },
  onNoYarn: () => {
    const chip = document.getElementById('hud-yarn-chip');
    if (chip) {
      chip.classList.remove('empty-ammo');
      void chip.offsetWidth;
      chip.classList.add('empty-ammo');
    }
    showToast('Збери червоні клубочки 🧶 для атаки (або стрибай зверху!)');
  },
  onPortalSpawned: (isFinal) => {
    showToast(
      isFinal
        ? 'Боса переможено! Зайди у портал, щоб повернутися ДОДОМУ! 🏠🌀'
        : 'Боса переможено! Зайди у портал до наступної локації! 🌀'
    );
  },
  onFinalPortalEntered: (victoryPayload) => {
    if (cutsceneFlashEl) cutsceneFlashEl.style.opacity = '0';
    showScreen('cutscene');
    engine.startEndingCutscene(() => {
      handleVictory(victoryPayload, true);
    });
  },
  onHudUpdate: ({ level, hearts, maxHearts, caught, total, coinsCollected, totalCoins, yarnAmmo, score, bossHp, bossMaxHp }) => {
    document.getElementById('hud-level-name').textContent = level.name;
    const yarnEl = document.getElementById('hud-yarn');
    const yarnChip = document.getElementById('hud-yarn-chip');
    if (yarnEl) yarnEl.textContent = String(yarnAmmo ?? 0);
    if (yarnChip) yarnChip.classList.toggle('empty-ammo', (yarnAmmo ?? 0) <= 0);
    document.getElementById('hud-coins').textContent = `${coinsCollected ?? 0}/${totalCoins ?? 0}`;
    document.getElementById('hud-remaining').textContent = `${caught}/${total}`;
    document.getElementById('hud-score').textContent = score;
    document.getElementById('hud-hearts').textContent =
      '❤️'.repeat(Math.max(0, hearts)) + '🖤'.repeat(Math.max(0, maxHearts - hearts));

    const bossHud = document.getElementById('boss-hud');
    if (level.isBoss) {
      bossHud.classList.remove('hidden');
      document.getElementById('boss-name').textContent = level.bossName || 'синя крилатка';
      const pct = Math.max(0, Math.round((bossHp / bossMaxHp) * 100));
      document.getElementById('boss-bar-fill').style.width = `${pct}%`;
    } else {
      bossHud.classList.add('hidden');
    }
  },
  onVictory: (payload) => handleVictory(payload, false),
  onDefeat: () => {
    showScreen('gameover');
  },
});

function handleVictory({ level, score, coinsEarned, stars }, returnedHome = false) {
  save.coins += coinsEarned;
  if (score > save.highScore) save.highScore = score;
  if (level.id >= save.unlockedLevel && level.id < LEVELS.length) {
    save.unlockedLevel = level.id + 1;
  }
  writeSave(save);
  updateCoinDisplays();
  updateQuestsBadge();

  document.getElementById('victory-stars').textContent = '⭐'.repeat(stars);
  document.getElementById('victory-stats').textContent = returnedHome
    ? `🏠 Котик вдома! Очки: ${score}  •  Нагорода: +🧶 ${coinsEarned}`
    : `Очки: ${score}  •  Нагорода: +🧶 ${coinsEarned}`;

  const nextBtn = document.getElementById('btn-next-level');
  if (level.id < LEVELS.length) {
    nextBtn.textContent = 'Наступний рівень';
    nextBtn.dataset.nextId = String(level.id + 1);
  } else {
    nextBtn.textContent = 'Зіграти знову (Фінал)';
    nextBtn.dataset.nextId = String(level.id);
  }
  showScreen('victory');
}

engine.setSelectedSkin(save.selectedSkin);

// --- NAVIGATION ACTIONS ---
function goToMenu() {
  showScreen('menu');
  engine.enterMenu();
  updateCoinDisplays();
  updateQuestsBadge();
  renderLevelPills();
}

function startSelectedLevel(levelId, playCutscene = false) {
  selectedLevelId = levelId;
  if (cutsceneFlashEl) cutsceneFlashEl.style.opacity = '0';
  if (playCutscene) {
    showScreen('cutscene');
    engine.startPortalCutscene(levelId, (lid) => {
      if (cutsceneFlashEl) cutsceneFlashEl.style.opacity = '0';
      showScreen('game');
      engine.startLevel(lid);
    });
  } else {
    showScreen('game');
    engine.startLevel(levelId);
  }
}

document.getElementById('btn-skip-cutscene').addEventListener('click', () => {
  sfx.playClick();
  engine.skipCutscene();
});

document.querySelectorAll('[data-action]').forEach((btn) => {
  btn.addEventListener('click', () => {
    sfx.playClick();
    const action = btn.dataset.action;
    if (action === 'play') {
      startSelectedLevel(selectedLevelId, true);
    } else if (action === 'skins') {
      previewSkinId = save.selectedSkin;
      showScreen('skins');
      engine.enterSkins(previewSkinId);
      renderSkinsUI();
    } else if (action === 'index') {
      showScreen('index');
      engine.enterIndex();
      renderIndexUI();
    } else if (action === 'quests') {
      showScreen('quests');
      renderQuestsUI();
    } else if (action === 'menu') {
      goToMenu();
    } else if (action === 'next-level') {
      const nextId = Number(btn.dataset.nextId) || Math.min(selectedLevelId + 1, LEVELS.length);
      startSelectedLevel(nextId);
    } else if (action === 'retry') {
      startSelectedLevel(selectedLevelId);
    } else if (action === 'exit') {
      showScreen('exit');
      engine.enterExit();
    }
  });
});

document.getElementById('btn-pause').addEventListener('click', () => {
  sfx.playClick();
  goToMenu();
});

const soundBtn = document.getElementById('btn-sound');
soundBtn.textContent = save.muted ? '🔇' : '🔊';
soundBtn.addEventListener('click', () => {
  save.muted = !save.muted;
  sfx.setMuted(save.muted);
  soundBtn.textContent = save.muted ? '🔇' : '🔊';
  writeSave(save);
  if (!save.muted) sfx.playClick();
});

// Touch controls binding
const bindTouch = (id, key) => {
  const el = document.getElementById(id);
  if (!el) return;
  const down = (e) => { e.preventDefault(); engine.touch[key] = true; if (key === 'shoot') engine.shootYarn(); };
  const up = (e) => { e.preventDefault(); engine.touch[key] = false; };
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointerleave', up);
};
bindTouch('touch-left', 'left');
bindTouch('touch-right', 'right');
bindTouch('touch-jump', 'jump');
bindTouch('touch-shoot', 'shoot');

// --- BOOT WITH LOADING SCREEN (1.jpg) ---
engine.enterLoading();
showScreen('loading');

let progress = 0;
const barFill = document.getElementById('loading-bar-fill');
const loadTimer = setInterval(() => {
  progress += 14 + Math.random() * 14;
  if (progress >= 100) {
    progress = 100;
    barFill.style.width = '100%';
    clearInterval(loadTimer);
    setTimeout(() => {
      goToMenu();
    }, 320);
  } else {
    barFill.style.width = `${progress}%`;
  }
}, 160);
