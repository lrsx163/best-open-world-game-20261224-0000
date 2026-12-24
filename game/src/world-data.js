// Aurelia Wilds — the authored open world: regions, landmarks, roads, people and quests.
// One continent, 5200 x 3800 world units, crossed on foot, on horseback, or by sailboat.

export const WORLD = { w: 5200, h: 3800, name: 'Aurelia Wilds' };

export const REGIONS = [
  { id: 'meadow', name: 'Sunmeadow', x: 0, y: 1500, w: 2400, h: 2300, ground: '#79a85b', tint: '#8fbf6a' },
  { id: 'forest', name: 'Whisperwood', x: 0, y: 0, w: 2100, h: 1700, ground: '#4e7d46', tint: '#5d8f50' },
  { id: 'snow', name: 'Frostpeak Range', x: 1900, y: 0, w: 1900, h: 1400, ground: '#b9c9c4', tint: '#d7e6e2' },
  { id: 'ash', name: 'Ashen Caldera', x: 3600, y: 0, w: 1600, h: 1700, ground: '#6b5548', tint: '#7d6353' },
  { id: 'desert', name: 'Golden Dunes', x: 2300, y: 2300, w: 2900, h: 1500, ground: '#d9b96f', tint: '#e8cc87' },
  { id: 'coast', name: 'Tidewater Coast', x: 3300, y: 1400, w: 1900, h: 1300, ground: '#8fb573', tint: '#a5c584' },
];

export const LANDMARKS = [
  { id: 'town', name: 'Emberford Town', icon: '⌂', x: 1250, y: 2350, kind: 'town', blurb: 'Market, smith, stable and the elder’s hall.' },
  { id: 'windmill', name: 'Millbrook Windmill', icon: '✦', x: 720, y: 1900, kind: 'windmill', blurb: 'Its sails turn over the wheat fields.' },
  { id: 'forest-shrine', name: 'Whisperwood Shrine', icon: '♣', x: 950, y: 760, kind: 'shrine', blurb: 'A mossy shrine where the first sun shard sleeps.' },
  { id: 'castle', name: 'Castle Aurelia', icon: '♜', x: 2450, y: 1150, kind: 'castle', blurb: 'Banners of the old kingdom still fly here.' },
  { id: 'lake', name: 'Mirror Lake', icon: '≈', x: 2850, y: 2050, kind: 'lake', blurb: 'Still water under the Frostpeak snows.' },
  { id: 'harbor', name: 'Tidewater Harbor', icon: '⚓', x: 4050, y: 2350, kind: 'harbor', blurb: 'Sailboats, gulls and the lighthouse road.' },
  { id: 'lighthouse', name: 'Starfall Lighthouse', icon: '☀', x: 4650, y: 1750, kind: 'lighthouse', blurb: 'Dark since the Ash Golem woke.' },
  { id: 'oasis', name: 'Palm Oasis', icon: '♆', x: 3500, y: 3150, kind: 'oasis', blurb: 'Shade and sweet water in the Golden Dunes.' },
  { id: 'ruins', name: 'Sunken Ruins', icon: 'Ω', x: 1650, y: 3250, kind: 'ruins', blurb: 'Broken pillars of a drowned temple.' },
  { id: 'volcano', name: 'Mount Cinder', icon: '▲', x: 4450, y: 620, kind: 'volcano', blurb: 'The Ash Golem’s caldera. End of the road.' },
  { id: 'crystal', name: 'Crystal Hollow', icon: '◆', x: 2750, y: 560, kind: 'crystal', blurb: 'Singing crystals in the snowfields.' },
  { id: 'bridge', name: 'Kingsbridge', icon: '═', x: 2150, y: 2350, kind: 'bridge', blurb: 'The great stone bridge over the Aurelia River.' },
];

export const ROADS = [
  [[1250, 2350], [720, 1900], [950, 1200], [950, 760]],
  [[1250, 2350], [1750, 2300], [2150, 2350], [2600, 2200], [3300, 2350], [4050, 2350], [4400, 2050], [4650, 1750]],
  [[2150, 2350], [2350, 1750], [2450, 1150], [2750, 560], [3500, 520], [4450, 620]],
  [[1250, 2350], [1450, 2850], [1650, 3250], [2500, 3300], [3500, 3150], [4050, 2700]],
  [[4050, 2350], [4200, 1600], [4450, 620]],
];

export const RIVER = [[2900, 0], [2750, 700], [2600, 1400], [2450, 1900], [2150, 2350], [1950, 2900], [1850, 3800]];

export const TOWN_HOUSES = [
  { x: 1080, y: 2180, w: 150, h: 110, roof: '#a84a38', label: 'INN' },
  { x: 1280, y: 2140, w: 170, h: 120, roof: '#7a4a8c', label: 'ELDER HALL' },
  { x: 1080, y: 2420, w: 150, h: 105, roof: '#3f6d8e', label: 'SMITH' },
  { x: 1330, y: 2440, w: 160, h: 105, roof: '#b07a2e', label: 'MARKET' },
  { x: 1520, y: 2260, w: 140, h: 100, roof: '#5d7d3a', label: 'STABLE' },
  { x: 900, y: 2300, w: 120, h: 95, roof: '#8c5a3a', label: 'BAKERY' },
];

export const NPCS = [
  { id: 'elder', name: 'Elder Maren', role: 'Quest giver', x: 1360, y: 2320, color: '#7a4a8c', hat: '#e8d9a0',
    lines: ['The lighthouse went dark, and Mount Cinder smokes again.', 'Gather the three Sun Shards, relight Starfall, then face the Ash Golem.'] },
  { id: 'smith', name: 'Bram the Smith', role: 'Upgrades', x: 1160, y: 2540, color: '#5a4632', hat: '#333',
    lines: ['Bring gold and I will hone that blade. Press E to upgrade your sword.'] },
  { id: 'stable', name: 'Pippa', role: 'Stablehand', x: 1590, y: 2380, color: '#3f6d8e', hat: '#d9b96f',
    lines: ['Comet is the fastest horse in Emberford. Press E beside him to ride!'] },
  { id: 'fisher', name: 'Old Tam', role: 'Ferryman', x: 3980, y: 2480, color: '#2e6d6d', hat: '#e8e0c0',
    lines: ['My sailboat crosses Mirror Lake and the coast. Press E at the dock to sail.'] },
  { id: 'bard', name: 'Lio the Bard', role: 'Lore', x: 1420, y: 2560, color: '#a84a38', hat: '#3f6d8e',
    lines: ['Twelve lore stones sing across Aurelia. Find them all, hero.', 'Wolves fear fire, bandits fear a drawn bow. Remember that.'] },
  { id: 'keeper', name: 'Keeper Sella', role: 'Lighthouse', x: 4580, y: 1880, color: '#e0e6ea', hat: '#a84a38',
    lines: ['Three shards in the lamp, and Starfall will burn again.'] },
];

export const QUESTS = [
  { id: 'elder', title: 'The Dark Lighthouse', giver: 'Elder Maren', x: 1360, y: 2320,
    text: 'Speak with Elder Maren in Emberford Town.' },
  { id: 'shards', title: 'Three Sun Shards', giver: 'Elder Maren', x: 950, y: 760,
    text: 'Recover Sun Shards: Whisperwood Shrine, Crystal Hollow, Sunken Ruins.' },
  { id: 'bandits', title: 'Road of Thieves', giver: 'Elder Maren', x: 3300, y: 2350,
    text: 'Clear the bandit camp blocking the harbor road.' },
  { id: 'lighthouse', title: 'Relight Starfall', giver: 'Keeper Sella', x: 4650, y: 1750,
    text: 'Carry the shards to Starfall Lighthouse and light the lamp.' },
  { id: 'golem', title: 'The Ash Golem', giver: 'Elder Maren', x: 4450, y: 620,
    text: 'Climb Mount Cinder and defeat the Ash Golem.' },
];

export const SIDE_QUESTS = [
  { id: 'herbs', title: 'Herbs for the Inn', text: 'Gather 5 moonherbs in Whisperwood.', goal: 5, reward: 60 },
  { id: 'wolves', title: 'Wolves at the Mill', text: 'Drive off 4 wolves near Millbrook Windmill.', goal: 4, reward: 80 },
  { id: 'stones', title: 'The Twelve Songs', text: 'Find lore stones across Aurelia.', goal: 12, reward: 200 },
  { id: 'petals', title: 'Star Petals', text: 'Gather 18 glowing star petals off the roads.', goal: 18, reward: 240 },
  { id: 'waystones', title: 'The Waystone Ring', text: 'Attune all 6 waystones for fast travel.', goal: 6, reward: 180 },
];

// Six waystones: attune to heal, then fast-travel around the ring with E.
export const WAYSTONES = [
  { id: 'ws-emberford', name: 'Emberford', x: 1620, y: 2050 },
  { id: 'ws-whisperwood', name: 'Whisperwood', x: 1250, y: 1050 },
  { id: 'ws-castle', name: 'Castle Aurelia', x: 2150, y: 1450 },
  { id: 'ws-harbor', name: 'Tidewater', x: 3850, y: 2050 },
  { id: 'ws-oasis', name: 'Palm Oasis', x: 3200, y: 2900 },
  { id: 'ws-cinder', name: 'Mount Cinder', x: 4050, y: 950 },
];

// Star petals reward leaving the road: 18 glowing collectibles in the wilds.
export const STAR_PETALS = [
  [420, 1620], [1520, 420], [2050, 820], [3050, 1320], [3650, 620], [4720, 1050],
  [4920, 2380], [4380, 2820], [3820, 3380], [2680, 3020], [1980, 3520], [880, 3020],
  [300, 2520], [1720, 1880], [2520, 2620], [3380, 1980], [4180, 1620], [1180, 1520],
];

export const ENEMY_TYPES = {
  wolf:   { name: 'Grey Wolf', hp: 34, dmg: 8, speed: 165, xp: 18, gold: 6, range: 46, color: '#6d7683', scale: 1 },
  bandit: { name: 'Road Bandit', hp: 62, dmg: 13, speed: 128, xp: 34, gold: 22, range: 58, color: '#8c4a3a', scale: 1.05 },
  slime:  { name: 'Mire Slime', hp: 26, dmg: 6, speed: 82, xp: 12, gold: 4, range: 40, color: '#5fae7a', scale: 1 },
  skeleton:{ name: 'Ruins Skeleton', hp: 74, dmg: 16, speed: 112, xp: 46, gold: 30, range: 60, color: '#e4ddc8', scale: 1.05 },
  wraith: { name: 'Ash Wraith', hp: 52, dmg: 15, speed: 138, xp: 58, gold: 36, range: 56, color: '#8a6fd8', scale: 1.1 },
  brute:  { name: 'Thorn Brute', hp: 150, dmg: 20, speed: 96, xp: 72, gold: 48, range: 72, color: '#4e7d3a', scale: 1.45 },
  serpent:{ name: 'Reef Serpent', hp: 88, dmg: 17, speed: 172, xp: 64, gold: 42, range: 64, color: '#2e8c8c', scale: 1.25 },
  golem:  { name: 'ASH GOLEM', hp: 620, dmg: 30, speed: 74, xp: 400, gold: 300, range: 96, color: '#4a3a34', scale: 2.6 },
};

export const ENEMY_SPAWNS = [
  ['wolf', 760, 1750], ['wolf', 640, 2050], ['wolf', 880, 1650], ['wolf', 560, 1850],
  ['wolf', 1500, 900], ['wolf', 1750, 1250], ['slime', 2300, 2650], ['slime', 2550, 2850],
  ['slime', 1900, 3050], ['bandit', 3250, 2280], ['bandit', 3380, 2420], ['bandit', 3180, 2480],
  ['bandit', 3450, 2300], ['skeleton', 1580, 3180], ['skeleton', 1750, 3320], ['skeleton', 2700, 640],
  ['skeleton', 2850, 480], ['bandit', 4200, 1500], ['wolf', 3750, 2900], ['slime', 3600, 3050],
  ['wraith', 3980, 780], ['wraith', 4620, 980], ['wraith', 1820, 2980],
  ['brute', 1080, 1180], ['brute', 3520, 2680],
  ['serpent', 2850, 2050], ['serpent', 4920, 2050], ['serpent', 4920, 3050],
  ['golem', 4450, 700],
];

export const SHARDS = [
  { id: 'shard-forest', x: 950, y: 700, where: 'Whisperwood Shrine' },
  { id: 'shard-crystal', x: 2750, y: 500, where: 'Crystal Hollow' },
  { id: 'shard-ruins', x: 1650, y: 3180, where: 'Sunken Ruins' },
];

export const CHESTS = [
  [2450, 1030], [4650, 1620], [3500, 3060], [720, 1800], [4050, 2240], [1250, 2050],
];

export const LORE_STONES = [
  [520, 520], [1700, 620], [2450, 1500], [3100, 950], [3900, 1150], [4800, 2250],
  [4300, 2950], [2900, 3450], [1150, 3450], [420, 2850], [2050, 2750], [3350, 1750],
];

export const HERBS = [[820, 980], [1120, 620], [640, 1320], [1380, 840], [980, 1450], [420, 900]];

export const CONTROLS = [
  'WASD / Arrows — move        Mouse — aim',
  'Click / J — sword            Right-click / K — bow',
  'Shift — sprint               Space — dash',
  'E — talk / ride / sail / waystone    Q — potion',
  'M — world map                Tab — quest journal',
  'P — pause                    Touch: stick + buttons',
];
