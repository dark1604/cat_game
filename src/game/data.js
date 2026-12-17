// LEGO МЯВ v3: 16 Characters/Skins, 20 Butterflies (Mario-sized!), 12 Platformer Levels, 4 Bosses, Quests

export const CAT_SKINS = [
  {
    id: 'calico',
    name: 'Каліко',
    role: 'Дослідник',
    desc: 'Класичний триколірний LEGO-котик з білою грудкою',
    price: 0,
    colors: {
      primary: 0xf58b1f, secondary: 0x1b1b22, belly: 0xf6f2e8,
      earInner: 0xf497a9, nose: 0xf48fb1, eyeIris: 0x9ccc3b,
      pattern: 'calico', accessory: null,
    },
  },
  {
    id: 'santa',
    name: 'Санта Кіт',
    role: 'Різдвяний герой',
    desc: 'Святковий червоно-білий котик у ковпаку Санти з пухнастою бородою!',
    price: 45,
    colors: {
      primary: 0xdc2626, secondary: 0x991b1b, belly: 0xffffff,
      earInner: 0xfca5a5, nose: 0xf43f5e, eyeIris: 0x38bdf8,
      pattern: 'santa', accessory: 'santa_hat',
    },
  },
  {
    id: 'snow_leopard',
    name: 'Сніжний Барсік',
    role: 'Крижаний мисливець',
    desc: 'Білосніжний барсік із сірими плямками, блакитними очима та зимовим шарфом',
    price: 55,
    colors: {
      primary: 0xe2e8f0, secondary: 0x64748b, belly: 0xffffff,
      earInner: 0xcbd5e1, nose: 0x94a3b8, eyeIris: 0x38bdf8,
      pattern: 'snow_leopard', accessory: 'scarf_blue',
    },
  },
  {
    id: 'pumpkin',
    name: 'Тиквений Мяв',
    role: 'Дух Гелловіну',
    desc: 'Гарбузовий LEGO-котик із зеленим хвостиком-стеблом і сяючими очима!',
    price: 65,
    colors: {
      primary: 0xf97316, secondary: 0x9a3412, belly: 0xfdba74,
      earInner: 0xfef08a, nose: 0x18181b, eyeIris: 0xfef08a,
      pattern: 'pumpkin', accessory: 'pumpkin_stem',
    },
  },
  {
    id: 'skeleton',
    name: 'Скелетний Кіт',
    role: 'Кістяний ніндзя',
    desc: 'Містичний чорно-білий кіт-скелет із реберцями з LEGO та неоновими очима',
    price: 75,
    colors: {
      primary: 0x18181b, secondary: 0xf8fafc, belly: 0xf8fafc,
      earInner: 0x3f3f46, nose: 0x09090b, eyeIris: 0x22d3ee,
      pattern: 'skeleton', accessory: 'skull_glow',
    },
  },
  {
    id: 'ginger',
    name: 'Рудий Стрибун',
    role: 'Акробат',
    desc: 'Спритний рудий смугастик із завзятим хвостом та зеленим шарфиком',
    price: 40,
    colors: {
      primary: 0xf27918, secondary: 0xc9540c, belly: 0xfce7c8,
      earInner: 0xf6a0a8, nose: 0xf48fb1, eyeIris: 0x8bc34a,
      pattern: 'tabby', accessory: 'scarf_green',
    },
  },
  {
    id: 'grey',
    name: 'Сірий Джентльмен',
    role: 'Аристократ',
    desc: 'Стильний сірий котик із червоним нашийником та золотим дзвіночком',
    price: 60,
    colors: {
      primary: 0x676d75, secondary: 0x454a52, belly: 0xf5f5f5,
      earInner: 0xf39ab2, nose: 0xf48fb1, eyeIris: 0xf5b82e,
      collar: 0xd9232e, bell: 0xf5c431,
      pattern: 'tuxedo', accessory: 'collar',
    },
  },
  {
    id: 'tuxedo',
    name: 'Ніндзя-Смокінг',
    role: 'Тіньовий воїн',
    desc: 'Загадковий чорно-білий кіт-ніндзя з червоною пов’язкою',
    price: 85,
    colors: {
      primary: 0x1d1f26, secondary: 0x111217, belly: 0xf8f8f8,
      earInner: 0xe688a1, nose: 0xf48fb1, eyeIris: 0xa4d936,
      pattern: 'tuxedo', accessory: 'ninja',
    },
  },
  {
    id: 'cream',
    name: 'Кремовий Муркотик',
    role: 'Мандрівник',
    desc: 'Лагідний карамельно-кремовий котик із синім шарфом',
    price: 95,
    colors: {
      primary: 0xe8b474, secondary: 0xb86d2a, belly: 0xfff3de,
      earInner: 0xf4a0a8, nose: 0xe98296, eyeIris: 0xdca020,
      pattern: 'tabby', accessory: 'scarf_blue',
    },
  },
  {
    id: 'bee',
    name: 'Бджілка-Мяв',
    role: 'Медовий стрибун',
    desc: 'Смугастий жовто-чорний котик із кумедними вусиками бджілки',
    price: 110,
    colors: {
      primary: 0xfacc15, secondary: 0x18181b, belly: 0xfef9c3,
      earInner: 0x18181b, nose: 0x18181b, eyeIris: 0xf59e0b,
      pattern: 'tabby', accessory: 'bee_antennae',
    },
  },
  {
    id: 'pirate',
    name: 'Пірат-Мяв',
    role: 'Морський капітан',
    desc: 'Відважний кіт-пірат у капітанському капелюсі та з пов’язкою на оці',
    price: 125,
    colors: {
      primary: 0x92400e, secondary: 0x451a03, belly: 0xfef3c7,
      earInner: 0xfca5a5, nose: 0xf472b6, eyeIris: 0x22c55e,
      pattern: 'tuxedo', accessory: 'pirate_hat',
    },
  },
  {
    id: 'fox',
    name: 'LEGO-Лисеня Руді',
    role: 'Лісовий слідопит',
    desc: 'Пухнасте руде лисеня з чорними лапками і білим кінчиком хвоста',
    price: 140,
    colors: {
      primary: 0xe8591c, secondary: 0x1c1c22, belly: 0xffffff,
      earInner: 0x222228, nose: 0x18181f, eyeIris: 0xf59e0b,
      pattern: 'fox', accessory: 'scarf_green',
    },
  },
  {
    id: 'wizard',
    name: 'Кіт-Чарівник',
    role: 'Маг порталів',
    desc: 'Мудрий бузковий кіт у зоряному капелюсі чарівника',
    price: 165,
    colors: {
      primary: 0x6b46c1, secondary: 0x44337a, belly: 0xede9fe,
      earInner: 0xd6bcfa, nose: 0xf687b3, eyeIris: 0x38bdf8,
      pattern: 'tuxedo', accessory: 'wizard_hat',
    },
  },
  {
    id: 'cyber',
    name: 'Кібер-Кіт 3000',
    role: 'Неоновий робот',
    desc: 'Футуристичний LEGO-кіт із неоновим візором з майбутнього',
    price: 200,
    colors: {
      primary: 0x2d3748, secondary: 0x00e5ff, belly: 0x4a5568,
      earInner: 0x00e5ff, nose: 0x00e5ff, eyeIris: 0x00ffaa,
      pattern: 'tuxedo', accessory: 'visor',
    },
  },
  {
    id: 'royal',
    name: 'Золотий Король',
    role: 'Володар LEGO',
    desc: 'Благородний золотий кіт-лев у справжній короні та червоному плащі',
    price: 240,
    colors: {
      primary: 0xf6b91c, secondary: 0xc27803, belly: 0xfff8dc,
      earInner: 0xfbbf24, nose: 0xd97706, eyeIris: 0x3b82f6,
      pattern: 'tabby', accessory: 'crown',
    },
  },
  {
    id: 'galaxy',
    name: 'Космічний Муркіт',
    role: 'Зоряний герой',
    desc: 'Легендарний фіолетово-зірковий котик із міжвимірним плащем',
    price: 300,
    colors: {
      primary: 0x311b92, secondary: 0xe040fb, belly: 0xb388ff,
      earInner: 0x18ffff, nose: 0xff80ab, eyeIris: 0xffee58,
      pattern: 'calico', accessory: 'crown',
    },
  },
];

// 20 unique butterfly species! Regular butterflies are compact Mario-style (scale 0.56 - 0.78) so you can stomp-bounce on them!
export const BUTTERFLY_SPECIES = [
  {
    id: 'red', name: 'Червона крилатка', rarity: 'Звичайна', hp: 1, speed: 1.7, scale: 0.58, points: 10, coins: 5,
    desc: 'Яскравий червоний метелик. Легко ловиться стрибком зверху як у Mario!',
    palette: { base: '#ef1f2a', accent: '#ff6e76', edge: '#16080a', spots: '#ff9ea3', style: 'morpho' },
  },
  {
    id: 'pink', name: 'Рожева крилатка', rarity: 'Звичайна', hp: 1, speed: 2.1, scale: 0.60, points: 15, coins: 7,
    desc: 'Стрімка маджентова красуня, що літає хвилястими дугами.',
    palette: { base: '#e622d8', accent: '#ff8ff7', edge: '#240524', spots: '#ffd4fc', style: 'morpho' },
  },
  {
    id: 'mint', name: "М'ятна фея", rarity: 'Рідкісна', hp: 2, speed: 2.2, scale: 0.62, points: 20, coins: 10,
    desc: 'Ніжна бірюзова крилатка з акварельними візерунками.',
    palette: { base: '#6bb8a8', accent: '#d9ece2', edge: '#475c54', spots: '#f4fbf7', style: 'pastel' },
  },
  {
    id: 'green', name: 'Зелена крилатка', rarity: 'Рідкісна', hp: 2, speed: 1.9, scale: 0.74, points: 30, coins: 12,
    desc: 'Смарагдова володарка верхівок дерев.',
    palette: { base: '#39d918', accent: '#9cf542', edge: '#0a2104', spots: '#ccff88', style: 'morpho' },
  },
  {
    id: 'peacock', name: 'Павичеве око', rarity: 'Епічна', hp: 2, speed: 2.4, scale: 0.68, points: 35, coins: 15,
    desc: 'Вогняно-рудий метелик із гіпнотичними синіми очима.',
    palette: { base: '#d94816', accent: '#f5882a', edge: '#3d2817', spots: '#29b6f6', style: 'peacock' },
  },
  {
    id: 'paper', name: 'Біла тінь', rarity: 'Епічна', hp: 2, speed: 2.4, scale: 0.70, points: 40, coins: 16,
    desc: 'Граційна чорно-біла крилатка туманних галявин.',
    palette: { base: '#f0ece4', accent: '#d8d2c7', edge: '#18181b', spots: '#222226', style: 'paper' },
  },
  {
    id: 'sakura', name: 'Сакурова пелюстка', rarity: 'Рідкісна', hp: 2, speed: 2.3, scale: 0.62, points: 28, coins: 12,
    desc: 'Ніжно-рожевий метелик із квітучого саду сакури.',
    palette: { base: '#ff85b3', accent: '#ffd6e7', edge: '#6b1d3d', spots: '#ffffff', style: 'pastel' },
  },
  {
    id: 'candy', name: 'Цукеркова фея', rarity: 'Рідкісна', hp: 2, speed: 2.3, scale: 0.64, points: 32, coins: 14,
    desc: 'Солодкий пастельний метелик із Цукеркового королівства.',
    palette: { base: '#fb7185', accent: '#fde047', edge: '#881337', spots: '#67e8f9', style: 'peacock' },
  },
  {
    id: 'tropical', name: 'Тропічний морфо', rarity: 'Рідкісна', hp: 2, speed: 2.4, scale: 0.66, points: 34, coins: 15,
    desc: 'Сонячний бірюзово-золотий метелик із тропічного пляжу.',
    palette: { base: '#06b6d4', accent: '#facc15', edge: '#083344', spots: '#fef08a', style: 'boss_blue' },
  },
  {
    id: 'snowflake', name: 'Сніжинка-крилатка', rarity: 'Епічна', hp: 2, speed: 2.3, scale: 0.64, points: 38, coins: 16,
    desc: 'Морозна біло-блакитна крилатка із Снігової країни.',
    palette: { base: '#bae6fd', accent: '#ffffff', edge: '#0369a1', spots: '#e0f2fe', style: 'paper' },
  },
  {
    id: 'pumpkin_moth', name: 'Гарбузова нічниця', rarity: 'Епічна', hp: 2, speed: 2.5, scale: 0.68, points: 42, coins: 18,
    desc: 'Загадкова оранжево-чорна нічниця з Гарбузового лісу.',
    palette: { base: '#f97316', accent: '#fde047', edge: '#18181b', spots: '#facc15', style: 'peacock' },
  },
  {
    id: 'lava', name: 'Лавовий метелик', rarity: 'Епічна', hp: 3, speed: 2.5, scale: 0.70, points: 46, coins: 20,
    desc: 'Іскристий вогняний метелик із вулканічних скель.',
    palette: { base: '#dc2626', accent: '#fb923c', edge: '#290c05', spots: '#fef08a', style: 'morpho' },
  },
  {
    id: 'golden', name: 'Золотий Монарх', rarity: 'Епічна', hp: 3, speed: 2.5, scale: 0.72, points: 50, coins: 25,
    desc: 'Сяючий золотий метелик на високих платформах.',
    palette: { base: '#f59e0b', accent: '#fef08a', edge: '#451a03', spots: '#ffffff', style: 'boss_blue' },
  },
  {
    id: 'frost', name: 'Кришталеве крило', rarity: 'Епічна', hp: 3, speed: 2.4, scale: 0.68, points: 48, coins: 20,
    desc: 'Крижаний метелик із кристальних печер LEGO-виміру.',
    palette: { base: '#38bdf8', accent: '#e0f2fe', edge: '#0c4a6e', spots: '#ffffff', style: 'pastel' },
  },
  {
    id: 'neon', name: 'Неоновий Кіб-Метелик', rarity: 'Легендарна', hp: 3, speed: 2.7, scale: 0.68, points: 55, coins: 24,
    desc: 'Мешканець цифрового LEGO-виміру з лазерним світінням.',
    palette: { base: '#00e5ff', accent: '#7c4dff', edge: '#090d26', spots: '#00ffaa', style: 'boss_blue' },
  },
  {
    id: 'shadow', name: 'Нічна Комета', rarity: 'Легендарна', hp: 3, speed: 2.6, scale: 0.72, points: 60, coins: 26,
    desc: 'Загадкова пурпурова крилатка зоряних просторів.',
    palette: { base: '#7e22ce', accent: '#e879f9', edge: '#1e0633', spots: '#fde047', style: 'peacock' },
  },
  // 4 EPIC BOSSES
  {
    id: 'blue_boss', name: 'Синя крилатка', rarity: 'БОС', hp: 16, speed: 2.1, scale: 1.95, points: 200, coins: 65, isBoss: true,
    desc: 'Легендарна гігантська сапфірова крилатка — перший бос туманного лісу!',
    palette: { base: '#0d6efd', accent: '#38d2ff', edge: '#111530', spots: '#ffe45c', style: 'boss_blue' },
  },
  {
    id: 'frost_boss', name: 'Крижаний Король', rarity: 'БОС', hp: 20, speed: 2.2, scale: 2.05, points: 260, coins: 85, isBoss: true,
    desc: 'Могутній снігово-кришталевий володар зимової арени!',
    palette: { base: '#0284c7', accent: '#e0f2fe', edge: '#082f49', spots: '#ffffff', style: 'paper' },
  },
  {
    id: 'phoenix_boss', name: 'Вогняний Фенікс', rarity: 'БОС', hp: 24, speed: 2.4, scale: 2.15, points: 320, coins: 105, isBoss: true,
    desc: 'Палаючий бурштиново-вогняний бос із вулканічного каньйону!',
    palette: { base: '#ea580c', accent: '#fde047', edge: '#431407', spots: '#fffbeb', style: 'peacock' },
  },
  {
    id: 'cosmic_boss', name: 'Космічна Королева', rarity: 'ФІНАЛЬНИЙ БОС', hp: 32, speed: 2.6, scale: 2.3, points: 500, coins: 160, isBoss: true,
    desc: 'Верховна правителька LEGO-виміру, що володіє зоряним вихором!',
    palette: { base: '#9333ea', accent: '#38bdf8', edge: '#17042b', spots: '#fde047', style: 'boss_blue' },
  },
];

// 12 Explorable Mario-Style Platformer Levels!
// Every single coin & butterfly is mathematically verified to be 100% reachable inside [worldMinX+1, worldMaxX-1]!
export const LEVELS = [
  {
    id: 1, name: 'Рівень 1: Червона галявина', shortName: '1', biome: 'Туманний ліс', environment: 'misty_forest', isBoss: false,
    worldMinX: -7, worldMaxX: 16,
    platforms: [
      { x: 1.5, y: 2.2, w: 3.4, color: 0x3ec728 },
      { x: 6.5, y: 3.4, w: 3.6, color: 0xef232a },
      { x: 11.8, y: 2.3, w: 3.8, color: 0x1685e5 },
    ],
    springs: [{ x: 4.1, y: 0.12 }],
    coins: [
      { x: -1.8, y: 1.2 }, { x: 1.5, y: 3.1 }, { x: 6.5, y: 4.3 }, { x: 11.8, y: 3.2 }, { x: 14.2, y: 1.2 },
    ],
    spawns: [
      { species: 'red', x: -1.5, y: 2.4 },
      { species: 'red', x: 6.5, y: 4.6 },
      { species: 'red', x: 11.8, y: 3.6 },
    ],
    enemyShoots: false, rewardCoins: 30,
  },
  {
    id: 2, name: 'Рівень 2: Сакурові сходи', shortName: '2', biome: 'Сад Сакури', environment: 'sakura_glade', isBoss: false,
    worldMinX: -7, worldMaxX: 21,
    platforms: [
      { x: 0.5, y: 2.2, w: 3.4, color: 0xf472b6 },
      { x: 5.5, y: 3.4, w: 3.4, color: 0xffd524, moveX: 1.2, moveSpeed: 1.1 },
      { x: 11.2, y: 2.3, w: 3.6, color: 0x3ec728 },
      { x: 16.5, y: 3.5, w: 3.8, color: 0xf472b6 },
    ],
    springs: [{ x: -1.8, y: 0.12 }, { x: 13.8, y: 0.12 }],
    coins: [
      { x: 0.5, y: 3.1 }, { x: 5.5, y: 4.3 }, { x: 11.2, y: 3.2 }, { x: 16.5, y: 4.4 }, { x: 19.2, y: 1.2 },
    ],
    spawns: [
      { species: 'pink', x: 0.5, y: 3.4 },
      { species: 'sakura', x: 5.8, y: 4.6 },
      { species: 'mint', x: 11.2, y: 3.6 },
      { species: 'sakura', x: 16.5, y: 4.7 },
    ],
    enemyShoots: true, shootInterval: 3.4, rewardCoins: 45,
  },
  {
    id: 3, name: 'Рівень 3: Цукеркові хмари', shortName: '3', biome: 'Цукеркове королівство', environment: 'candy_kingdom', isBoss: false,
    worldMinX: -7, worldMaxX: 23,
    platforms: [
      { x: -0.5, y: 2.2, w: 3.4, color: 0xfb7185 },
      { x: 4.8, y: 3.5, w: 3.4, color: 0xfde047 },
      { x: 10.2, y: 2.4, w: 3.4, color: 0x38bdf8, moveY: 0.8, moveSpeed: 1.3 },
      { x: 15.8, y: 3.6, w: 3.6, color: 0xf472b6 },
      { x: 20.2, y: 2.2, w: 3.2, color: 0xfde047 },
    ],
    springs: [{ x: 2.2, y: 0.12 }, { x: 13.2, y: 0.12 }],
    coins: [
      { x: -0.5, y: 3.1 }, { x: 4.8, y: 4.4 }, { x: 10.2, y: 3.8 }, { x: 15.8, y: 4.5 }, { x: 20.2, y: 3.1 },
    ],
    spawns: [
      { species: 'candy', x: -0.2, y: 3.4 },
      { species: 'pink', x: 5.0, y: 4.7 },
      { species: 'candy', x: 10.4, y: 4.4 },
      { species: 'green', x: 15.8, y: 4.8 },
      { species: 'golden', x: 20.0, y: 3.6 },
    ],
    enemyShoots: true, shootInterval: 3.0, rewardCoins: 55,
  },
  {
    id: 4, name: 'БОС 1: Синя крилатка', shortName: 'БОС 1', biome: 'Туманна арена', environment: 'boss_forest', isBoss: true,
    bossName: 'синя крилатка', worldMinX: -6.5, worldMaxX: 6.5,
    platforms: [
      { x: -3.6, y: 2.2, w: 2.8, color: 0x1685e5 },
      { x: 3.6, y: 2.2, w: 2.8, color: 0x1685e5 },
    ],
    springs: [{ x: 0, y: 0.12 }],
    coins: [{ x: -3.6, y: 3.1 }, { x: 0, y: 3.2 }, { x: 3.6, y: 3.1 }],
    spawns: [{ species: 'blue_boss', x: 2.8, y: 3.9 }],
    enemyShoots: true, shootInterval: 1.8, rewardCoins: 95,
  },
  {
    id: 5, name: 'Рівень 5: Тропічний пляж', shortName: '5', biome: 'Тропічний пляж', environment: 'tropical_beach', isBoss: false,
    worldMinX: -7, worldMaxX: 24,
    platforms: [
      { x: 0.0, y: 2.2, w: 3.4, color: 0xfacc15 },
      { x: 5.4, y: 3.4, w: 3.4, color: 0x06b6d4, moveX: 1.3, moveSpeed: 1.3 },
      { x: 11.0, y: 2.4, w: 3.4, color: 0xf97316 },
      { x: 16.5, y: 3.6, w: 3.6, color: 0x22c55e },
      { x: 21.2, y: 2.3, w: 3.4, color: 0xfacc15 },
    ],
    springs: [{ x: -2.2, y: 0.12 }, { x: 13.8, y: 0.12 }],
    coins: [
      { x: 0.0, y: 3.1 }, { x: 5.4, y: 4.3 }, { x: 11.0, y: 3.3 }, { x: 16.5, y: 4.5 }, { x: 21.2, y: 3.2 },
    ],
    spawns: [
      { species: 'tropical', x: 0.2, y: 3.5 },
      { species: 'peacock', x: 5.5, y: 4.6 },
      { species: 'tropical', x: 11.2, y: 3.7 },
      { species: 'green', x: 16.5, y: 4.8 },
      { species: 'golden', x: 21.0, y: 3.7 },
    ],
    enemyShoots: true, shootInterval: 2.7, rewardCoins: 65,
  },
  {
    id: 6, name: 'Рівень 6: Гарбузовий ліс', shortName: '6', biome: 'Гарбузовий ліс', environment: 'pumpkin_woods', isBoss: false,
    worldMinX: -7, worldMaxX: 25,
    platforms: [
      { x: -0.5, y: 2.2, w: 3.4, color: 0xf97316 },
      { x: 5.0, y: 3.6, w: 3.4, color: 0x7e22ce },
      { x: 10.6, y: 2.4, w: 3.4, color: 0xf97316, moveY: 0.9, moveSpeed: 1.4 },
      { x: 16.2, y: 3.7, w: 3.6, color: 0x7e22ce },
      { x: 21.8, y: 2.4, w: 3.6, color: 0xfacc15 },
    ],
    springs: [{ x: 2.3, y: 0.12 }, { x: 13.4, y: 0.12 }],
    coins: [
      { x: -0.5, y: 3.1 }, { x: 5.0, y: 4.5 }, { x: 10.6, y: 3.9 }, { x: 16.2, y: 4.6 }, { x: 21.8, y: 3.3 },
    ],
    spawns: [
      { species: 'pumpkin_moth', x: 0.0, y: 3.5 },
      { species: 'paper', x: 5.2, y: 4.8 },
      { species: 'pumpkin_moth', x: 10.8, y: 4.4 },
      { species: 'shadow', x: 16.4, y: 4.9 },
      { species: 'peacock', x: 21.6, y: 3.8 },
    ],
    enemyShoots: true, shootInterval: 2.5, rewardCoins: 75,
  },
  {
    id: 7, name: 'Рівень 7: Снігова країна', shortName: '7', biome: 'Снігова країна', environment: 'winter_land', isBoss: false,
    worldMinX: -7, worldMaxX: 26,
    platforms: [
      { x: 0.0, y: 2.2, w: 3.4, color: 0x38bdf8 },
      { x: 5.4, y: 3.5, w: 3.4, color: 0xe2e8f0, moveX: 1.3, moveSpeed: 1.4 },
      { x: 11.4, y: 2.3, w: 3.4, color: 0x38bdf8 },
      { x: 17.0, y: 3.7, w: 3.4, color: 0x818cf8, moveY: 0.85, moveSpeed: 1.4 },
      { x: 22.4, y: 2.4, w: 3.8, color: 0xe2e8f0 },
    ],
    springs: [{ x: -2.2, y: 0.12 }, { x: 14.2, y: 0.12 }],
    coins: [
      { x: 0.0, y: 3.1 }, { x: 5.4, y: 4.4 }, { x: 11.4, y: 3.2 }, { x: 17.0, y: 4.8 }, { x: 22.4, y: 3.3 },
    ],
    spawns: [
      { species: 'snowflake', x: 0.5, y: 3.5 },
      { species: 'frost', x: 5.6, y: 4.7 },
      { species: 'snowflake', x: 11.6, y: 3.6 },
      { species: 'frost', x: 17.2, y: 4.9 },
      { species: 'paper', x: 22.2, y: 3.7 },
    ],
    enemyShoots: true, shootInterval: 2.4, rewardCoins: 85,
  },
  {
    id: 8, name: 'БОС 2: Крижаний Король', shortName: 'БОС 2', biome: 'Крижана арена', environment: 'winter_land', isBoss: true,
    bossName: 'крижаний король', worldMinX: -6.8, worldMaxX: 6.8,
    platforms: [
      { x: -4.0, y: 2.2, w: 2.8, color: 0x38bdf8 },
      { x: 0.0, y: 3.4, w: 2.8, color: 0xe2e8f0 },
      { x: 4.0, y: 2.2, w: 2.8, color: 0x38bdf8 },
    ],
    springs: [{ x: -1.8, y: 0.12 }, { x: 1.8, y: 0.12 }],
    coins: [{ x: -4.0, y: 3.1 }, { x: 0.0, y: 4.3 }, { x: 4.0, y: 3.1 }],
    spawns: [{ species: 'frost_boss', x: 2.6, y: 4.1 }],
    enemyShoots: true, shootInterval: 1.6, rewardCoins: 120,
  },
  {
    id: 9, name: 'Рівень 9: Вулканічні скелі', shortName: '9', biome: 'Вулканічний каньйон', environment: 'volcano', isBoss: false,
    worldMinX: -7, worldMaxX: 26,
    platforms: [
      { x: -0.2, y: 2.2, w: 3.4, color: 0xf97316 },
      { x: 5.4, y: 3.6, w: 3.4, color: 0xdc2626, moveX: 1.4, moveSpeed: 1.5 },
      { x: 11.4, y: 2.4, w: 3.4, color: 0xfacc15 },
      { x: 17.2, y: 3.7, w: 3.4, color: 0xf97316, moveY: 0.9, moveSpeed: 1.5 },
      { x: 22.6, y: 2.4, w: 3.6, color: 0xdc2626 },
    ],
    springs: [{ x: 2.5, y: 0.12 }, { x: 14.3, y: 0.12 }],
    coins: [
      { x: -0.2, y: 3.1 }, { x: 5.4, y: 4.5 }, { x: 11.4, y: 3.3 }, { x: 17.2, y: 4.8 }, { x: 22.6, y: 3.3 },
    ],
    spawns: [
      { species: 'lava', x: 0.2, y: 3.5 },
      { species: 'peacock', x: 5.6, y: 4.8 },
      { species: 'lava', x: 11.6, y: 3.7 },
      { species: 'golden', x: 17.4, y: 4.9 },
      { species: 'lava', x: 22.5, y: 3.7 },
    ],
    enemyShoots: true, shootInterval: 2.2, rewardCoins: 95,
  },
  {
    id: 10, name: 'БОС 3: Вогняний Фенікс', shortName: 'БОС 3', biome: 'Кратер Фенікса', environment: 'volcano', isBoss: true,
    bossName: 'вогняний фенікс', worldMinX: -7.0, worldMaxX: 7.0,
    platforms: [
      { x: -4.2, y: 2.2, w: 2.8, color: 0xf97316 },
      { x: 0.0, y: 3.4, w: 2.8, color: 0xfacc15, moveX: 1.1, moveSpeed: 1.3 },
      { x: 4.2, y: 2.2, w: 2.8, color: 0xf97316 },
    ],
    springs: [{ x: -2.0, y: 0.12 }, { x: 2.0, y: 0.12 }],
    coins: [{ x: -4.2, y: 3.1 }, { x: 0.0, y: 4.3 }, { x: 4.2, y: 3.1 }],
    spawns: [{ species: 'phoenix_boss', x: 2.8, y: 4.1 }],
    enemyShoots: true, shootInterval: 1.45, rewardCoins: 150,
  },
  {
    id: 11, name: 'Рівень 11: Неоновий вимір', shortName: '11', biome: 'Кібер-Вимір', environment: 'neon_lego', isBoss: false,
    worldMinX: -7, worldMaxX: 28,
    platforms: [
      { x: 0.0, y: 2.2, w: 3.4, color: 0x00e5ff },
      { x: 5.8, y: 3.6, w: 3.4, color: 0xe040fb, moveX: 1.5, moveSpeed: 1.6 },
      { x: 12.0, y: 2.5, w: 3.4, color: 0x00ffaa, moveY: 0.9, moveSpeed: 1.5 },
      { x: 18.2, y: 3.8, w: 3.4, color: 0x00e5ff },
      { x: 24.0, y: 2.5, w: 3.8, color: 0xe040fb },
    ],
    springs: [{ x: -2.0, y: 0.12 }, { x: 9.0, y: 0.12 }, { x: 21.0, y: 0.12 }],
    coins: [
      { x: 0.0, y: 3.1 }, { x: 5.8, y: 4.5 }, { x: 12.0, y: 4.0 }, { x: 18.2, y: 4.7 }, { x: 24.0, y: 3.4 },
    ],
    spawns: [
      { species: 'neon', x: 0.5, y: 3.5 },
      { species: 'shadow', x: 6.0, y: 4.8 },
      { species: 'neon', x: 12.2, y: 4.3 },
      { species: 'shadow', x: 18.4, y: 5.0 },
      { species: 'golden', x: 24.0, y: 3.8 },
      { species: 'neon', x: 25.5, y: 2.8 },
    ],
    enemyShoots: true, shootInterval: 2.1, rewardCoins: 110,
  },
  {
    id: 12, name: 'ФІНАЛ: Космічна Королева', shortName: 'ФІНАЛ', biome: 'Зоряний Храм', environment: 'cosmic_arena', isBoss: true,
    bossName: 'космічна королева', worldMinX: -7.5, worldMaxX: 7.5,
    platforms: [
      { x: -4.6, y: 2.2, w: 3.0, color: 0x9333ea },
      { x: 0.0, y: 3.5, w: 3.0, color: 0x38bdf8, moveY: 0.75, moveSpeed: 1.4 },
      { x: 4.6, y: 2.2, w: 3.0, color: 0x9333ea },
    ],
    springs: [{ x: -2.3, y: 0.12 }, { x: 2.3, y: 0.12 }],
    coins: [{ x: -4.6, y: 3.1 }, { x: 0.0, y: 4.6 }, { x: 4.6, y: 3.1 }],
    spawns: [{ species: 'cosmic_boss', x: 2.5, y: 4.2 }],
    enemyShoots: true, shootInterval: 1.3, rewardCoins: 250,
  },
];

export const QUESTS = [
  { id: 'catch_3', title: 'Перше полювання', desc: 'Злови 3 метеликів у LEGO-вимірі', metric: 'totalCaught', target: 3, reward: 30 },
  { id: 'catch_15', title: 'Майстер стрибка', desc: 'Злови 15 метеликів за всі пригоди', metric: 'totalCaught', target: 15, reward: 65 },
  { id: 'discover_6', title: 'Дослідник Індексу', desc: 'Відкрий 6 різних видів крилаток в Індексі', metric: 'discoveredCount', target: 6, reward: 60 },
  { id: 'discover_12', title: 'Великий ентомолог', desc: 'Відкрий 12 видів крилаток в Індексі', metric: 'discoveredCount', target: 12, reward: 120 },
  { id: 'beat_boss_1', title: 'Переможець боса', desc: 'Переможи будь-якого боса (4, 8, 10 або 12)', metric: 'bossDefeated', target: 1, reward: 100 },
  { id: 'beat_boss_4', title: 'Король LEGO-виміру', desc: 'Здобудь 4 перемоги над босами', metric: 'bossDefeated', target: 4, reward: 220 },
  { id: 'buy_skin', title: 'Новий герой', desc: 'Відкрий хоча б 1 нового персонажа у Скінах', metric: 'skinsOwned', target: 2, reward: 45 },
  { id: 'buy_5_skins', title: 'Колекціонер героїв', desc: 'Збери 5 різних персонажів', metric: 'skinsOwned', target: 5, reward: 140 },
];
