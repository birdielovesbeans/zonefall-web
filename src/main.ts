import Phaser from 'phaser'
import './style.css'

type UpgradeKey = 'damage' | 'rate' | 'squad' | 'repair' | 'surekin' | 'armor' | 'thrusters' | 'hull' | 'overdrive'
type WeaponKey = 'pea-shooter' | 'vine-rifle' | 'seed-shotgun' | 'surekin' | 'burst-bloom' | 'rail-thorn' | 'bramble-smg' | 'sap-cannon' | 'vine-sniper' | 'seedmg' | 'tomato-sword' | 'thorn-burst' | 'spore-sprayer' | 'seed-mine' | 'vine-trap'
type EnemyPattern = 'grunt' | 'mirror' | 'brute' | 'harvester' | 'spore' | 'wasp' | 'shield' | 'banner' | 'mantis' | 'ghost' | 'tick' | 'slug' | 'binder' | 'worm' | 'rebel' | 'combined' | 'orb' | 'flitter' | 'tank'
type RunMode = 'standard' | 'speedrun'
type DifficultyMode = 'easy' | 'normal' | 'hard' | 'nightmare'

type WeaponStats = {
  label: string
  damage: number
  cooldown: number
  spread: number[]
  flashColor: number
  kick: number
  flash: number
  tracerWidth: number
  sound: {
    type: OscillatorType
    frequency: number
    duration: number
    gain: number
    slideTo?: number
  }
}

type PlayerState = {
  x: number
  y: number
  angle: number
  hp: number
  maxHp: number
  speed: number
  lastShotAt: number
  alive: boolean
}

type EnemyUnit = {
  id: string
  kind: 'grunt' | 'boss' | 'decoy'
  pattern: EnemyPattern
  name: string
  x: number
  y: number
  hp: number
  maxHp: number
  speed: number
  preferredRange: number
  fireCooldown: number
  damage: number
  bounty: number
  color: number
  accentColor: number
  size: number
  alive: boolean
  lastShotAt: number
  lastContactAt: number
  specialAt: number
  dashUntil: number
  hurtFlash: number
  bobOffset: number
  bossCore: boolean
  telegraphUntil: number
  moveSoundAt?: number
  poisonUntil?: number
  poisonTickAt?: number
  entangledUntil?: number
  sleepUntil?: number
  sleepStartedAt?: number
  sleepSide?: -1 | 1
  phase?: number
  transitionStage?: number
  finisher?: 'harvested' | 'stung' | 'splatted' | 'eaten' | 'absorbed'
  weaponDrop?: WeaponKey
}

type Projectile = {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  damage: number
  team: 'enemy'
  color: number
  radius: number
  burstCount?: number
  burstSpeed?: number
  burstDamage?: number
  ownerId?: string
}

type Pickup = {
  type: 'sap-scope' | 'melon-seeds' | 'sleepy-seed'
  x: number
  y: number
  phase: number
}

type SeedMine = {
  x: number
  y: number
  armedAt: number
  pulse: number
}

type VineTrap = {
  x: number
  y: number
  life: number
  pulse: number
}

type ShotTarget = {
  enemy: EnemyUnit
  distance: number
  angle: number
  angleDiff: number
  screenX: number
  screenY: number
  headScreenY: number
  cursorDistance: number
}

type WorldParticle = {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  life: number
  maxLife: number
  color: number
  size: number
}

type ScreenTracer = {
  x1: number
  y1: number
  x2: number
  y2: number
  life: number
  color: number
  width: number
}

type WordBurst = {
  id: number
  text: string
  x: number
  y: number
  life: number
  size: number
  color: string
  pop: number
}

type DeathEcho = {
  x: number
  y: number
  age: number
  duration: number
  size: number
  distanceBias: number
  bodyColor: number
  accentColor: number
  pattern: EnemyPattern
  boss: boolean
}

type BossIntroState = {
  name: string
  subtitle: string
  elapsed: number
  duration: number
  accentColor: number
  voicePitch: number
  voiceStyle: 'brute' | 'queen' | 'wolves' | 'reaper'
}

type LevelChoiceKey = 'damage' | 'rate' | 'armor' | 'hull' | 'speed' | 'support' | 'surekin' | 'lantern' | 'weapon'

type LevelChoice = {
  key: LevelChoiceKey
  label: string
  description: string
  rarity: 'common' | 'legendary' | 'mythic' | 'godly'
}

type RunSaveData = {
  player: PlayerState
  enemies: EnemyUnit[]
  projectiles: Projectile[]
  pickups: Pickup[]
  wave: number
  salvage: number
  betweenWaves: boolean
  missionOver: boolean
  currentWeapon: WeaponKey
  unlockedWeapons: WeaponKey[]
  damageBonus: number
  cooldownMultiplier: number
  supportDrones: number
  supportDamage: number
  supportCooldownMultiplier: number
  armor: number
  runMode: RunMode
  difficulty: DifficultyMode
  elapsedRunMs: number
  surekinLevel: number
  level: number
  xp: number
  nextLevelXp: number
  pendingWaveWeaponFinds: WeaponKey[]
  betweenWaveMessage: string
  weaponUpgradeLevels?: Partial<Record<WeaponKey, number>>
  lanternSeeds: boolean
  sapScopeCharges: number
  sapScopeRemainingMs: number
  melonSeedCharges: number
  melonArmorRemainingMs: number
  sleepySeedCharges: number
  mobileMoveSensitivity: number
  mobileLookSensitivity: number
  lowGraphics: boolean
  secretBossAwakened: boolean
  crystalCurse: boolean
  ghostlyCrystalCurse: boolean
}

type FinisherState = {
  kind: 'harvested' | 'stung' | 'splatted' | 'eaten' | 'absorbed'
  enemyName: string
  elapsed: number
  duration: number
  possession?: number
  seeds: Array<{
    angle: number
    radius: number
    drift: number
  }>
}

type WolfPinState = {
  pinnerId: string
  eaterId: string
  hits: number
  goal: number
  endAt: number
}

type NightmareStormState = {
  anchorX: number
  anchorY: number
  strikeAt: number
  safeDistance: number
}

type EndingPath = 'peace' | 'power' | 'nightmare'

type EndingSceneState = {
  stage: 'meltdown' | 'choice' | 'result' | 'credits' | 'galaxy'
  elapsed: number
  duration: number
  outcome?: EndingPath
  finished?: boolean
}

type MovementSnapshot = {
  x: number
  y: number
  angle: number
  time: number
}

const bestSpeedrunStorageKey = 'zonefall-best-speedrun-ms'
const runSaveStorageKey = 'last-crop-save'
const tutorialSeenStorageKey = 'zonefall-tutorial-seen'
const nightmareAchievementStorageKey = 'zonefall-nightmare-pro-tomato'
const peaceAchievementStorageKey = 'zonefall-peace-ending'
const powerAchievementStorageKey = 'zonefall-power-ending'
const appBaseUrl = import.meta.env.BASE_URL
const maxActiveProjectiles = 64
const maxActiveEnemies = 22

const upgradeCosts: Record<UpgradeKey, number> = {
  damage: 20,
  rate: 25,
  squad: 30,
  repair: 15,
  armor: 22,
  thrusters: 20,
  hull: 28,
  overdrive: 26,
  surekin: 18,
}

const weaponRarities: Record<WeaponKey, 'common' | 'legendary' | 'mythic' | 'godly'> = {
  'pea-shooter': 'common',
  'vine-rifle': 'common',
  'seed-shotgun': 'legendary',
  surekin: 'mythic',
  'burst-bloom': 'legendary',
  'rail-thorn': 'legendary',
  'bramble-smg': 'common',
  'sap-cannon': 'godly',
  'vine-sniper': 'godly',
  seedmg: 'common',
  'tomato-sword': 'godly',
  'thorn-burst': 'legendary',
  'spore-sprayer': 'legendary',
  'seed-mine': 'mythic',
  'vine-trap': 'mythic',
}

const difficultyLabels: Record<DifficultyMode, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
  nightmare: 'Nightmare',
}

const difficultyThemes: Record<DifficultyMode, { accent: string; accent2: string; warning: string; border: string }> = {
  easy: { accent: '#9ef0a3', accent2: '#ffe38c', warning: '#ffc38b', border: 'rgba(158, 240, 163, 0.24)' },
  normal: { accent: '#bce27f', accent2: '#ffca6e', warning: '#ffb27e', border: 'rgba(187, 225, 169, 0.18)' },
  hard: { accent: '#ff9c7c', accent2: '#ffc06b', warning: '#ff8b72', border: 'rgba(255, 156, 124, 0.24)' },
  nightmare: { accent: '#ff5f89', accent2: '#b999ff', warning: '#ff7ca9', border: 'rgba(255, 95, 137, 0.28)' },
}

const maxWeaponUpgradeNames: Partial<Record<WeaponKey, string>> = {
  'thorn-burst': 'Briar Crown',
  'spore-sprayer': 'Rot Bloom',
  'seed-mine': 'Sunseed Core',
  'vine-trap': 'Wild Snare',
  'tomato-sword': 'Crimson Vineblade',
}

const weaponStats: Record<WeaponKey, WeaponStats> = {
  'pea-shooter': {
    label: 'Pea Shooter',
    damage: 18,
    cooldown: 210,
    spread: [0],
    flashColor: 0xf7f3a1,
    kick: 0.9,
    flash: 1,
    tracerWidth: 2.4,
    sound: {
      type: 'square',
      frequency: 420,
      duration: 0.08,
      gain: 0.05,
      slideTo: 280,
    },
  },
  'vine-rifle': {
    label: 'Vine Rifle',
    damage: 11,
    cooldown: 110,
    spread: [-0.02, 0, 0.02],
    flashColor: 0x8fffc7,
    kick: 0.6,
    flash: 0.85,
    tracerWidth: 1.9,
    sound: {
      type: 'sawtooth',
      frequency: 250,
      duration: 0.06,
      gain: 0.035,
      slideTo: 180,
    },
  },
  'seed-shotgun': {
    label: 'Seed Shotgun',
    damage: 9,
    cooldown: 390,
    spread: [-0.2, -0.1, 0, 0.1, 0.2],
    flashColor: 0xffd27e,
    kick: 1.45,
    flash: 1.25,
    tracerWidth: 2.8,
    sound: {
      type: 'triangle',
      frequency: 180,
      duration: 0.14,
      gain: 0.055,
      slideTo: 80,
    },
  },
  surekin: {
    label: 'SUREkin',
    damage: 2,
    cooldown: 100,
    spread: [0],
    flashColor: 0x9fe3ff,
    kick: 0.35,
    flash: 0.8,
    tracerWidth: 1.8,
    sound: {
      type: 'triangle',
      frequency: 700,
      duration: 0.05,
      gain: 0.03,
      slideTo: 500,
    },
  },
  'burst-bloom': {
    label: 'Burst Bloom',
    damage: 8,
    cooldown: 168,
    spread: [-0.06, 0, 0.06],
    flashColor: 0xff8fc6,
    kick: 0.78,
    flash: 0.95,
    tracerWidth: 2.2,
    sound: {
      type: 'sawtooth',
      frequency: 360,
      duration: 0.07,
      gain: 0.04,
      slideTo: 240,
    },
  },
  'rail-thorn': {
    label: 'Rail Thorn',
    damage: 50,
    cooldown: 500,
    spread: [0],
    flashColor: 0xb7ff8a,
    kick: 1.65,
    flash: 1.3,
    tracerWidth: 3.4,
    sound: {
      type: 'square',
      frequency: 180,
      duration: 0.1,
      gain: 0.055,
      slideTo: 120,
    },
  },
  'bramble-smg': {
    label: 'Bramble SMG',
    damage: 7,
    cooldown: 80,
    spread: [-0.03, 0, 0.03],
    flashColor: 0xc0ff8e,
    kick: 0.5,
    flash: 0.78,
    tracerWidth: 1.75,
    sound: {
      type: 'square',
      frequency: 320,
      duration: 0.05,
      gain: 0.03,
      slideTo: 220,
    },
  },
  'sap-cannon': {
    label: 'Sap Cannon',
    damage: 26,
    cooldown: 590,
    spread: [0],
    flashColor: 0xffc774,
    kick: 1.55,
    flash: 1.28,
    tracerWidth: 3.1,
    sound: {
      type: 'sawtooth',
      frequency: 150,
      duration: 0.12,
      gain: 0.05,
      slideTo: 90,
    },
  },
  'vine-sniper': {
    label: 'Crystal Gun',
    damage: 70,
    cooldown: 680,
    spread: [0],
    flashColor: 0xa6f4ff,
    kick: 1.9,
    flash: 1.36,
    tracerWidth: 3.6,
    sound: {
      type: 'triangle',
      frequency: 280,
      duration: 0.14,
      gain: 0.07,
      slideTo: 140,
    },
  },
  seedmg: {
    label: 'SeedMG',
    damage: 8,
    cooldown: 64,
    spread: [-0.035, 0, 0.035],
    flashColor: 0xf7ff9b,
    kick: 0.42,
    flash: 0.72,
    tracerWidth: 1.7,
    sound: {
      type: 'square',
      frequency: 300,
      duration: 0.045,
      gain: 0.03,
      slideTo: 210,
    },
  },
  'tomato-sword': {
    label: 'Tomato Sword',
    damage: 54,
    cooldown: 520,
    spread: [0],
    flashColor: 0xff6f61,
    kick: 1.2,
    flash: 0.9,
    tracerWidth: 3.2,
    sound: {
      type: 'sawtooth',
      frequency: 170,
      duration: 0.12,
      gain: 0.05,
      slideTo: 100,
    },
  },
  'thorn-burst': {
    label: 'Thorn Burst',
    damage: 11,
    cooldown: 360,
    spread: [-0.24, -0.14, -0.05, 0.05, 0.14, 0.24],
    flashColor: 0xc6ff8b,
    kick: 1.1,
    flash: 1,
    tracerWidth: 2.6,
    sound: {
      type: 'square',
      frequency: 220,
      duration: 0.09,
      gain: 0.05,
      slideTo: 140,
    },
  },
  'spore-sprayer': {
    label: 'Spore Sprayer',
    damage: 6,
    cooldown: 150,
    spread: [0],
    flashColor: 0xffd68a,
    kick: 0.45,
    flash: 0.75,
    tracerWidth: 2.1,
    sound: {
      type: 'triangle',
      frequency: 240,
      duration: 0.08,
      gain: 0.035,
      slideTo: 160,
    },
  },
  'seed-mine': {
    label: 'Seed Mine',
    damage: 40,
    cooldown: 520,
    spread: [0],
    flashColor: 0xf8df7a,
    kick: 0.28,
    flash: 0.6,
    tracerWidth: 2,
    sound: {
      type: 'triangle',
      frequency: 180,
      duration: 0.06,
      gain: 0.03,
      slideTo: 120,
    },
  },
  'vine-trap': {
    label: 'Vine Trap',
    damage: 5,
    cooldown: 540,
    spread: [0],
    flashColor: 0x8ff5a6,
    kick: 0.25,
    flash: 0.55,
    tracerWidth: 2,
    sound: {
      type: 'sine',
      frequency: 200,
      duration: 0.07,
      gain: 0.03,
      slideTo: 140,
    },
  },
}

const worldRadius = 1120
const gameWidth = 1280
const gameHeight = 720
const horizonY = 220
const fov = Phaser.Math.DegToRad(72)

function must<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector)

  if (!element) {
    throw new Error(`Missing element: ${selector}`)
  }

  return element
}

function clampWorld(value: number) {
  return Phaser.Math.Clamp(value, -worldRadius, worldRadius)
}

function wrapAngle(angle: number) {
  return Phaser.Math.Angle.Wrap(angle)
}

function blendColor(base: number, mix: number, amount: number) {
  return Phaser.Display.Color.Interpolate.ColorWithColor(
    Phaser.Display.Color.ValueToColor(base),
    Phaser.Display.Color.ValueToColor(mix),
    100,
    Math.round(Phaser.Math.Clamp(amount, 0, 1) * 100),
  ).color
}

function distanceBetween(x1: number, y1: number, x2: number, y2: number) {
  return Phaser.Math.Distance.Between(x1, y1, x2, y2)
}

const app = must<HTMLDivElement>('#app')

app.innerHTML = `
  <div class="shell">
    <a class="back-home" href="../birdie-browser/index.html">Back to BB</a>
    <section class="hero-panel">
      <div class="brand-row">
        <div class="mini-crop-logo" aria-hidden="true">
          <div class="mini-crop-horde"></div>
          <div class="mini-crop-gun"></div>
          <div class="mini-crop-tomato">
            <div class="mini-crop-leaf left"></div>
            <div class="mini-crop-leaf right"></div>
            <div class="mini-crop-bandana"></div>
            <div class="mini-crop-eye left"></div>
            <div class="mini-crop-eye right"></div>
            <div class="mini-crop-mouth"></div>
          </div>
        </div>
        <p class="eyebrow">The Last Crop Prototype</p>
      </div>
      <h1>First-person tomato siege.</h1>
      <p class="intro">
        Hold the forest path, pivot fast, and survive the harvest in a close-range first-person defense run.
      </p>
      <div class="status-grid">
        <article>
          <span>Tomato HP</span>
          <strong id="player-health">100 / 100</strong>
          <div class="mini-bar-track">
            <div class="mini-bar-fill" id="player-health-fill"></div>
          </div>
        </article>
        <article>
          <span>Support</span>
          <strong id="squad-health">2 drones online</strong>
        </article>
        <article>
          <span>Wave</span>
          <strong id="wave-status">1 / 5</strong>
        </article>
        <article>
          <span>Salvage</span>
          <strong id="salvage">0</strong>
        </article>
        <article>
          <span>Gun</span>
          <strong id="weapon-name">Pea Shooter</strong>
          <small id="weapon-rarity">common</small>
        </article>
        <article>
          <span>Armor</span>
          <strong id="armor-status">0</strong>
        </article>
        <article>
          <span>Mode</span>
          <strong id="mode-status">Standard</strong>
        </article>
        <article>
          <span>Run Time</span>
          <strong id="timer-status">00:00.0</strong>
        </article>
        <article>
          <span>Best</span>
          <strong id="best-time-status">--:--.-</strong>
        </article>
        <article>
          <span>Level</span>
          <strong id="level-status">1</strong>
        </article>
        <article>
          <span>XP</span>
          <strong id="xp-status">0 / 40</strong>
        </article>
        <article>
          <span>Items</span>
          <strong id="items-status">E0 | P0 | Q0</strong>
        </article>
      </div>
    </section>
    <section class="game-panel">
      <div class="game-frame">
        <div class="loading-screen" id="loading-screen">
          <div class="title-skyline" aria-hidden="true">
            <div class="title-stars"></div>
            <div class="title-rings one"></div>
            <div class="title-rings two"></div>
            <div class="title-comet one"></div>
            <div class="title-comet two"></div>
          </div>
          <div class="title-hero" aria-hidden="true">
            <div class="title-battle-sky"></div>
            <div class="title-boss-shadow">
              <div class="title-boss-horn left"></div>
              <div class="title-boss-horn right"></div>
              <div class="title-boss-eye left"></div>
              <div class="title-boss-eye right"></div>
              <div class="title-boss-mouth"></div>
              <div class="title-boss-claw left"></div>
              <div class="title-boss-claw right"></div>
            </div>
            <div class="title-muzzle-flash left"></div>
            <div class="title-muzzle-flash right"></div>
            <div class="title-laser left one"></div>
            <div class="title-laser left two"></div>
            <div class="title-laser right one"></div>
            <div class="title-laser right two"></div>
            <div class="title-monster-pack back">
              <i class="title-monster brute one"></i>
              <i class="title-monster crawler two"></i>
              <i class="title-monster brute three"></i>
              <i class="title-monster flier four"></i>
            </div>
            <div class="title-tomato-scene">
              <div class="title-gun-arm left">
                <div class="title-arm-hand"></div>
                <div class="title-gun left"></div>
              </div>
              <div class="title-gun-arm right">
                <div class="title-arm-hand"></div>
                <div class="title-gun right"></div>
              </div>
              <div class="title-tomato">
                <div class="title-leaf left"></div>
                <div class="title-leaf middle"></div>
                <div class="title-leaf right"></div>
                <div class="title-bandana"></div>
                <div class="title-bandana-tail left"></div>
                <div class="title-bandana-tail right"></div>
                <div class="title-eye left"></div>
                <div class="title-eye right"></div>
                <div class="title-cheek left"></div>
                <div class="title-cheek right"></div>
                <div class="title-mouth"></div>
                <div class="title-brow left"></div>
                <div class="title-brow right"></div>
                <div class="title-body-shine"></div>
              </div>
              <div class="title-tomato-body"></div>
              <div class="title-boot left"></div>
              <div class="title-boot right"></div>
            </div>
            <div class="title-monster-pack front">
              <i class="title-monster crawler five"></i>
              <i class="title-monster brute six"></i>
              <i class="title-monster flier seven"></i>
            </div>
            <div class="title-ground"></div>
          </div>
          <div class="title-copy">
            <p class="title-kicker">Tomato vs. everything</p>
            <strong>THE LAST CROP</strong>
            <span>hold the line, break the horde</span>
            <p class="title-tip">WASD move - mouse aim - click to fire</p>
          </div>
        </div>
        <div class="levelup-screen hidden" id="levelup-screen">
          <div class="levelup-card">
            <strong>Level Up</strong>
            <span>Choose an upgrade</span>
            <div class="levelup-options" id="levelup-options"></div>
          </div>
        </div>
        <div id="game-root"></div>
        <div class="word-bursts" id="word-bursts"></div>
        <div class="hud-shell" id="hud-shell">
          <div class="hud-cluster left">
            <div class="hud-pill hp"><span>HP</span><strong id="hud-hp">100 / 100</strong></div>
            <div class="hud-pill wave"><span>Wave</span><strong id="hud-wave">1 / 5</strong></div>
            <div class="hud-pill salvage"><span>Salvage</span><strong id="hud-salvage">0</strong></div>
            <div class="hud-pill armor"><span>Armor</span><strong id="hud-armor">0</strong></div>
          </div>
          <div class="hud-cluster right">
            <button class="hud-action" id="hud-fullscreen">Fullscreen</button>
            <div class="hud-pill weapon"><span>Gun</span><strong id="hud-gun">Pea Shooter</strong></div>
            <div class="hud-pill items"><span>Items</span><strong id="hud-items">E0 | P0 | Q0</strong></div>
            <div class="hud-pill time"><span>Time</span><strong id="hud-time">00:00.0</strong></div>
            <div class="hud-pill level"><span>Level</span><strong id="hud-level">1</strong></div>
          </div>
        </div>
        <div class="radar-shell" id="radar-shell">
          <div class="radar-grid"></div>
          <div class="radar-sweep"></div>
          <div class="radar-center"></div>
          <div class="radar-dots" id="radar-dots"></div>
        </div>
        <div class="mobile-topbar" id="mobile-topbar">
          <span class="mobile-brand"><i class="mini-crop-logo compact" aria-hidden="true"><i class="mini-crop-horde"></i><i class="mini-crop-gun"></i><i class="mini-crop-tomato"><i class="mini-crop-leaf left"></i><i class="mini-crop-leaf right"></i><i class="mini-crop-bandana"></i><i class="mini-crop-eye left"></i><i class="mini-crop-eye right"></i><i class="mini-crop-mouth"></i></i></i>TLC</span>
          <span id="mobile-hp">HP 100</span>
          <span id="mobile-wave">W1</span>
          <span id="mobile-salvage">S0</span>
          <span id="mobile-gun">Pea</span>
          <span id="mobile-item">E0 P0 Q0</span>
        </div>
        <div class="mobile-controls" id="mobile-controls">
          <div class="mobile-stick" id="move-stick">
            <div class="mobile-stick-knob" id="move-stick-knob"></div>
          </div>
          <div class="mobile-actions">
            <div class="mobile-utility-row">
              <button class="mobile-cycle" id="mobile-prev-weapon">Prev</button>
              <button class="mobile-pause" id="mobile-pause">Pause</button>
              <button class="mobile-cycle" id="mobile-next-weapon">Next</button>
            </div>
            <div class="mobile-stick" id="look-stick">
              <div class="mobile-stick-knob" id="look-stick-knob"></div>
            </div>
            <button class="mobile-fire" id="mobile-fire">Fire</button>
          </div>
        </div>
        <div class="mobile-menu hidden" id="mobile-menu">
          <div class="mobile-menu-card">
            <div class="pause-brand"><div class="mini-crop-logo" aria-hidden="true"><div class="mini-crop-horde"></div><div class="mini-crop-gun"></div><div class="mini-crop-tomato"><div class="mini-crop-leaf left"></div><div class="mini-crop-leaf right"></div><div class="mini-crop-bandana"></div><div class="mini-crop-eye left"></div><div class="mini-crop-eye right"></div><div class="mini-crop-mouth"></div></div></div></div>
            <strong>Paused</strong>
            <span>Take a breath in the forest.</span>
            <div class="mobile-setting-row">
              <span>Look Sens</span>
              <div class="mobile-setting-buttons">
                <button class="mobile-setting-button" id="look-sens-down">-</button>
                <strong id="look-sens-value">1.18</strong>
                <button class="mobile-setting-button" id="look-sens-up">+</button>
              </div>
            </div>
            <div class="mobile-setting-row">
              <span>Move Sens</span>
              <div class="mobile-setting-buttons">
                <button class="mobile-setting-button" id="move-sens-down">-</button>
                <strong id="move-sens-value">1.00</strong>
                <button class="mobile-setting-button" id="move-sens-up">+</button>
              </div>
            </div>
            <div class="mobile-setting-row">
              <span>Low Graphics</span>
              <div class="mobile-setting-buttons">
                <button class="mobile-menu-button compact" id="graphics-toggle">Off</button>
              </div>
            </div>
            <div class="mobile-menu-items">
              <button class="mobile-item-button" id="mobile-scope">E 0</button>
              <button class="mobile-item-button" id="mobile-melon">P 0</button>
              <button class="mobile-item-button" id="mobile-sleepy">Q 0</button>
            </div>
            <div class="mobile-menu-actions">
              <button class="mobile-menu-button" id="mobile-save">Save Run</button>
              <button class="mobile-menu-button" id="mobile-load">Load Run</button>
              <button class="mobile-menu-button" id="mobile-fullscreen">Fullscreen</button>
              <button class="mobile-menu-button" id="mobile-resume">Resume</button>
              <button class="mobile-menu-button" id="mobile-restart">Restart Run</button>
            </div>
          </div>
        </div>
        <div class="death-banner hidden" id="death-banner">
          <div class="death-card">
            <strong id="death-title">HARVESTED</strong>
            <div class="victory-art hidden" id="victory-art" aria-hidden="true">
              <div class="victory-tomato">
                <div class="victory-leaf left"></div>
                <div class="victory-leaf right"></div>
                <div class="victory-bandana"></div>
                <div class="victory-eye left"></div>
                <div class="victory-eye right"></div>
              </div>
              <div class="boss-pile">
                <span class="boss-skull one"></span>
                <span class="boss-skull two"></span>
                <span class="boss-skull three"></span>
                <span class="boss-skull four"></span>
                <span class="boss-skull five"></span>
              </div>
            </div>
            <div class="reaper-victory-art hidden" id="reaper-victory-art" aria-hidden="true">
              <div class="reaper-dawn"></div>
              <div class="reaper-wreck">
                <span class="reaper-wheel left"></span>
                <span class="reaper-wheel right"></span>
                <span class="reaper-eye left"></span>
                <span class="reaper-eye right"></span>
              </div>
              <div class="reaper-tomato">
                <div class="reaper-leaf left"></div>
                <div class="reaper-leaf right"></div>
              </div>
            </div>
            <span id="death-subtitle">Your seeds were taken.</span>
            <p class="death-stats" id="death-stats">Wave 1 - 00:00.0 - 0 salvage</p>
            <div class="death-actions hidden" id="death-actions">
              <button class="death-button primary" id="death-restart">Restart Run</button>
              <button class="death-button" id="death-load">Load Save</button>
            </div>
          </div>
        </div>
        <div class="tutorial-screen hidden" id="tutorial-screen">
          <div class="tutorial-card">
            <strong>How To Play</strong>
            <p>Move, aim, shoot, and survive the waves. Pick the controls that match your device.</p>
            <div class="tutorial-grid">
              <article>
                <span>Computer</span>
                <p><strong>WASD</strong> move. <strong>Mouse</strong> aim. <strong>Left click</strong> fire. <strong>1-0 - R T [ ]</strong> switch guns. <strong>E P Q</strong> use items.</p>
              </article>
              <article>
                <span>Phone Or Tablet</span>
                <p><strong>Left stick</strong> move. <strong>Right stick</strong> aim. <strong>Fire</strong> shoots. <strong>Prev/Next</strong> switch guns. <strong>Pause</strong> opens the item menu.</p>
              </article>
              <article>
                <span>Controller</span>
                <p><strong>Left stick</strong> move. <strong>Right stick</strong> aim. <strong>RT/RB/A</strong> fire. <strong>D-pad left/right</strong> switch guns. <strong>X/Y/B</strong> use items. <strong>Start</strong> pauses.</p>
              </article>
            </div>
            <button class="tutorial-button" id="tutorial-close">Let's Play</button>
          </div>
        </div>
        <div class="ending-screen hidden" id="ending-screen">
          <div class="ending-card" id="ending-card">
            <div class="ending-art" id="ending-art"></div>
            <strong id="ending-title">The end is near.</strong>
            <p id="ending-text">Keep fighting.</p>
            <div class="ending-actions hidden" id="ending-actions-panel">
              <button class="ending-button peace" id="ending-burn">Burn It</button>
              <button class="ending-button power" id="ending-wear">Wear It</button>
              <button class="ending-button primary hidden" id="ending-continue">Continue</button>
              <button class="ending-button hidden" id="ending-restart">Restart Run</button>
            </div>
            <div class="ending-achievement hidden" id="ending-achievement"></div>
            <div class="ending-status hidden" id="ending-status"></div>
          </div>
        </div>
        <div class="storm-warning hidden" id="storm-warning">You feel a bit staticy. Run.</div>
      </div>
      <div class="message" id="message-box">Move into the forest and use the mouse to look around.</div>
      <div class="boss-bar hidden" id="boss-bar-shell">
        <span id="boss-name">Reaper Stalker</span>
        <div class="boss-bar-track">
          <div class="boss-bar-fill" id="boss-bar-fill"></div>
        </div>
      </div>
    </section>
    <aside class="upgrade-panel">
      <p class="eyebrow">Upgrades</p>
      <h2>Spend salvage</h2>
      <div class="upgrade-list">
        <button class="upgrade-button" data-upgrade="damage">Sharpen seed output <span>20 salvage</span></button>
        <button class="upgrade-button" data-upgrade="rate">Tighten firing cycle <span>25 salvage</span></button>
        <button class="upgrade-button" data-upgrade="squad">Reinforce support drones <span>30 salvage</span></button>
        <button class="upgrade-button" data-upgrade="repair">Patch tomato hull <span>15 salvage</span></button>
        <button class="upgrade-button" data-upgrade="armor">Add tomato armor <span>22 salvage</span></button>
        <button class="upgrade-button" data-upgrade="thrusters">Splice vine thrusters <span>20 salvage</span></button>
        <button class="upgrade-button" data-upgrade="hull">Grow a bigger tomato core <span>28 salvage</span></button>
        <button class="upgrade-button" data-upgrade="overdrive">Overdrive support fire <span>26 salvage</span></button>
        <button class="upgrade-button" data-upgrade="surekin">Upgrade SUREkin letters <span>18 salvage</span></button>
      </div>
      <div class="control-stack">
        <button class="control-button" id="tutorial-open">Tutorial</button>
        <button class="control-button" id="speedrun-toggle">Speedrun Mode: Off</button>
        <button class="control-button" id="difficulty-toggle">Difficulty: Normal</button>
        <div class="achievement-badge hidden" id="nightmare-badge">PRO TOMATO</div>
        <button class="control-button" id="save-run">Save Run</button>
        <button class="control-button" id="load-run">Load Run</button>
        <button class="control-button" id="fullscreen-toggle">Fullscreen</button>
        <button class="control-button" id="restart-run">Restart Run</button>
      </div>
      <p class="note">Controls: <strong>WASD</strong> move, <strong>mouse</strong> turn, <strong>hold left click</strong> fire, <strong>E</strong> use Sap Scope, <strong>P</strong> use Melon Seeds, <strong>Q</strong> use Sleepy Seed, <strong>F</strong> fullscreen, <strong>1 2 3 4 5 6 7 8 9 0 - R T [ ]</strong> switch guns. On mobile, use the on-screen sticks and fire button. On controller, use <strong>left stick</strong> move, <strong>right stick</strong> aim, <strong>RT/RB/A</strong> fire, <strong>D-pad left/right</strong> switch guns, <strong>X/Y/B</strong> use items, <strong>Start</strong> to pause, and <strong>Back</strong> for the tutorial.</p>
    </aside>
  </div>
`

const loadingScreenEl = must<HTMLElement>('#loading-screen')
const tutorialScreenEl = must<HTMLElement>('#tutorial-screen')
const tutorialOpenEl = must<HTMLButtonElement>('#tutorial-open')
const tutorialCloseEl = must<HTMLButtonElement>('#tutorial-close')
const levelupScreenEl = must<HTMLElement>('#levelup-screen')
const levelupOptionsEl = must<HTMLElement>('#levelup-options')
const gameRootEl = must<HTMLDivElement>('#game-root')
const wordBurstsEl = must<HTMLDivElement>('#word-bursts')
const hudHpEl = must<HTMLElement>('#hud-hp')
const hudWaveEl = must<HTMLElement>('#hud-wave')
const hudSalvageEl = must<HTMLElement>('#hud-salvage')
const hudArmorEl = must<HTMLElement>('#hud-armor')
const hudGunEl = must<HTMLElement>('#hud-gun')
const hudItemsEl = must<HTMLElement>('#hud-items')
const hudTimeEl = must<HTMLElement>('#hud-time')
const hudLevelEl = must<HTMLElement>('#hud-level')
const hudFullscreenEl = must<HTMLButtonElement>('#hud-fullscreen')
const radarSweepEl = must<HTMLDivElement>('#radar-shell .radar-sweep')
const radarDotsEl = must<HTMLDivElement>('#radar-dots')
const mobileTopbarEl = must<HTMLElement>('#mobile-topbar')
const mobileHpEl = must<HTMLElement>('#mobile-hp')
const mobileWaveEl = must<HTMLElement>('#mobile-wave')
const mobileSalvageEl = must<HTMLElement>('#mobile-salvage')
const mobileGunEl = must<HTMLElement>('#mobile-gun')
const mobileItemEl = must<HTMLElement>('#mobile-item')
const mobileControlsEl = must<HTMLElement>('#mobile-controls')
const moveStickEl = must<HTMLElement>('#move-stick')
const moveStickKnobEl = must<HTMLElement>('#move-stick-knob')
const lookStickEl = must<HTMLElement>('#look-stick')
const lookStickKnobEl = must<HTMLElement>('#look-stick-knob')
const mobileFireEl = must<HTMLButtonElement>('#mobile-fire')
const mobilePauseEl = must<HTMLButtonElement>('#mobile-pause')
const mobileScopeEl = must<HTMLButtonElement>('#mobile-scope')
const mobileMelonEl = must<HTMLButtonElement>('#mobile-melon')
const mobileSleepyEl = must<HTMLButtonElement>('#mobile-sleepy')
const mobilePrevWeaponEl = must<HTMLButtonElement>('#mobile-prev-weapon')
const mobileNextWeaponEl = must<HTMLButtonElement>('#mobile-next-weapon')
const mobileMenuEl = must<HTMLElement>('#mobile-menu')
const mobileResumeEl = must<HTMLButtonElement>('#mobile-resume')
const mobileRestartEl = must<HTMLButtonElement>('#mobile-restart')
const mobileSaveEl = must<HTMLButtonElement>('#mobile-save')
const mobileLoadEl = must<HTMLButtonElement>('#mobile-load')
const mobileFullscreenEl = must<HTMLButtonElement>('#mobile-fullscreen')
const lookSensDownEl = must<HTMLButtonElement>('#look-sens-down')
const lookSensUpEl = must<HTMLButtonElement>('#look-sens-up')
const moveSensDownEl = must<HTMLButtonElement>('#move-sens-down')
const moveSensUpEl = must<HTMLButtonElement>('#move-sens-up')
const lookSensValueEl = must<HTMLElement>('#look-sens-value')
const moveSensValueEl = must<HTMLElement>('#move-sens-value')
const graphicsToggleEl = must<HTMLButtonElement>('#graphics-toggle')
const mobileWeaponButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.mobile-weapon'))
const healthEl = must<HTMLElement>('#player-health')
const healthFillEl = must<HTMLElement>('#player-health-fill')
const squadEl = must<HTMLElement>('#squad-health')
const waveEl = must<HTMLElement>('#wave-status')
const salvageEl = must<HTMLElement>('#salvage')
const weaponEl = must<HTMLElement>('#weapon-name')
const weaponRarityEl = must<HTMLElement>('#weapon-rarity')
const armorEl = must<HTMLElement>('#armor-status')
const modeEl = must<HTMLElement>('#mode-status')
const timerEl = must<HTMLElement>('#timer-status')
const bestTimeEl = must<HTMLElement>('#best-time-status')
const levelEl = must<HTMLElement>('#level-status')
const xpEl = must<HTMLElement>('#xp-status')
const itemsEl = must<HTMLElement>('#items-status')
const messageEl = must<HTMLElement>('#message-box')
const bossBarShellEl = must<HTMLElement>('#boss-bar-shell')
const bossBarFillEl = must<HTMLElement>('#boss-bar-fill')
const bossNameEl = must<HTMLElement>('#boss-name')
const deathBannerEl = must<HTMLElement>('#death-banner')
const deathTitleEl = must<HTMLElement>('#death-title')
const victoryArtEl = must<HTMLElement>('#victory-art')
const reaperVictoryArtEl = must<HTMLElement>('#reaper-victory-art')
const deathSubtitleEl = must<HTMLElement>('#death-subtitle')
const deathStatsEl = must<HTMLElement>('#death-stats')
const deathActionsEl = must<HTMLElement>('#death-actions')
const deathRestartEl = must<HTMLButtonElement>('#death-restart')
const deathLoadEl = must<HTMLButtonElement>('#death-load')
const endingScreenEl = must<HTMLElement>('#ending-screen')
const endingCardEl = must<HTMLElement>('#ending-card')
const endingArtEl = must<HTMLElement>('#ending-art')
const endingTitleEl = must<HTMLElement>('#ending-title')
const endingTextEl = must<HTMLElement>('#ending-text')
const endingActionsPanelEl = must<HTMLElement>('#ending-actions-panel')
const endingBurnEl = must<HTMLButtonElement>('#ending-burn')
const endingWearEl = must<HTMLButtonElement>('#ending-wear')
const endingContinueEl = must<HTMLButtonElement>('#ending-continue')
const endingRestartEl = must<HTMLButtonElement>('#ending-restart')
const endingAchievementEl = must<HTMLElement>('#ending-achievement')
const endingStatusEl = must<HTMLElement>('#ending-status')
const stormWarningEl = must<HTMLElement>('#storm-warning')
const speedrunToggleEl = must<HTMLButtonElement>('#speedrun-toggle')
const difficultyToggleEl = must<HTMLButtonElement>('#difficulty-toggle')
const nightmareBadgeEl = must<HTMLElement>('#nightmare-badge')
const saveRunEl = must<HTMLButtonElement>('#save-run')
const loadRunEl = must<HTMLButtonElement>('#load-run')
const fullscreenToggleEl = must<HTMLButtonElement>('#fullscreen-toggle')
const restartRunEl = must<HTMLButtonElement>('#restart-run')
const upgradeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.upgrade-button'))

function formatRunTime(totalMs: number) {
  const minutes = Math.floor(totalMs / 60000)
  const seconds = Math.floor((totalMs % 60000) / 1000)
  const tenths = Math.floor((totalMs % 1000) / 100)
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}.${tenths}`
}

function surekinWordAtLevel(level: number) {
  return ['ok', 'yes', 'nice', 'great', 'pleased'][Phaser.Math.Clamp(level, 0, 4)]
}

function setStickKnob(knob: HTMLElement, x: number, y: number) {
  knob.style.transform = `translate(${x}px, ${y}px)`
}

function normalizeStick(value: number, deadzone: number, curve = 1.2) {
  const direction = Math.sign(value)
  const magnitude = Math.abs(value)

  if (magnitude <= deadzone) {
    return 0
  }

  const scaled = (magnitude - deadzone) / (1 - deadzone)
  return direction * Math.pow(Phaser.Math.Clamp(scaled, 0, 1), curve)
}

function bindPress(element: HTMLElement, handler: () => void) {
  element.addEventListener('click', handler)
  element.addEventListener('touchstart', (event) => {
    event.preventDefault()
    handler()
  })
}

async function toggleFullscreen() {
  if (document.fullscreenElement) {
    await document.exitFullscreen()
    return
  }

  await document.documentElement.requestFullscreen()
}

function openVideoLab() {
  window.location.href = '../game-prodotypes/index.html'
}

class ZonefallScene extends Phaser.Scene {
  private graphics!: Phaser.GameObjects.Graphics
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private keys!: Record<'w' | 'a' | 's' | 'd' | 'r' | 't' | 'one' | 'two' | 'three' | 'four' | 'five' | 'six' | 'seven' | 'eight' | 'nine' | 'zero' | 'minus' | 'leftBracket' | 'rightBracket' | 'useScope' | 'useMelon' | 'useSleepy' | 'fullscreen', Phaser.Input.Keyboard.Key>
  private player: PlayerState = {
    x: 0,
    y: 0,
    angle: 0,
    hp: 140,
    maxHp: 140,
    speed: 280,
    lastShotAt: 0,
    alive: true,
  }
  private enemies: EnemyUnit[] = []
  private projectiles: Projectile[] = []
  private pickups: Pickup[] = []
  private seedMines: SeedMine[] = []
  private vineTraps: VineTrap[] = []
  private particles: WorldParticle[] = []
  private tracers: ScreenTracer[] = []
  private wordBursts: WordBurst[] = []
  private deathEchoes: DeathEcho[] = []
  private bossIntro: BossIntroState | null = null
  private wave = 1
  private maxWaves = 9
  private salvage = 0
  private betweenWaves = false
  private missionOver = false
  private pointerTurn = 0
  private pointerPitch = 0
  private pointerX = gameWidth * 0.5
  private pointerY = gameHeight * 0.52
  private radarSweepAngle = 0
  private firing = false
  private currentWeapon: WeaponKey = 'pea-shooter'
  private unlockedWeapons = new Set<WeaponKey>(['pea-shooter', 'vine-rifle', 'seedmg'])
  private damageBonus = 0
  private cooldownMultiplier = 1
  private supportDrones = 2
  private supportDamage = 7
  private supportCooldownMultiplier = 1
  private supportLastShotAt = 0
  private armor = 2
  private screenShake = 0
  private damageFlash = 0
  private damageFlashSeverity = 0
  private whisperDarken = 0
  private graveFlash = 0
  private muzzleFlash = 0
  private recoil = 0
  private footstepBob = 0
  private finisher: FinisherState | null = null
  private audioContext: AudioContext | null = null
  private enemySerial = 0
  private runMode: RunMode = 'standard'
  private difficulty: DifficultyMode = 'normal'
  private runStartAt = 0
  private elapsedRunMs = 0
  private finalRunMs: number | null = null
  private bestSpeedrunMs: number | null = null
  private surekinLevel = 0
  private wordBurstSerial = 0
  private level = 1
  private xp = 0
  private nextLevelXp = 40
  private pendingLevelChoices = 0
  private awaitingLevelChoice = false
  private levelChoices: LevelChoice[] = []
  private pendingWaveWeaponFinds = new Set<WeaponKey>()
  private betweenWaveMessage = ''
  private lanternSeeds = false
  private weaponUpgradeLevels: Partial<Record<WeaponKey, number>> = {}
  private sapScopeCharges = 0
  private sapScopeActiveUntil = 0
  private melonSeedCharges = 0
  private melonArmorUntil = 0
  private sleepySeedCharges = 0
  private lockedUpgrade: UpgradeKey | null = null
  private moveTouchId: number | null = null
  private lookTouchId: number | null = null
  private mobileMove = { x: 0, y: 0 }
  private mobileLook = { x: 0, y: 0 }
  private mobileMode = window.matchMedia('(pointer: coarse)').matches
  private mobileMoveSensitivity = 1
  private mobileLookSensitivity = 1.18
  private mobilePaused = false
  private lowGraphics = false
  private secretBossAwakened = false
  private crystalCurse = false
  private ghostlyCrystalCurse = false
  private lastLightningAt = -99999
  private wolfPin: WolfPinState | null = null
  private playerMoveHistory: MovementSnapshot[] = []
  private lastMoveRecordAt = 0
  private gamepadMove = { x: 0, y: 0 }
  private gamepadLook = { x: 0, y: 0 }
  private gamepadFiring = false
  private previousGamepadButtons: boolean[] = []
  private nightmareStorm: NightmareStormState | null = null
  private nextNightmareStormAt = 0
  private unlockedNightmareAchievement = false
  private unlockedPeaceAchievement = false
  private unlockedPowerAchievement = false
  private completedEnding: EndingPath | null = null
  private finaleChainStage: 'none' | 'bronze-duo' | 'gold' | 'nightmare-final' | 'done' = 'none'
  private endingScene: EndingSceneState | null = null
  private tutorialOpen = false

  create() {
    this.graphics = this.add.graphics()
    this.cursors = this.input.keyboard!.createCursorKeys()
    this.keys = {
      w: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      a: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      s: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      d: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      r: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.R),
      t: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.T),
      one: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
      two: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
      three: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
      four: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR),
      five: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.FIVE),
      six: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SIX),
      seven: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SEVEN),
      eight: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.EIGHT),
      nine: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.NINE),
      zero: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ZERO),
      minus: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.MINUS),
      leftBracket: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.OPEN_BRACKET),
      rightBracket: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.CLOSED_BRACKET),
      useScope: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.E),
      useMelon: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.P),
      useSleepy: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
      fullscreen: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.F),
    }

    this.input.mouse?.disableContextMenu()
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.pointerX = Phaser.Math.Clamp(pointer.x, 0, gameWidth)
      this.pointerY = Phaser.Math.Clamp(pointer.y, 0, gameHeight)
      this.pointerTurn = Phaser.Math.Clamp((pointer.x / gameWidth) * 2 - 1, -1, 1)
      this.pointerPitch = Phaser.Math.Clamp((pointer.y / gameHeight) * 2 - 1, -1, 1)
    })
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.button !== 0) {
        return
      }

      if (this.tryBreakWolfPin()) {
        return
      }

      this.ensureAudio()
      this.firing = true
      this.setMessage('Weapons hot. Keep the crosshair on incoming threats in the forest.')
    })
    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (pointer.button === 0) {
        this.firing = false
      }
    })
    this.input.on('gameout', () => {
      this.firing = false
    })
    this.bindMobileControls()

    this.bestSpeedrunMs = this.readBestSpeedrun()
    this.unlockedNightmareAchievement = this.readNightmareAchievement()
    this.unlockedPeaceAchievement = this.readEndingAchievement(peaceAchievementStorageKey)
    this.unlockedPowerAchievement = this.readEndingAchievement(powerAchievementStorageKey)
    if ('serviceWorker' in navigator) {
      void navigator.serviceWorker.register(`${appBaseUrl}sw.js`)
    }
    upgradeButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const upgrade = button.dataset.upgrade as UpgradeKey | undefined

        if (upgrade) {
          this.buyUpgrade(upgrade)
        }
      })

      const upgrade = button.dataset.upgrade as UpgradeKey | undefined
      if (upgrade) {
        const lockButton = document.createElement('button')
        lockButton.type = 'button'
        lockButton.textContent = 'Lock'
        lockButton.className = 'control-button'
        lockButton.style.marginTop = '6px'
        lockButton.addEventListener('click', () => {
          this.toggleUpgradeLock(upgrade)
        })
        button.insertAdjacentElement('afterend', lockButton)
        ;(button as HTMLButtonElement & { lockButton?: HTMLButtonElement }).lockButton = lockButton
      }
    })
    saveRunEl.addEventListener('click', () => {
      this.saveRun()
    })
    loadRunEl.addEventListener('click', () => {
      this.loadRun()
    })
    fullscreenToggleEl.addEventListener('click', () => {
      void toggleFullscreen()
    })
    hudFullscreenEl.addEventListener('click', () => {
      void toggleFullscreen()
    })

    levelupOptionsEl.addEventListener('click', (event) => {
      const target = event.target as HTMLElement
      const button = target.closest<HTMLButtonElement>('[data-level-choice]')

      if (!button) {
        return
      }

      const choice = button.dataset.levelChoice as LevelChoiceKey | undefined
      if (choice) {
        this.chooseLevelUpgrade(choice)
      }
    })

    this.time.delayedCall(1100, () => {
      loadingScreenEl.classList.add('hidden')
      if (!this.readTutorialSeen()) {
        this.setTutorialOpen(true)
      }
    })

    bindPress(tutorialOpenEl, () => {
      this.setTutorialOpen(true)
    })
    bindPress(tutorialCloseEl, () => {
      this.setTutorialOpen(false)
    })

    bindPress(mobilePauseEl, () => {
      this.setMobilePaused(true)
    })
    bindPress(mobileScopeEl, () => {
      this.useSapScope()
    })
    bindPress(mobileMelonEl, () => {
      this.useMelonSeeds()
    })
    bindPress(mobileSleepyEl, () => {
      this.useSleepySeed()
    })
    bindPress(mobilePrevWeaponEl, () => {
      this.cycleWeapon(-1)
    })
    bindPress(mobileNextWeaponEl, () => {
      this.cycleWeapon(1)
    })
    bindPress(mobileResumeEl, () => {
      this.setMobilePaused(false)
    })
    bindPress(mobileRestartEl, () => {
      this.setMobilePaused(false)
      this.restartRun()
    })
    bindPress(mobileSaveEl, () => {
      this.saveRun()
    })
    bindPress(mobileLoadEl, () => {
      this.loadRun()
    })
    bindPress(deathRestartEl, () => {
      this.restartRun()
    })
    bindPress(deathLoadEl, () => {
      this.loadRun()
    })
    bindPress(endingBurnEl, () => {
      this.chooseEnding('peace')
    })
    bindPress(endingWearEl, () => {
      this.chooseEnding('power')
    })
    bindPress(endingContinueEl, () => {
      this.advanceEndingScene()
    })
    bindPress(endingRestartEl, () => {
      this.restartRun()
    })
    bindPress(mobileFullscreenEl, () => {
      void toggleFullscreen()
    })
    bindPress(lookSensDownEl, () => {
      this.mobileLookSensitivity = Math.max(0.6, Number((this.mobileLookSensitivity - 0.1).toFixed(2)))
      this.refreshMobileSettingsUi()
    })
    bindPress(lookSensUpEl, () => {
      this.mobileLookSensitivity = Math.min(2.2, Number((this.mobileLookSensitivity + 0.1).toFixed(2)))
      this.refreshMobileSettingsUi()
    })
    bindPress(moveSensDownEl, () => {
      this.mobileMoveSensitivity = Math.max(0.6, Number((this.mobileMoveSensitivity - 0.1).toFixed(2)))
      this.refreshMobileSettingsUi()
    })
    bindPress(moveSensUpEl, () => {
      this.mobileMoveSensitivity = Math.min(1.8, Number((this.mobileMoveSensitivity + 0.1).toFixed(2)))
      this.refreshMobileSettingsUi()
    })
    bindPress(graphicsToggleEl, () => {
      this.lowGraphics = !this.lowGraphics
      this.refreshMobileSettingsUi()
      this.setMessage(this.lowGraphics ? 'Low graphics mode enabled.' : 'Low graphics mode disabled.')
    })

    this.keys.two.on('down', () => {
      openVideoLab()
    })

    this.resetRunState()
  }

  update(time: number, delta: number) {
    const dt = delta / 1000

    this.updateGamepadControls()

    if (this.finisher) {
      this.updateFinisher(delta)
      this.updateEffects(delta)
      this.renderScene(time)
      this.renderWordBursts()
      this.refreshUi()
      return
    }

    if (this.awaitingLevelChoice) {
      this.updateEffects(delta)
      this.renderScene(time)
      this.renderWordBursts()
      this.refreshUi()
      return
    }

    if (this.tutorialOpen) {
      this.renderScene(time)
      this.renderWordBursts()
      this.refreshUi()
      return
    }

    if (this.mobilePaused) {
      this.renderScene(time)
      this.renderWordBursts()
      this.refreshUi()
      return
    }

    if (this.endingScene) {
      this.updateEndingScene(delta)
      this.updateEffects(delta)
      this.renderScene(time)
      this.renderWordBursts()
      this.refreshUi()
      return
    }

    if (this.missionOver) {
      this.updateEffects(delta)
      this.renderScene(time)
      this.renderWordBursts()
      this.refreshUi()
      return
    }

    this.handleWeaponSwitch()
    this.updateTurning(delta)
    this.updateMovement(dt)
    this.updateNightmareStorm(time)
    this.handlePlayerFire(time)
    this.updateSupportFire(time)
    this.updateEnemies(time, dt)
    this.updatePlantWeapons(time, delta)
    this.updateWolfPin(time)
    this.updateProjectiles(delta)
    this.updatePickups(time)
    this.updateEffects(delta)
    this.collectPickups()
    this.checkWaveState()
    this.renderScene(time)
    this.renderWordBursts()
    this.refreshUi()
  }

  public restartRun() {
    this.resetRunState()
  }

  public saveRun() {
    if (this.missionOver || this.finisher || this.endingScene) {
      this.setMessage('Cannot save after the run has ended.')
      return
    }

    if (this.wolfPin) {
      this.setMessage('Cannot save while Twin Wolf Alpha has you pinned.')
      return
    }

    const saveData: RunSaveData = {
      player: this.player,
      enemies: this.enemies,
      projectiles: this.projectiles,
      pickups: this.pickups,
      wave: this.wave,
      salvage: this.salvage,
      betweenWaves: this.betweenWaves,
      missionOver: this.missionOver,
      currentWeapon: this.currentWeapon,
      unlockedWeapons: Array.from(this.unlockedWeapons),
      damageBonus: this.damageBonus,
      cooldownMultiplier: this.cooldownMultiplier,
      supportDrones: this.supportDrones,
      supportDamage: this.supportDamage,
      supportCooldownMultiplier: this.supportCooldownMultiplier,
      armor: this.armor,
      runMode: this.runMode,
      difficulty: this.difficulty,
      elapsedRunMs: this.elapsedRunMs,
      surekinLevel: this.surekinLevel,
      level: this.level,
      xp: this.xp,
      nextLevelXp: this.nextLevelXp,
      pendingWaveWeaponFinds: Array.from(this.pendingWaveWeaponFinds),
      betweenWaveMessage: this.betweenWaveMessage,
      weaponUpgradeLevels: this.weaponUpgradeLevels,
      lanternSeeds: this.lanternSeeds,
      sapScopeCharges: this.sapScopeCharges,
      sapScopeRemainingMs: Math.max(0, this.sapScopeActiveUntil - this.time.now),
      melonSeedCharges: this.melonSeedCharges,
      melonArmorRemainingMs: Math.max(0, this.melonArmorUntil - this.time.now),
      sleepySeedCharges: this.sleepySeedCharges,
      mobileMoveSensitivity: this.mobileMoveSensitivity,
      mobileLookSensitivity: this.mobileLookSensitivity,
      lowGraphics: this.lowGraphics,
      secretBossAwakened: this.secretBossAwakened,
      crystalCurse: this.crystalCurse,
      ghostlyCrystalCurse: this.ghostlyCrystalCurse,
    }

    try {
      window.localStorage.setItem(runSaveStorageKey, JSON.stringify(saveData))
      this.setMessage(`Run saved at wave ${this.wave}.`)
    } catch {
      this.setMessage('Save failed on this device.')
    }
  }

  public loadRun() {
    const saveData = this.readSavedRun()
    if (!saveData) {
      this.setMessage('No saved run found.')
      return
    }

    this.resetRunState()
    this.player = saveData.player
    this.enemies = saveData.enemies
    this.projectiles = saveData.projectiles
    this.pickups = saveData.pickups
    this.wave = saveData.wave
    this.salvage = saveData.salvage
    this.betweenWaves = saveData.betweenWaves
    this.missionOver = saveData.missionOver
    this.currentWeapon = saveData.currentWeapon
    this.unlockedWeapons = new Set<WeaponKey>(saveData.unlockedWeapons)
    this.damageBonus = saveData.damageBonus
    this.cooldownMultiplier = saveData.cooldownMultiplier
    this.supportDrones = saveData.supportDrones
    this.supportDamage = saveData.supportDamage
    this.supportCooldownMultiplier = saveData.supportCooldownMultiplier ?? 1
    this.armor = saveData.armor
    this.runMode = saveData.runMode
    this.difficulty = saveData.difficulty ?? 'normal'
    this.elapsedRunMs = saveData.elapsedRunMs
    this.runStartAt = this.time.now - this.elapsedRunMs
    this.surekinLevel = saveData.surekinLevel
    this.level = saveData.level
    this.xp = saveData.xp
    this.nextLevelXp = saveData.nextLevelXp
    this.pendingWaveWeaponFinds = new Set<WeaponKey>(saveData.pendingWaveWeaponFinds)
    this.betweenWaveMessage = saveData.betweenWaveMessage
    this.weaponUpgradeLevels = saveData.weaponUpgradeLevels ?? {}
    this.lanternSeeds = saveData.lanternSeeds
    this.sapScopeCharges = saveData.sapScopeCharges ?? 0
    this.sapScopeActiveUntil = this.time.now + (saveData.sapScopeRemainingMs ?? 0)
    this.melonSeedCharges = saveData.melonSeedCharges ?? 0
    this.melonArmorUntil = this.time.now + (saveData.melonArmorRemainingMs ?? 0)
    this.sleepySeedCharges = saveData.sleepySeedCharges ?? 0
    this.unlockedWeapons.add('seedmg')
    this.mobileMoveSensitivity = saveData.mobileMoveSensitivity
    this.mobileLookSensitivity = saveData.mobileLookSensitivity
    this.lowGraphics = saveData.lowGraphics
    this.secretBossAwakened = saveData.secretBossAwakened ?? false
    this.crystalCurse = saveData.crystalCurse ?? false
    this.ghostlyCrystalCurse = saveData.ghostlyCrystalCurse ?? false
    this.completedEnding = null
    this.finaleChainStage = 'none'
    this.endingScene = null
    this.wolfPin = null
    this.nightmareStorm = null
    this.nextNightmareStormAt = this.time.now + Phaser.Math.Between(7000, 12000)
    this.playerMoveHistory = [{ x: this.player.x, y: this.player.y, angle: this.player.angle, time: this.time.now }]
    this.lastMoveRecordAt = this.time.now
    this.pendingLevelChoices = 0
    this.awaitingLevelChoice = false
    this.levelChoices = []
    this.firing = false
    this.mobilePaused = false
    this.tutorialOpen = false
    deathBannerEl.classList.add('hidden')
    deathBannerEl.classList.remove('live')
    tutorialScreenEl.classList.add('hidden')
    endingScreenEl.classList.add('hidden')
    mobileMenuEl.classList.add('hidden')
    levelupScreenEl.classList.add('hidden')
    this.hideDeathSummary()
    this.refreshMobileSettingsUi()
    this.setMessage(`Loaded saved run from wave ${this.wave}.`)
  }

  public toggleSpeedrunMode() {
    this.runMode = this.runMode === 'standard' ? 'speedrun' : 'standard'
    this.resetRunState()
    this.setMessage(
      this.runMode === 'speedrun'
        ? 'Speedrun mode armed. Clear all waves as fast as possible.'
        : 'Standard mode armed. Hold the lane and spend salvage between waves.',
    )
  }

  public toggleDifficulty() {
    this.difficulty = this.difficulty === 'easy' ? 'normal' : this.difficulty === 'normal' ? 'hard' : this.difficulty === 'hard' ? 'nightmare' : 'easy'
    this.resetRunState()
    this.setMessage(
      this.difficulty === 'easy'
        ? 'Easy mode armed. Bigger tomato, softer enemies.'
        : this.difficulty === 'nightmare'
          ? 'Nightmare mode armed. The lane wants you dead.'
        : this.difficulty === 'hard'
          ? 'Hard mode armed. Meaner waves and less room for mistakes.'
          : 'Normal mode armed. Balanced tomato trouble.',
    )
  }

  private resetRunState() {
    this.player = {
      x: 0,
      y: 0,
      angle: 0,
      hp: this.difficulty === 'easy' ? 170 : this.difficulty === 'hard' ? 125 : this.difficulty === 'nightmare' ? 105 : 140,
      maxHp: this.difficulty === 'easy' ? 170 : this.difficulty === 'hard' ? 125 : this.difficulty === 'nightmare' ? 105 : 140,
      speed: 280,
      lastShotAt: 0,
      alive: true,
    }
    this.enemies = []
    this.projectiles = []
    this.pickups = []
    this.seedMines = []
    this.vineTraps = []
    this.particles = []
    this.tracers = []
    this.wordBursts = []
    this.deathEchoes = []
    this.bossIntro = null
    this.wave = 1
    this.salvage = 0
    this.betweenWaves = false
    this.missionOver = false
    this.pointerTurn = 0
    this.pointerPitch = 0
    this.pointerX = gameWidth * 0.5
    this.pointerY = gameHeight * 0.52
    this.firing = false
    this.currentWeapon = 'pea-shooter'
    this.unlockedWeapons = new Set<WeaponKey>(['pea-shooter', 'vine-rifle', 'seedmg'])
    this.surekinLevel = 0
    this.level = 1
    this.xp = 0
    this.nextLevelXp = 40
    this.pendingLevelChoices = 0
    this.awaitingLevelChoice = false
    this.levelChoices = []
    this.pendingWaveWeaponFinds = new Set<WeaponKey>()
    this.betweenWaveMessage = ''
    this.weaponUpgradeLevels = {}
    this.lanternSeeds = false
    this.sapScopeCharges = 0
    this.sapScopeActiveUntil = 0
    this.melonSeedCharges = 0
    this.melonArmorUntil = 0
    this.sleepySeedCharges = 0
    this.moveTouchId = null
    this.lookTouchId = null
    this.mobileMove = { x: 0, y: 0 }
    this.mobileLook = { x: 0, y: 0 }
    this.mobilePaused = false
    this.tutorialOpen = false
    this.secretBossAwakened = false
    this.crystalCurse = false
    this.ghostlyCrystalCurse = false
    this.completedEnding = null
    this.finaleChainStage = 'none'
    this.endingScene = null
    this.wolfPin = null
    this.gamepadMove = { x: 0, y: 0 }
    this.gamepadLook = { x: 0, y: 0 }
    this.gamepadFiring = false
    this.previousGamepadButtons = []
    this.nightmareStorm = null
    this.nextNightmareStormAt = this.time.now + Phaser.Math.Between(7000, 12000)
    this.playerMoveHistory = [{ x: this.player.x, y: this.player.y, angle: this.player.angle, time: this.time.now }]
    this.lastMoveRecordAt = this.time.now
    this.damageBonus = 0
    this.cooldownMultiplier = 1
    this.supportDrones = this.runMode === 'speedrun' ? 1 : this.difficulty === 'easy' ? 3 : this.difficulty === 'nightmare' ? 1 : 2
    this.supportDamage = this.runMode === 'speedrun' ? 9 : this.difficulty === 'nightmare' ? 5 : this.difficulty === 'hard' ? 6 : this.difficulty === 'easy' ? 8 : 7
    this.supportCooldownMultiplier = 1
    this.supportLastShotAt = 0
    this.armor = this.difficulty === 'easy' ? 3 : this.difficulty === 'nightmare' ? 0 : this.difficulty === 'hard' ? 1 : 2
    this.screenShake = 0
    this.damageFlash = 0
    this.damageFlashSeverity = 0
    this.whisperDarken = 0
    this.graveFlash = 0
    this.muzzleFlash = 0
    this.recoil = 0
    this.footstepBob = 0
    this.finisher = null
    this.enemySerial = 0
    this.finalRunMs = null
    this.elapsedRunMs = 0
    this.wordBurstSerial = 0
    this.runStartAt = this.time.now
    deathBannerEl.classList.add('hidden')
    deathBannerEl.classList.remove('live')
    tutorialScreenEl.classList.add('hidden')
    endingScreenEl.classList.add('hidden')
    endingAchievementEl.classList.add('hidden')
    endingStatusEl.classList.add('hidden')
    endingActionsPanelEl.classList.add('hidden')
    endingCardEl.className = 'ending-card'
    endingArtEl.className = 'ending-art'
    levelupScreenEl.classList.add('hidden')
    levelupOptionsEl.innerHTML = ''
    mobileMenuEl.classList.add('hidden')
    wordBurstsEl.innerHTML = ''
    stormWarningEl.classList.add('hidden')
    this.hideDeathSummary()
    this.refreshMobileSettingsUi()
    setStickKnob(moveStickKnobEl, 0, 0)
    setStickKnob(lookStickKnobEl, 0, 0)
    this.spawnWave(this.wave)
    this.refreshUi()
  }

  private updateTurning(delta: number) {
    const keyboardTurn = (this.cursors.right.isDown ? 1 : 0) - (this.cursors.left.isDown ? 1 : 0)
    const turnSpeed =
      this.pointerTurn * 1.9 +
      keyboardTurn * 1.15 +
      this.mobileLook.x * 1.8 * this.mobileLookSensitivity +
      this.gamepadLook.x * 2.4
    this.player.angle = wrapAngle(this.player.angle + turnSpeed * (delta / 1000))
    this.pointerPitch = Phaser.Math.Clamp(
      this.pointerPitch + (this.mobileLook.y * this.mobileLookSensitivity + this.gamepadLook.y * 1.2) * (delta / 1000) * 1.3,
      -1,
      1,
    )
  }

  private updateMovement(dt: number) {
    if (!this.player.alive) {
      return
    }

    if (this.wolfPin) {
      this.footstepBob = Phaser.Math.Linear(this.footstepBob, 0, 0.24)
      this.recordPlayerMovement(this.time.now)
      return
    }

    const forwardInput =
      (this.keys.w.isDown || this.cursors.up.isDown ? 1 : 0) -
      (this.keys.s.isDown || this.cursors.down.isDown ? 1 : 0) +
      this.mobileMove.y * this.mobileMoveSensitivity +
      this.gamepadMove.y
    const strafeInput =
      (this.keys.d.isDown ? 1 : 0) - (this.keys.a.isDown ? 1 : 0) + this.mobileMove.x * this.mobileMoveSensitivity + this.gamepadMove.x
    const moveLength = Math.hypot(forwardInput, strafeInput)

    if (moveLength === 0) {
      this.footstepBob = Phaser.Math.Linear(this.footstepBob, 0, 0.12)
      this.recordPlayerMovement(this.time.now)
      return
    }

    const normalizedForward = forwardInput / moveLength
    const normalizedStrafe = strafeInput / moveLength
    const cos = Math.cos(this.player.angle)
    const sin = Math.sin(this.player.angle)
    const speedMultiplier = this.runMode === 'speedrun' ? 1.08 : 1
    const speed = this.player.speed * speedMultiplier * dt

    this.player.x = clampWorld(this.player.x + (cos * normalizedForward - sin * normalizedStrafe) * speed)
    this.player.y = clampWorld(this.player.y + (sin * normalizedForward + cos * normalizedStrafe) * speed)
    this.footstepBob += dt * 8
    this.recordPlayerMovement(this.time.now)
  }

  private recordPlayerMovement(time: number) {
    if (time - this.lastMoveRecordAt < 120) {
      return
    }

    this.lastMoveRecordAt = time
    this.playerMoveHistory.push({
      x: this.player.x,
      y: this.player.y,
      angle: this.player.angle,
      time,
    })

    if (this.playerMoveHistory.length > 90) {
      this.playerMoveHistory.shift()
    }
  }

  private getMirrorTomatoTarget(time: number) {
    const targetTime = time - 1800

    for (let index = 0; index < this.playerMoveHistory.length; index += 1) {
      const snapshot = this.playerMoveHistory[index]
      if (snapshot.time >= targetTime) {
        return snapshot
      }
    }

    return this.playerMoveHistory[0] ?? null
  }

  private handleWeaponSwitch() {
    if (Phaser.Input.Keyboard.JustDown(this.keys.useScope)) {
      this.useSapScope()
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.useMelon)) {
      this.useMelonSeeds()
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.useSleepy)) {
      this.useSleepySeed()
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.fullscreen)) {
      void toggleFullscreen()
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.one)) {
      this.currentWeapon = 'pea-shooter'
      this.setMessage('Pea Shooter equipped.')
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.two) && this.unlockedWeapons.has('vine-rifle')) {
      this.currentWeapon = 'vine-rifle'
      this.setMessage('Vine Rifle equipped.')
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.three) && this.unlockedWeapons.has('seed-shotgun')) {
      this.currentWeapon = 'seed-shotgun'
      this.setMessage('Seed Shotgun equipped.')
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.four) && this.unlockedWeapons.has('surekin')) {
      this.currentWeapon = 'surekin'
      this.setMessage(`SUREkin equipped. Word loaded: ${this.getSurekinWord()}.`)
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.five) && this.unlockedWeapons.has('burst-bloom')) {
      this.currentWeapon = 'burst-bloom'
      this.setMessage('Burst Bloom equipped.')
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.six) && this.unlockedWeapons.has('rail-thorn')) {
      this.currentWeapon = 'rail-thorn'
      this.setMessage('Rail Thorn equipped.')
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.seven) && this.unlockedWeapons.has('bramble-smg')) {
      this.currentWeapon = 'bramble-smg'
      this.setMessage('Bramble SMG equipped.')
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.eight) && this.unlockedWeapons.has('sap-cannon')) {
      this.currentWeapon = 'sap-cannon'
      this.setMessage('Sap Cannon equipped.')
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.nine) && this.unlockedWeapons.has('vine-sniper')) {
      this.currentWeapon = 'vine-sniper'
      this.setMessage('Crystal Gun equipped.')
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.zero) && this.unlockedWeapons.has('seedmg')) {
      this.currentWeapon = 'seedmg'
      this.setMessage('SeedMG equipped.')
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.minus) && this.unlockedWeapons.has('thorn-burst')) {
      this.currentWeapon = 'thorn-burst'
      this.setMessage('Thorn Burst equipped.')
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.r) && this.unlockedWeapons.has('spore-sprayer')) {
      this.currentWeapon = 'spore-sprayer'
      this.setMessage('Spore Sprayer equipped.')
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.t) && this.unlockedWeapons.has('tomato-sword')) {
      this.currentWeapon = 'tomato-sword'
      this.setMessage('Tomato Sword equipped.')
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.leftBracket) && this.unlockedWeapons.has('seed-mine')) {
      this.currentWeapon = 'seed-mine'
      this.setMessage('Seed Mine equipped.')
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.rightBracket) && this.unlockedWeapons.has('vine-trap')) {
      this.currentWeapon = 'vine-trap'
      this.setMessage('Vine Trap equipped.')
    }
  }

  private cycleWeapon(step: number) {
    const unlocked = [
      'pea-shooter',
      'vine-rifle',
      'seed-shotgun',
      'surekin',
      'burst-bloom',
      'rail-thorn',
      'bramble-smg',
      'sap-cannon',
      'vine-sniper',
      'seedmg',
      'tomato-sword',
      'thorn-burst',
      'spore-sprayer',
      'seed-mine',
      'vine-trap',
    ].filter((weapon): weapon is WeaponKey => this.unlockedWeapons.has(weapon as WeaponKey))

    if (unlocked.length <= 1) {
      return
    }

    const currentIndex = Math.max(0, unlocked.indexOf(this.currentWeapon))
    const nextIndex = (currentIndex + step + unlocked.length) % unlocked.length
    this.currentWeapon = unlocked[nextIndex]
    this.setMessage(`${weaponStats[this.currentWeapon].label} equipped.`)
  }

  private handlePlayerFire(time: number) {
    if ((!this.firing && !this.gamepadFiring) || !this.player.alive || this.wolfPin) {
      return
    }

    const activeWeapon = weaponStats[this.currentWeapon]
    const cooldown = this.getUpgradedWeaponCooldown(this.currentWeapon) * this.cooldownMultiplier

    if (time - this.player.lastShotAt < cooldown) {
      return
    }

    this.player.lastShotAt = time
    this.muzzleFlash = Math.max(this.muzzleFlash, activeWeapon.flash)
    this.recoil = Math.min(this.recoil + activeWeapon.kick, 2.4)
    if (this.currentWeapon === 'thorn-burst' || this.currentWeapon === 'spore-sprayer' || this.currentWeapon === 'seed-mine' || this.currentWeapon === 'vine-trap') {
      this.playPlantWeaponSound(this.currentWeapon)
    } else {
      this.playWeaponSound(activeWeapon.sound)
    }

    if (this.currentWeapon === 'tomato-sword') {
      this.swingTomatoSword()
      return
    }

    if (this.currentWeapon === 'spore-sprayer') {
      this.fireSporeSprayer()
      return
    }

    if (this.currentWeapon === 'seed-mine') {
      this.placeSeedMine(time)
      return
    }

    if (this.currentWeapon === 'vine-trap') {
      this.placeVineTrap()
      return
    }

    const surekinWord = this.currentWeapon === 'surekin' ? this.getSurekinWord() : null
    const crosshair = this.getCrosshairPosition()
    const scopeTarget = this.sapScopeActiveUntil > time ? this.getAutoAimTarget(crosshair.x, crosshair.y) : null

    activeWeapon.spread.forEach((spread) => {
      const aimX = scopeTarget?.screenX ?? crosshair.x
      const aimY = scopeTarget ? (this.usesSniperDamageProfile() ? scopeTarget.headScreenY : scopeTarget.screenY) : crosshair.y
      const shotAngle = (scopeTarget?.angle ?? this.player.angle) + spread + Phaser.Math.FloatBetween(-0.015, 0.015)
      const target = this.getShotTarget(shotAngle, aimX + spread * 260, aimY, scopeTarget ? 240 : 80) ?? scopeTarget
      const baseDamage = surekinWord ? surekinWord.length : this.getUpgradedWeaponDamage(this.currentWeapon) + this.damageBonus
      const upgradedColor = this.getUpgradedWeaponColor(this.currentWeapon)
      const headshot = this.isHeadshotWeaponHit(target, aimY)
      const damage = this.getDamageAgainstEnemy(target, baseDamage, aimY)
      const startX = gameWidth * 0.5
      const startY = gameHeight - 122

      if (!target) {
        if (surekinWord) {
          this.spawnWordBurst(surekinWord, crosshair.x, crosshair.y, '#9fe3ff')
        }
        this.tracers.push({
          x1: startX,
          y1: startY,
          x2: aimX + spread * 120,
          y2: aimY,
          life: 70,
            color: upgradedColor,
            width: activeWeapon.tracerWidth,
        })
        return
      }

      this.damageEnemy(target.enemy, damage, false)
      this.spawnTomatoSplat(target.enemy, headshot ? 1.3 : 1)
      this.spawnDamageNumber(target, damage, headshot)
      this.spawnImpactParticles(
        target.enemy.x,
        target.enemy.y,
          this.currentWeapon === 'vine-sniper' ? upgradedColor : blendColor(target.enemy.color, upgradedColor, 0.32),
          target.distance > 360 ? 4 : 7,
      )
      if (headshot) {
        this.playHeadshotSound()
        this.spawnImpactParticles(target.enemy.x, target.enemy.y, 0xfff1a8, 14)
        this.spawnWordBurst('HEADSHOT', target.screenX, target.headScreenY, '#fff1a8')
      }
      if (this.lanternSeeds) {
        this.chainLanternDamage(target.enemy)
      }
      if (surekinWord) {
        this.spawnWordBurst(surekinWord, target.screenX, target.screenY, '#9fe3ff')
      }

      this.tracers.push({
        x1: startX,
        y1: startY,
        x2: target.screenX,
        y2: target.screenY,
        life: 80,
          color: upgradedColor,
          width: activeWeapon.tracerWidth + Math.max(0, 1.6 - target.distance / 500),
      })
    })
  }

  private swingTomatoSword() {
    const swordTargets = this.enemies
      .filter((enemy) => enemy.alive)
      .map((enemy) => {
        const distance = this.worldDistance(enemy)
        const angle = Math.atan2(enemy.y - this.player.y, enemy.x - this.player.x)
        const angleDiff = Math.abs(wrapAngle(angle - this.player.angle))
        return { enemy, distance, angleDiff }
      })
      .filter((entry) => entry.distance < 210 && entry.angleDiff < 0.55)
      .sort((left, right) => left.distance - right.distance)

    if (swordTargets.length === 0) {
      this.spawnWordBurst('SLICE', gameWidth * 0.5, gameHeight * 0.42, '#ff9f92')
      return
    }

    swordTargets.slice(0, 3).forEach((entry, index) => {
      const projection = this.projectWorld(entry.enemy.x, entry.enemy.y, entry.enemy.size)
      const damage = this.getUpgradedWeaponDamage('tomato-sword') + this.damageBonus - index * 6
      this.damageEnemy(entry.enemy, damage, false)
      this.spawnTomatoSplat(entry.enemy, 1.45)
      this.spawnImpactParticles(entry.enemy.x, entry.enemy.y, 0xff6f61, 10)
      if (projection) {
        this.spawnDamageNumber(
          {
            enemy: entry.enemy,
            distance: entry.distance,
            angle: 0,
            angleDiff: entry.angleDiff,
            screenX: projection.screenX,
            screenY: projection.feetY - projection.height * 0.45,
            headScreenY: projection.feetY - projection.height * 0.9,
            cursorDistance: 0,
          },
          damage,
          false,
          '#ff9f92',
        )
      }
    })

    this.screenShake = Math.max(this.screenShake, 10)
    this.spawnWordBurst('SLICE', gameWidth * 0.5, gameHeight * 0.42, '#ff9f92')
  }

  private fireSporeSprayer() {
    let sprayed = 0
    this.enemies.forEach((enemy) => {
      if (!enemy.alive) {
        return
      }

      const distance = this.worldDistance(enemy)
      if (distance > 280) {
        return
      }

      const angle = Math.atan2(enemy.y - this.player.y, enemy.x - this.player.x)
      const angleDiff = Math.abs(wrapAngle(angle - this.player.angle))
      if (angleDiff > 0.55) {
        return
      }

      this.damageEnemy(enemy, this.getUpgradedWeaponDamage('spore-sprayer') + this.damageBonus, false)
      enemy.poisonUntil = this.time.now + 2600
      enemy.poisonTickAt = this.time.now + 320
      this.spawnImpactParticles(enemy.x, enemy.y, this.getUpgradedWeaponColor('spore-sprayer'), 6)
      sprayed += 1
    })

    for (let index = 0; index < 8; index += 1) {
      const sprayAngle = this.player.angle + Phaser.Math.FloatBetween(-0.45, 0.45)
      const sprayDistance = Phaser.Math.Between(80, 220)
      this.particles.push({
        x: this.player.x + Math.cos(sprayAngle) * sprayDistance,
        y: this.player.y + Math.sin(sprayAngle) * sprayDistance,
        z: Phaser.Math.Between(10, 36),
        vx: Phaser.Math.FloatBetween(-10, 10),
        vy: Phaser.Math.FloatBetween(-10, 10),
        vz: Phaser.Math.FloatBetween(-2, 8),
        life: 320,
        maxLife: 320,
        color: Phaser.Math.Between(0, 1) === 0 ? this.getUpgradedWeaponColor('spore-sprayer') : 0xc8ef72,
        size: Phaser.Math.FloatBetween(1.4, 2.2),
      })
    }

    this.spawnWordBurst(sprayed > 0 ? 'SPORES' : 'HISS', gameWidth * 0.5, gameHeight * 0.42, '#ffe2a8')
  }

  private placeSeedMine(time: number) {
    if (this.seedMines.length >= 6) {
      this.seedMines.shift()
    }
    const placeX = clampWorld(this.player.x + Math.cos(this.player.angle) * 120)
    const placeY = clampWorld(this.player.y + Math.sin(this.player.angle) * 120)
    this.seedMines.push({ x: placeX, y: placeY, armedAt: time + 220, pulse: Math.random() * Math.PI * 2 })
    this.spawnWordBurst('MINE', gameWidth * 0.5, gameHeight * 0.44, '#f8df7a')
    this.setMessage('Seed Mine planted.')
  }

  private placeVineTrap() {
    if (this.vineTraps.length >= 5) {
      this.vineTraps.shift()
    }
    const placeX = clampWorld(this.player.x + Math.cos(this.player.angle) * 130)
    const placeY = clampWorld(this.player.y + Math.sin(this.player.angle) * 130)
    this.vineTraps.push({ x: placeX, y: placeY, life: 7000, pulse: Math.random() * Math.PI * 2 })
    this.spawnWordBurst('SNARE', gameWidth * 0.5, gameHeight * 0.44, '#9df3a8')
    this.setMessage('Vine Trap planted.')
  }

  private getWeaponUpgradeLevel(weapon: WeaponKey) {
    return this.weaponUpgradeLevels[weapon] ?? 0
  }

  private getUpgradedWeaponDamage(weapon: WeaponKey) {
    return Math.round(weaponStats[weapon].damage * (1 + this.getWeaponUpgradeLevel(weapon) * 0.16))
  }

  private getUpgradedWeaponCooldown(weapon: WeaponKey) {
    return Math.max(60, Math.round(weaponStats[weapon].cooldown * (1 - this.getWeaponUpgradeLevel(weapon) * 0.08)))
  }

  private getWeaponDisplayName(weapon: WeaponKey) {
    const baseName = weapon === 'surekin' ? `${weaponStats[weapon].label} ${this.getSurekinWord().toUpperCase()}` : weaponStats[weapon].label
    const tier = this.getWeaponUpgradeLevel(weapon)
    if (tier >= 3 && maxWeaponUpgradeNames[weapon]) {
      return `${maxWeaponUpgradeNames[weapon]} +${tier}`
    }
    return tier > 0 ? `${baseName} +${tier}` : baseName
  }

  private getUpgradedWeaponColor(weapon: WeaponKey) {
    const baseColor = weaponStats[weapon].flashColor
    const tier = this.getWeaponUpgradeLevel(weapon)
    if (tier <= 0) {
      return baseColor
    }
    const tintByWeapon: Partial<Record<WeaponKey, number>> = {
      'thorn-burst': 0xf4ffd8,
      'spore-sprayer': 0xfff1b8,
      'seed-mine': 0xf8ff9e,
      'vine-trap': 0xd9ffd8,
      'tomato-sword': 0xffd0c8,
    }
    return blendColor(baseColor, tintByWeapon[weapon] ?? 0xffffff, Math.min(0.6, tier * 0.22))
  }

  private playPlantWeaponSound(weapon: 'thorn-burst' | 'spore-sprayer' | 'seed-mine' | 'vine-trap') {
    this.ensureAudio()

    if (!this.audioContext) {
      return
    }

    const start = this.audioContext.currentTime
    const makeTone = (type: OscillatorType, frequency: number, endFrequency: number, gainValue: number, duration: number) => {
      const oscillator = this.audioContext!.createOscillator()
      const gain = this.audioContext!.createGain()
      oscillator.type = type
      oscillator.frequency.setValueAtTime(frequency, start)
      oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration)
      gain.gain.setValueAtTime(gainValue, start)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
      oscillator.connect(gain)
      gain.connect(this.audioContext!.destination)
      oscillator.start(start)
      oscillator.stop(start + duration)
    }

    if (weapon === 'thorn-burst') {
      makeTone('square', 210, 120, 0.04, 0.09)
      makeTone('triangle', 420, 240, 0.02, 0.05)
      return
    }

    if (weapon === 'spore-sprayer') {
      makeTone('triangle', 260, 150, 0.022, 0.12)
      makeTone('sine', 120, 80, 0.014, 0.16)
      return
    }

    if (weapon === 'seed-mine') {
      makeTone('triangle', 170, 110, 0.024, 0.08)
      return
    }

    makeTone('sine', 220, 140, 0.018, 0.1)
    makeTone('triangle', 140, 90, 0.012, 0.14)
  }

  private updateSupportFire(time: number) {
    const cooldown = (this.runMode === 'speedrun' ? 680 : 850) * this.supportCooldownMultiplier
    if (this.supportDrones <= 0 || time - this.supportLastShotAt < cooldown || !this.player.alive) {
      return
    }

    const target = this.enemies
      .filter((enemy) => enemy.alive && enemy.kind !== 'decoy')
      .sort((left, right) => this.worldDistance(left) - this.worldDistance(right))[0]

    if (!target) {
      return
    }

    this.supportLastShotAt = time
    this.damageEnemy(target, this.supportDamage, false)
    this.spawnImpactParticles(target.x, target.y, 0x9fd6ff, 4)
    const projection = this.projectWorld(target.x, target.y, target.size)

    if (projection) {
      this.spawnDamageNumber({
        enemy: target,
        distance: this.worldDistance(target),
        angle: 0,
        angleDiff: 0,
        screenX: projection.screenX,
        screenY: projection.feetY - projection.height * 0.45,
        headScreenY: projection.feetY - projection.height * 0.9,
        cursorDistance: 0,
      }, this.supportDamage, false, '#9fd6ff')
      this.tracers.push({
        x1: gameWidth * 0.18,
        y1: gameHeight - 160,
        x2: projection.screenX,
        y2: projection.feetY - projection.height * 0.45,
        life: 100,
        color: 0x8fdcff,
        width: 1.5,
      })
      this.tracers.push({
        x1: gameWidth * 0.82,
        y1: gameHeight - 160,
        x2: projection.screenX,
        y2: projection.feetY - projection.height * 0.45,
        life: 100,
        color: 0x8fdcff,
        width: 1.5,
      })
    }
  }

  private updateEnemies(time: number, dt: number) {
    const realMirrorBoss = this.enemies.find(
      (enemy) => enemy.alive && enemy.pattern === 'mirror' && enemy.bossCore,
    )
    const bannerHornets = this.enemies.filter((enemy) => enemy.alive && enemy.pattern === 'banner')

    this.enemies.forEach((enemy) => {
      if (!enemy.alive) {
        return
      }

      if ((enemy.poisonUntil ?? 0) > time && (enemy.poisonTickAt ?? 0) <= time) {
        enemy.poisonTickAt = time + 320
        this.damageEnemy(enemy, 3 + Math.floor(this.damageBonus * 0.2), true)
        this.spawnImpactParticles(enemy.x, enemy.y, 0xffd68a, 2)
      }

      const distance = distanceBetween(enemy.x, enemy.y, this.player.x, this.player.y)
      const angleToPlayer = Math.atan2(this.player.y - enemy.y, this.player.x - enemy.x)
      const lateralAngle = angleToPlayer + Math.PI * 0.5

      if ((enemy.sleepUntil ?? 0) > time) {
        enemy.hurtFlash = Math.max(0, enemy.hurtFlash - dt * 5)
        if (Phaser.Math.Between(1, 100) <= 2) {
          const projection = this.projectWorld(enemy.x, enemy.y, enemy.size)
          if (projection) {
            this.spawnWordBurst('ZZZ', projection.screenX, projection.feetY - projection.height * 0.92, '#d8d7ff')
          }
        }
        return
      }

      const nearBanner = bannerHornets.some(
        (hornet) => hornet !== enemy && distanceBetween(hornet.x, hornet.y, enemy.x, enemy.y) < 260,
      )
      let velocityX = 0
      let velocityY = 0
      let moveSpeed = enemy.speed * (nearBanner ? 1.18 : 1) * this.getNightmareEnemySpeedMultiplier(enemy)
      const effectiveCooldown = enemy.fireCooldown * (nearBanner ? 0.8 : 1) * this.getNightmareEnemyCooldownMultiplier(enemy)

      if ((enemy.entangledUntil ?? 0) > time) {
        moveSpeed *= 0.34
      }

      if (this.wolfPin && enemy.pattern === 'worm') {
        if (enemy.id === this.wolfPin.pinnerId) {
          enemy.x = this.player.x + Math.cos(this.player.angle + Math.PI * 0.2) * 36
          enemy.y = this.player.y + Math.sin(this.player.angle + Math.PI * 0.2) * 36
          enemy.telegraphUntil = time + 120
          return
        }

        if (enemy.id === this.wolfPin.eaterId) {
          const lungeX = this.player.x + Math.cos(angleToPlayer) * 84
          const lungeY = this.player.y + Math.sin(angleToPlayer) * 84
          enemy.x = clampWorld(Phaser.Math.Linear(enemy.x, lungeX, dt * 1.8))
          enemy.y = clampWorld(Phaser.Math.Linear(enemy.y, lungeY, dt * 1.8))
          enemy.telegraphUntil = time + 120
          return
        }
      }

      if (enemy.pattern === 'brute' && time > enemy.specialAt && distance < 560) {
        enemy.specialAt = time + 3400
        enemy.telegraphUntil = time + 750
        this.playTelegraphSound(140, 0.035, 0.22)
        enemy.dashUntil = time + 580
        this.spawnRadialBurst(enemy.x, enemy.y, 10, 260, 0xffb27e, 6, 8, enemy.id)
        this.setMessage('Rust Brute lowers its shoulder for a charge.')
      }

      if (enemy.pattern === 'harvester' && time > enemy.specialAt && distance < 430) {
        enemy.specialAt = time + 2800
        enemy.telegraphUntil = time + 620
        this.playTelegraphSound(120, 0.04, 0.2)
        enemy.dashUntil = time + 460
        this.spawnHarvesterSweep(enemy)
        this.setMessage('Harvester Prime lunges for your core.')
      }

      if (enemy.pattern === 'spore' && enemy.bossCore && time > enemy.specialAt) {
        enemy.specialAt = time + 3000
        enemy.telegraphUntil = time + 900
        this.playTelegraphSound(200, 0.032, 0.28)
        this.spawnBloomField(enemy)
        this.setMessage('Sporespike Matron seeds the lane with burst pods.')
      }

      if (enemy.pattern === 'wasp' && enemy.bossCore && time > enemy.specialAt) {
        const enragedQueen = enemy.hp <= enemy.maxHp * 0.55
        enemy.specialAt = time + (enragedQueen ? 2200 : 3000)
        enemy.telegraphUntil = time + (enragedQueen ? 920 : 720)
        this.playTelegraphSound(320, 0.03, 0.16)
        this.spawnWorkerWasps(enemy, enragedQueen ? 3 : 2)
        this.spawnWaspFan(enemy, enragedQueen ? 6 : 4, enragedQueen ? 0.34 : 0.24, enragedQueen ? 680 : 600)
        if (enragedQueen) {
          this.spawnWaspHalo(enemy)
          this.spawnWordBurst('QUEEN STORM', gameWidth * 0.5, gameHeight * 0.24, '#ffe58d')
          this.setMessage('Wasp Queen goes wild and throws a full stinger storm.')
        } else {
          this.setMessage('Wasp Queen releases a brood swarm.')
        }
      }

      if (enemy.pattern === 'worm' && enemy.bossCore && time > enemy.specialAt) {
        const partner = this.enemies.find((unit) => unit.alive && unit.pattern === 'worm' && unit.id !== enemy.id && unit.bossCore)
        const shouldPin = enemy.name === 'Twin Wolf Alpha' && partner && !this.wolfPin && distance < 190

        if (shouldPin) {
          enemy.specialAt = time + 3600
          enemy.telegraphUntil = time + 620
          partner.telegraphUntil = time + 620
          this.playTelegraphSound(110, 0.05, 0.24)
          this.setMessage('Twin Wolf Alpha leaps to pin you. Mash click, tap, or controller buttons to break free.')
          this.time.delayedCall(620, () => {
            if (
              !this.wolfPin &&
              enemy.alive &&
              partner.alive &&
              this.player.alive &&
              !this.finisher &&
              distanceBetween(enemy.x, enemy.y, this.player.x, this.player.y) < 210
            ) {
              this.startWolfPin(enemy, partner)
            }
          })
        } else {
          enemy.specialAt = time + 2600
          enemy.telegraphUntil = time + 560
          enemy.dashUntil = time + 440
          this.playTelegraphSound(150, 0.032, 0.22)
          this.setMessage(`${enemy.name} snaps into a full charge.`)
        }
      }

      if (enemy.pattern === 'banner' && time > enemy.specialAt) {
        enemy.specialAt = time + 2800
        enemy.telegraphUntil = time + 520
        this.playTelegraphSound(500, 0.02, 0.14)
        this.spawnRadialBurst(enemy.x, enemy.y, 5, 280, 0x7ef6b8, 5, 6, enemy.id)
        this.setMessage('Signal Wasp whips the swarm into a frenzy.')
      }

      if (enemy.pattern === 'mantis' && time > enemy.specialAt && distance > 300) {
        enemy.specialAt = time + 2600
        enemy.telegraphUntil = time + 880
        this.playTelegraphSound(170, 0.028, 0.24)
        this.setMessage('Rift Sniper lines up a plasma cut.')
      }

      if (enemy.pattern === 'tick' && time > enemy.specialAt) {
        enemy.specialAt = time + 2600
        enemy.telegraphUntil = time + 520
        enemy.dashUntil = time + 360
        this.playTelegraphSound(260, 0.022, 0.14)
      }

      if (enemy.pattern === 'binder' && time > enemy.specialAt && distance < 520) {
        enemy.specialAt = time + 2800
        enemy.telegraphUntil = time + 760
        this.playTelegraphSound(210, 0.024, 0.2)
        this.spawnRadialBurst(enemy.x, enemy.y, 6, 220, 0x7ddf74, 4, 6, enemy.id)
        this.setMessage('Tendril Warden lashes out with alien snares.')
      }

      if (enemy.pattern === 'rebel' && time > enemy.specialAt && distance < 620) {
        enemy.specialAt = time + 2200
        enemy.telegraphUntil = time + 520
        enemy.dashUntil = time + 320
        this.playTelegraphSound(360, 0.022, 0.12)
      }

      if (enemy.pattern === 'flitter' && time > enemy.specialAt && distance < 420) {
        enemy.specialAt = time + 2100
        enemy.telegraphUntil = time + 420
        enemy.dashUntil = time + 260
        this.playTelegraphSound(620, 0.016, 0.1)
        this.spawnRadialBurst(enemy.x, enemy.y, 4, 160, 0x9fffd8, 3, 5, enemy.id)
      }

      if (enemy.pattern === 'tank' && time > enemy.specialAt && distance < 620) {
        enemy.specialAt = time + 3200
        enemy.telegraphUntil = time + 760
        this.playTelegraphSound(120, 0.03, 0.2)
        this.spawnRadialBurst(enemy.x, enemy.y, 5, 180, 0xffc6b0, 5, 6, enemy.id)
        this.setMessage('Siege Root braces and lobs a heavy shell.')
      }

      if (enemy.pattern === 'combined' && time > enemy.specialAt) {
        enemy.specialAt = time + 2100
        enemy.telegraphUntil = time + 860
        enemy.phase = (enemy.phase ?? 0) + 1
        enemy.dashUntil = time + 340
        this.playTelegraphSound(130 + ((enemy.phase ?? 0) % 4) * 90, 0.036, 0.26)

        switch ((enemy.phase ?? 0) % 6) {
          case 0:
            this.spawnHarvesterSweep(enemy)
            this.spawnRadialBurst(enemy.x, enemy.y, 8, 260, 0xc9ef77, 6, 7, enemy.id)
            break
          case 1:
            this.spawnBloomField(enemy)
            this.spawnWorkerWasps(enemy, 2)
            break
          case 2:
            this.spawnRadialBurst(enemy.x, enemy.y, 10, 300, 0xdbe4ff, 8, 7, enemy.id)
            break
          case 3:
            this.spawnRadialBurst(enemy.x, enemy.y, 8, 340, 0xf6d6ff, 7, 7, enemy.id)
            break
          case 4:
            this.spawnRadialBurst(enemy.x, enemy.y, 6, 280, 0x7ef6b8, 5, 6, enemy.id)
            break
          default:
            this.spawnRadialBurst(enemy.x, enemy.y, 6, 220, 0x7ddf74, 4, 6, enemy.id)
            break
        }

        this.setMessage('Something impossible unfolds in the lane.')
      }

      if (enemy.pattern === 'orb' && time > enemy.specialAt) {
        enemy.specialAt = time + 2600
        enemy.telegraphUntil = time + 780
        this.playTelegraphSound(240, 0.026, 0.2)
        this.spawnRadialBurst(enemy.x, enemy.y, 6, 260, 0x9fe3ff, 7, 7, enemy.id)
        this.setMessage('Star Seeder blooms into a crystal burst.')
      }

      if (enemy.pattern === 'ghost' && enemy.bossCore && time > enemy.specialAt) {
        if (enemy.name === 'Shadow Phantom') {
          this.setMessage('Shadow Phantom devours you from the dark.')
          this.damagePlayer(999, enemy)
          return
        }
        if (enemy.name === 'Ultimate Reaper') {
          enemy.phase = (enemy.phase ?? 0) + 1
          enemy.specialAt = time + 2100
          enemy.telegraphUntil = time + 1100
          enemy.dashUntil = time + 340
          this.playTelegraphSound(70 + ((enemy.phase ?? 0) % 5) * 40, 0.05, 0.34)
          this.spawnRadialBurst(enemy.x, enemy.y, 10, 360, 0xffdf82, 0, 8, enemy.id)
          if ((enemy.phase ?? 0) % 3 === 0) {
            this.spawnHarvesterSweep(enemy)
          }
          if ((enemy.phase ?? 0) % 2 === 0) {
            this.spawnBloomField(enemy)
          }
          this.spawnGhostCrystalDemon(enemy)
          this.spawnWordBurst('MOON EYE', gameWidth * 0.5, gameHeight * 0.22, '#ffe28d')
          this.setMessage('Ultimate Reaper twists every old boss move into one nightmare attack.')
          return
        }
        if (enemy.name === 'Bronze Reaper') {
          enemy.phase = (enemy.phase ?? 0) + 1
          enemy.specialAt = time + 1800
          enemy.telegraphUntil = time + 760
          enemy.dashUntil = time + 260
          this.playTelegraphSound(180, 0.03, 0.18)
          this.spawnRadialBurst(enemy.x, enemy.y, 7, 240, 0xffb06f, 4, 7, enemy.id)
          this.spawnBronzeScrapBurst(enemy)
          this.setMessage('Bronze Reaper blasts hot scrap in a rough cone.')
          return
        }
        if (enemy.name === 'Iron Reaper') {
          enemy.phase = (enemy.phase ?? 0) + 1
          enemy.specialAt = time + 2400
          enemy.telegraphUntil = time + 900
          this.playTelegraphSound(100, 0.04, 0.22)
          this.spawnRadialBurst(enemy.x, enemy.y, 8, 280, 0xdbe4ff, 8, 7, enemy.id)
          this.spawnIronGraveRain(enemy)
          this.setMessage('Iron Reaper calls steel rain down around you.')
          return
        }
        if (enemy.name === 'Gold Reaper') {
          enemy.phase = (enemy.phase ?? 0) + 1
          enemy.specialAt = time + 2000
          enemy.telegraphUntil = time + 860
          this.playTelegraphSound(260, 0.035, 0.24)
          this.spawnRadialBurst(enemy.x, enemy.y, 10, 300, 0xffefad, 8, 8, enemy.id)
          this.spawnGoldSolarWheel(enemy)
          this.spawnWordBurst('GOLD SUN', gameWidth * 0.5, gameHeight * 0.24, '#fff0a8')
          this.setMessage('Gold Reaper throws a shining wheel of shots across the lane.')
          return
        }
        enemy.specialAt = time + 3200
        enemy.telegraphUntil = time + 980
        this.playTelegraphSound(100, 0.04, 0.3)
        this.spawnRadialBurst(enemy.x, enemy.y, 8, 300, 0xdbe4ff, 8, 7, enemy.id)
        if (this.secretBossAwakened) {
          this.spawnGhostCrystalDemon(enemy)
        }
        this.setMessage('Iron Reaper bends the lane and calls the steel down.')
      }

      if (enemy.pattern === 'mirror' && enemy.bossCore && time > enemy.specialAt) {
        if (enemy.name === 'Mirror Tomato') {
          this.spawnImpactParticles(enemy.x, enemy.y, 0xd43d31, 12)
          this.spawnImpactParticles(enemy.x, enemy.y, 0x5a3a2a, 14)
          this.spawnImpactParticles(enemy.x, enemy.y, 0xc8c0ba, 10)
          this.spawnRadialBurst(enemy.x, enemy.y, 8, 140, 0x4a3326, 3, 7, enemy.id)
          this.spawnRadialBurst(enemy.x, enemy.y, 6, 180, 0x8f1e1e, 3, 6, enemy.id)
          this.graveFlash = 1
          this.setMessage('YOURSELF bursts out of the grave and the fight begins.')
        }
        enemy.specialAt = time + 2600
        enemy.telegraphUntil = time + 680
        this.playTelegraphSound(260, 0.028, 0.22)
        const decoys = this.enemies.filter((unit) => unit.alive && unit.pattern === 'mirror' && unit.kind === 'decoy')
        const decoy = Phaser.Utils.Array.GetRandom(decoys)

        if (decoy) {
          const savedX = enemy.x
          const savedY = enemy.y
          enemy.x = decoy.x
          enemy.y = decoy.y
          decoy.x = savedX
          decoy.y = savedY
          this.spawnImpactParticles(enemy.x, enemy.y, 0xf6d6ff, 10)
          this.spawnImpactParticles(decoy.x, decoy.y, 0xd69bff, 10)
          this.spawnRadialBurst(enemy.x, enemy.y, 7, 320, 0xf6d6ff, 7, 7, enemy.id)
          this.setMessage(enemy.name === 'Mirror Tomato' ? 'YOURSELF repeats your path and slips into a new spot.' : 'Prism Bloom slips between reflections.')
        }
      }

      if (enemy.name === 'Mirror Tomato' && this.difficulty === 'nightmare' && time > enemy.specialAt && distance < 260) {
        enemy.specialAt = time + 2200
        enemy.telegraphUntil = time + 520
        enemy.dashUntil = time + 320
        this.playTelegraphSound(150, 0.038, 0.18)
        this.setMessage('YOURSELF raises a dripping tomato blade.')
      }

      if (enemy.pattern === 'mirror' && enemy.kind === 'decoy' && realMirrorBoss) {
        const orbitRadius = 180 + Number(enemy.id.slice(-1)) * 22
        const orbitAngle = time * 0.0012 + enemy.bobOffset * 2.8
        enemy.x = realMirrorBoss.x + Math.cos(orbitAngle) * orbitRadius
        enemy.y = realMirrorBoss.y + Math.sin(orbitAngle) * orbitRadius * 0.65
      } else {
        if (enemy.name === 'Shadow Phantom') {
          const timeLeft = enemy.specialAt - time
          if ((enemy.phase ?? 0) === 0 && timeLeft <= 6500) {
            enemy.phase = 1
            this.setMessage('A Shadow Phantom slips through the shadows. Kill it before it devours you.')
            this.spawnWordBurst('HUNT', gameWidth * 0.5, gameHeight * 0.28, '#dce7ff')
          } else if ((enemy.phase ?? 0) === 1 && timeLeft <= 3200) {
            enemy.phase = 2
            enemy.telegraphUntil = time + 900
            this.setMessage('Shadow Phantom opens a hungry shadow mouth. Time is almost up.')
            this.spawnWordBurst('HURRY', gameWidth * 0.5, gameHeight * 0.24, '#f7fbff')
          }
          if (Phaser.Math.Between(1, 100) <= 18) {
            this.particles.push({
              x: enemy.x + Phaser.Math.FloatBetween(-18, 18),
              y: enemy.y + Phaser.Math.FloatBetween(-18, 18),
              z: Phaser.Math.Between(2, 18),
              vx: Phaser.Math.FloatBetween(-8, 8),
              vy: Phaser.Math.FloatBetween(-8, 8),
              vz: Phaser.Math.FloatBetween(-4, 8),
              life: Phaser.Math.Between(220, 360),
              maxLife: 360,
              color: Phaser.Math.Between(0, 1) === 0 ? 0x090b10 : 0x1f2634,
              size: Phaser.Math.FloatBetween(1.2, 2.2),
            })
          }
        }

        if (enemy.pattern === 'mirror' && enemy.bossCore && enemy.name === 'Mirror Tomato') {
          if (time < enemy.specialAt) {
            if (Phaser.Math.Between(1, 100) <= 18) {
              this.particles.push({
                x: enemy.x + Phaser.Math.FloatBetween(-24, 24),
                y: enemy.y + Phaser.Math.FloatBetween(-10, 10),
                z: 0,
                vx: Phaser.Math.FloatBetween(-12, 12),
                vy: Phaser.Math.FloatBetween(-8, 8),
                vz: Phaser.Math.FloatBetween(8, 20),
                life: Phaser.Math.Between(180, 300),
                maxLife: 300,
                color: Phaser.Math.Between(0, 1) === 0 ? 0x6a5247 : 0xbcb3ad,
                size: Phaser.Math.FloatBetween(1.2, 2.2),
              })
            }
            if (Phaser.Math.Between(1, 100) <= 10) {
              this.screenShake = Math.max(this.screenShake, 7)
            }
          }
          const mirrorTarget = this.getMirrorTomatoTarget(time)
          if (mirrorTarget) {
            enemy.x = clampWorld(Phaser.Math.Linear(enemy.x, mirrorTarget.x, dt * 1.4))
            enemy.y = clampWorld(Phaser.Math.Linear(enemy.y, mirrorTarget.y, dt * 1.4))
          }
          if (enemy.dashUntil > time) {
            const swordAngle = angleToPlayer + Math.sin(time * 0.04) * 0.14
            enemy.x = clampWorld(enemy.x + Math.cos(swordAngle) * moveSpeed * 0.95)
            enemy.y = clampWorld(enemy.y + Math.sin(swordAngle) * moveSpeed * 0.95)
            if (Phaser.Math.Between(1, 100) <= 26) {
              this.particles.push({
                x: enemy.x + Math.cos(swordAngle) * 32,
                y: enemy.y + Math.sin(swordAngle) * 32,
                z: Phaser.Math.Between(2, 14),
                vx: Phaser.Math.FloatBetween(-14, 14),
                vy: Phaser.Math.FloatBetween(-14, 14),
                vz: Phaser.Math.FloatBetween(-8, 16),
                life: Phaser.Math.Between(220, 360),
                maxLife: 360,
                color: Phaser.Math.Between(0, 1) === 0 ? 0xd43d31 : 0xff8d74,
                size: Phaser.Math.FloatBetween(1, 1.8),
              })
            }
          }
          if (distance < 220 && time > enemy.telegraphUntil) {
            enemy.telegraphUntil = time + 1100
            const whispers = ['I saw that.', 'You already did this.', 'I can do that too.', 'Run again.', 'I remember.']
            this.spawnWordBurst(Phaser.Utils.Array.GetRandom(whispers), gameWidth * 0.5, gameHeight * 0.38, '#ff8ea1')
            this.whisperDarken = Math.max(this.whisperDarken, this.difficulty === 'nightmare' ? 0.58 : 0.34)
          }
          if (Phaser.Math.Between(1, 100) <= 20) {
            this.particles.push({
              x: enemy.x + Phaser.Math.FloatBetween(-16, 16),
              y: enemy.y + Phaser.Math.FloatBetween(-12, 12),
              z: 0,
              vx: Phaser.Math.FloatBetween(-10, 10),
              vy: Phaser.Math.FloatBetween(-8, 8),
              vz: 0,
              life: Phaser.Math.Between(260, 420),
              maxLife: 420,
              color: Phaser.Math.Between(0, 1) === 0 ? 0x4a1216 : 0x6a2419,
              size: Phaser.Math.FloatBetween(1.1, 1.9),
            })
          }
          if (distance > 70 && time > (enemy.moveSoundAt ?? 0)) {
            enemy.moveSoundAt = time + (enemy.dashUntil > time ? 150 : 230)
            this.playSploshSound(enemy.dashUntil > time ? 0.022 : 0.014)
          }
        }

        if (enemy.dashUntil > time) {
          moveSpeed *= enemy.pattern === 'harvester' ? 2.5 : enemy.pattern === 'combined' ? 2.7 : enemy.pattern === 'worm' ? 3 : 2.1
        }

        if (distance > enemy.preferredRange) {
          velocityX += Math.cos(angleToPlayer) * moveSpeed
          velocityY += Math.sin(angleToPlayer) * moveSpeed
        } else if (distance < enemy.preferredRange * 0.6) {
          velocityX -= Math.cos(angleToPlayer) * moveSpeed * 0.65
          velocityY -= Math.sin(angleToPlayer) * moveSpeed * 0.65
        }

        if (enemy.pattern !== 'brute' && enemy.pattern !== 'shield' && enemy.pattern !== 'worm') {
          const strafeDirection = Math.sin(time * 0.0012 + enemy.bobOffset) > 0 ? 1 : -1
          velocityX += Math.cos(lateralAngle) * moveSpeed * 0.38 * strafeDirection
          velocityY += Math.sin(lateralAngle) * moveSpeed * 0.38 * strafeDirection
        }

        if (enemy.pattern === 'banner') {
          velocityX += Math.cos(lateralAngle) * moveSpeed * 0.7
          velocityY += Math.sin(lateralAngle) * moveSpeed * 0.7
        }

        if (enemy.pattern === 'tick') {
          velocityX += Math.cos(angleToPlayer) * moveSpeed * 0.55
          velocityY += Math.sin(angleToPlayer) * moveSpeed * 0.55
        }

        if (enemy.pattern === 'flitter') {
          const flutter = Math.sin(time * 0.006 + enemy.bobOffset * 18)
          velocityX += Math.cos(lateralAngle) * moveSpeed * 0.85 * flutter
          velocityY += Math.sin(lateralAngle) * moveSpeed * 0.85 * flutter
        }

        if (enemy.pattern === 'tank') {
          velocityX *= 0.78
          velocityY *= 0.78
        }

        if (enemy.pattern === 'rebel') {
          const strafeDirection = Math.sin(time * 0.0016 + enemy.bobOffset * 12) > 0 ? 1 : -1
          velocityX += Math.cos(lateralAngle) * moveSpeed * 0.9 * strafeDirection
          velocityY += Math.sin(lateralAngle) * moveSpeed * 0.9 * strafeDirection
          if (distance < enemy.preferredRange * 0.85) {
            velocityX -= Math.cos(angleToPlayer) * moveSpeed * 0.95
            velocityY -= Math.sin(angleToPlayer) * moveSpeed * 0.95
          }
        }

        if (enemy.pattern === 'combined') {
          const weave = Math.sin(time * 0.0022 + enemy.bobOffset * 9)
          velocityX += Math.cos(lateralAngle) * moveSpeed * 0.58 * weave
          velocityY += Math.sin(lateralAngle) * moveSpeed * 0.58 * weave
        }

        if (enemy.pattern === 'worm') {
          const packDrift = enemy.name.endsWith('Alpha') ? 1 : -1
          velocityX += Math.cos(lateralAngle) * moveSpeed * 0.16 * packDrift
          velocityY += Math.sin(lateralAngle) * moveSpeed * 0.16 * packDrift
        }

        enemy.x = clampWorld(enemy.x + velocityX * dt)
        enemy.y = clampWorld(enemy.y + velocityY * dt)
      }

      if (distance < 82 && time - enemy.lastContactAt > 540 && (!this.wolfPin || enemy.pattern !== 'worm')) {
        enemy.lastContactAt = time
        const contactDamage = enemy.name === 'Mirror Tomato' && this.difficulty === 'nightmare' && enemy.dashUntil > time
          ? enemy.damage + 8
          : enemy.pattern === 'harvester'
            ? enemy.damage + 4
            : enemy.pattern === 'tick'
              ? enemy.damage + 5
              : enemy.damage
        this.damagePlayer(this.getEnemyAttackDamage(enemy, contactDamage), enemy)
        this.damageFlash = 1
        this.screenShake = Math.max(this.screenShake, enemy.pattern === 'harvester' ? 18 : enemy.pattern === 'tick' ? 16 : 12)
        this.spawnImpactParticles(this.player.x + Math.cos(this.player.angle) * 40, this.player.y + Math.sin(this.player.angle) * 40, 0xff9a8b, 8)
      }

      if (time - enemy.lastShotAt >= effectiveCooldown) {
        const canFire = distance < enemy.preferredRange * 1.35 && Math.abs(wrapAngle(angleToPlayer - this.player.angle)) < Math.PI * 0.8

        if (canFire) {
          enemy.lastShotAt = time
          this.fireEnemyPattern(enemy)
        }
      }

      enemy.hurtFlash = Math.max(0, enemy.hurtFlash - dt * 5)
    })
  }

  private fireEnemyPattern(enemy: EnemyUnit) {
    if (enemy.name === 'Mirror Tomato') {
      this.fireMirrorTomatoWeapon(enemy)
      return
    }

    const attackDamage = (amount = enemy.damage) => this.getEnemyAttackDamage(enemy, amount)

    switch (enemy.pattern) {
      case 'mirror': {
        ;[-0.18, -0.08, 0, 0.08, 0.18].forEach((spread) => {
          this.spawnProjectile(enemy, enemy.kind === 'decoy' ? 0 : attackDamage(), enemy.accentColor, 420, spread)
        })
        this.playHitSound(320, enemy.kind === 'decoy' ? 0.01 : 0.02)
        break
      }
      case 'brute': {
        ;[-0.2, -0.08, 0.08, 0.2].forEach((spread) => {
          this.spawnProjectile(enemy, attackDamage(), 0xffb27e, 520, spread, 10)
        })
        this.playHitSound(220, 0.028)
        break
      }
      case 'harvester': {
        ;[-0.18, -0.06, 0.06, 0.18].forEach((spread) => {
          this.spawnProjectile(enemy, attackDamage(), 0x9fd46b, 510, spread, 10)
        })
        this.playHitSound(190, 0.03)
        break
      }
      case 'spore': {
        this.spawnProjectile(enemy, attackDamage(), 0xffd27e, 280, 0, 12, {
          burstCount: enemy.hp < enemy.maxHp * 0.5 ? 12 : 8,
          burstSpeed: 360,
          burstDamage: attackDamage(6),
        })
        ;[-0.2, 0.2].forEach((spread) => {
          this.spawnProjectile(enemy, attackDamage(8), 0xfff2a6, 390, spread, 7)
        })
        this.playHitSound(280, 0.02)
        break
      }
      case 'wasp': {
        if (enemy.kind === 'boss') {
          const enragedQueen = enemy.hp <= enemy.maxHp * 0.55
          this.spawnWaspFan(enemy, enragedQueen ? 6 : 4, enragedQueen ? 0.34 : 0.22, enragedQueen ? 620 : 560, enragedQueen ? attackDamage(enemy.damage + 1) : attackDamage(), 9)
          if (enragedQueen) {
            this.spawnProjectile(enemy, attackDamage(enemy.damage + 3), 0xfff0a8, 320, 0, 11, {
              burstCount: 6,
              burstSpeed: 300,
              burstDamage: attackDamage(6),
            })
          }
        } else {
          this.spawnWaspFan(enemy, 4, 0.22, 560, attackDamage(), 6)
        }
        this.playHitSound(640, enemy.kind === 'boss' ? 0.02 : 0.012)
        break
      }
      case 'shield': {
        this.spawnProjectile(enemy, attackDamage(), 0x9fd6ff, 430, 0, 9)
        this.playHitSound(240, 0.016)
        break
      }
      case 'banner': {
        ;[-0.14, 0.14].forEach((spread) => {
          this.spawnProjectile(enemy, attackDamage(), 0x7ef6b8, 500, spread, 6)
        })
        this.playHitSound(540, 0.012)
        break
      }
      case 'mantis': {
        this.spawnProjectile(enemy, attackDamage(), 0xb7ff8a, 760, 0, 5)
        this.playHitSound(180, 0.03)
        break
      }
      case 'ghost': {
        if (enemy.name === 'Ultimate Reaper') {
          ;[-0.22, -0.1, 0, 0.1, 0.22].forEach((spread) => {
            this.spawnProjectile(enemy, attackDamage(enemy.damage + 1), 0xffdf82, 620, spread, 8)
          })
          ;[-0.18, -0.08, 0.08, 0.18].forEach((spread) => {
            this.spawnProjectile(enemy, attackDamage(enemy.damage - 2), 0xdbe4ff, 560, spread, 7)
          })
          this.spawnProjectile(enemy, attackDamage(enemy.damage + 6), 0xff8f6e, 320, 0, 14, {
            burstCount: 8,
            burstSpeed: 340,
            burstDamage: attackDamage(8),
          })
          this.fireMirrorTomatoWeapon(enemy)
          this.playHitSound(120, 0.034)
          break
        }

        if (enemy.name === 'Bronze Reaper') {
          ;[-0.28, -0.12, 0.12, 0.28].forEach((spread) => {
            this.spawnProjectile(enemy, attackDamage(), 0xffb06f, 540, spread, 9)
          })
          this.playHitSound(170, 0.03)
          break
        }

        if (enemy.name === 'Iron Reaper') {
          ;[-0.1, 0, 0.1].forEach((spread) => {
            this.spawnProjectile(enemy, attackDamage(enemy.damage + 1), 0xdbe4ff, 620, spread, 7)
          })
          this.spawnProjectile(enemy, attackDamage(enemy.damage - 1), 0x93a6be, 320, 0, 12, {
            burstCount: 4,
            burstSpeed: 260,
            burstDamage: attackDamage(5),
          })
          this.playHitSound(120, 0.028)
          break
        }

        if (enemy.name === 'Gold Reaper') {
          ;[-0.2, -0.06, 0.06, 0.2].forEach((spread) => {
            this.spawnProjectile(enemy, attackDamage(enemy.damage), 0xffefad, 600, spread, 7)
          })
          this.spawnProjectile(enemy, attackDamage(enemy.damage + 3), 0xffd27e, 820, 0, 5)
          this.playHitSound(240, 0.03)
          break
        }

        ;[-0.16, 0, 0.16].forEach((spread) => {
          this.spawnProjectile(enemy, attackDamage(), 0xdbe4ff, 460, spread, 8)
        })
        this.playHitSound(130, 0.026)
        break
      }
      case 'tick': {
        this.spawnProjectile(enemy, attackDamage(), 0xffb86c, 520, 0, 6)
        this.playHitSound(480, 0.012)
        break
      }
      case 'slug': {
        this.spawnProjectile(enemy, attackDamage(), 0xa1ff8f, 240, 0, 10, {
          burstCount: 5,
          burstSpeed: 240,
          burstDamage: attackDamage(5),
        })
        this.playHitSound(220, 0.016)
        break
      }
      case 'binder': {
        ;[-0.08, 0.08].forEach((spread) => {
          this.spawnProjectile(enemy, attackDamage(), 0x7ddf74, 420, spread, 7)
        })
        this.playHitSound(300, 0.014)
        break
      }
      case 'rebel': {
        ;[-0.05, 0.05].forEach((spread) => {
          this.spawnProjectile(enemy, attackDamage(), 0xffdfb6, 640, spread, 5)
        })
        this.spawnProjectile(enemy, attackDamage(enemy.damage + 2), 0xfff6e9, 820, 0, 4)
        this.playHitSound(390, 0.018)
        break
      }
      case 'combined': {
        ;[-0.22, -0.1, 0, 0.1, 0.22].forEach((spread) => {
          this.spawnProjectile(enemy, attackDamage(), enemy.accentColor, 540, spread, 7)
        })
        ;[-0.04, 0.04].forEach((spread) => {
          this.spawnProjectile(enemy, attackDamage(enemy.damage - 4), 0xffdfb6, 720, spread, 5)
        })
        this.spawnProjectile(enemy, attackDamage(enemy.damage + 4), 0xb7ff8a, 860, 0, 5)
        this.spawnProjectile(enemy, attackDamage(10), 0xffd27e, 300, 0, 12, {
          burstCount: 6,
          burstSpeed: 320,
          burstDamage: attackDamage(6),
        })
        this.playHitSound(250, 0.03)
        break
      }
      case 'orb': {
        ;[-0.22, 0, 0.22].forEach((spread) => {
          this.spawnProjectile(enemy, attackDamage(), 0x9fe3ff, 460, spread, 7)
        })
        this.playHitSound(300, 0.016)
        break
      }
      case 'worm': {
        break
      }
      case 'flitter': {
        ;[-0.18, 0, 0.18].forEach((spread) => {
          this.spawnProjectile(enemy, attackDamage(), 0x9fffd8, 520, spread, 4)
        })
        this.playHitSound(720, 0.012)
        break
      }
      case 'tank': {
        this.spawnProjectile(enemy, attackDamage(enemy.damage + 4), 0xffc6b0, 300, 0, 14, {
          burstCount: 6,
          burstSpeed: 260,
          burstDamage: attackDamage(6),
        })
        this.playHitSound(150, 0.03)
        break
      }
      default: {
        this.spawnProjectile(enemy, attackDamage(), 0xff9e7a, 430)
        this.playHitSound(420, 0.016)
      }
    }
  }

  private fireMirrorTomatoWeapon(enemy: EnemyUnit) {
    if (this.difficulty === 'nightmare') {
      enemy.dashUntil = Math.max(enemy.dashUntil, this.time.now + 340)
      enemy.telegraphUntil = Math.max(enemy.telegraphUntil, this.time.now + 320)
      this.spawnRadialBurst(enemy.x, enemy.y, 6, 180, 0xff8d74, 4, 6, enemy.id)
      this.spawnWordBurst('SLICE', gameWidth * 0.5, gameHeight * 0.3, '#ff9f92')
      this.playHitSound(180, 0.03)
      this.setMessage('YOURSELF swings its tomato sword.')
      return
    }

    const copiedWeapon = weaponStats[this.currentWeapon]
    const copiedDamage = Math.max(enemy.damage, Math.round(copiedWeapon.damage * 0.82))
    const copiedColor = blendColor(copiedWeapon.flashColor, 0x5a0b12, 0.35)
    const copiedSpeed = this.currentWeapon === 'rail-thorn' || this.currentWeapon === 'vine-sniper' ? 860 : this.currentWeapon === 'seed-shotgun' ? 520 : 620

    copiedWeapon.spread.forEach((spread) => {
      this.spawnProjectile(enemy, this.getEnemyAttackDamage(enemy, copiedDamage), copiedColor, copiedSpeed, spread, Math.max(4, copiedWeapon.tracerWidth * 2.4))
    })

    if (this.currentWeapon === 'burst-bloom' || this.currentWeapon === 'sap-cannon') {
      this.spawnProjectile(enemy, this.getEnemyAttackDamage(enemy, Math.max(6, copiedDamage - 2)), copiedColor, 320, 0, 12, {
        burstCount: this.currentWeapon === 'sap-cannon' ? 7 : 5,
        burstSpeed: this.currentWeapon === 'sap-cannon' ? 320 : 260,
        burstDamage: this.getEnemyAttackDamage(enemy, this.currentWeapon === 'sap-cannon' ? 8 : 5),
      })
    }

    if (this.currentWeapon === 'surekin') {
      this.spawnWordBurst('MIRROR', gameWidth * 0.5, gameHeight * 0.32, '#ff8ea1')
    }

    this.playHitSound(copiedWeapon.sound.frequency * 0.7, Math.min(0.03, copiedWeapon.sound.gain * 0.8))
    this.setMessage(`YOURSELF copies your ${copiedWeapon.label}.`)
  }

  private spawnProjectile(
    enemy: EnemyUnit,
    damage: number,
    color: number,
    speed: number,
    spread = 0,
    radius = 8,
    burst?: { burstCount: number; burstSpeed: number; burstDamage: number },
  ) {
    if (this.projectiles.length >= maxActiveProjectiles) {
      return
    }

    const angle = Math.atan2(this.player.y - enemy.y, this.player.x - enemy.x) + spread
    this.projectiles.push({
      x: enemy.x,
      y: enemy.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: burst ? 1600 : 2200,
      damage,
      team: 'enemy',
      color,
      radius,
      burstCount: burst?.burstCount,
      burstSpeed: burst?.burstSpeed,
      burstDamage: burst?.burstDamage,
      ownerId: enemy.id,
    })
  }

  private spawnProjectileAt(
    x: number,
    y: number,
    targetX: number,
    targetY: number,
    damage: number,
    color: number,
    speed: number,
    radius: number,
    ownerId?: string,
    burst?: { burstCount: number; burstSpeed: number; burstDamage: number },
  ) {
    if (this.projectiles.length >= maxActiveProjectiles) {
      return
    }

    const angle = Math.atan2(targetY - y, targetX - x)
    this.projectiles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: burst ? 1500 : 2200,
      damage,
      team: 'enemy',
      color,
      radius,
      burstCount: burst?.burstCount,
      burstSpeed: burst?.burstSpeed,
      burstDamage: burst?.burstDamage,
      ownerId,
    })
  }

  private spawnRadialBurst(
    x: number,
    y: number,
    count: number,
    speed: number,
    color: number,
    damage: number,
    radius: number,
    ownerId?: string,
  ) {
    const allowed = Math.min(count, Math.max(0, maxActiveProjectiles - this.projectiles.length))
    for (let index = 0; index < allowed; index += 1) {
      const angle = (Math.PI * 2 * index) / Math.max(1, allowed)
      this.projectiles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1100,
        damage,
        team: 'enemy',
        color,
        radius,
        ownerId,
      })
    }
  }

  private spawnHarvesterSweep(enemy: EnemyUnit) {
    const angle = Math.atan2(this.player.y - enemy.y, this.player.x - enemy.x)
    const normalX = Math.cos(angle + Math.PI * 0.5)
    const normalY = Math.sin(angle + Math.PI * 0.5)
    for (let index = -3; index <= 3; index += 1) {
      const offset = index * 70
      const startX = enemy.x + normalX * offset
      const startY = enemy.y + normalY * offset
      this.spawnProjectileAt(startX, startY, this.player.x, this.player.y, 10, 0xc9ef77, 560, 8, enemy.id)
    }
  }

  private spawnBloomField(enemy: EnemyUnit) {
    for (let index = 0; index < 2; index += 1) {
      const angle = this.player.angle + Phaser.Math.FloatBetween(-1.1, 1.1)
      const distance = Phaser.Math.Between(180, 420)
      const targetX = this.player.x + Math.cos(angle) * distance
      const targetY = this.player.y + Math.sin(angle) * distance
        this.spawnProjectileAt(enemy.x, enemy.y, targetX, targetY, 0, 0xffd27e, 290, 12, enemy.id, {
        burstCount: 6,
        burstSpeed: 320,
        burstDamage: 6,
      })
    }
  }

  private spawnBronzeScrapBurst(enemy: EnemyUnit) {
    ;[-0.34, -0.18, 0, 0.18, 0.34].forEach((spread) => {
      this.spawnProjectile(enemy, this.getEnemyAttackDamage(enemy, enemy.damage), 0xffb06f, 500, spread, 9)
    })
    this.spawnProjectile(enemy, this.getEnemyAttackDamage(enemy, enemy.damage + 3), 0x8a4f2b, 320, 0, 13, {
      burstCount: 5,
      burstSpeed: 280,
      burstDamage: this.getEnemyAttackDamage(enemy, 6),
    })
  }

  private spawnIronGraveRain(enemy: EnemyUnit) {
    for (let index = -2; index <= 2; index += 1) {
      const offset = index * 90
      const targetX = this.player.x + offset
      const targetY = this.player.y - Phaser.Math.Between(40, 120)
      this.spawnProjectileAt(enemy.x + offset * 0.2, enemy.y, targetX, targetY, this.getEnemyAttackDamage(enemy, enemy.damage + 1), 0xdbe4ff, 540, 8, enemy.id)
    }
  }

  private spawnGoldSolarWheel(enemy: EnemyUnit) {
    for (let index = 0; index < 8; index += 1) {
      const angle = (Math.PI * 2 * index) / 8
      const targetX = enemy.x + Math.cos(angle) * 420
      const targetY = enemy.y + Math.sin(angle) * 420
      this.spawnProjectileAt(enemy.x, enemy.y, targetX, targetY, this.getEnemyAttackDamage(enemy, enemy.damage), 0xffea86, 520, 7, enemy.id)
    }
  }

  private spawnWorkerWasps(source: EnemyUnit, count: number) {
    const allowed = Math.min(count, Math.max(0, maxActiveEnemies - this.enemies.filter((enemy) => enemy.alive).length))
    for (let index = 0; index < allowed; index += 1) {
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2)
      const radius = Phaser.Math.Between(90, 180)
      this.enemies.push({
        id: `enemy-${this.enemySerial++}`,
        kind: 'grunt',
        pattern: 'wasp',
        name: 'Brood Wasp',
        x: source.x + Math.cos(angle) * radius,
        y: source.y + Math.sin(angle) * radius,
        hp: 22,
        maxHp: 22,
        speed: this.runMode === 'speedrun' ? 176 : 156,
        preferredRange: 180,
        fireCooldown: this.runMode === 'speedrun' ? 540 : 640,
        damage: 9,
        bounty: 6,
        color: 0xffd65c,
        accentColor: 0x2f220d,
        size: 0.72,
        alive: true,
        lastShotAt: 0,
        lastContactAt: 0,
        specialAt: 0,
        dashUntil: 0,
        telegraphUntil: this.time.now + 420,
        hurtFlash: 0,
        bobOffset: Math.random(),
        bossCore: false,
        finisher: 'stung',
      })
    }
  }

  private spawnWaspFan(enemy: EnemyUnit, count = 4, spreadWidth = 0.24, speed = 600, damage = 10, radius = 7) {
    const spreadAngles = count <= 1
      ? [0]
      : Array.from({ length: count }, (_, index) => Phaser.Math.Linear(-spreadWidth, spreadWidth, index / (count - 1)))

    spreadAngles.forEach((spread) => {
      this.spawnProjectile(enemy, damage, 0xffe27e, speed, spread, radius)
    })
  }

  private spawnWaspHalo(enemy: EnemyUnit) {
    const burstCount = this.lowGraphics ? 6 : 10
    for (let index = 0; index < burstCount; index += 1) {
      const angle = (Math.PI * 2 * index) / burstCount
      const orbitX = enemy.x + Math.cos(angle) * 48
      const orbitY = enemy.y + Math.sin(angle) * 48
      const targetX = this.player.x + Math.cos(angle) * 70
      const targetY = this.player.y + Math.sin(angle) * 70
      this.spawnProjectileAt(orbitX, orbitY, targetX, targetY, this.getEnemyAttackDamage(enemy, 8), 0xffde70, 420, 6, enemy.id)
    }
  }

  private updateProjectiles(delta: number) {
    const dt = delta / 1000
    const survivors: Projectile[] = []

    this.projectiles.forEach((projectile) => {
      projectile.x += projectile.vx * dt
      projectile.y += projectile.vy * dt
      projectile.life -= delta

      const distance = distanceBetween(projectile.x, projectile.y, this.player.x, this.player.y)
      if (distance < 26 + projectile.radius * 0.3 && this.player.alive) {
        const owner = projectile.ownerId ? this.enemies.find((enemy) => enemy.id === projectile.ownerId) : undefined
        if (projectile.damage > 0) {
          this.damagePlayer(projectile.damage, owner)
        }
        this.damageFlash = 1
        this.screenShake = Math.max(this.screenShake, 10)
        this.spawnImpactParticles(this.player.x, this.player.y, projectile.color, 8)
        return
      }

      const outsideWorld =
        Math.abs(projectile.x) > worldRadius + 200 || Math.abs(projectile.y) > worldRadius + 200

      if (projectile.life <= 0 || outsideWorld) {
        if (projectile.burstCount && projectile.burstSpeed && projectile.burstDamage) {
          const burstCount = Math.min(projectile.burstCount, Math.max(0, maxActiveProjectiles - this.projectiles.length), this.lowGraphics ? 4 : 8)
          for (let index = 0; index < burstCount; index += 1) {
            const angle = (Math.PI * 2 * index) / Math.max(1, burstCount)
            this.projectiles.push({
              x: projectile.x,
              y: projectile.y,
              vx: Math.cos(angle) * projectile.burstSpeed,
              vy: Math.sin(angle) * projectile.burstSpeed,
              life: 900,
              damage: projectile.burstDamage,
              team: 'enemy',
              color: 0xfff2a6,
              radius: 6,
              ownerId: projectile.ownerId,
            })
          }
          this.spawnImpactParticles(projectile.x, projectile.y, 0xffd27e, 12)
          this.playExplosionSound(0.026, 150, 0.12)
        }
        return
      }

      survivors.push(projectile)
    })

    this.projectiles = survivors
  }

  private updatePlantWeapons(time: number, delta: number) {
    this.seedMines = this.seedMines.filter((mine) => {
      const triggerEnemy = this.enemies.find((enemy) => enemy.alive && distanceBetween(enemy.x, enemy.y, mine.x, mine.y) < 90)
      if (!triggerEnemy || time < mine.armedAt) {
        return true
      }

      this.spawnImpactParticles(mine.x, mine.y, this.getUpgradedWeaponColor('seed-mine'), this.lowGraphics ? 8 : 16)
      this.spawnImpactParticles(mine.x, mine.y, 0x8ccf55, this.lowGraphics ? 5 : 10)
      this.spawnRadialBurst(mine.x, mine.y, 8, 220, 0xf8df7a, 0, 6)
      this.enemies.forEach((enemy) => {
        if (!enemy.alive) {
          return
        }
        const distance = distanceBetween(enemy.x, enemy.y, mine.x, mine.y)
        if (distance > 180) {
          return
        }
        this.damageEnemy(enemy, Math.max(10, this.getUpgradedWeaponDamage('seed-mine') + this.damageBonus - Math.round(distance / 12)), false)
      })
      this.playHitSound(140, 0.04)
      this.spawnWordBurst('POP', gameWidth * 0.5, gameHeight * 0.4, '#ffe58a')
      return false
    })

    this.vineTraps = this.vineTraps.filter((trap) => {
      trap.life -= delta
      this.enemies.forEach((enemy) => {
        if (!enemy.alive) {
          return
        }
        const distance = distanceBetween(enemy.x, enemy.y, trap.x, trap.y)
        if (distance > 120) {
          return
        }
        enemy.entangledUntil = Math.max(enemy.entangledUntil ?? 0, time + 900)
        if ((enemy.poisonTickAt ?? 0) < time) {
          enemy.poisonTickAt = time + 220
          this.damageEnemy(enemy, this.getUpgradedWeaponDamage('vine-trap') + Math.floor(this.damageBonus * 0.35), true)
          this.spawnImpactParticles(enemy.x, enemy.y, this.getUpgradedWeaponColor('vine-trap'), 3)
        }
        if (Phaser.Math.Between(1, 100) <= 8) {
          this.spawnWordBurst('TANGLE', gameWidth * 0.5, gameHeight * 0.38, '#b8ffba')
        }
      })
      return trap.life > 0
    })
  }

  private updatePickups(time: number) {
    this.pickups.forEach((pickup) => {
      pickup.phase += 0.016 + time * 0.00000002
    })
  }

  private updateEffects(delta: number) {
    this.muzzleFlash = Math.max(0, this.muzzleFlash - delta / 90)
    this.recoil = Math.max(0, this.recoil - delta / 110)
    this.damageFlash = Math.max(0, this.damageFlash - delta / 240)
    this.damageFlashSeverity = Math.max(0, this.damageFlashSeverity - delta / 380)
    this.whisperDarken = Math.max(0, this.whisperDarken - delta / 520)
    this.graveFlash = Math.max(0, this.graveFlash - delta / 260)
    this.screenShake = Math.max(0, this.screenShake - delta / 45)

    this.particles = this.particles
      .map((particle) => ({
        ...particle,
        x: particle.x + particle.vx * (delta / 1000),
        y: particle.y + particle.vy * (delta / 1000),
        z: Math.max(0, particle.z + particle.vz * (delta / 1000)),
        life: particle.life - delta,
      }))
      .filter((particle) => particle.life > 0)

    this.tracers = this.tracers
      .map((tracer) => ({
        ...tracer,
        life: tracer.life - delta,
      }))
      .filter((tracer) => tracer.life > 0)

    this.wordBursts = this.wordBursts
      .map((burst) => ({
        ...burst,
        y: burst.y - delta * (0.04 + burst.pop * 0.018),
        life: burst.life - delta,
        pop: Math.max(0, burst.pop - delta / 180),
      }))
      .filter((burst) => burst.life > 0)

    this.deathEchoes = this.deathEchoes
      .map((echo) => ({
        ...echo,
        age: echo.age + delta,
      }))
      .filter((echo) => echo.age < echo.duration)

    if (this.bossIntro) {
      this.bossIntro.elapsed += delta
      if (this.bossIntro.elapsed >= this.bossIntro.duration) {
        this.bossIntro = null
      }
    }
  }

  private updateNightmareStorm(time: number) {
    if (this.difficulty !== 'nightmare' || !this.player.alive || this.missionOver || this.finisher || this.wolfPin || this.betweenWaves) {
      this.clearNightmareStorm(false)
      return
    }

    if (!this.nightmareStorm) {
      if (time >= this.nextNightmareStormAt) {
        this.nightmareStorm = {
          anchorX: this.player.x,
          anchorY: this.player.y,
          strikeAt: time + 2200,
          safeDistance: 170,
        }
        stormWarningEl.textContent = 'You feel a bit staticy. Run.'
        stormWarningEl.classList.remove('hidden')
        this.spawnWordBurst('STATIC', gameWidth * 0.5, gameHeight * 0.82, '#ffd5dd')
        this.playTelegraphSound(180, 0.026, 0.24)
      }
      return
    }

    const distance = distanceBetween(this.player.x, this.player.y, this.nightmareStorm.anchorX, this.nightmareStorm.anchorY)
    if (distance >= this.nightmareStorm.safeDistance) {
      this.spawnWordBurst('SAFE', gameWidth * 0.5, gameHeight * 0.8, '#d6f8ff')
      this.clearNightmareStorm(true)
      return
    }

    if (time >= this.nightmareStorm.strikeAt) {
      this.strikePlayerWithLightning()
      this.clearNightmareStorm(true)
    }
  }

  private clearNightmareStorm(scheduleNext: boolean) {
    this.nightmareStorm = null
    stormWarningEl.classList.add('hidden')
    if (scheduleNext) {
      this.nextNightmareStormAt = this.time.now + Phaser.Math.Between(7000, 12500)
    }
  }

  private strikePlayerWithLightning() {
    this.playThunderSound()
    this.screenShake = Math.max(this.screenShake, 24)
    this.damageFlash = Math.max(this.damageFlash, 1)
    this.damageFlashSeverity = Math.max(this.damageFlashSeverity, 1)
    this.spawnImpactParticles(this.player.x, this.player.y, 0xeaf6ff, this.lowGraphics ? 10 : 22)
    this.spawnRadialBurst(this.player.x, this.player.y, this.lowGraphics ? 5 : 10, 320, 0xf7fbff, 0, 9)
    this.spawnWordBurst('STRUCK', gameWidth * 0.5, gameHeight * 0.74, '#f7fbff')
    this.setMessage('Lightning hits the lane. Keep moving when the air feels static.')
    this.damagePlayer(42)
  }

  private collectPickups() {
    const collected: Pickup[] = []

    this.pickups.forEach((pickup) => {
      const distance = distanceBetween(pickup.x, pickup.y, this.player.x, this.player.y)
      if (distance > 58) {
        collected.push(pickup)
        return
      }

      if (pickup.type === 'sap-scope') {
        this.sapScopeCharges += 1
        this.setMessage('You picked up a godly Sap Scope. Press E once to get aimbot for 1 minute.')
        return
      }

      if (pickup.type === 'melon-seeds') {
        this.melonSeedCharges += 1
        this.setMessage('You picked up Melon Seeds. Press P once to burst seeds and turn invincible for 5 seconds.')
        return
      }

      this.sleepySeedCharges += 1
      this.setMessage('You picked up a Sleepy Seed. Press Q to make nearby enemies fall asleep.')
    })

    this.pickups = collected
  }

  private checkWaveState() {
    if (this.betweenWaves || this.missionOver || this.finisher || this.endingScene) {
      return
    }

    const aliveEnemies = this.enemies.filter((enemy) => enemy.alive)
    if (aliveEnemies.length > 0) {
      return
    }

    if (this.wave >= this.maxWaves) {
      this.endMission(true)
      return
    }

    const clearedWave = this.wave
    this.betweenWaves = true
    this.wave += 1
    this.salvage += 20
    this.resolveWaveWeaponFinds(clearedWave)
    this.betweenWaveMessage = this.betweenWaveMessage || `Wave cleared. Spend salvage, then brace for wave ${this.wave} in the forest.`

    if (!this.awaitingLevelChoice) {
      this.setMessage(this.betweenWaveMessage)
    }

    const delay = this.runMode === 'speedrun' ? 900 : 2600
    this.time.delayedCall(delay, () => {
      if (!this.missionOver && !this.finisher && !this.awaitingLevelChoice && this.betweenWaves && this.enemies.every((enemy) => !enemy.alive)) {
        this.spawnWave(this.wave)
      }
    })
  }

  private buyUpgrade(upgrade: UpgradeKey) {
    if (this.salvage < upgradeCosts[upgrade]) {
      this.setMessage('Not enough salvage for that upgrade.')
      return
    }

    this.salvage -= upgradeCosts[upgrade]

    switch (upgrade) {
      case 'damage':
        this.damageBonus += 3
        this.setMessage('Seed output sharpened across the rig.')
        break
      case 'rate':
        this.cooldownMultiplier *= 0.9
        this.setMessage('Firing cycle tightened.')
        break
      case 'squad':
        this.supportDrones += 1
        this.supportDamage += 2
        this.player.maxHp += 14
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 14)
        this.setMessage('Support drones reinforced and plating thickened.')
        break
      case 'repair':
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 40)
        this.setMessage('Hull patched with emergency pulp foam.')
        break
      case 'armor':
        this.armor = Math.min(this.armor + 3, 18)
        this.setMessage('Fresh armor plating riveted onto the tomato shell.')
        break
      case 'thrusters':
        this.player.speed += 22
        this.setMessage('Vine thrusters stitched on. Strafe speed climbs.')
        break
      case 'hull':
        this.player.maxHp += 26
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 26)
        this.setMessage('The tomato core swells into a thicker fighting hull.')
        break
      case 'overdrive':
        this.supportDamage += 3
        this.supportCooldownMultiplier *= 0.88
        this.supportLastShotAt = 0
        this.setMessage('Support drones switch to heavier, faster fire.')
        break
      case 'surekin':
        if (!this.unlockedWeapons.has('surekin')) {
          this.salvage += upgradeCosts.surekin
          this.setMessage('You need to recover the SUREkin first.')
          break
        }

        if (this.surekinLevel >= 4) {
          this.salvage += upgradeCosts.surekin
          this.setMessage('SUREkin lettering is already at max size.')
          break
        }

        this.surekinLevel += 1
        this.setMessage(`SUREkin upgraded to ${this.getSurekinWord().toUpperCase()}. Letters hit harder and render larger.`)
        break
    }

    if (this.lockedUpgrade === upgrade) {
      this.lockedUpgrade = null
    }
  }

  private spawnWave(wave: number) {
    this.betweenWaves = false
    this.enemies = this.enemies.filter((enemy) => enemy.alive)
      const difficultyCountBonus = this.difficulty === 'easy' ? -1 : this.difficulty === 'hard' ? 2 : this.difficulty === 'nightmare' ? 6 : 0
      const gruntCount = Math.min(5 + wave * 2 + difficultyCountBonus, this.difficulty === 'nightmare' ? 22 : 18)

    for (let index = 0; index < gruntCount; index += 1) {
      const angle = (Math.PI * 2 * index) / gruntCount + Phaser.Math.FloatBetween(-0.25, 0.25)
      const radius = Phaser.Math.Between(680, 980)
      this.enemies.push({
        id: `enemy-${this.enemySerial++}`,
        kind: 'grunt',
        pattern: 'grunt',
        name: 'Scout Crawler',
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        hp: Math.round((18 + wave * 10) * (this.difficulty === 'easy' ? 0.88 : this.difficulty === 'nightmare' ? 1.34 : this.difficulty === 'hard' ? 1.16 : 1)),
        maxHp: Math.round((18 + wave * 10) * (this.difficulty === 'easy' ? 0.88 : this.difficulty === 'nightmare' ? 1.34 : this.difficulty === 'hard' ? 1.16 : 1)),
        speed: (95 + wave * 10) * (this.runMode === 'speedrun' ? 1.15 : 1),
        preferredRange: 420,
        fireCooldown: Math.max(1100 - wave * 90, 600) * (this.runMode === 'speedrun' ? 0.86 : 1),
        damage: Math.round((8 + wave * 2) * (this.difficulty === 'easy' ? 0.82 : this.difficulty === 'nightmare' ? 1.34 : this.difficulty === 'hard' ? 1.18 : 1)),
        bounty: 10,
        color: 0xff8d74,
        accentColor: 0xffd7c9,
        size: 1,
        alive: true,
        lastShotAt: 0,
        lastContactAt: 0,
        specialAt: 0,
        dashUntil: 0,
        telegraphUntil: 0,
        hurtFlash: 0,
        bobOffset: Math.random(),
        bossCore: false,
      })
    }

    if (wave >= 2) {
      this.spawnShieldBugs(Math.min(Math.max(1, wave - 1 + difficultyCountBonus), this.difficulty === 'nightmare' ? 6 : 5))
    }

    if (wave >= 3) {
      this.spawnBannerHornets(Math.min(1 + wave - 3 + Math.max(0, difficultyCountBonus), this.difficulty === 'nightmare' ? 6 : 5))
    }

    if (wave >= 4) {
      this.spawnGlassMantises(Math.min(wave - 2 + Math.max(0, difficultyCountBonus), this.difficulty === 'nightmare' ? 6 : 5))
    }

    if (wave >= 3) {
      this.spawnSpitterSlugs(Math.min(Math.max(1, wave - 2 + Math.max(0, difficultyCountBonus)), this.difficulty === 'nightmare' ? 6 : 5))
    }

    if (wave >= 5) {
      this.spawnBurrowTicks(this.difficulty === 'easy' ? 1 : this.difficulty === 'nightmare' ? 4 : this.difficulty === 'hard' ? 3 : 2)
    }

    if (wave >= 5) {
      this.spawnVineBinders(this.difficulty === 'easy' ? 1 : this.difficulty === 'nightmare' ? 4 : this.difficulty === 'hard' ? 3 : 2)
    }

    if (wave >= 3) {
      this.spawnStarSeeders(Math.min(Math.max(1, wave - 2 + Math.max(0, difficultyCountBonus)), this.difficulty === 'nightmare' ? 6 : 5))
    }

    if (wave >= 4) {
      this.spawnRebels(Math.min(Math.max(this.difficulty === 'easy' ? 1 : 2, wave - 2 + Math.max(0, difficultyCountBonus)), this.difficulty === 'nightmare' ? 7 : 6))
    }

    if (wave >= 2) {
      this.spawnFlitters(Math.min(wave + Math.max(0, difficultyCountBonus), this.difficulty === 'nightmare' ? 9 : 7))
    }

    if (wave >= 4) {
      this.spawnTankBrutes(Math.min(Math.max(1, wave - 3 + Math.max(0, difficultyCountBonus)), this.difficulty === 'nightmare' ? 5 : 4))
    }

    if (wave >= 4 && !this.unlockedWeapons.has('bramble-smg')) {
      this.pendingWaveWeaponFinds.add('bramble-smg')
    }

    if (wave >= 3 && !this.unlockedWeapons.has('thorn-burst')) {
      this.pendingWaveWeaponFinds.add('thorn-burst')
    }

    if (wave >= 4 && !this.unlockedWeapons.has('spore-sprayer')) {
      this.pendingWaveWeaponFinds.add('spore-sprayer')
    }

    if (wave >= 6 && !this.unlockedWeapons.has('sap-cannon')) {
      this.pendingWaveWeaponFinds.add('sap-cannon')
    }

    if (wave >= 6 && !this.unlockedWeapons.has('seed-mine')) {
      this.pendingWaveWeaponFinds.add('seed-mine')
    }

    if (wave >= 7 && !this.unlockedWeapons.has('vine-trap')) {
      this.pendingWaveWeaponFinds.add('vine-trap')
    }

    if (wave === 2) {
      this.spawnMirrorTomato()
      this.spawnFlitters(2)
      this.startBossIntro('YOURSELF', 'You reach a cemetery hill. A cracked grave reads TOMATO RIP, then the rotten copy claws its way out.', 0xfff0b8, 'wolves')
      this.setMessage('Mini-boss wave: You step onto the cemetery hill. The grave says TOMATO RIP.')
    } else if (wave === 3) {
      this.spawnRustBrute()
      this.spawnBannerHornets(2)
      this.startBossIntro('Rust Brute', 'The lane trembles under heavy iron steps.', 0xffe2d4, 'brute')
      this.setMessage('Boss wave: Rust Brute slams into the lane.')
    } else if (wave === 4) {
      this.spawnStaticStalker()
      this.spawnFlitters(3)
      this.startBossIntro('Static Stalker', 'The storm grows legs and starts chasing you.', 0xeaf6ff, 'queen')
      this.setMessage('Mini-boss wave: Static Stalker crackles through the rain.')
    } else if (wave === 5) {
      this.spawnWaspQueen()
      this.spawnShieldBugs(2)
      this.startBossIntro('Wasp Queen', 'A crown of wings rises out of the swarm.', 0xffde70, 'queen')
      this.setMessage('Boss wave: Wasp Queen drives the swarm straight at you.')
    } else if (wave === 6) {
      this.spawnSporeKing()
      this.spawnSpitterSlugs(2)
      this.startBossIntro('Spore King', 'A swollen fungus king lurches forward and starts bursting pods.', 0xffefba, 'brute')
      this.setMessage('Mini-boss wave: Spore King floods the lane with burst pods.')
    } else if (wave === 7) {
      this.spawnTwinWolves()
      this.spawnBurrowTicks(2)
      this.startBossIntro('Twin Wolves', 'Two hunters lock onto your trail at once.', 0xffd5b8, 'wolves')
      this.setMessage('Boss wave: Twin Wolf Alpha and Twin Wolf Beta start the hunt.')
    } else if (wave === 8) {
      this.spawnSiegeMonarch()
      this.spawnTankBrutes(2)
      this.spawnShieldBugs(2)
      if (this.difficulty === 'nightmare') {
        this.spawnShadowPhantom()
        this.startBossIntro('Shadow Phantom', 'Something thin and hungry moves inside the dark between the trees.', 0xe7efff, 'reaper')
      }
      if (this.difficulty !== 'nightmare') {
        this.startBossIntro('Siege Monarch', 'A walking bunker roots into the lane before the graveyard opens.', 0xffd2bc, 'brute')
      }
      this.setMessage(this.difficulty === 'nightmare' ? 'Mini-boss wave: Shadow Phantom hides in the shadows, and it will devour you if you take too long.' : 'Mini-boss wave: Siege Monarch rolls in with heavy cover.')
    } else if (wave === 9) {
      this.spawnGhostRig()
      this.spawnBannerHornets(3)
      this.spawnShieldBugs(4)
      this.spawnGlassMantises(3)
      this.spawnVineBinders(2)
      this.startBossIntro('Iron Reaper', 'The graveyard machine drags the whole forest dark.', 0xf7fbff, 'reaper')
      this.setMessage('Final wave: Iron Reaper pulls the lane into its graveyard.')
    } else {
      this.setMessage(`Wave ${wave} incoming. Alien signatures are closing in.`)
    }
  }

  private startBossIntro(name: string, subtitle: string, accentColor: number, voiceStyle: BossIntroState['voiceStyle']) {
    this.bossIntro = {
      name,
      subtitle,
      elapsed: 0,
      duration: 2400,
      accentColor,
      voicePitch: Phaser.Math.Between(72, 130),
      voiceStyle,
    }
    this.screenShake = Math.max(this.screenShake, 12)
    this.playBossIntroVoice(this.bossIntro.voicePitch, voiceStyle)
  }

  private spawnTwinWolves() {
    const alpha = this.createBoss({
      name: 'Twin Wolf Alpha',
      pattern: 'worm',
      x: -220,
      y: -860,
      hp: 260,
      speed: 136,
      preferredRange: 130,
      fireCooldown: 99999,
      damage: 18,
      bounty: 40,
      color: 0x8e6a56,
      accentColor: 0xffe1c7,
      size: 1.22,
      finisher: 'eaten',
    })
    const beta = this.createBoss({
      name: 'Twin Wolf Beta',
      pattern: 'worm',
      x: 220,
      y: -860,
      hp: 240,
      speed: 148,
      preferredRange: 150,
      fireCooldown: 99999,
      damage: 16,
      bounty: 40,
      color: 0x5f4b47,
      accentColor: 0xffcfa6,
      size: 1.14,
      finisher: 'eaten',
    })
    alpha.specialAt = 1300
    beta.specialAt = 1700
    this.enemies.push(alpha, beta)
  }

  private spawnWaspQueen() {
    const boss = this.createBoss({
      name: 'Wasp Queen',
      pattern: 'wasp',
      x: 0,
      y: -860,
      hp: 260,
      speed: 116,
      preferredRange: 380,
      fireCooldown: 620,
      damage: 12,
      bounty: 48,
      color: 0xffc84c,
      accentColor: 0x3d2910,
      size: 1.28,
      finisher: 'stung',
      weaponDrop: 'surekin',
    })
    boss.specialAt = 1500
    this.enemies.push(boss)
    this.spawnWorkerWasps(boss, 2)
  }

  private spawnGhostRig() {
    const boss = this.createBoss({
      name: 'Iron Reaper',
      pattern: 'ghost',
      x: 0,
      y: -920,
      hp: 420,
      speed: 92,
      preferredRange: 500,
      fireCooldown: 760,
      damage: 16,
      bounty: 70,
      color: 0xb8c6ff,
      accentColor: 0xf7fbff,
      size: 1.4,
      finisher: 'splatted',
    })
    boss.specialAt = 1500
    boss.phase = 0
    this.enemies.push(boss)
  }

  private spawnBronzeReaper() {
    const boss = this.createBoss({
      name: 'Bronze Reaper',
      pattern: 'ghost',
      x: -180,
      y: -900,
      hp: 300,
      speed: 126,
      preferredRange: 420,
      fireCooldown: 580,
      damage: 15,
      bounty: 56,
      color: 0x9f653e,
      accentColor: 0xffd1a8,
      size: 1.26,
      finisher: 'splatted',
    })
    boss.specialAt = this.time.now + 900
    boss.phase = 0
    boss.transitionStage = 0
    this.enemies.push(boss)
  }

  private spawnIronReaperReturns() {
    const boss = this.createBoss({
      name: 'Iron Reaper',
      pattern: 'ghost',
      x: 180,
      y: -930,
      hp: 380,
      speed: 98,
      preferredRange: 500,
      fireCooldown: 690,
      damage: 17,
      bounty: 62,
      color: 0xb8c6ff,
      accentColor: 0xf7fbff,
      size: 1.42,
      finisher: 'splatted',
    })
    boss.specialAt = this.time.now + 1300
    boss.phase = 1
    boss.transitionStage = 0
    this.enemies.push(boss)
  }

  private spawnGoldReaper() {
    const boss = this.createBoss({
      name: 'Gold Reaper',
      pattern: 'ghost',
      x: 0,
      y: -960,
      hp: 560,
      speed: 106,
      preferredRange: 540,
      fireCooldown: 520,
      damage: 20,
      bounty: 110,
      color: 0xc68c2c,
      accentColor: 0xffefad,
      size: 1.56,
      finisher: 'splatted',
    })
    boss.specialAt = this.time.now + 1100
    boss.phase = 2
    boss.transitionStage = 0
    this.enemies.push(boss)
  }

  private spawnUltimateReaper() {
    const boss = this.createBoss({
      name: 'Ultimate Reaper',
      pattern: 'ghost',
      x: 0,
      y: -1020,
      hp: 1160,
      speed: 104,
      preferredRange: 520,
      fireCooldown: 470,
      damage: 22,
      bounty: 180,
      color: 0x2a0a12,
      accentColor: 0xffdf82,
      size: 2.18,
      finisher: 'absorbed',
    })
    boss.specialAt = this.time.now + 900
    boss.phase = 0
    boss.transitionStage = 0
    this.enemies.push(boss)
  }

  private spawnRustBrute() {
    this.enemies.push(
      this.createBoss({
        name: 'Rust Brute',
        pattern: 'brute',
        x: 180,
        y: -820,
        hp: 240,
        speed: 84,
        preferredRange: 320,
        fireCooldown: 720,
        damage: 14,
        bounty: 40,
        color: 0xff9e7a,
        accentColor: 0xffe2d4,
        size: 1.42,
      }),
    )
  }

  private spawnSiegeMonarch() {
    const boss = this.createBoss({
      name: 'Siege Monarch',
      pattern: 'tank',
      x: 0,
      y: -900,
      hp: 340,
      speed: 68,
      preferredRange: 340,
      fireCooldown: 980,
      damage: 18,
      bounty: 52,
      color: 0x8a3428,
      accentColor: 0xffd2bc,
      size: 1.46,
    })
    boss.specialAt = 1000
    this.enemies.push(boss)
  }

  private spawnMirrorTomato() {
    const boss = this.createBoss({
      name: 'Mirror Tomato',
      pattern: 'mirror',
      x: 0,
      y: -860,
      hp: 180,
      speed: 112,
      preferredRange: 360,
      fireCooldown: 680,
      damage: 10,
      bounty: 28,
      color: 0xd74943,
      accentColor: 0xfff0b8,
      size: 1.12,
      finisher: 'splatted',
      weaponDrop: this.difficulty === 'nightmare' && Phaser.Math.Between(1, 100) === 1 ? 'tomato-sword' : undefined,
    })
    boss.specialAt = 1400
    boss.telegraphUntil = this.time.now + 1200
    this.enemies.push(boss)
    this.spawnWordBurst('TOMATO RIP', gameWidth * 0.5, gameHeight * 0.28, '#ffd7cf')
    this.spawnWordBurst('CRACK', gameWidth * 0.5, gameHeight * 0.34, '#d9d0cb')
  }

  private spawnStaticStalker() {
    const boss = this.createBoss({
      name: 'Static Stalker',
      pattern: 'flitter',
      x: -120,
      y: -900,
      hp: 220,
      speed: 150,
      preferredRange: 320,
      fireCooldown: 540,
      damage: 11,
      bounty: 34,
      color: 0x8ca6ff,
      accentColor: 0xeaf6ff,
      size: 1.08,
      finisher: 'stung',
    })
    boss.specialAt = 800
    this.enemies.push(boss)
  }

  private spawnSporeKing() {
    const boss = this.createBoss({
      name: 'Spore King',
      pattern: 'spore',
      x: 120,
      y: -880,
      hp: 260,
      speed: 96,
      preferredRange: 390,
      fireCooldown: 760,
      damage: 13,
      bounty: 38,
      color: 0xc69a54,
      accentColor: 0xffefba,
      size: 1.24,
      finisher: 'harvested',
    })
    boss.specialAt = 1100
    this.enemies.push(boss)
  }

  private spawnShadowPhantom() {
    const boss = this.createBoss({
      name: 'Shadow Phantom',
      pattern: 'ghost',
      x: 0,
      y: -940,
      hp: 260,
      speed: 148,
      preferredRange: 260,
      fireCooldown: 620,
      damage: 14,
      bounty: 54,
      color: 0x050608,
      accentColor: 0xe7efff,
      size: 1.18,
      finisher: 'absorbed',
    })
    boss.specialAt = this.time.now + 9500
    boss.phase = 0
    boss.telegraphUntil = this.time.now + 1400
    this.enemies.push(boss)
  }

  private spawnShieldBugs(count: number) {
    for (let index = 0; index < count; index += 1) {
      const angle = Phaser.Math.FloatBetween(-Math.PI, Math.PI)
      const radius = Phaser.Math.Between(620, 900)
      this.enemies.push({
        id: `enemy-${this.enemySerial++}`,
        kind: 'grunt',
        pattern: 'shield',
        name: 'Carapace Sentinel',
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        hp: 60,
        maxHp: 60,
        speed: 74,
        preferredRange: 250,
        fireCooldown: 880,
        damage: 10,
        bounty: 14,
        color: 0x88c4ff,
        accentColor: 0xdff3ff,
        size: 1.1,
        alive: true,
        lastShotAt: 0,
        lastContactAt: 0,
        specialAt: 0,
        dashUntil: 0,
        telegraphUntil: 0,
        hurtFlash: 0,
        bobOffset: Math.random(),
        bossCore: false,
      })
    }
  }

  private spawnBannerHornets(count: number) {
    for (let index = 0; index < count; index += 1) {
      const angle = Phaser.Math.FloatBetween(-Math.PI, Math.PI)
      const radius = Phaser.Math.Between(700, 940)
      this.enemies.push({
        id: `enemy-${this.enemySerial++}`,
        kind: 'grunt',
        pattern: 'banner',
        name: 'Signal Wasp',
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        hp: 38,
        maxHp: 38,
        speed: 136,
        preferredRange: 320,
        fireCooldown: 760,
        damage: 8,
        bounty: 16,
        color: 0x7ef6b8,
        accentColor: 0xe6fff4,
        size: 0.82,
        alive: true,
        lastShotAt: 0,
        lastContactAt: 0,
        specialAt: 1200,
        dashUntil: 0,
        telegraphUntil: 0,
        hurtFlash: 0,
        bobOffset: Math.random(),
        bossCore: false,
        weaponDrop: Phaser.Math.Between(0, 100) < 18 ? 'burst-bloom' : undefined,
      })
    }
  }

  private spawnGlassMantises(count: number) {
    for (let index = 0; index < count; index += 1) {
      const angle = Phaser.Math.FloatBetween(-Math.PI, Math.PI)
      const radius = Phaser.Math.Between(820, 1000)
      this.enemies.push({
        id: `enemy-${this.enemySerial++}`,
        kind: 'grunt',
        pattern: 'mantis',
        name: 'Rift Sniper',
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        hp: 26,
        maxHp: 26,
        speed: 92,
        preferredRange: 620,
        fireCooldown: 1250,
        damage: 16,
        bounty: 18,
        color: 0xb7ff8a,
        accentColor: 0xf1ffe8,
        size: 0.9,
        alive: true,
        lastShotAt: 0,
        lastContactAt: 0,
        specialAt: 1400,
        dashUntil: 0,
        telegraphUntil: 0,
        hurtFlash: 0,
        bobOffset: Math.random(),
        bossCore: false,
        weaponDrop: Phaser.Math.Between(0, 100) < 16 ? 'rail-thorn' : Phaser.Math.Between(0, 100) < 12 ? 'bramble-smg' : undefined,
      })
    }
  }

  private spawnSpitterSlugs(count: number) {
    for (let index = 0; index < count; index += 1) {
      const angle = Phaser.Math.FloatBetween(-Math.PI, Math.PI)
      const radius = Phaser.Math.Between(780, 980)
      this.enemies.push({
        id: `enemy-${this.enemySerial++}`,
        kind: 'grunt',
        pattern: 'slug',
        name: 'Acid Spitter',
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        hp: 34,
        maxHp: 34,
        speed: 58,
        preferredRange: 560,
        fireCooldown: 1320,
        damage: 9,
        bounty: 12,
        color: 0x95df6a,
        accentColor: 0xe7ffd1,
        size: 0.94,
        alive: true,
        lastShotAt: 0,
        lastContactAt: 0,
        specialAt: 0,
        dashUntil: 0,
        telegraphUntil: 0,
        hurtFlash: 0,
        bobOffset: Math.random(),
        bossCore: false,
        weaponDrop: Phaser.Math.Between(0, 100) < 14 ? 'sap-cannon' : undefined,
      })
    }
  }

  private spawnBurrowTicks(count: number) {
    for (let index = 0; index < count; index += 1) {
      const angle = Phaser.Math.FloatBetween(-Math.PI, Math.PI)
      const radius = Phaser.Math.Between(700, 940)
      this.enemies.push({
        id: `enemy-${this.enemySerial++}`,
        kind: 'grunt',
        pattern: 'tick',
        name: 'Tunnel Leech',
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        hp: 24,
        maxHp: 24,
        speed: 138,
        preferredRange: 120,
        fireCooldown: 980,
        damage: 10,
        bounty: 13,
        color: 0xd18c54,
        accentColor: 0xffd9b4,
        size: 0.7,
        alive: true,
        lastShotAt: 0,
        lastContactAt: 0,
        specialAt: 900,
        dashUntil: 0,
        telegraphUntil: 0,
        hurtFlash: 0,
        bobOffset: Math.random(),
        bossCore: false,
      })
    }
  }

  private spawnVineBinders(count: number) {
    for (let index = 0; index < count; index += 1) {
      const angle = Phaser.Math.FloatBetween(-Math.PI, Math.PI)
      const radius = Phaser.Math.Between(760, 960)
      this.enemies.push({
        id: `enemy-${this.enemySerial++}`,
        kind: 'grunt',
        pattern: 'binder',
        name: 'Tendril Warden',
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        hp: 42,
        maxHp: 42,
        speed: 76,
        preferredRange: 420,
        fireCooldown: 940,
        damage: 11,
        bounty: 15,
        color: 0x62b457,
        accentColor: 0xd5ffce,
        size: 0.98,
        alive: true,
        lastShotAt: 0,
        lastContactAt: 0,
        specialAt: 1400,
        dashUntil: 0,
        telegraphUntil: 0,
        hurtFlash: 0,
        bobOffset: Math.random(),
        bossCore: false,
      })
    }
  }

  private spawnRebels(count: number) {
    for (let index = 0; index < count; index += 1) {
      const angle = Phaser.Math.FloatBetween(-Math.PI, Math.PI)
      const radius = Phaser.Math.Between(760, 980)
      this.enemies.push({
        id: `enemy-${this.enemySerial++}`,
        kind: 'grunt',
        pattern: 'rebel',
        name: 'Rebel Gunner',
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        hp: 40,
        maxHp: 40,
        speed: 104,
        preferredRange: 560,
        fireCooldown: 980,
        damage: 10,
        bounty: 18,
        color: 0xd96d4f,
        accentColor: 0xffe8c7,
        size: 0.92,
        alive: true,
        lastShotAt: 0,
        lastContactAt: 0,
        specialAt: 1100,
        dashUntil: 0,
        telegraphUntil: 0,
        hurtFlash: 0,
        bobOffset: Math.random(),
        bossCore: false,
      })
    }
  }

  private spawnStarSeeders(count: number) {
    for (let index = 0; index < count; index += 1) {
      const angle = Phaser.Math.FloatBetween(-Math.PI, Math.PI)
      const radius = Phaser.Math.Between(760, 960)
      this.enemies.push({
        id: `enemy-${this.enemySerial++}`,
        kind: 'grunt',
        pattern: 'orb',
        name: 'Star Seeder',
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        hp: 30,
        maxHp: 30,
        speed: 98,
        preferredRange: 360,
        fireCooldown: 1060,
        damage: 9,
        bounty: 17,
        color: 0x79caff,
        accentColor: 0xe0f8ff,
        size: 0.84,
        alive: true,
        lastShotAt: 0,
        lastContactAt: 0,
        specialAt: 1200,
        dashUntil: 0,
        telegraphUntil: 0,
        hurtFlash: 0,
        bobOffset: Math.random(),
        bossCore: false,
        weaponDrop: Phaser.Math.Between(0, 100) < 14 ? 'burst-bloom' : undefined,
      })
    }
  }

  private spawnFlitters(count: number) {
    for (let index = 0; index < count; index += 1) {
      const angle = Phaser.Math.FloatBetween(-Math.PI, Math.PI)
      const radius = Phaser.Math.Between(760, 980)
      this.enemies.push({
        id: `enemy-${this.enemySerial++}`,
        kind: 'grunt',
        pattern: 'flitter',
        name: 'Leaf Flitter',
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        hp: 20,
        maxHp: 20,
        speed: 166,
        preferredRange: 280,
        fireCooldown: 820,
        damage: 8,
        bounty: 12,
        color: 0x79efb4,
        accentColor: 0xe6fff4,
        size: 0.68,
        alive: true,
        lastShotAt: 0,
        lastContactAt: 0,
        specialAt: 900,
        dashUntil: 0,
        telegraphUntil: 0,
        hurtFlash: 0,
        bobOffset: Math.random(),
        bossCore: false,
      })
    }
  }

  private spawnTankBrutes(count: number) {
    for (let index = 0; index < count; index += 1) {
      const angle = Phaser.Math.FloatBetween(-Math.PI, Math.PI)
      const radius = Phaser.Math.Between(780, 960)
      this.enemies.push({
        id: `enemy-${this.enemySerial++}`,
        kind: 'grunt',
        pattern: 'tank',
        name: 'Siege Root',
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        hp: 84,
        maxHp: 84,
        speed: 56,
        preferredRange: 300,
        fireCooldown: 1180,
        damage: 15,
        bounty: 20,
        color: 0xb95b46,
        accentColor: 0xffd3b8,
        size: 1.18,
        alive: true,
        lastShotAt: 0,
        lastContactAt: 0,
        specialAt: 0,
        dashUntil: 0,
        telegraphUntil: 0,
        hurtFlash: 0,
        bobOffset: Math.random(),
        bossCore: false,
      })
    }
  }

  private spawnCombinedOneAt(x: number, y: number) {
    if (this.isCrystalMawActive()) {
      return
    }

    const boss = this.createBoss({
      name: 'Crystal Demon',
      pattern: 'combined',
      x,
      y,
      hp: 760,
      speed: 118,
      preferredRange: 430,
      fireCooldown: 520,
      damage: 18,
      bounty: 120,
      color: 0x765ccf,
      accentColor: 0xbef6ff,
      size: 1.78,
      finisher: 'absorbed',
      weaponDrop: Phaser.Math.Between(1, 100) <= 35 ? 'vine-sniper' : undefined,
    })
    boss.specialAt = 1200
    boss.phase = 0
    this.enemies.push(boss)
  }

  private isCrystalMawActive() {
    return this.enemies.some((enemy) => enemy.alive && enemy.pattern === 'combined')
  }

  private isGhostCrystalDemonActive() {
    return this.enemies.some((enemy) => enemy.alive && enemy.pattern === 'combined' && enemy.kind === 'decoy')
  }

  private spawnGhostCrystalDemon(source: EnemyUnit) {
    if (this.isGhostCrystalDemonActive()) {
      return
    }

    const angle = Phaser.Math.FloatBetween(-0.8, 0.8)
    const radius = Phaser.Math.Between(320, 460)
    this.enemies.push({
      id: `enemy-${this.enemySerial++}`,
      kind: 'decoy',
      pattern: 'combined',
      name: 'Ghostly Crystal Demon',
      x: source.x + Math.cos(angle) * radius,
      y: source.y + Math.sin(angle) * radius,
      hp: 140,
      maxHp: 140,
      speed: 128,
      preferredRange: 380,
      fireCooldown: 760,
      damage: 12,
      bounty: 24,
      color: 0x7f69db,
      accentColor: 0xe0fbff,
      size: 1.26,
      alive: true,
      lastShotAt: 0,
      lastContactAt: 0,
      specialAt: this.time.now + 1200,
      dashUntil: 0,
      telegraphUntil: this.time.now + 520,
      hurtFlash: 0,
      bobOffset: Math.random(),
      bossCore: false,
      finisher: 'absorbed',
    })
    this.setMessage('Iron Reaper calls up a Ghostly Crystal Demon from the dead bosses.')
  }

  private createBoss(config: {
    name: string
    pattern: EnemyPattern
    x: number
    y: number
    hp: number
    speed: number
    preferredRange: number
    fireCooldown: number
    damage: number
    bounty: number
    color: number
    accentColor: number
    size: number
      finisher?: 'harvested' | 'stung' | 'splatted' | 'eaten' | 'absorbed'
      weaponDrop?: WeaponKey
  }) {
    const boss: EnemyUnit = {
      id: `enemy-${this.enemySerial++}`,
      kind: 'boss',
      pattern: config.pattern,
      name: config.name,
      x: config.x,
      y: config.y,
      hp: config.hp,
      maxHp: config.hp,
      speed: config.speed * (this.runMode === 'speedrun' ? 1.12 : 1),
      preferredRange: config.preferredRange,
      fireCooldown: config.fireCooldown * (this.runMode === 'speedrun' ? 0.84 : 1),
      damage: config.damage,
      bounty: config.bounty,
      color: config.color,
      accentColor: config.accentColor,
      size: config.size,
      alive: true,
      lastShotAt: 0,
      lastContactAt: 0,
      specialAt: 1200,
      dashUntil: 0,
      telegraphUntil: 0,
      hurtFlash: 0,
      bobOffset: Math.random(),
      bossCore: true,
      transitionStage: 0,
      finisher: config.finisher,
    }

    boss.weaponDrop = config.weaponDrop

    return boss
  }

  private getShotTarget(shotAngle: number, crosshairX: number, crosshairY: number, cursorLimit = 80) {
    const candidates = this.enemies
      .filter((enemy) => enemy.alive)
      .map((enemy) => {
        const distance = this.worldDistance(enemy)
        const angle = Math.atan2(enemy.y - this.player.y, enemy.x - this.player.x)
        const angleDiff = Math.abs(wrapAngle(angle - shotAngle))
        const angularTolerance = Phaser.Math.Clamp(0.05 + enemy.size * 0.016 + 100 / Math.max(distance, 1800), 0.04, 0.17)

        if (angleDiff > angularTolerance) {
          return null
        }

        const projection = this.projectWorld(enemy.x, enemy.y, enemy.size)
        if (!projection) {
          return null
        }

        return {
          enemy,
          distance,
          angle,
          angleDiff,
          screenX: projection.screenX,
          screenY: projection.feetY - projection.height * 0.45,
          headScreenY: projection.feetY - projection.height * 0.9,
          cursorDistance: Phaser.Math.Distance.Between(
            crosshairX,
            crosshairY,
            projection.screenX,
            projection.feetY - projection.height * 0.45,
          ),
        }
      })
      .filter(
        (entry): entry is ShotTarget => entry !== null && entry.cursorDistance < cursorLimit,
      )
      .sort((left, right) => left.cursorDistance - right.cursorDistance || left.distance - right.distance)

    return candidates[0]
  }

  private getAutoAimTarget(crosshairX: number, crosshairY: number) {
    const candidates = this.enemies
      .filter((enemy) => enemy.alive)
      .map((enemy) => {
        const projection = this.projectWorld(enemy.x, enemy.y, enemy.size)
        if (!projection) {
          return null
        }

        return {
          enemy,
          distance: this.worldDistance(enemy),
          angle: Math.atan2(enemy.y - this.player.y, enemy.x - this.player.x),
          angleDiff: 0,
          screenX: projection.screenX,
          screenY: projection.feetY - projection.height * 0.45,
          headScreenY: projection.feetY - projection.height * 0.9,
          cursorDistance: Phaser.Math.Distance.Between(crosshairX, crosshairY, projection.screenX, projection.feetY - projection.height * 0.45),
        }
      })
      .filter((entry): entry is ShotTarget => entry !== null)
      .sort((left, right) => left.cursorDistance - right.cursorDistance || left.distance - right.distance)

    return candidates[0]
  }

  private damageEnemy(enemy: EnemyUnit, amount: number, silent: boolean) {
    if (!enemy.alive) {
      return
    }

    enemy.hp = Math.max(enemy.hp - amount, 0)
    enemy.hurtFlash = 1
    enemy.sleepUntil = 0
    enemy.sleepStartedAt = 0

    if (enemy.pattern === 'ghost' && enemy.bossCore && !this.secretBossAwakened && enemy.hp > 0 && enemy.hp <= enemy.maxHp * 0.18) {
      this.triggerIronReaperReveal(enemy)
      return
    }

    if (!silent) {
      this.playHitSound(enemy.kind === 'boss' ? 500 : 720, enemy.kind === 'boss' ? 0.03 : 0.018)
    }

    if (enemy.hp > 0) {
      if (enemy.bossCore) {
        this.triggerBossPhaseTransition(enemy)
      }
      return
    }

    enemy.alive = false
    this.salvage += enemy.bounty
    this.gainXp(enemy.kind === 'boss' ? 32 : enemy.pattern === 'banner' || enemy.pattern === 'mantis' || enemy.pattern === 'shield' ? 14 : 8)
    this.spawnDeathEcho(enemy)
    this.spawnImpactParticles(enemy.x, enemy.y, enemy.kind === 'boss' ? 0xffd27e : enemy.color, enemy.kind === 'boss' ? 18 : 10)
    this.spawnEnemyDeathBurst(enemy)
    this.playExplosionSound(enemy.kind === 'boss' ? 0.07 : 0.032, enemy.kind === 'boss' ? 90 : 220, enemy.kind === 'boss' ? 0.22 : 0.1)
    this.screenShake = Math.max(this.screenShake, enemy.kind === 'boss' ? 20 : 10)

    const weaponDrop = enemy.weaponDrop
    if (weaponDrop && !this.unlockedWeapons.has(weaponDrop)) {
      this.pendingWaveWeaponFinds.add(weaponDrop)
    }

    if (enemy.pattern === 'combined') {
      this.applyCombinedDefeatRewards(enemy)
    }

    if (this.handleFinalBossDefeat(enemy)) {
      return
    }

    const itemRoll = Phaser.Math.Between(1, 100)
    if (itemRoll <= (enemy.kind === 'boss' ? 32 : 7)) {
      this.pickups.push({
        type: 'sap-scope',
        x: enemy.x - 12,
        y: enemy.y,
        phase: Math.random() * Math.PI * 2,
      })
    } else if (itemRoll <= (enemy.kind === 'boss' ? 58 : 14)) {
      this.pickups.push({
        type: 'melon-seeds',
        x: enemy.x + 12,
        y: enemy.y,
        phase: Math.random() * Math.PI * 2,
      })
    } else if (itemRoll <= (enemy.kind === 'boss' ? 72 : 18)) {
      this.pickups.push({
        type: 'sleepy-seed',
        x: enemy.x,
        y: enemy.y - 12,
        phase: Math.random() * Math.PI * 2,
      })
    }
  }

  private useSapScope() {
    if (this.sapScopeCharges <= 0) {
      this.setMessage('No Sap Scope ready yet.')
      return
    }

    if (this.sapScopeActiveUntil > this.time.now) {
      this.setMessage('Sap Scope is already running.')
      return
    }

    this.sapScopeCharges -= 1
    this.sapScopeActiveUntil = this.time.now + 60000
    this.playItemSound('scope')
    this.setMessage('Godly Sap Scope on. Your tomato locks onto targets for 1 minute.')
  }

  private applyCombinedDefeatRewards(enemy: EnemyUnit) {
    if (enemy.kind === 'decoy') {
      this.salvage += 18
      this.setMessage('The Ghostly Crystal Demon bursts into cold crystal dust.')

      if (!this.ghostlyCrystalCurse && Phaser.Math.Between(1, 10000) === 1) {
        this.ghostlyCrystalCurse = true
        this.damageBonus += 45
        this.cooldownMultiplier *= 0.45
        this.armor += 12
        this.player.maxHp += 120
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 120)
        this.spawnWordBurst('GHOST CURSE', gameWidth * 0.5, gameHeight * 0.28, '#e3fbff')
        this.setMessage('The Ghostly Crystal Curse locks into you forever this run. It is wildly powerful now.')
      }
      return
    }

    this.salvage += 85
    this.setMessage('Crystal Demon shatters. A skeleton pickaxe kicks loose a pile of crystal salvage.')

    if (!this.crystalCurse && Phaser.Math.Between(1, 1000) === 1) {
      this.crystalCurse = true
      this.damageBonus += 25
      this.cooldownMultiplier *= 0.55
      this.armor += 8
      this.player.maxHp += 80
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + 80)
      this.spawnWordBurst('CURSED', gameWidth * 0.5, gameHeight * 0.34, '#9df7ff')
      this.setMessage('The Crystal Curse seals into your tomato forever this run. You hit much harder now.')
    }
  }

  private useMelonSeeds() {
    if (this.melonSeedCharges <= 0) {
      this.setMessage('No Melon Seeds ready yet.')
      return
    }

    this.melonSeedCharges -= 1
    this.melonArmorUntil = this.time.now + 5000
    this.playItemSound('melon')
    this.releaseMelonBurst()
    this.setMessage('Melon Seeds burst out. You are invincible for 5 seconds.')
  }

  private useSleepySeed() {
    if (this.sleepySeedCharges <= 0) {
      this.setMessage('No Sleepy Seed ready yet.')
      return
    }

    this.sleepySeedCharges -= 1
    this.playItemSound('sleepy')
    this.spawnWordBurst('ZZZ', gameWidth * 0.5, gameHeight * 0.54, '#d8d7ff')

    let sleptCount = 0
    this.enemies.forEach((enemy) => {
      if (!enemy.alive || enemy.bossCore) {
        return
      }

      if (this.worldDistance(enemy) > 360) {
        return
      }

      enemy.sleepUntil = this.time.now + 6000
      enemy.sleepStartedAt = this.time.now
      enemy.sleepSide = Phaser.Math.Between(0, 1) === 0 ? -1 : 1
      enemy.telegraphUntil = this.time.now + 420
      enemy.dashUntil = 0
      enemy.lastShotAt = this.time.now
      sleptCount += 1
    })

    if (sleptCount === 0) {
      this.setMessage('Sleepy Seed popped, but no nearby enemies were close enough to nap.')
      return
    }

    this.setMessage(`Sleepy Seed popped. ${sleptCount} nearby enemies fell asleep.`)
  }

  private releaseMelonBurst() {
    const burstCount = 12
    for (let index = 0; index < burstCount; index += 1) {
      const angle = (Math.PI * 2 * index) / burstCount
      const targetX = gameWidth * 0.5 + Math.cos(angle) * 180
      const targetY = gameHeight * 0.56 + Math.sin(angle) * 120
      this.tracers.push({
        x1: gameWidth * 0.5,
        y1: gameHeight - 122,
        x2: targetX,
        y2: targetY,
        life: 110,
        color: 0x9ef58c,
        width: 3,
      })
    }

    this.enemies.forEach((enemy) => {
      if (!enemy.alive || this.worldDistance(enemy) > 240) {
        return
      }

      this.damageEnemy(enemy, 40, false)
      this.spawnImpactParticles(enemy.x, enemy.y, 0xa7ff95, 8)
    })
  }

  private spawnEnemyDeathBurst(enemy: EnemyUnit) {
    const burstColor = enemy.kind === 'boss' ? enemy.accentColor : blendColor(enemy.color, 0xffffff, 0.22)
    const burstCount = enemy.kind === 'boss' ? (this.lowGraphics ? 6 : 12) : this.lowGraphics ? 3 : 6
    this.spawnRadialBurst(enemy.x, enemy.y, burstCount, enemy.kind === 'boss' ? 240 : 180, burstColor, 0, enemy.kind === 'boss' ? 8 : 5)

    const projection = this.projectWorld(enemy.x, enemy.y, enemy.size)
    if (projection && !this.lowGraphics) {
      const slashCount = enemy.kind === 'boss' ? 4 : 2
      for (let index = 0; index < slashCount; index += 1) {
        const spreadX = Phaser.Math.Between(-30, 30)
        const spreadY = Phaser.Math.Between(-24, 24)
        this.tracers.push({
          x1: projection.screenX + spreadX,
          y1: projection.feetY - projection.height * 0.72 + spreadY,
          x2: projection.screenX + Phaser.Math.Between(-70, 70),
          y2: projection.feetY - projection.height * Phaser.Math.FloatBetween(0.2, 0.9),
          life: enemy.kind === 'boss' ? 180 : 110,
          color: burstColor,
          width: enemy.kind === 'boss' ? 3 : 2,
        })
      }
    }

    if (enemy.pattern === 'slug' || enemy.pattern === 'spore') {
      this.spawnImpactParticles(enemy.x, enemy.y, enemy.accentColor, this.lowGraphics ? 3 : 7)
    }

    if (enemy.pattern === 'ghost' || enemy.pattern === 'combined') {
      this.spawnImpactParticles(enemy.x, enemy.y, 0xdbe4ff, this.lowGraphics ? 4 : 10)
    }

    this.spawnTomatoSplat(enemy, enemy.kind === 'boss' ? 2.1 : 1.25)

    switch (enemy.pattern) {
      case 'grunt':
        this.spawnImpactParticles(enemy.x, enemy.y, 0xffd7c9, this.lowGraphics ? 2 : 5)
        break
      case 'mirror':
        this.spawnImpactParticles(enemy.x, enemy.y, 0xf6d6ff, this.lowGraphics ? 3 : 8)
        break
      case 'brute':
        this.spawnImpactParticles(enemy.x, enemy.y, 0xffb27e, this.lowGraphics ? 4 : 9)
        break
      case 'harvester':
        this.spawnImpactParticles(enemy.x, enemy.y, 0xc9ef77, this.lowGraphics ? 4 : 9)
        break
      case 'wasp':
        this.spawnImpactParticles(enemy.x, enemy.y, 0xffde70, this.lowGraphics ? 3 : 7)
        break
      case 'shield':
        this.spawnImpactParticles(enemy.x, enemy.y, 0xdff3ff, this.lowGraphics ? 3 : 8)
        break
      case 'banner':
        this.spawnImpactParticles(enemy.x, enemy.y, 0x7ef6b8, this.lowGraphics ? 3 : 7)
        break
      case 'mantis':
        this.spawnImpactParticles(enemy.x, enemy.y, 0xb7ff8a, this.lowGraphics ? 3 : 7)
        break
      case 'tick':
        this.spawnImpactParticles(enemy.x, enemy.y, 0xffb86c, this.lowGraphics ? 2 : 6)
        break
      case 'binder':
        this.spawnImpactParticles(enemy.x, enemy.y, 0x7ddf74, this.lowGraphics ? 3 : 7)
        break
      case 'rebel':
        this.spawnImpactParticles(enemy.x, enemy.y, 0xffe8c7, this.lowGraphics ? 3 : 6)
        break
      case 'flitter':
        this.spawnImpactParticles(enemy.x, enemy.y, 0xc9fff0, this.lowGraphics ? 3 : 7)
        break
      case 'tank':
        this.spawnImpactParticles(enemy.x, enemy.y, 0xffc6b0, this.lowGraphics ? 4 : 9)
        break
    }

    if (projection) {
      const deathText =
        enemy.kind === 'boss'
          ? 'BREAK'
          : enemy.pattern === 'mirror'
            ? 'SHATTER'
            : enemy.pattern === 'ghost'
              ? 'CRUSH'
              : enemy.pattern === 'rebel'
                ? 'DROP'
                : enemy.pattern === 'slug' || enemy.pattern === 'spore'
                  ? 'BURST'
                  : 'SPLAT'
      this.spawnWordBurst(deathText, projection.screenX, projection.feetY - projection.height * 0.7, enemy.kind === 'boss' ? '#ffe6b8' : '#ffd7c9')

      if (enemy.kind === 'boss' && !this.lowGraphics) {
        this.spawnWordBurst('MEGA SPLAT', projection.screenX, projection.feetY - projection.height * 0.95, '#fff2b8')
      }
    }

    if (enemy.kind === 'boss') {
      this.spawnBossDeathShockwave(enemy)
    }
  }

  private spawnDeathEcho(enemy: EnemyUnit) {
    this.deathEchoes.push({
      x: enemy.x,
      y: enemy.y,
      age: 0,
      duration: enemy.kind === 'boss' ? 780 : 480,
      size: enemy.size,
      distanceBias: this.worldDistance(enemy),
      bodyColor: enemy.color,
      accentColor: enemy.accentColor,
      pattern: enemy.pattern,
      boss: enemy.kind === 'boss',
    })
  }

  private spawnTomatoSplat(enemy: EnemyUnit, strength: number) {
    const splatCount = this.lowGraphics ? Math.max(2, Math.floor(4 * strength)) : Math.max(5, Math.floor(8 * strength))
    for (let index = 0; index < splatCount; index += 1) {
      this.particles.push({
        x: enemy.x + Phaser.Math.FloatBetween(-8, 8),
        y: enemy.y + Phaser.Math.FloatBetween(-8, 8),
        z: Phaser.Math.Between(8, 36),
        vx: Phaser.Math.Between(-140, 140) * strength,
        vy: Phaser.Math.Between(-140, 140) * strength,
        vz: Phaser.Math.Between(10, 130) * strength,
        life: Phaser.Math.Between(220, 520),
        maxLife: 520,
        color: Phaser.Math.Between(0, 1) === 0 ? 0xd43d31 : 0xffb3a2,
        size: Phaser.Math.FloatBetween(0.9, 1.9) * strength,
      })
    }
  }

  private spawnBossDeathShockwave(enemy: EnemyUnit) {
    const burstCount = this.lowGraphics ? 8 : 18
    this.spawnRadialBurst(enemy.x, enemy.y, burstCount, 420, enemy.accentColor, 0, 10, enemy.id)
    this.spawnRadialBurst(enemy.x, enemy.y, this.lowGraphics ? 5 : 12, 320, 0xfff1b8, 0, 9, enemy.id)
    this.spawnImpactParticles(enemy.x, enemy.y, 0xfff1b8, this.lowGraphics ? 10 : 28)
    this.spawnImpactParticles(enemy.x, enemy.y, 0xff8f6e, this.lowGraphics ? 8 : 22)
    this.screenShake = Math.max(this.screenShake, 28)
    this.damageFlash = Math.max(this.damageFlash, 0.5)
    this.playExplosionSound(0.1, 70, 0.32)
  }

  private spawnDamageNumber(target: ShotTarget, amount: number, headshot: boolean, color?: string) {
    const shown = Math.max(1, Math.round(amount))
    this.spawnWordBurst(String(shown), target.screenX + Phaser.Math.Between(-10, 10), headshot ? target.headScreenY - 12 : target.screenY - 8, color ?? (headshot ? '#fff1a8' : '#ffd7c9'))
  }

  private triggerBossPhaseTransition(enemy: EnemyUnit) {
    const hpRatio = enemy.hp / enemy.maxHp
    const nextStage = hpRatio <= 0.33 ? 2 : hpRatio <= 0.66 ? 1 : 0

    if ((enemy.transitionStage ?? 0) >= nextStage || nextStage === 0) {
      return
    }

    enemy.transitionStage = nextStage
    enemy.telegraphUntil = this.time.now + 1000
    enemy.specialAt = Math.min(enemy.specialAt, this.time.now + 300)
    enemy.speed *= 1.06
    enemy.fireCooldown *= 0.92
    this.screenShake = Math.max(this.screenShake, 18)
    this.spawnImpactParticles(enemy.x, enemy.y, enemy.accentColor, this.lowGraphics ? 8 : 16)
    this.spawnRadialBurst(enemy.x, enemy.y, this.lowGraphics ? 4 : 8, 260 + nextStage * 20, enemy.accentColor, 0, 7, enemy.id)
    this.playTelegraphSound(140 + nextStage * 70, 0.04, 0.26)
    this.playExplosionSound(0.05, 80 + nextStage * 18, 0.16)

    const projection = this.projectWorld(enemy.x, enemy.y, enemy.size)
    if (projection) {
      this.spawnWordBurst(nextStage === 1 ? 'ENRAGED' : 'FINAL PHASE', projection.screenX, projection.feetY - projection.height, '#fff1ba')
    }

    this.setMessage(`${enemy.name} breaks into ${nextStage === 1 ? 'a harder phase' : 'its last phase'}.`)
  }

  private triggerIronReaperReveal(enemy: EnemyUnit) {
    if (this.isCrystalMawActive()) {
      return
    }

    this.secretBossAwakened = true
    enemy.alive = false
    enemy.hp = 0
    this.screenShake = Math.max(this.screenShake, 24)
    this.spawnImpactParticles(enemy.x, enemy.y, 0xf7fbff, this.lowGraphics ? 8 : 18)
    this.spawnImpactParticles(enemy.x, enemy.y, 0xb62525, this.lowGraphics ? 6 : 14)
    this.spawnRadialBurst(enemy.x, enemy.y, this.lowGraphics ? 6 : 12, 320, 0xf7fbff, 0, 8, enemy.id)
    this.playTelegraphSound(80, 0.06, 0.32)
    this.playExplosionSound(0.08, 60, 0.3)
    const projection = this.projectWorld(enemy.x, enemy.y, enemy.size)
    if (projection) {
      this.spawnWordBurst('UNSEALED', projection.screenX, projection.feetY - projection.height * 0.82, '#fff1d6')
    }
    this.setMessage('Iron Reaper splits open. A crystal cave mouth unfolds, and the Crystal Demon crawls out from inside.')
    this.spawnCombinedOneAt(enemy.x, enemy.y - 40)
  }

  private handleFinalBossDefeat(enemy: EnemyUnit) {
    if (enemy.name === 'Crystal Demon') {
      if (this.difficulty === 'nightmare') {
        this.startNightmareFinalBoss()
      } else {
        this.startBronzeFinale()
      }
      return true
    }

    if (this.finaleChainStage === 'bronze-duo' && (enemy.name === 'Bronze Reaper' || enemy.name === 'Iron Reaper')) {
      const duoAlive = this.enemies.some((unit) => unit.alive && (unit.name === 'Bronze Reaper' || unit.name === 'Iron Reaper'))
      if (!duoAlive) {
        this.startGoldFinale()
      }
      return true
    }

    if (this.finaleChainStage === 'gold' && enemy.name === 'Gold Reaper') {
      this.startEndingMeltdown()
      return true
    }

    if (this.finaleChainStage === 'nightmare-final' && enemy.name === 'Ultimate Reaper') {
      this.startNightmareEnding()
      return true
    }

    return false
  }

  private startBronzeFinale() {
    this.finaleChainStage = 'bronze-duo'
    this.enemies = this.enemies.filter((enemy) => enemy.alive)
    this.spawnBronzeReaper()
    this.spawnIronReaperReturns()
    this.startBossIntro('Bronze Reaper', 'A rough copy lurches free while Iron Reaper reforms beside it.', 0xffd1a8, 'reaper')
    this.spawnWordBurst('PHASE 2', gameWidth * 0.5, gameHeight * 0.24, '#ffe1bb')
    this.setMessage('Bronze Reaper rises beside Iron Reaper. Beat both to stop the harvest.')
  }

  private startGoldFinale() {
    this.finaleChainStage = 'gold'
    this.enemies = this.enemies.filter((enemy) => enemy.alive)
    this.spawnGoldReaper()
    this.startBossIntro('Gold Reaper', 'The last shining shell steps out of the melting grave.', 0xffefad, 'reaper')
    this.spawnWordBurst('FINAL SHELL', gameWidth * 0.5, gameHeight * 0.24, '#fff1b8')
    this.setMessage('Gold Reaper steps out last. End it for good.')
  }

  private startNightmareFinalBoss() {
    this.finaleChainStage = 'nightmare-final'
    this.enemies = this.enemies.filter((enemy) => enemy.alive)
    this.spawnUltimateReaper()
    this.startBossIntro('Ultimate Reaper', 'Iron Reaper fuses with the forest, the horde, and the moon itself.', 0xffdf82, 'reaper')
    this.spawnWordBurst('NIGHTMARE', gameWidth * 0.5, gameHeight * 0.24, '#ffe28d')
    this.setMessage('Nightmare ending unlocked. Ultimate Reaper takes every trick the forest has.')
  }

  private startEndingMeltdown() {
    this.finaleChainStage = 'done'
    this.enemies = []
    this.projectiles = []
    this.endingScene = {
      stage: 'meltdown',
      elapsed: 0,
      duration: 3400,
    }
    this.setEndingOverlay('meltdown')
    this.setMessage('Iron Reaper crashes down and starts melting into the dirt.')
  }

  private startNightmareEnding() {
    this.finaleChainStage = 'done'
    this.enemies = []
    this.projectiles = []
    this.endingScene = {
      stage: 'result',
      elapsed: 0,
      duration: 4200,
      outcome: 'nightmare',
    }
    this.completeEndingAchievement('nightmare')
    this.setEndingOverlay('nightmare-result')
    this.setMessage('Ultimate Reaper explodes. The moon pulls free and climbs back into the sky.')
  }

  private updateEndingScene(delta: number) {
    if (!this.endingScene) {
      return
    }

    this.endingScene.elapsed += delta

    if (this.endingScene.stage === 'meltdown' && this.endingScene.elapsed >= this.endingScene.duration) {
      this.endingScene = {
        stage: 'choice',
        elapsed: 0,
        duration: Number.POSITIVE_INFINITY,
      }
      this.setEndingOverlay('choice')
      this.setMessage('The cloak and broken scythe are still there. You have to choose.')
      return
    }

    if (this.endingScene.stage === 'result' && this.endingScene.elapsed >= this.endingScene.duration) {
      this.endingScene = {
        stage: 'credits',
        elapsed: 0,
        duration: Number.POSITIVE_INFINITY,
        outcome: this.endingScene.outcome,
      }
      this.setEndingOverlay('credits')
      return
    }
  }

  private chooseEnding(outcome: 'peace' | 'power') {
    if (!this.endingScene || this.endingScene.stage !== 'choice') {
      return
    }

    this.completeEndingAchievement(outcome)
    this.endingScene = {
      stage: 'result',
      elapsed: 0,
      duration: 4200,
      outcome,
    }
    this.setEndingOverlay(outcome === 'peace' ? 'peace-result' : 'power-result')
    this.setMessage(outcome === 'peace' ? 'You burn the cloak and scythe. The forest finally gets quiet.' : 'You wear the cloak. Red moonlight wakes behind you.')
  }

  private advanceEndingScene() {
    if (!this.endingScene) {
      return
    }

    if (this.endingScene.stage === 'credits') {
      this.endingScene = {
        stage: 'galaxy',
        elapsed: 0,
        duration: Number.POSITIVE_INFINITY,
        outcome: this.endingScene.outcome,
      }
      this.setEndingOverlay('galaxy')
      this.setMessage('You completed the game. The camera pulls back into the galaxy.')
      return
    }

    if (this.endingScene.stage === 'galaxy') {
      if (this.endingScene.finished) {
        return
      }
      this.finishEndingMission()
    }
  }

  private finishEndingMission() {
    this.missionOver = true
    this.finalRunMs = this.elapsedRunMs
    deathBannerEl.classList.add('hidden')
    deathBannerEl.classList.remove('live')
    this.endingScene = {
      stage: 'galaxy',
      elapsed: 0,
      duration: Number.POSITIVE_INFINITY,
      outcome: this.completedEnding ?? undefined,
      finished: true,
    }
    this.setEndingOverlay('galaxy')
    this.setMessage('You completed the game. Restart Run when you want to play again.')
  }

  private completeEndingAchievement(outcome: EndingPath) {
    this.completedEnding = outcome

    if (outcome === 'peace') {
      this.unlockedPeaceAchievement = true
      this.writeEndingAchievement(peaceAchievementStorageKey)
      return
    }

    if (outcome === 'power') {
      this.unlockedPowerAchievement = true
      this.writeEndingAchievement(powerAchievementStorageKey)
      return
    }

    if (!this.unlockedNightmareAchievement) {
      this.unlockedNightmareAchievement = true
      this.writeNightmareAchievement()
    }
  }

  private setEndingOverlay(mode: 'meltdown' | 'choice' | 'peace-result' | 'power-result' | 'nightmare-result' | 'credits' | 'galaxy') {
    endingScreenEl.classList.remove('hidden')
    endingActionsPanelEl.classList.remove('hidden')
    endingAchievementEl.classList.add('hidden')
    endingStatusEl.classList.add('hidden')
    endingBurnEl.classList.toggle('hidden', mode !== 'choice')
    endingWearEl.classList.toggle('hidden', mode !== 'choice')
    endingContinueEl.classList.toggle('hidden', !(mode === 'credits' || (mode === 'galaxy' && !this.endingScene?.finished)))
    endingRestartEl.classList.toggle('hidden', mode === 'choice' || mode === 'meltdown' || mode === 'credits' || (mode === 'galaxy' && !this.endingScene?.finished))
    endingContinueEl.textContent = mode === 'galaxy' ? 'Finish' : 'Continue'
    endingCardEl.className = `ending-card ${mode}`
    endingArtEl.className = `ending-art ${mode}`

    if (mode === 'meltdown') {
      endingTitleEl.textContent = 'Iron Reaper Falls'
      endingTextEl.textContent = 'The metal body slams into the ground, caves in, and starts melting into a glowing puddle. The blade folds away until only a stick, a ruined scythe, and the empty cloak stay behind.'
      endingStatusEl.textContent = 'The forest goes quiet while the metal keeps melting.'
      endingStatusEl.classList.remove('hidden')
      return
    }

    if (mode === 'choice') {
      endingTitleEl.textContent = 'Choose The Ending'
      endingTextEl.textContent = 'Burn the cloak and scythe for peace, or wear them and take the reaper power for yourself.'
      return
    }

    if (mode === 'peace-result') {
      endingTitleEl.textContent = 'Peace'
      endingTextEl.textContent = 'You burn the cloak and broken scythe. The forest breathes again, and the fight finally stops.'
      endingAchievementEl.textContent = 'Achievement unlocked: Peace'
      endingAchievementEl.classList.remove('hidden')
      endingStatusEl.textContent = 'The ending will move on in a moment.'
      endingStatusEl.classList.remove('hidden')
      return
    }

    if (mode === 'power-result') {
      endingTitleEl.textContent = 'Power'
      endingTextEl.textContent = 'You wear the cloak and lift a red scythe. Your eyes glow red while a red moon burns behind you.'
      endingAchievementEl.textContent = 'Achievement unlocked: Power'
      endingAchievementEl.classList.remove('hidden')
      endingStatusEl.textContent = 'The ending will move on in a moment.'
      endingStatusEl.classList.remove('hidden')
      return
    }

    if (mode === 'nightmare-result') {
      endingTitleEl.textContent = 'Ultimate Reaper Defeated'
      endingTextEl.textContent = 'The monster explodes apart. The moon returns to the sky, and a giant golden skull crashes down in front of you.'
      endingAchievementEl.textContent = 'Achievement unlocked: Pro Tomato'
      endingAchievementEl.classList.remove('hidden')
      endingStatusEl.textContent = 'The ending will move on in a moment.'
      endingStatusEl.classList.remove('hidden')
      return
    }

    if (mode === 'credits') {
      endingTitleEl.textContent = 'Credits'
      endingTextEl.textContent = 'The Last Crop - You completed the game. The Reapers are down, the moon is free, and the forest lives to see another night. Press Continue for the last screen.'
      return
    }

    endingTitleEl.textContent = 'Galaxy'
    endingTextEl.textContent = this.endingScene?.finished
      ? 'The camera keeps pulling back until the whole fight becomes one tiny spark inside a giant galaxy. This is the real end for now.'
      : 'The camera keeps pulling back until the whole fight becomes one tiny spark inside a giant galaxy.'
    if (this.endingScene?.finished) {
      endingStatusEl.textContent = `Run time: ${formatRunTime(this.finalRunMs ?? this.elapsedRunMs)}`
      endingStatusEl.classList.remove('hidden')
    }
  }

  private getDamageAgainstEnemy(target: ShotTarget | undefined, amount: number, aimY: number) {
    if (!target) {
      return amount
    }

    const enemy = target.enemy

    if (this.usesSniperDamageProfile()) {
      return aimY <= target.headScreenY + 18 ? 150 : 50
    }

    if (enemy.pattern === 'shield') {
      const towardPlayer = Math.atan2(this.player.y - enemy.y, this.player.x - enemy.x)
      const facingPlayer = Math.abs(wrapAngle(towardPlayer - this.player.angle)) < 0.4
      if (facingPlayer) {
        return Math.max(1, Math.floor(amount * 0.35))
      }
    }

    if (enemy.pattern === 'mantis' && enemy.telegraphUntil > this.time.now) {
      return Math.ceil(amount * 1.2)
    }

    return amount
  }

  private usesSniperDamageProfile() {
    return this.currentWeapon === 'rail-thorn' || this.currentWeapon === 'vine-sniper'
  }

  private isHeadshotWeaponHit(target: ShotTarget | undefined, aimY: number) {
    return (
      (this.currentWeapon === 'rail-thorn' || this.currentWeapon === 'vine-sniper' || this.currentWeapon === 'vine-rifle') &&
      !!target &&
      aimY <= target.headScreenY + 18
    )
  }

  private toggleUpgradeLock(upgrade: UpgradeKey) {
    this.lockedUpgrade = this.lockedUpgrade === upgrade ? null : upgrade
    this.setMessage(this.lockedUpgrade ? `${upgrade} locked. Save up your salvage.` : 'Upgrade lock cleared.')
  }

  private refreshUpgradeButtons() {
    upgradeButtons.forEach((button) => {
      const upgrade = button.dataset.upgrade as UpgradeKey | undefined
      if (!upgrade) {
        return
      }

      const affordable = this.salvage >= upgradeCosts[upgrade]
      button.style.outline = this.lockedUpgrade === upgrade ? '3px solid #fff1a8' : affordable ? '2px solid rgba(255,255,255,0.15)' : 'none'
      const lockButton = (button as HTMLButtonElement & { lockButton?: HTMLButtonElement }).lockButton
      if (lockButton) {
        lockButton.textContent = this.lockedUpgrade === upgrade ? 'Locked' : 'Lock'
      }
    })
  }

  private damagePlayer(amount: number, enemy?: EnemyUnit) {
    if (!this.player.alive || this.finisher) {
      return
    }

    if (this.melonArmorUntil > this.time.now) {
      this.spawnImpactParticles(this.player.x, this.player.y, 0x9ef58c, 6)
      return
    }

    const reducedAmount = Math.max(1, Math.round(amount * (1 - this.armor / 30)))
    this.player.hp = Math.max(this.player.hp - reducedAmount, 0)
    this.damageFlash = Math.max(this.damageFlash, Phaser.Math.Clamp(reducedAmount / 18, 0.35, 1))
    this.damageFlashSeverity = Math.max(this.damageFlashSeverity, Phaser.Math.Clamp(reducedAmount / 24, 0.25, 1))
    if (this.player.hp > 0) {
      return
    }

    this.player.alive = false

    if (enemy?.finisher === 'harvested') {
      this.startHarvesterFinisher(enemy)
      return
    }

    if (enemy?.finisher === 'stung' || enemy?.pattern === 'wasp') {
      this.startWaspFinisher(enemy)
      return
    }

    if (enemy?.finisher === 'splatted' || enemy?.pattern === 'ghost') {
      this.startGhostFinisher(enemy)
      return
    }

    if (enemy?.finisher === 'absorbed' || enemy?.pattern === 'combined') {
      this.startCombinedFinisher(enemy)
      return
    }

    if (enemy?.finisher === 'eaten' || enemy?.pattern === 'worm') {
      this.startWolfFinisher(enemy)
      return
    }

    this.endMission(false)
  }

  private startWolfFinisher(enemy: EnemyUnit) {
    this.hideDeathSummary()
    deathTitleEl.textContent = 'EATEN ALIVE'
    deathSubtitleEl.textContent = 'One wolf held you down while the other went for the throat.'
    deathBannerEl.classList.remove('hidden')
    deathBannerEl.classList.add('live')
    this.finisher = {
      kind: 'eaten',
      enemyName: enemy.name,
      elapsed: 0,
      duration: 2400,
      possession: 0,
      seeds: [],
    }
    this.setMessage('The pack closes in.')
    this.playTelegraphSound(70, 0.05, 0.18)
    this.playExplosionSound(0.06, 90, 0.22)
  }

  private startHarvesterFinisher(enemy: EnemyUnit) {
    this.hideDeathSummary()
    deathTitleEl.textContent = 'HARVESTED'
    deathSubtitleEl.textContent = 'Your seeds were taken.'
    deathBannerEl.classList.remove('hidden')
    deathBannerEl.classList.add('live')
    this.finisher = {
      kind: 'harvested',
      enemyName: enemy.name,
      elapsed: 0,
      duration: 2300,
      possession: 0,
      seeds: Array.from({ length: 16 }, (_, index) => ({
        angle: (Math.PI * 2 * index) / 16,
        radius: Phaser.Math.FloatBetween(20, 110),
        drift: Phaser.Math.FloatBetween(-0.8, 0.8),
      })),
    }
    this.setMessage('HARVESTED.')
    this.playExplosionSound(0.09, 80, 0.3)
  }

  private startWaspFinisher(enemy: EnemyUnit) {
    this.hideDeathSummary()
    deathTitleEl.textContent = 'STUNG OUT'
    deathSubtitleEl.textContent = 'Worker wasps buried their stingers in your face.'
    deathBannerEl.classList.remove('hidden')
    deathBannerEl.classList.add('live')
    this.finisher = {
      kind: 'stung',
      enemyName: enemy.name,
      elapsed: 0,
      duration: 2200,
      possession: 0,
      seeds: [],
    }
    this.setMessage('The swarm got through.')
    this.playTelegraphSound(760, 0.032, 0.08)
    this.playExplosionSound(0.05, 110, 0.2)
  }

  private startGhostFinisher(enemy: EnemyUnit) {
    this.hideDeathSummary()
    deathTitleEl.textContent = 'YOU DIED'
    deathSubtitleEl.textContent = 'Tomato juice and steel came down together.'
    deathBannerEl.classList.remove('hidden')
    deathBannerEl.classList.add('live')
    this.finisher = {
      kind: 'splatted',
      enemyName: enemy.name,
      elapsed: 0,
      duration: 2800,
      possession: 0,
      seeds: [],
    }
    this.setMessage('Possessed, crushed, and splattered.')
    this.playTelegraphSound(90, 0.04, 0.3)
    this.playExplosionSound(0.07, 70, 0.24)
  }

  private startCombinedFinisher(enemy: EnemyUnit) {
    this.hideDeathSummary()
    deathTitleEl.textContent = 'ABSORBED'
    deathSubtitleEl.textContent = 'The crystal cave was its mouth. You slide into the monster belly below.'
    deathBannerEl.classList.remove('hidden')
    deathBannerEl.classList.add('live')
    this.finisher = {
      kind: 'absorbed',
      enemyName: enemy.name,
      elapsed: 0,
      duration: 3200,
      possession: 0,
      seeds: Array.from({ length: 10 }, (_, index) => ({
        angle: (Math.PI * 2 * index) / 10,
        radius: Phaser.Math.FloatBetween(60, 180),
        drift: Phaser.Math.FloatBetween(-0.6, 0.6),
      })),
    }
    this.setMessage('The crystal cave opens wider and pulls you into its belly.')
    this.playTelegraphSound(120, 0.05, 0.34)
    this.playExplosionSound(0.09, 60, 0.26)
  }

  private updateFinisher(delta: number) {
    if (!this.finisher) {
      return
    }

    this.finisher.elapsed += delta
    if (this.finisher.elapsed >= this.finisher.duration) {
      this.finisher = null
      this.endMission(false)
    }
  }

  private endMission(victory: boolean) {
    this.missionOver = true
    this.finalRunMs = this.elapsedRunMs

    if (victory && this.completedEnding && this.endingScene) {
      deathBannerEl.classList.add('hidden')
      deathBannerEl.classList.remove('live')
      return
    }

    this.showDeathSummary(victory)
    if (victory) {
      const nightmareClear = this.completedEnding === 'nightmare'
      const ironReaperClear = this.wave >= this.maxWaves
      const endingOutcome = this.completedEnding
      if (this.runMode === 'speedrun' && this.finalRunMs > 0) {
        if (this.bestSpeedrunMs === null || this.finalRunMs < this.bestSpeedrunMs) {
          this.bestSpeedrunMs = this.finalRunMs
          this.writeBestSpeedrun(this.finalRunMs)
        }
      }
      if (nightmareClear && !this.unlockedNightmareAchievement) {
        this.unlockedNightmareAchievement = true
        this.writeNightmareAchievement()
      }
      deathBannerEl.classList.remove('live')
      deathBannerEl.classList.remove('hidden')
      victoryArtEl.classList.toggle('hidden', !nightmareClear)
      reaperVictoryArtEl.classList.toggle('hidden', nightmareClear || !ironReaperClear || endingOutcome === 'peace' || endingOutcome === 'power')
      deathTitleEl.textContent = nightmareClear ? 'PRO TOMATO' : endingOutcome === 'power' ? 'POWER' : endingOutcome === 'peace' ? 'PEACE' : ironReaperClear ? 'IRON REAPER FALLS' : 'THE LAST CROP CLEARED'
      deathSubtitleEl.textContent = nightmareClear
        ? `Nightmare clear - ${formatRunTime(this.finalRunMs)} - secret achievement unlocked`
        : endingOutcome === 'power'
          ? `Power ending - ${formatRunTime(this.finalRunMs)}`
          : endingOutcome === 'peace'
            ? `Peace ending - ${formatRunTime(this.finalRunMs)}`
        : ironReaperClear
          ? `The graveyard machine is scrap - ${formatRunTime(this.finalRunMs)}`
          : `${this.runMode === 'speedrun' ? 'Speedrun clear' : 'Run complete'} - ${formatRunTime(this.finalRunMs)}`
      this.setMessage(
        nightmareClear
          ? `You beat Nightmare Mode and unlocked Pro Tomato. The tomato stands on every boss you dropped.`
          : endingOutcome === 'power'
            ? 'You took the cloak and scythe. The new reaper stands under a red moon.'
            : endingOutcome === 'peace'
              ? 'You burned the cloak and scythe. The forest gets peace at last.'
          : ironReaperClear
            ? `Iron Reaper is down. The lane is quiet again, and dawn starts to come back.`
            : `Sector clear in ${formatRunTime(this.finalRunMs)}. Use Restart Run to go again.`,
      )
      return
    }

    if (deathBannerEl.classList.contains('hidden')) {
      deathTitleEl.textContent = 'SYSTEM FAILURE'
      victoryArtEl.classList.add('hidden')
      reaperVictoryArtEl.classList.add('hidden')
      deathSubtitleEl.textContent = `Run ended at ${formatRunTime(this.finalRunMs ?? this.elapsedRunMs)}.`
      deathBannerEl.classList.remove('hidden')
    }

    this.setMessage('Strike tomato lost. Use Restart Run to redeploy.')
  }

  private refreshUi() {
    const theme = difficultyThemes[this.difficulty]
    document.documentElement.style.setProperty('--accent', theme.accent)
    document.documentElement.style.setProperty('--accent-2', theme.accent2)
    document.documentElement.style.setProperty('--warning', theme.warning)
    document.documentElement.style.setProperty('--panel-border', theme.border)

    if (!this.missionOver && !this.finisher) {
      this.elapsedRunMs = Math.max(0, this.time.now - this.runStartAt)
    }

    healthEl.textContent = `${Math.max(this.player.hp, 0)} / ${this.player.maxHp}`
    healthFillEl.style.width = `${(Math.max(this.player.hp, 0) / this.player.maxHp) * 100}%`
    squadEl.textContent = `${this.supportDrones} drones / ${this.supportDamage} dmg`
    waveEl.textContent = `${Math.min(this.wave, this.maxWaves)} / ${this.maxWaves}`
    salvageEl.textContent = `${this.salvage}`
    armorEl.textContent = `${this.armor}`
    weaponEl.textContent = this.getWeaponDisplayName(this.currentWeapon)
    weaponRarityEl.textContent = weaponRarities[this.currentWeapon]
    modeEl.textContent = this.runMode === 'speedrun' ? 'Speedrun' : 'Standard'
    timerEl.textContent = formatRunTime(this.finalRunMs ?? this.elapsedRunMs)
    bestTimeEl.textContent = this.bestSpeedrunMs === null ? '--:--.-' : formatRunTime(this.bestSpeedrunMs)
    levelEl.textContent = `${this.level}`
    xpEl.textContent = `${this.xp} / ${this.nextLevelXp}`
    const scopeSeconds = Math.max(0, Math.ceil((this.sapScopeActiveUntil - this.time.now) / 1000))
    const melonSeconds = Math.max(0, Math.ceil((this.melonArmorUntil - this.time.now) / 1000))
    const itemsText = `E${this.sapScopeCharges}${scopeSeconds > 0 ? ` ${scopeSeconds}s` : ''} | P${this.melonSeedCharges}${melonSeconds > 0 ? ` ${melonSeconds}s` : ''} | Q${this.sleepySeedCharges}`
    itemsEl.textContent = itemsText
    hudHpEl.textContent = `${Math.max(this.player.hp, 0)} / ${this.player.maxHp}`
    hudWaveEl.textContent = `${Math.min(this.wave, this.maxWaves)} / ${this.maxWaves}`
    hudSalvageEl.textContent = `${this.salvage}`
    hudArmorEl.textContent = `${this.armor}`
    hudGunEl.textContent = this.getWeaponDisplayName(this.currentWeapon)
    hudItemsEl.textContent = itemsText
    hudTimeEl.textContent = formatRunTime(this.finalRunMs ?? this.elapsedRunMs)
    hudLevelEl.textContent = `${this.level}`
    speedrunToggleEl.textContent = `Speedrun Mode: ${this.runMode === 'speedrun' ? 'On' : 'Off'}`
    difficultyToggleEl.textContent = `Difficulty: ${difficultyLabels[this.difficulty]}`
    const unlockedEndings = [
      this.unlockedNightmareAchievement ? 'Pro Tomato' : '',
      this.unlockedPeaceAchievement ? 'Peace' : '',
      this.unlockedPowerAchievement ? 'Power' : '',
    ].filter(Boolean)
    nightmareBadgeEl.classList.toggle('hidden', unlockedEndings.length === 0)
    nightmareBadgeEl.textContent = unlockedEndings.length > 0 ? `Endings: ${unlockedEndings.join(' / ')}` : 'No endings yet'
    nightmareBadgeEl.title = unlockedEndings.join(' / ')
    mobileHpEl.textContent = `HP ${Math.max(this.player.hp, 0)}`
    mobileWaveEl.textContent = `W${Math.min(this.wave, this.maxWaves)}`
    mobileSalvageEl.textContent = `S${this.salvage}`
    mobileGunEl.textContent = this.getWeaponDisplayName(this.currentWeapon).replace(' Shooter', '').replace(' Rifle', '')
    mobileItemEl.textContent = `E${this.sapScopeCharges}${scopeSeconds > 0 ? '*' : ''} P${this.melonSeedCharges}${melonSeconds > 0 ? '*' : ''} Q${this.sleepySeedCharges}`
    mobileScopeEl.textContent = `E ${this.sapScopeCharges}${scopeSeconds > 0 ? '*' : ''}`
    mobileMelonEl.textContent = `P ${this.melonSeedCharges}${melonSeconds > 0 ? '*' : ''}`
    mobileSleepyEl.textContent = `Q ${this.sleepySeedCharges}`
    mobileScopeEl.classList.toggle('empty', this.sapScopeCharges <= 0 && scopeSeconds <= 0)
    mobileMelonEl.classList.toggle('empty', this.melonSeedCharges <= 0 && melonSeconds <= 0)
    mobileSleepyEl.classList.toggle('empty', this.sleepySeedCharges <= 0)
    this.refreshUpgradeButtons()
    mobileWeaponButtons.forEach((button) => {
      const weapon = button.dataset.weapon as WeaponKey | undefined
      if (!weapon) {
        return
      }

      button.classList.toggle('active', this.currentWeapon === weapon)
      button.classList.toggle('locked', !this.unlockedWeapons.has(weapon))
    })

    this.refreshRadar()

    const activeBoss = this.enemies.find((enemy) => enemy.alive && enemy.bossCore)
    if (activeBoss) {
      bossBarShellEl.classList.remove('hidden')
      bossNameEl.textContent = activeBoss.name === 'Mirror Tomato' ? 'YOURSELF' : activeBoss.name
      bossBarFillEl.style.width = `${(activeBoss.hp / activeBoss.maxHp) * 100}%`
    } else {
      bossBarShellEl.classList.add('hidden')
      bossBarFillEl.style.width = '0%'
    }
  }

  private refreshRadar() {
    const radarRange = 980
    const targetSweep = Phaser.Math.Angle.Wrap(this.player.angle)
    this.radarSweepAngle = Phaser.Math.Angle.RotateTo(this.radarSweepAngle, targetSweep, 0.12)
    radarSweepEl.style.transform = `rotate(${this.radarSweepAngle}rad)`
    const dots = this.enemies
      .filter((enemy) => enemy.alive)
      .map((enemy) => {
        const dx = enemy.x - this.player.x
        const dy = enemy.y - this.player.y
        const distance = Math.hypot(dx, dy)
        if (distance > radarRange) {
          return ''
        }

        const angle = Math.atan2(dy, dx) - this.player.angle
        const radius = Math.min(42, (distance / radarRange) * 42)
        const x = 50 + Math.cos(angle) * radius
        const y = 50 + Math.sin(angle) * radius
        const color = enemy.bossCore ? '#fff1ba' : enemy.pattern === 'flitter' ? '#9fffd8' : enemy.pattern === 'tank' ? '#ff9b7e' : '#d7f7be'
        const size = enemy.bossCore ? 8 : enemy.pattern === 'tank' ? 6 : 4
        return `<span class="radar-dot${enemy.bossCore ? ' boss' : ''}" style="left:${x}%;top:${y}%;width:${size}px;height:${size}px;background:${color}"></span>`
      })
      .join('')

    radarDotsEl.innerHTML = dots
  }

  private showDeathSummary(victory: boolean) {
    const endTime = formatRunTime(this.finalRunMs ?? this.elapsedRunMs)
    const resultLabel = victory ? (this.difficulty === 'nightmare' ? 'Pro Tomato' : 'Run clear') : 'Run lost'
    deathStatsEl.textContent = `${resultLabel} - ${difficultyLabels[this.difficulty]} - Wave ${Math.min(this.wave, this.maxWaves)} - ${endTime} - ${this.salvage} salvage`
    deathActionsEl.classList.remove('hidden')
  }

  private hideDeathSummary() {
    victoryArtEl.classList.add('hidden')
    reaperVictoryArtEl.classList.add('hidden')
    deathStatsEl.textContent = 'Wave 1 - 00:00.0 - 0 salvage'
    deathActionsEl.classList.add('hidden')
  }

  private renderScene(time: number) {
    const graphics = this.graphics
    graphics.clear()

    const shakeX = this.screenShake > 0 ? Phaser.Math.FloatBetween(-this.screenShake, this.screenShake) : 0
    const shakeY = this.screenShake > 0 ? Phaser.Math.FloatBetween(-this.screenShake, this.screenShake) : 0
    const activeBoss = this.enemies.find((enemy) => enemy.alive && enemy.bossCore)
    const bossWarp = activeBoss ? Phaser.Math.Clamp(1 - activeBoss.hp / activeBoss.maxHp, 0.08, 0.4) : 0
    const warpWave = activeBoss ? Math.sin(time * 0.006) * bossWarp * 18 : 0
    const viewHorizon = horizonY + this.pointerPitch * 36 + shakeY * 0.3 + warpWave
    const crystalBossActive = this.isCrystalMawActive()

    const skyByWave = {
      1: [0x20374f, 0x4f784c, 0x7b5d3a, 0x314928],
      2: [0x2a2f53, 0x476143, 0x655035, 0x283922],
      3: [0x223249, 0x3d5b40, 0x5f4a34, 0x24351f],
      4: [0x2f244a, 0x4c4258, 0x563d34, 0x211d27],
      5: [0x180d26, 0x35215f, 0x25192f, 0x09070f],
    } as const
    const nightmareSky = [0x020203, 0x08060b, 0x12070a, 0x010102] as const
    const skyColors = crystalBossActive
      ? [0x120d20, 0x3c2367, 0x1f1835, 0x09070f]
      : this.difficulty === 'nightmare'
        ? nightmareSky
        : skyByWave[Math.min(this.wave, 5) as 1 | 2 | 3 | 4 | 5]
    graphics.fillGradientStyle(skyColors[0], skyColors[1], skyColors[2], skyColors[3], 1)
    graphics.fillRect(0, 0, gameWidth, gameHeight)

    if (!this.lowGraphics) {
      if (crystalBossActive) {
        const skyWave = Math.sin(time * 0.0009) * 26
        graphics.fillStyle(0xb999ff, 0.09)
        graphics.fillEllipse(gameWidth * 0.5 + skyWave, 98, 520, 140)
        graphics.fillStyle(0x96f3ff, 0.07)
        graphics.fillEllipse(gameWidth * 0.24 - skyWave * 0.7, 132, 300, 96)
        graphics.fillStyle(0xe0b8ff, 0.05)
        graphics.fillEllipse(gameWidth * 0.68 + skyWave * 0.5, 118, 360, 88)
      } else {
        const sunDrift = Math.sin(time * 0.0007) * 18
        if (this.difficulty === 'nightmare') {
          graphics.fillStyle(0x4f0008, 0.34)
          graphics.fillCircle(gameWidth * 0.78 + sunDrift, 92, 68)
          graphics.fillStyle(0xff4d5f, 0.2)
          graphics.fillCircle(gameWidth * 0.78 + sunDrift, 92, 52)
          graphics.fillStyle(0x4a090f, 0.1)
          graphics.fillEllipse(gameWidth * 0.76 + sunDrift * 0.8, 106, 220, 84)
        } else {
          graphics.fillStyle(0xf2cf8a, 0.12)
          graphics.fillCircle(gameWidth * 0.78 + sunDrift, 94, 72)
          graphics.fillStyle(0xf8e4ad, 0.06)
          graphics.fillEllipse(gameWidth * 0.74 + sunDrift * 0.8, 104, 220, 84)
          graphics.fillStyle(0xc6f4a6, 0.05)
          graphics.fillEllipse(gameWidth * 0.2 - sunDrift * 0.6, 140, 320, 100)
          graphics.fillStyle(0xe7f3bf, 0.04)
          graphics.fillEllipse(gameWidth * 0.5 + sunDrift * 0.3, 126, 420, 70)
        }
      }
    }

    graphics.fillStyle(crystalBossActive ? 0x110d1c : 0x162117, 0.74)
    graphics.fillRect(0, viewHorizon, gameWidth, gameHeight - viewHorizon)
    graphics.fillStyle(crystalBossActive ? 0x5e43a8 : 0x45603a, this.lowGraphics ? 0.2 : 0.3)
    for (let index = 0; index < (this.lowGraphics ? 5 : 9); index += 1) {
      const y = viewHorizon + 18 + index * 50
      graphics.fillRect(0, y, gameWidth, 2 + index)
    }

    graphics.lineStyle(2, crystalBossActive ? 0xb7efff : 0x709462, this.lowGraphics ? 0.14 : 0.28)
    for (let index = this.lowGraphics ? -3 : -5; index <= (this.lowGraphics ? 3 : 5); index += 1) {
      const startX = gameWidth * 0.5 + index * 84 + shakeX * 0.1
      graphics.beginPath()
      graphics.moveTo(startX, viewHorizon)
      graphics.lineTo(gameWidth * 0.5 + index * 220 + shakeX, gameHeight)
      graphics.strokePath()
    }

    if (!this.lowGraphics) {
      if (crystalBossActive) {
        graphics.fillStyle(0x9cefff, 0.18)
        for (let index = 0; index < 7; index += 1) {
          const crystalX = index * 190 + ((index % 2) * 56) + Math.sin(time * 0.0014 + index) * 18
          const crystalLift = Math.sin(time * 0.0021 + index * 0.8) * 8
          graphics.fillTriangle(crystalX, viewHorizon + 42 + crystalLift, crystalX + 44, 44 + crystalLift, crystalX + 88, viewHorizon + 42 + crystalLift)
          graphics.fillTriangle(crystalX + 18, viewHorizon + 82 + crystalLift, crystalX + 42, 20 + crystalLift, crystalX + 74, viewHorizon + 82 + crystalLift)
        }
      } else {
        graphics.fillStyle(0x20351f, 0.22)
        for (let index = 0; index < 6; index += 1) {
          const treeX = index * 180 + ((index % 2) * 60)
          const sway = Math.sin(time * 0.0018 + index * 0.7) * 16
          const topY = 30 + Math.cos(time * 0.0012 + index) * 5
          graphics.fillTriangle(treeX, viewHorizon + 30, treeX + 50 + sway, topY, treeX + 100, viewHorizon + 30)
          graphics.fillTriangle(treeX + 20, viewHorizon + 70, treeX + 50 + sway * 0.8, 10 + Math.cos(time * 0.0016 + index * 1.3) * 6, treeX + 80, viewHorizon + 70)
        }
      }
    }

    this.drawAtmosphere(viewHorizon, time, crystalBossActive, bossWarp)

    this.drawGroundReference(viewHorizon, shakeX, shakeY, time)
    this.drawNightmareStormMarker(time)
    this.drawWorldObjects(viewHorizon, shakeX, shakeY, time)
    if (!this.lowGraphics) {
      this.drawTracers()
    }
    this.drawWeapon(time, shakeX, shakeY)
    this.drawCrosshair(shakeX, shakeY)
    this.drawDamageOverlay()
    this.drawBossIntroOverlay()

    if (this.finisher) {
      this.drawFinisher(viewHorizon)
    }
  }

  private drawGroundReference(viewHorizon: number, shakeX: number, shakeY: number, time: number) {
    const centerX = gameWidth * 0.5 + shakeX * 0.15
    const nearY = gameHeight + shakeY * 0.2
    const laneOffset = Math.sin(this.player.angle) * 110
    const crystalBossActive = this.isCrystalMawActive()

    this.graphics.fillStyle(crystalBossActive ? 0x281947 : 0x2e2418, 0.76)
    this.graphics.fillTriangle(centerX - 210 + laneOffset, nearY, centerX + 210 + laneOffset, nearY, centerX, viewHorizon + 18)

    this.graphics.fillStyle(crystalBossActive ? 0x74dfff : 0xd7b26b, this.lowGraphics ? 0.07 : 0.14)
    this.graphics.fillTriangle(centerX - 74 + laneOffset * 0.9, nearY, centerX + 74 + laneOffset * 0.9, nearY, centerX, viewHorizon + 40)

    this.graphics.lineStyle(3, crystalBossActive ? 0xcff7ff : 0x8d744d, 0.72)
    this.graphics.beginPath()
    this.graphics.moveTo(centerX - 136 + laneOffset, nearY)
    this.graphics.lineTo(centerX - 18, viewHorizon + 24)
    this.graphics.moveTo(centerX + 136 + laneOffset, nearY)
    this.graphics.lineTo(centerX + 18, viewHorizon + 24)
    this.graphics.strokePath()

    for (let index = 0; index < 6; index += 1) {
      const depth = index / 5
      const y = Phaser.Math.Linear(nearY - 28, viewHorizon + 28, depth) + Math.sin(time * 0.002 + index * 0.9) * (1 - depth) * 7
      const width = Phaser.Math.Linear(200, 18, depth)
      const drift = laneOffset * (1 - depth * 0.82)
      this.graphics.lineStyle(2, crystalBossActive ? 0xaeeeff : 0xb89961, Phaser.Math.Linear(0.28, 0.08, depth))
      this.graphics.beginPath()
      this.graphics.moveTo(centerX - width + drift, y)
      this.graphics.lineTo(centerX + width + drift, y)
      this.graphics.strokePath()
    }

    for (let side = -1; side <= 1; side += 2) {
      for (let index = 0; index < 5; index += 1) {
        const depth = index / 4
        const postY = Phaser.Math.Linear(nearY - 34, viewHorizon + 60, depth)
        const postX = centerX + side * Phaser.Math.Linear(310, 46, depth) + laneOffset * (1 - depth) + Math.sin(time * 0.0022 + index + side) * (1 - depth) * 5
        const postHeight = Phaser.Math.Linear(34, 10, depth)
        if (crystalBossActive) {
          this.graphics.fillStyle(0x82eeff, Phaser.Math.Linear(0.78, 0.18, depth))
          this.graphics.fillTriangle(postX, postY - postHeight, postX + 8, postY, postX - 8, postY)
        } else {
          this.graphics.fillStyle(0x5a4029, Phaser.Math.Linear(0.78, 0.18, depth))
          this.graphics.fillRect(postX - 3, postY - postHeight, 6, postHeight)
        }
      }
    }

    if (this.lowGraphics) {
      return
    }

    if (crystalBossActive) {
      this.graphics.fillStyle(0xbec5d0, 0.5)
      this.graphics.fillEllipse(centerX - 146 + laneOffset, nearY - 74, 42, 22)
      this.graphics.fillEllipse(centerX - 142 + laneOffset, nearY - 108, 26, 32)
      this.graphics.lineStyle(3, 0xbec5d0, 0.56)
      this.graphics.beginPath()
      this.graphics.moveTo(centerX - 156 + laneOffset, nearY - 84)
      this.graphics.lineTo(centerX - 180 + laneOffset, nearY - 138)
      this.graphics.strokePath()
      this.graphics.lineStyle(4, 0x91683b, 0.72)
      this.graphics.beginPath()
      this.graphics.moveTo(centerX - 178 + laneOffset, nearY - 144)
      this.graphics.lineTo(centerX - 132 + laneOffset, nearY - 206)
      this.graphics.strokePath()
      this.graphics.fillStyle(0x9bf1ff, 0.84)
      this.graphics.fillTriangle(centerX - 132 + laneOffset, nearY - 206, centerX - 112 + laneOffset, nearY - 198, centerX - 142 + laneOffset, nearY - 176)
    }

    for (let index = 0; index < 12; index += 1) {
      const depth = ((index + (time * 0.00018 + this.player.angle * 0.4)) % 12) / 12
      const rockY = Phaser.Math.Linear(nearY - 20, viewHorizon + 34, depth) + Math.sin(time * 0.0024 + index * 1.7) * (1 - depth) * 5
      const spread = Phaser.Math.Linear(280, 34, depth)
      const rockX = centerX + Math.sin(index * 19.31 + time * 0.0009) * spread + laneOffset * (1 - depth)
      const rockSize = Phaser.Math.Linear(12, 3, depth)
      if (crystalBossActive) {
        this.graphics.fillStyle(index % 2 === 0 ? 0x85efff : 0xa676ff, 0.16 + (1 - depth) * 0.2)
        this.graphics.fillTriangle(rockX, rockY - rockSize, rockX + rockSize * 0.9, rockY + rockSize, rockX - rockSize * 0.9, rockY + rockSize)
      } else {
        this.graphics.fillStyle(index % 2 === 0 ? 0x4e5d35 : 0x6a5640, 0.16 + (1 - depth) * 0.14)
        this.graphics.fillEllipse(rockX, rockY, rockSize * 1.3, rockSize)
      }
    }
  }

  private drawAtmosphere(viewHorizon: number, time: number, crystalBossActive: boolean, bossWarp: number) {
    if (!this.lowGraphics) {
      const fogAlpha = crystalBossActive ? 0.12 : this.difficulty === 'nightmare' ? 0.13 : 0.08 + Math.min(this.wave, 5) * 0.012
      this.graphics.fillStyle(crystalBossActive ? 0xa58bff : this.difficulty === 'nightmare' ? 0x401015 : 0xd8f0bc, fogAlpha)
      this.graphics.fillEllipse(gameWidth * 0.5 + Math.sin(time * 0.0007) * 40, viewHorizon + 90, gameWidth * 0.92, 180)
      this.graphics.fillEllipse(gameWidth * 0.22 - Math.sin(time * 0.0008) * 26, viewHorizon + 124, gameWidth * 0.5, 120)
      this.graphics.fillEllipse(gameWidth * 0.78 + Math.cos(time * 0.00075) * 24, viewHorizon + 136, gameWidth * 0.46, 110)
    }

    const leafCount = this.lowGraphics ? 8 : 18
    for (let index = 0; index < leafCount; index += 1) {
      const drift = ((time * (crystalBossActive ? 0.18 : 0.12)) + index * 91) % (gameHeight + 120)
      const leafY = viewHorizon + (drift % (gameHeight - viewHorizon + 100)) - 40
      const leafX = ((index * 143 + time * 0.05 * (index % 2 === 0 ? 1 : -1)) % (gameWidth + 120)) - 60 + Math.sin(time * 0.0018 + index) * 28
      const tilt = Math.sin(time * 0.005 + index * 0.8)
      if (crystalBossActive) {
        this.graphics.fillStyle(index % 2 === 0 ? 0x9cefff : 0xc59bff, 0.22)
        this.graphics.fillTriangle(leafX, leafY - 7, leafX + 6 + tilt * 4, leafY + 8, leafX - 6 + tilt * 4, leafY + 8)
      } else if (this.difficulty === 'nightmare') {
        this.graphics.fillStyle(index % 2 === 0 ? 0x461017 : 0x6f141b, 0.24)
        this.graphics.fillEllipse(leafX, leafY, 14, 7)
      } else {
        const leafColor = index % 3 === 0 ? 0xd6b76a : index % 3 === 1 ? 0x8fc768 : 0xb05836
        this.graphics.fillStyle(leafColor, 0.28)
        this.graphics.fillEllipse(leafX, leafY, 14, 7)
      }
    }

    if ((this.wave >= 3 || this.difficulty === 'nightmare') && !crystalBossActive) {
      const rainCount = this.difficulty === 'nightmare' ? (this.lowGraphics ? 26 : 64) : this.lowGraphics ? 18 : 40
      this.graphics.lineStyle(2, this.difficulty === 'nightmare' ? 0xcfe5ff : 0xdff6ff, this.difficulty === 'nightmare' ? 0.22 : 0.1 + this.wave * 0.015)
      for (let index = 0; index < rainCount; index += 1) {
        const rainX = (index * 67 + time * (this.difficulty === 'nightmare' ? 1.1 : 0.7)) % (gameWidth + 80) - 40
        const rainY = viewHorizon - 50 + ((time * (this.difficulty === 'nightmare' ? 1.3 : 0.9) + index * 53) % (gameHeight - viewHorizon + 160))
        const slant = (this.difficulty === 'nightmare' ? 18 : 12) + bossWarp * 60
        this.graphics.beginPath()
        this.graphics.moveTo(rainX, rainY)
        this.graphics.lineTo(rainX - slant, rainY + (this.difficulty === 'nightmare' ? 34 : 24))
        this.graphics.strokePath()
      }

      const lightningPulse = this.difficulty === 'nightmare'
        ? Math.max(0, Math.sin(time * 0.0022) - 0.96) * 42
        : Math.max(0, Math.sin(time * 0.0017) - 0.985) * 34
      if (lightningPulse > 0) {
        if (time - this.lastLightningAt > 1200) {
          this.lastLightningAt = time
          this.playThunderSound()
        }
        this.graphics.fillStyle(0xeaf6ff, Math.min(this.difficulty === 'nightmare' ? 0.3 : 0.22, lightningPulse))
        this.graphics.fillRect(0, 0, gameWidth, viewHorizon + 110)
        this.graphics.lineStyle(4, 0xf7fbff, 0.38)
        this.graphics.beginPath()
        this.graphics.moveTo(gameWidth * 0.18, 0)
        this.graphics.lineTo(gameWidth * 0.14, 90)
        this.graphics.lineTo(gameWidth * 0.2, 160)
        this.graphics.lineTo(gameWidth * 0.16, 240)
        this.graphics.strokePath()
        this.graphics.beginPath()
        this.graphics.moveTo(gameWidth * 0.78, 0)
        this.graphics.lineTo(gameWidth * 0.74, 70)
        this.graphics.lineTo(gameWidth * 0.82, 150)
        this.graphics.lineTo(gameWidth * 0.76, 220)
        this.graphics.strokePath()
      }
    }

    if (bossWarp > 0) {
      this.graphics.lineStyle(3, crystalBossActive ? 0xbbf5ff : 0xffd8b8, 0.12 + bossWarp * 0.28)
      for (let index = 0; index < 5; index += 1) {
        const width = gameWidth * (0.24 + index * 0.12)
        const warpY = viewHorizon + 40 + index * 68
        this.graphics.strokeEllipse(gameWidth * 0.5 + Math.sin(time * 0.004 + index) * bossWarp * 30, warpY, width, 46 + index * 10)
      }
    }
  }

  private drawNightmareStormMarker(time: number) {
    if (!this.nightmareStorm) {
      return
    }

    const projection = this.projectWorld(this.nightmareStorm.anchorX, this.nightmareStorm.anchorY, 0.8)
    if (!projection) {
      return
    }

    const pulse = 0.45 + Math.sin(time * 0.018) * 0.2
    this.graphics.lineStyle(3, 0xf7fbff, pulse)
    this.graphics.strokeEllipse(projection.screenX, projection.feetY - 8, projection.width * 1.4, projection.height * 0.22)
    this.graphics.lineStyle(2, 0xff6476, 0.72)
    this.graphics.strokeEllipse(projection.screenX, projection.feetY - 8, projection.width * 0.86, projection.height * 0.12)
    this.graphics.lineStyle(3, 0xeaf6ff, 0.45)
    this.graphics.beginPath()
    this.graphics.moveTo(projection.screenX, projection.feetY - projection.height * 1.1)
    this.graphics.lineTo(projection.screenX - 12, projection.feetY - projection.height * 0.72)
    this.graphics.lineTo(projection.screenX + 6, projection.feetY - projection.height * 0.52)
    this.graphics.lineTo(projection.screenX - 8, projection.feetY - projection.height * 0.26)
    this.graphics.strokePath()
  }

  private drawWorldObjects(viewHorizon: number, shakeX: number, shakeY: number, time: number) {
    const renderables: Array<{ distance: number; draw: () => void }> = []

    this.deathEchoes.forEach((echo) => {
      const projection = this.projectWorld(echo.x, echo.y, echo.size)
      if (!projection) {
        return
      }

      renderables.push({
        distance: Math.max(projection.distance, echo.distanceBias),
        draw: () => this.drawDeathEcho(echo, projection),
      })
    })

    this.pickups.forEach((pickup) => {
      const projection = this.projectWorld(pickup.x, pickup.y, 0.7)
      if (!projection) {
        return
      }

      renderables.push({
        distance: projection.distance,
        draw: () => {
          const y = projection.feetY - projection.height * (0.5 + Math.sin(time * 0.003 + pickup.phase) * 0.08)
          if (pickup.type === 'sap-scope') {
            this.graphics.fillStyle(0x88ffb7, 0.92)
            this.graphics.fillEllipse(projection.screenX, y, projection.height * 0.44, projection.height * 0.3)
            this.graphics.lineStyle(Math.max(2, projection.height * 0.03), 0x173425, 0.95)
            this.graphics.strokeEllipse(projection.screenX, y, projection.height * 0.44, projection.height * 0.3)
            this.graphics.fillStyle(0xdfffea, 0.95)
            this.graphics.fillEllipse(projection.screenX - projection.height * 0.05, y - projection.height * 0.03, projection.height * 0.16, projection.height * 0.1)
            return
          }

          if (pickup.type === 'sleepy-seed') {
            this.graphics.fillStyle(0xc8b7ff, 0.95)
            this.graphics.fillEllipse(projection.screenX, y, projection.height * 0.42, projection.height * 0.26)
            this.graphics.fillStyle(0xefe9ff, 0.88)
            this.graphics.fillCircle(projection.screenX - projection.height * 0.1, y - projection.height * 0.02, projection.height * 0.04)
            this.graphics.fillCircle(projection.screenX + projection.height * 0.02, y - projection.height * 0.04, projection.height * 0.035)
            this.graphics.fillCircle(projection.screenX + projection.height * 0.11, y - projection.height * 0.08, projection.height * 0.028)
            this.graphics.lineStyle(Math.max(1, projection.height * 0.02), 0x5c478d, 0.9)
            this.graphics.strokeEllipse(projection.screenX, y, projection.height * 0.42, projection.height * 0.26)
            return
          }

          this.graphics.fillStyle(0x2f8f45, 0.94)
          this.graphics.fillTriangle(
            projection.screenX,
            y - projection.height * 0.28,
            projection.screenX + projection.height * 0.26,
            y + projection.height * 0.14,
            projection.screenX - projection.height * 0.26,
            y + projection.height * 0.14,
          )
          this.graphics.fillStyle(0xf56a79, 0.9)
          this.graphics.fillEllipse(projection.screenX, y + projection.height * 0.04, projection.height * 0.26, projection.height * 0.18)
          this.graphics.lineStyle(Math.max(1, projection.height * 0.02), 0x16321c, 0.8)
          this.graphics.beginPath()
          this.graphics.moveTo(projection.screenX, y - projection.height * 0.02)
          this.graphics.lineTo(projection.screenX, y + projection.height * 0.12)
          this.graphics.strokePath()
        },
      })
    })

    this.seedMines.forEach((mine) => {
      const projection = this.projectWorld(mine.x, mine.y, 0.55)
      if (!projection) {
        return
      }

      renderables.push({
        distance: projection.distance,
        draw: () => {
          const pulse = 0.7 + Math.sin(time * 0.006 + mine.pulse) * 0.18
          this.graphics.fillStyle(0x20160c, 0.24)
          this.graphics.fillEllipse(projection.screenX, projection.feetY - projection.height * 0.04, projection.height * 0.54, projection.height * 0.18)
          this.graphics.fillStyle(0x6d5a22, 0.94)
          this.graphics.fillEllipse(projection.screenX, projection.feetY - projection.height * 0.14, projection.height * 0.34, projection.height * 0.18)
          this.graphics.fillStyle(0xf8df7a, 0.92)
          this.graphics.fillCircle(projection.screenX, projection.feetY - projection.height * 0.28, projection.height * 0.12)
          this.graphics.fillStyle(0x8ccf55, 0.78)
          this.graphics.fillTriangle(
            projection.screenX,
            projection.feetY - projection.height * 0.5,
            projection.screenX - projection.height * 0.12,
            projection.feetY - projection.height * 0.34,
            projection.screenX + projection.height * 0.12,
            projection.feetY - projection.height * 0.34,
          )
          this.graphics.lineStyle(Math.max(1, projection.height * 0.02), 0x3b6720, pulse)
          this.graphics.beginPath()
          this.graphics.moveTo(projection.screenX, projection.feetY - projection.height * 0.3)
          this.graphics.lineTo(projection.screenX, projection.feetY - projection.height * 0.52)
          this.graphics.strokePath()
        },
      })
    })

    this.vineTraps.forEach((trap) => {
      const projection = this.projectWorld(trap.x, trap.y, 0.7)
      if (!projection) {
        return
      }

      renderables.push({
        distance: projection.distance,
        draw: () => {
          const sway = Math.sin(time * 0.005 + trap.pulse) * projection.height * 0.08
          this.graphics.fillStyle(0x16331b, 0.18)
          this.graphics.fillEllipse(projection.screenX, projection.feetY - projection.height * 0.08, projection.width * 1.1, projection.height * 0.24)
          this.graphics.lineStyle(Math.max(2, projection.height * 0.026), 0x6cc26b, 0.9)
          this.graphics.beginPath()
          this.graphics.moveTo(projection.screenX - projection.width * 0.44, projection.feetY - projection.height * 0.08)
          this.graphics.lineTo(projection.screenX - projection.width * 0.14, projection.feetY - projection.height * 0.32 + sway)
          this.graphics.lineTo(projection.screenX + projection.width * 0.14, projection.feetY - projection.height * 0.32 - sway)
          this.graphics.lineTo(projection.screenX + projection.width * 0.44, projection.feetY - projection.height * 0.08)
          this.graphics.strokePath()
          this.graphics.lineStyle(Math.max(2, projection.height * 0.02), 0x9df3a8, 0.75)
          this.graphics.strokeEllipse(projection.screenX, projection.feetY - projection.height * 0.16, projection.width * 0.94, projection.height * 0.22)
          this.graphics.lineStyle(Math.max(1, projection.height * 0.016), 0xb8ffba, 0.72)
          this.graphics.beginPath()
          this.graphics.moveTo(projection.screenX - projection.width * 0.24, projection.feetY - projection.height * 0.02)
          this.graphics.lineTo(projection.screenX - projection.width * 0.04, projection.feetY - projection.height * 0.26)
          this.graphics.lineTo(projection.screenX + projection.width * 0.16, projection.feetY - projection.height * 0.02)
          this.graphics.strokePath()
        },
      })
    })

    this.projectiles.forEach((projectile) => {
      const projection = this.projectWorld(projectile.x, projectile.y, 0.32)
      if (!projection || (this.lowGraphics && projection.distance > 520)) {
        return
      }

      renderables.push({
        distance: projection.distance,
        draw: () => {
          this.graphics.fillStyle(projectile.color, 0.95)
          this.graphics.fillCircle(
            projection.screenX,
            projection.feetY - projection.height * 0.82,
            Math.max(2, projection.height * 0.16 + projectile.radius * 0.12),
          )
        },
      })
    })

    this.particles.forEach((particle) => {
      const projection = this.projectWorld(particle.x, particle.y, 0.3)
      if (!projection || projection.distance > (this.lowGraphics ? 420 : 760)) {
        return
      }

      renderables.push({
        distance: projection.distance,
        draw: () => {
          if (this.lowGraphics && particle.size < 0.95) {
            return
          }
          this.graphics.fillStyle(particle.color, particle.life / particle.maxLife)
          this.graphics.fillCircle(
            projection.screenX,
            projection.feetY - particle.z - projection.height * 0.48,
            Math.max(1.5, particle.size * projection.height * 0.06),
          )
        },
      })
    })

    this.enemies.forEach((enemy) => {
      if (!enemy.alive) {
        return
      }

      const projection = this.projectWorld(enemy.x, enemy.y, enemy.size)
      if (!projection) {
        return
      }

      renderables.push({
        distance: projection.distance,
        draw: () => {
          this.drawEnemy(enemy, projection, viewHorizon, shakeX, shakeY, time)
          this.drawEnemyHealthBar(enemy, projection, time)
        },
      })
    })

    renderables
      .sort((left, right) => right.distance - left.distance)
      .forEach((renderable) => renderable.draw())
  }

  private drawEnemy(
    enemy: EnemyUnit,
    projection: { screenX: number; feetY: number; width: number; height: number; distance: number },
    viewHorizon: number,
    shakeX: number,
    shakeY: number,
    time: number,
  ) {
    const nightmareEnemy = this.difficulty === 'nightmare'
    const mirrorTomato = enemy.name === 'Mirror Tomato'
    const shadowPhantom = enemy.name === 'Shadow Phantom'
    const bronzeReaper = enemy.name === 'Bronze Reaper'
    const ironReaper = enemy.name === 'Iron Reaper'
    const goldReaper = enemy.name === 'Gold Reaper'
    const ultimateReaper = enemy.name === 'Ultimate Reaper'
    const baseBodyColor = shadowPhantom ? 0x040508 : nightmareEnemy ? blendColor(enemy.color, 0x140508, 0.48) : enemy.color
    const bodyColor = enemy.hurtFlash > 0 ? blendColor(baseBodyColor, 0xffffff, enemy.hurtFlash) : baseBodyColor
    const x = projection.screenX + shakeX * 0.08
    const feetY = projection.feetY + shakeY * 0.08
    const bodyWidth = projection.width
    const bodyHeight = projection.height
    const bob = Math.sin(time * 0.004 + enemy.bobOffset * 10) * Math.max(2, bodyHeight * 0.02)
    const sleeping = (enemy.sleepUntil ?? 0) > time
    const sleepSide = enemy.sleepSide ?? (enemy.bobOffset > 0.5 ? 1 : -1)
    const hurtKick = enemy.hurtFlash > 0 ? Phaser.Math.Easing.Cubic.Out(enemy.hurtFlash) : 0
    const hurtLean = Math.sin(time * 0.05 + enemy.bobOffset * 11) * bodyWidth * 0.08 * hurtKick
    const hurtLift = bodyHeight * 0.04 * hurtKick
    const shadowFlicker = shadowPhantom ? 0.45 + Math.sin(time * 0.024 + enemy.bobOffset * 14) * 0.22 + (Phaser.Math.Between(1, 100) <= 6 ? 0.18 : 0) : 1
    const bossShadowStretch = enemy.bossCore ? Phaser.Math.Clamp(1.2 + (1 - projection.distance / 1200), 1.1, 1.85) : 1
    const bossShadowAlpha = (enemy.bossCore ? Phaser.Math.Clamp(0.28 + (1 - projection.distance / 1300) * 0.24, 0.26, 0.52) : sleeping ? 0.32 : 0.24) + (nightmareEnemy ? 0.08 : 0)
    const eyeColor = shadowPhantom ? 0xf7fbff : mirrorTomato ? 0xff4d5f : nightmareEnemy ? 0xff4d5f : enemy.accentColor
    const faceY = feetY - bodyHeight * 0.95 + bob - hurtLift

    this.graphics.fillStyle(0x000000, bossShadowAlpha * (shadowPhantom ? 1.18 : 1))
    this.graphics.fillEllipse(
      x + hurtLean * 0.18,
      feetY + 8,
      bodyWidth * (sleeping ? 1.18 : 0.95) * (1 + hurtKick * 0.08) * bossShadowStretch,
      bodyHeight * (sleeping ? 0.24 : 0.18) * (enemy.bossCore ? 1.26 : 1),
    )

    if (nightmareEnemy || shadowPhantom) {
      this.graphics.fillStyle(0x110306, shadowPhantom ? 0.12 + shadowFlicker * 0.1 : 0.22)
      this.graphics.fillEllipse(x, feetY - bodyHeight * 0.5 + bob, bodyWidth * 0.94, bodyHeight * 0.88)
    }

    if (shadowPhantom) {
      this.graphics.fillStyle(0x05070c, 0.16 + shadowFlicker * 0.18)
      this.graphics.fillEllipse(x, feetY - bodyHeight * 0.58 + bob, bodyWidth * 1.12, bodyHeight * 1.08)
      this.graphics.fillStyle(0xeaf0ff, 0.02 + shadowFlicker * 0.05)
      this.graphics.fillEllipse(x, feetY - bodyHeight * 0.9 + bob, bodyWidth * 0.54, bodyHeight * 0.22)
    }

    if (sleeping) {
      const sleepElapsed = time - (enemy.sleepStartedAt ?? time)
      const stumbleWindow = 160 + bodyHeight * 0.12
      const stumbleProgress = Phaser.Math.Clamp(sleepElapsed / stumbleWindow, 0, 1)
      const fallProgress = Phaser.Math.Clamp((sleepElapsed - stumbleWindow) / (260 + bodyHeight * 0.22), 0, 1)
      const tumble = Math.sin(fallProgress * Math.PI)
      const wobble = Math.sin(stumbleProgress * Math.PI * 2.2 + enemy.bobOffset * 6) * (1 - fallProgress)
      const bodyWeight = Phaser.Math.Clamp(enemy.size / 1.8, 0.45, 1.25)
      const torsoLength = bodyWidth * (0.5 + enemy.bobOffset * 0.16)
      const headSize = bodyWidth * (0.13 + enemy.bobOffset * 0.03)
      const stumbleLeanX = wobble * bodyWidth * 0.14 * sleepSide
      const stumbleLiftY = Math.abs(wobble) * bodyHeight * 0.04
      const fallDrop = fallProgress * bodyHeight * (0.14 + bodyWeight * 0.12)
      const shoulderY = feetY - bodyHeight * (0.62 - 0.42 * fallProgress) + stumbleLiftY + fallDrop
      const hipY = feetY - bodyHeight * (0.3 - 0.18 * fallProgress) + fallDrop * 0.82
      const shoulderX = x - sleepSide * bodyWidth * (0.04 + 0.08 * fallProgress) + stumbleLeanX
      const hipX = x + sleepSide * bodyWidth * (0.16 + torsoLength * 0.42 * fallProgress) + stumbleLeanX * 0.6
      const headX = shoulderX - sleepSide * bodyWidth * (0.2 + 0.08 * tumble + enemy.bobOffset * 0.06)
      const headY = shoulderY - bodyHeight * (0.08 - 0.04 * tumble) + fallDrop * 0.18
      const armSpread = bodyWidth * (0.18 + enemy.bobOffset * 0.14)
      const legSpread = bodyWidth * (0.22 + (1 - enemy.bobOffset) * 0.16 + bodyWeight * 0.06)

      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.05), blendColor(bodyColor, 0x180f0d, 0.2), 0.96)
      this.graphics.beginPath()
      this.graphics.moveTo(shoulderX, shoulderY)
      this.graphics.lineTo(hipX, hipY)
      this.graphics.strokePath()

      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.032), blendColor(bodyColor, 0x201816, 0.18), 0.92)
      this.graphics.beginPath()
      this.graphics.moveTo(shoulderX, shoulderY)
      this.graphics.lineTo(shoulderX - sleepSide * armSpread, shoulderY + bodyHeight * (0.08 + bodyWeight * 0.04))
      this.graphics.moveTo(shoulderX + sleepSide * bodyWidth * 0.06, shoulderY - bodyHeight * 0.02)
      this.graphics.lineTo(shoulderX + sleepSide * bodyWidth * 0.03, shoulderY + bodyHeight * (0.16 + enemy.bobOffset * 0.05 + bodyWeight * 0.05))
      this.graphics.moveTo(hipX, hipY)
      this.graphics.lineTo(hipX + sleepSide * legSpread, hipY + bodyHeight * (0.14 + bodyWeight * 0.08))
      this.graphics.moveTo(hipX - sleepSide * bodyWidth * 0.06, hipY)
      this.graphics.lineTo(hipX + sleepSide * bodyWidth * (0.04 + enemy.bobOffset * 0.05), hipY + bodyHeight * (0.2 + bodyWeight * 0.06))
      this.graphics.strokePath()

      this.graphics.fillStyle(bodyColor, 0.94)
      this.graphics.fillEllipse(
        Phaser.Math.Linear(shoulderX, hipX, 0.5),
        Phaser.Math.Linear(shoulderY, hipY, 0.5),
        bodyWidth * (0.58 + fallProgress * 0.16),
        bodyHeight * (0.16 + fallProgress * 0.03),
      )
      this.graphics.fillStyle(blendColor(bodyColor, 0xffffff, 0.2), 0.28)
      this.graphics.fillEllipse(headX - sleepSide * headSize * 0.2, headY - headSize * 0.12, headSize * 1.1, headSize * 0.72)
      this.graphics.fillStyle(bodyColor, 0.96)
      this.graphics.fillCircle(headX, headY, headSize)
      this.graphics.fillStyle(eyeColor, 0.9)
      this.graphics.fillCircle(headX - sleepSide * headSize * 0.18, headY - headSize * 0.02, Math.max(2, headSize * 0.18))
      this.graphics.fillCircle(headX + sleepSide * headSize * 0.02, headY + headSize * 0.04, Math.max(2, headSize * 0.15))
      this.graphics.fillStyle(0x120d0c, 0.92)
      this.graphics.fillEllipse(headX - sleepSide * headSize * 0.1, headY + headSize * 0.22, headSize * 0.6, headSize * 0.18)

      const bubbleCount = enemy.size > 1.15 ? 3 : 2
      for (let bubbleIndex = 0; bubbleIndex < bubbleCount; bubbleIndex += 1) {
        const bubbleLift = ((time * 0.0012 + enemy.bobOffset * 2 + bubbleIndex * 0.28) % 1) * bodyHeight * 0.42
        const bubbleX = headX + sleepSide * (headSize * (0.8 + bubbleIndex * 0.4)) + Math.sin(time * 0.004 + bubbleIndex + enemy.bobOffset) * bodyWidth * 0.04
        const bubbleY = headY - headSize * (0.9 + bubbleIndex * 0.42) - bubbleLift
        const bubbleSize = Math.max(2, headSize * (0.22 + bubbleIndex * 0.05))
        this.graphics.fillStyle(0xe9ecff, 0.18 + bubbleIndex * 0.08)
        this.graphics.fillCircle(bubbleX, bubbleY, bubbleSize)
        this.graphics.lineStyle(1, 0xd9dfff, 0.4)
        this.graphics.strokeCircle(bubbleX, bubbleY, bubbleSize)
      }

      this.graphics.lineStyle(Math.max(1, bodyWidth * 0.028), eyeColor, 0.8)
      this.graphics.beginPath()
      this.graphics.moveTo(headX + sleepSide * headSize * 0.7, headY - headSize * 0.7)
      this.graphics.lineTo(headX + sleepSide * headSize * 1.05, headY - headSize * 1.02)
      this.graphics.moveTo(headX + sleepSide * headSize * 1.02, headY - headSize * 1.02)
      this.graphics.lineTo(headX + sleepSide * headSize * 1.36, headY - headSize * 1.32)
      this.graphics.strokePath()
      return
    }

    this.graphics.fillStyle(bodyColor, 0.96)
    this.graphics.fillRoundedRect(x - bodyWidth * 0.26 + hurtLean, feetY - bodyHeight * 0.78 + bob - hurtLift, bodyWidth * 0.52, bodyHeight * 0.56, 18)
    this.graphics.fillEllipse(x + hurtLean, feetY - bodyHeight * 0.92 + bob - hurtLift, bodyWidth * 0.58, bodyHeight * 0.38)
    this.graphics.fillStyle(blendColor(bodyColor, 0xffffff, 0.2), 0.32)
    this.graphics.fillEllipse(x - bodyWidth * 0.08 + hurtLean, feetY - bodyHeight * 0.98 + bob - hurtLift, bodyWidth * 0.2, bodyHeight * 0.12)
    this.graphics.fillStyle(0x000000, bronzeReaper || ironReaper || goldReaper || ultimateReaper ? 0.12 : 0.08)
    this.graphics.fillEllipse(x + bodyWidth * 0.06 + hurtLean, feetY - bodyHeight * 0.56 + bob, bodyWidth * 0.44, bodyHeight * 0.46)
    if (mirrorTomato) {
      this.graphics.fillStyle(0x24070a, 0.32)
      this.graphics.fillEllipse(x, feetY - bodyHeight * 0.62 + bob, bodyWidth * 0.7, bodyHeight * 0.64)
    }

    this.graphics.lineStyle(Math.max(1, bodyWidth * 0.02), 0x160d0a, 0.3)
    this.graphics.beginPath()
    this.graphics.moveTo(x - bodyWidth * 0.14 + hurtLean, feetY - bodyHeight * 0.58 + bob - hurtLift)
    this.graphics.lineTo(x - bodyWidth * 0.26 + hurtLean * 0.3, feetY - bodyHeight * 0.08 + bob)
    this.graphics.moveTo(x + bodyWidth * 0.14 + hurtLean, feetY - bodyHeight * 0.58 + bob - hurtLift)
    this.graphics.lineTo(x + bodyWidth * 0.26 + hurtLean * 0.3, feetY - bodyHeight * 0.08 + bob)
    this.graphics.strokePath()

    this.graphics.fillStyle(eyeColor, nightmareEnemy ? 1 : 0.95)
    this.graphics.fillCircle(x - bodyWidth * 0.11 + hurtLean, faceY, bodyWidth * (nightmareEnemy ? 0.058 : 0.05))
    this.graphics.fillCircle(x + bodyWidth * 0.11 + hurtLean, faceY, bodyWidth * (nightmareEnemy ? 0.058 : 0.05))
    this.graphics.fillStyle(0x120d0c, 0.95)
    this.graphics.fillEllipse(x - bodyWidth * 0.11 + hurtLean, faceY, bodyWidth * 0.025, bodyHeight * 0.028)
    this.graphics.fillEllipse(x + bodyWidth * 0.11 + hurtLean, faceY, bodyWidth * 0.025, bodyHeight * 0.028)
    if (nightmareEnemy) {
      this.graphics.fillStyle(eyeColor, 0.18)
      this.graphics.fillCircle(x - bodyWidth * 0.11 + hurtLean, feetY - bodyHeight * 0.95 + bob - hurtLift, bodyWidth * 0.12)
      this.graphics.fillCircle(x + bodyWidth * 0.11 + hurtLean, feetY - bodyHeight * 0.95 + bob - hurtLift, bodyWidth * 0.12)
      this.graphics.lineStyle(Math.max(1, bodyWidth * 0.02), 0x1a0508, 0.9)
      this.graphics.beginPath()
      this.graphics.moveTo(x - bodyWidth * 0.12 + hurtLean, feetY - bodyHeight * 0.79 + bob - hurtLift)
      this.graphics.lineTo(x + hurtLean, feetY - bodyHeight * 0.74 + bob - hurtLift)
      this.graphics.lineTo(x + bodyWidth * 0.12 + hurtLean, feetY - bodyHeight * 0.79 + bob - hurtLift)
      this.graphics.strokePath()
    }
    if (enemy.bossCore) {
      this.graphics.fillStyle(0xffffff, 0.14)
      this.graphics.fillCircle(x - bodyWidth * 0.11 + hurtLean, feetY - bodyHeight * 0.95 + bob - hurtLift, bodyWidth * 0.07)
      this.graphics.fillCircle(x + bodyWidth * 0.11 + hurtLean, feetY - bodyHeight * 0.95 + bob - hurtLift, bodyWidth * 0.07)
      this.graphics.lineStyle(Math.max(1, bodyWidth * 0.02), enemy.accentColor, 0.85)
      this.graphics.beginPath()
      this.graphics.moveTo(x - bodyWidth * 0.14 + hurtLean, feetY - bodyHeight * 0.82 + bob - hurtLift)
      this.graphics.lineTo(x - bodyWidth * 0.03 + hurtLean, feetY - bodyHeight * 0.76 + bob - hurtLift)
      this.graphics.lineTo(x + bodyWidth * 0.14 + hurtLean, feetY - bodyHeight * 0.82 + bob - hurtLift)
      this.graphics.strokePath()
    }
    this.graphics.lineStyle(Math.max(1, bodyWidth * 0.018), 0x130d0b, 0.7)
    this.graphics.beginPath()
    this.graphics.moveTo(x - bodyWidth * 0.1 + hurtLean, feetY - bodyHeight * 0.84 + bob - hurtLift)
    this.graphics.lineTo(x + hurtLean, feetY - bodyHeight * 0.8 + bob - hurtLift)
    this.graphics.lineTo(x + bodyWidth * 0.1 + hurtLean, feetY - bodyHeight * 0.84 + bob - hurtLift)
    this.graphics.strokePath()
    if (mirrorTomato) {
      this.graphics.lineStyle(Math.max(1, bodyWidth * 0.022), 0x2b090d, 0.92)
      this.graphics.beginPath()
      this.graphics.moveTo(x - bodyWidth * 0.16 + hurtLean, feetY - bodyHeight * 0.75 + bob - hurtLift)
      this.graphics.lineTo(x - bodyWidth * 0.05 + hurtLean, feetY - bodyHeight * 0.67 + bob - hurtLift)
      this.graphics.lineTo(x + hurtLean, feetY - bodyHeight * 0.77 + bob - hurtLift)
      this.graphics.lineTo(x + bodyWidth * 0.05 + hurtLean, feetY - bodyHeight * 0.67 + bob - hurtLift)
      this.graphics.lineTo(x + bodyWidth * 0.16 + hurtLean, feetY - bodyHeight * 0.75 + bob - hurtLift)
      this.graphics.strokePath()
      this.graphics.lineStyle(Math.max(1, bodyWidth * 0.018), 0x3d0e12, 0.7)
      this.graphics.beginPath()
      this.graphics.moveTo(x - bodyWidth * 0.2 + hurtLean, feetY - bodyHeight * 0.94 + bob - hurtLift)
      this.graphics.lineTo(x - bodyWidth * 0.28 + hurtLean, feetY - bodyHeight * 1.08 + bob - hurtLift)
      this.graphics.moveTo(x + bodyWidth * 0.2 + hurtLean, feetY - bodyHeight * 0.94 + bob - hurtLift)
      this.graphics.lineTo(x + bodyWidth * 0.28 + hurtLean, feetY - bodyHeight * 1.08 + bob - hurtLift)
      this.graphics.strokePath()
    }

    if (enemy.pattern === 'mirror') {
      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.04), enemy.accentColor, enemy.kind === 'decoy' ? 0.45 : 0.72)
      this.graphics.strokeCircle(x, feetY - bodyHeight * 0.9 + bob, bodyWidth * 0.34)
      this.graphics.fillStyle(0xffffff, enemy.kind === 'decoy' ? 0.14 : 0.22)
      this.graphics.fillEllipse(x, feetY - bodyHeight * 0.82 + bob, bodyWidth * 0.22, bodyHeight * 0.22)

      if (enemy.name === 'Mirror Tomato' && this.difficulty === 'nightmare') {
        const swordReach = bodyWidth * 0.56
        const swordLift = enemy.dashUntil > time ? bodyHeight * 0.12 : 0
        const swordHandX = x + bodyWidth * 0.3
        const swordHandY = feetY - bodyHeight * 0.58 + bob - swordLift
        const tipX = swordHandX + swordReach
        const tipY = swordHandY - bodyHeight * 0.34
        this.graphics.lineStyle(Math.max(4, bodyWidth * 0.045), 0xc92f27, 0.94)
        this.graphics.beginPath()
        this.graphics.moveTo(swordHandX, swordHandY)
        this.graphics.lineTo(tipX, tipY)
        this.graphics.strokePath()
        this.graphics.lineStyle(Math.max(2, bodyWidth * 0.022), 0xffb0a3, 0.82)
        this.graphics.beginPath()
        this.graphics.moveTo(swordHandX + bodyWidth * 0.04, swordHandY - bodyHeight * 0.02)
        this.graphics.lineTo(tipX - bodyWidth * 0.08, tipY + bodyHeight * 0.03)
        this.graphics.strokePath()
        this.graphics.lineStyle(Math.max(2, bodyWidth * 0.02), 0x5d1712, 0.9)
        this.graphics.beginPath()
        this.graphics.moveTo(swordHandX - bodyWidth * 0.06, swordHandY + bodyHeight * 0.03)
        this.graphics.lineTo(swordHandX + bodyWidth * 0.12, swordHandY - bodyHeight * 0.06)
        this.graphics.strokePath()
        this.graphics.fillStyle(0xd43d31, 0.88)
        for (let drip = 0; drip < 3; drip += 1) {
          const dripX = Phaser.Math.Linear(swordHandX + bodyWidth * 0.08, tipX - bodyWidth * 0.12, drip / 2)
          const dripLength = (drip + 1) * bodyHeight * 0.05 + Math.sin(time * 0.01 + drip) * bodyHeight * 0.02
          this.graphics.fillEllipse(dripX, swordHandY + dripLength * 0.4, bodyWidth * 0.03, dripLength)
          this.graphics.fillEllipse(dripX, feetY - bodyHeight * 0.02, bodyWidth * 0.035, bodyHeight * 0.018)
        }
      }
    }

    if (enemy.pattern === 'brute') {
      this.graphics.fillStyle(enemy.accentColor, 0.7)
      this.graphics.fillRect(x - bodyWidth * 0.52, feetY - bodyHeight * 0.68 + bob, bodyWidth * 0.18, bodyHeight * 0.38)
      this.graphics.fillRect(x + bodyWidth * 0.34, feetY - bodyHeight * 0.68 + bob, bodyWidth * 0.18, bodyHeight * 0.38)
      this.graphics.fillStyle(0x3a2219, 0.5)
      this.graphics.fillRect(x - bodyWidth * 0.18, feetY - bodyHeight * 0.3 + bob, bodyWidth * 0.36, bodyHeight * 0.14)
    }

    if (enemy.pattern === 'harvester') {
      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.05), enemy.accentColor, 0.82)
      this.graphics.beginPath()
      this.graphics.moveTo(x - bodyWidth * 0.36, feetY - bodyHeight * 0.5 + bob)
      this.graphics.lineTo(x - bodyWidth * 0.62, feetY - bodyHeight * 0.16 + bob)
      this.graphics.lineTo(x - bodyWidth * 0.26, feetY - bodyHeight * 0.2 + bob)
      this.graphics.strokePath()
      this.graphics.beginPath()
      this.graphics.moveTo(x + bodyWidth * 0.36, feetY - bodyHeight * 0.5 + bob)
      this.graphics.lineTo(x + bodyWidth * 0.62, feetY - bodyHeight * 0.16 + bob)
      this.graphics.lineTo(x + bodyWidth * 0.26, feetY - bodyHeight * 0.2 + bob)
      this.graphics.strokePath()
      this.graphics.fillStyle(0x334d1d, 0.45)
      this.graphics.fillEllipse(x, feetY - bodyHeight * 0.62 + bob, bodyWidth * 0.3, bodyHeight * 0.16)
    }

    if (enemy.pattern === 'wasp') {
      this.graphics.fillStyle(enemy.accentColor, 0.92)
      this.graphics.fillRect(x - bodyWidth * 0.26, feetY - bodyHeight * 0.78 + bob, bodyWidth * 0.52, bodyHeight * 0.1)
      this.graphics.fillStyle(0xffffff, 0.3)
      this.graphics.fillEllipse(x - bodyWidth * 0.34, feetY - bodyHeight * 0.8 + bob, bodyWidth * 0.28, bodyHeight * 0.18)
      this.graphics.fillEllipse(x + bodyWidth * 0.34, feetY - bodyHeight * 0.8 + bob, bodyWidth * 0.28, bodyHeight * 0.18)
      this.graphics.lineStyle(Math.max(1, bodyWidth * 0.03), enemy.accentColor, 0.8)
      this.graphics.beginPath()
      this.graphics.moveTo(x, feetY - bodyHeight * 0.58 + bob)
      this.graphics.lineTo(x, feetY - bodyHeight * 0.18 + bob)
      this.graphics.strokePath()
      this.graphics.fillStyle(0x2b1e0c, 0.9)
      this.graphics.fillRect(x - bodyWidth * 0.24, feetY - bodyHeight * 0.64 + bob, bodyWidth * 0.48, bodyHeight * 0.06)
    }

    if (enemy.pattern === 'shield') {
      this.graphics.fillStyle(0xdff3ff, 0.82)
      this.graphics.fillRoundedRect(x - bodyWidth * 0.42, feetY - bodyHeight * 0.72 + bob, bodyWidth * 0.3, bodyHeight * 0.52, 16)
      this.graphics.lineStyle(Math.max(1, bodyWidth * 0.02), 0x89b3ce, 0.85)
      this.graphics.strokeRoundedRect(x - bodyWidth * 0.42, feetY - bodyHeight * 0.72 + bob, bodyWidth * 0.3, bodyHeight * 0.52, 16)
    }

    if (enemy.pattern === 'banner') {
      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.03), enemy.accentColor, 0.9)
      this.graphics.beginPath()
      this.graphics.moveTo(x, feetY - bodyHeight * 0.76 + bob)
      this.graphics.lineTo(x, feetY - bodyHeight * 1.16 + bob)
      this.graphics.lineTo(x + bodyWidth * 0.3, feetY - bodyHeight * 1.04 + bob)
      this.graphics.strokePath()
      this.graphics.fillStyle(enemy.accentColor, 0.6)
      this.graphics.fillTriangle(x, feetY - bodyHeight * 1.12 + bob, x + bodyWidth * 0.26, feetY - bodyHeight * 1.02 + bob, x, feetY - bodyHeight * 0.96 + bob)
    }

    if (enemy.pattern === 'mantis') {
      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.03), enemy.accentColor, 0.86)
      this.graphics.beginPath()
      this.graphics.moveTo(x - bodyWidth * 0.18, feetY - bodyHeight * 0.52 + bob)
      this.graphics.lineTo(x - bodyWidth * 0.42, feetY - bodyHeight * 0.18 + bob)
      this.graphics.moveTo(x + bodyWidth * 0.18, feetY - bodyHeight * 0.52 + bob)
      this.graphics.lineTo(x + bodyWidth * 0.42, feetY - bodyHeight * 0.18 + bob)
      this.graphics.strokePath()
      this.graphics.fillStyle(enemy.accentColor, 0.55)
      this.graphics.fillTriangle(x, feetY - bodyHeight * 0.84 + bob, x - bodyWidth * 0.14, feetY - bodyHeight * 0.64 + bob, x + bodyWidth * 0.14, feetY - bodyHeight * 0.64 + bob)
    }

    if (enemy.pattern === 'slug') {
      this.graphics.fillStyle(enemy.accentColor, 0.72)
      this.graphics.fillEllipse(x, feetY - bodyHeight * 0.62 + bob, bodyWidth * 0.72, bodyHeight * 0.2)
      this.graphics.fillStyle(0xffffff, 0.22)
      this.graphics.fillEllipse(x - bodyWidth * 0.08, feetY - bodyHeight * 0.66 + bob, bodyWidth * 0.22, bodyHeight * 0.06)
    }

    if (enemy.pattern === 'tick') {
      this.graphics.lineStyle(Math.max(1, bodyWidth * 0.03), enemy.accentColor, 0.85)
      this.graphics.beginPath()
      this.graphics.moveTo(x - bodyWidth * 0.16, feetY - bodyHeight * 0.48 + bob)
      this.graphics.lineTo(x - bodyWidth * 0.38, feetY - bodyHeight * 0.18 + bob)
      this.graphics.moveTo(x + bodyWidth * 0.16, feetY - bodyHeight * 0.48 + bob)
      this.graphics.lineTo(x + bodyWidth * 0.38, feetY - bodyHeight * 0.18 + bob)
      this.graphics.strokePath()
      this.graphics.fillStyle(enemy.accentColor, 0.52)
      this.graphics.fillEllipse(x, feetY - bodyHeight * 0.6 + bob, bodyWidth * 0.34, bodyHeight * 0.12)
    }

    if (enemy.pattern === 'flitter') {
      this.graphics.fillStyle(enemy.accentColor, 0.34)
      this.graphics.fillEllipse(x - bodyWidth * 0.26, feetY - bodyHeight * 0.82 + bob, bodyWidth * 0.32, bodyHeight * 0.16)
      this.graphics.fillEllipse(x + bodyWidth * 0.26, feetY - bodyHeight * 0.82 + bob, bodyWidth * 0.32, bodyHeight * 0.16)
      this.graphics.lineStyle(Math.max(1, bodyWidth * 0.025), enemy.accentColor, 0.88)
      this.graphics.beginPath()
      this.graphics.moveTo(x, feetY - bodyHeight * 0.78 + bob)
      this.graphics.lineTo(x - bodyWidth * 0.34, feetY - bodyHeight * 1.02 + bob)
      this.graphics.moveTo(x, feetY - bodyHeight * 0.78 + bob)
      this.graphics.lineTo(x + bodyWidth * 0.34, feetY - bodyHeight * 1.02 + bob)
      this.graphics.strokePath()
    }

    if (enemy.pattern === 'tank') {
      this.graphics.fillStyle(0x5d2d21, 0.96)
      this.graphics.fillRoundedRect(x - bodyWidth * 0.34, feetY - bodyHeight * 0.72 + bob, bodyWidth * 0.68, bodyHeight * 0.34, 18)
      this.graphics.fillStyle(enemy.accentColor, 0.62)
      this.graphics.fillRoundedRect(x - bodyWidth * 0.22, feetY - bodyHeight * 0.66 + bob, bodyWidth * 0.44, bodyHeight * 0.08, 10)
      this.graphics.fillStyle(0x2d1813, 0.95)
      this.graphics.fillRect(x - bodyWidth * 0.06, feetY - bodyHeight * 0.92 + bob, bodyWidth * 0.12, bodyHeight * 0.24)
    }

    if (enemy.pattern === 'binder') {
      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.03), enemy.accentColor, 0.8)
      this.graphics.beginPath()
      this.graphics.moveTo(x, feetY - bodyHeight * 0.82 + bob)
      this.graphics.lineTo(x - bodyWidth * 0.28, feetY - bodyHeight * 1.06 + bob)
      this.graphics.moveTo(x, feetY - bodyHeight * 0.82 + bob)
      this.graphics.lineTo(x + bodyWidth * 0.28, feetY - bodyHeight * 1.06 + bob)
      this.graphics.strokePath()
      this.graphics.fillStyle(enemy.accentColor, 0.42)
      this.graphics.fillCircle(x, feetY - bodyHeight * 0.9 + bob, bodyWidth * 0.08)
    }

    if (enemy.pattern === 'rebel') {
      this.graphics.fillStyle(0x3a2419, 0.94)
      this.graphics.fillRoundedRect(x + bodyWidth * 0.04, feetY - bodyHeight * 0.6 + bob, bodyWidth * 0.36, bodyHeight * 0.08, 8)
      this.graphics.fillRoundedRect(x + bodyWidth * 0.2, feetY - bodyHeight * 0.72 + bob, bodyWidth * 0.1, bodyHeight * 0.22, 8)
      this.graphics.fillStyle(enemy.accentColor, 0.84)
      this.graphics.fillRect(x - bodyWidth * 0.16, feetY - bodyHeight * 0.78 + bob, bodyWidth * 0.32, bodyHeight * 0.06)
      this.graphics.fillStyle(0x6e1d19, 0.8)
      this.graphics.fillTriangle(x - bodyWidth * 0.22, feetY - bodyHeight * 0.96 + bob, x - bodyWidth * 0.42, feetY - bodyHeight * 0.86 + bob, x - bodyWidth * 0.18, feetY - bodyHeight * 0.82 + bob)
    }

    if (enemy.pattern === 'worm') {
      this.graphics.fillStyle(enemy.accentColor, 0.76)
      this.graphics.fillTriangle(x - bodyWidth * 0.18, feetY - bodyHeight * 1.04 + bob, x - bodyWidth * 0.34, feetY - bodyHeight * 1.22 + bob, x - bodyWidth * 0.06, feetY - bodyHeight * 1.08 + bob)
      this.graphics.fillTriangle(x + bodyWidth * 0.18, feetY - bodyHeight * 1.04 + bob, x + bodyWidth * 0.34, feetY - bodyHeight * 1.22 + bob, x + bodyWidth * 0.06, feetY - bodyHeight * 1.08 + bob)
      this.graphics.fillStyle(0x1f1714, 0.9)
      this.graphics.fillEllipse(x, feetY - bodyHeight * 0.74 + bob, bodyWidth * 0.36, bodyHeight * 0.16)
      this.graphics.fillStyle(0xffffff, 0.88)
      this.graphics.fillTriangle(x - bodyWidth * 0.14, feetY - bodyHeight * 0.7 + bob, x - bodyWidth * 0.06, feetY - bodyHeight * 0.6 + bob, x - bodyWidth * 0.02, feetY - bodyHeight * 0.74 + bob)
      this.graphics.fillTriangle(x + bodyWidth * 0.14, feetY - bodyHeight * 0.7 + bob, x + bodyWidth * 0.06, feetY - bodyHeight * 0.6 + bob, x + bodyWidth * 0.02, feetY - bodyHeight * 0.74 + bob)
    }

    if (enemy.pattern === 'combined') {
      const ghostAlpha = enemy.kind === 'decoy' ? 0.5 : 0.9
      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.04), 0xc8f7ff, ghostAlpha)
      this.graphics.strokeEllipse(x, feetY - bodyHeight * 0.82 + bob, bodyWidth * 0.82, bodyHeight * 0.42)
      this.graphics.fillStyle(0x7f54d8, enemy.kind === 'decoy' ? 0.45 : 0.78)
      this.graphics.fillCircle(x, feetY - bodyHeight * 0.52 + bob, bodyWidth * 0.13)
      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.04), 0xaef2ff, ghostAlpha)
      this.graphics.beginPath()
      this.graphics.moveTo(x - bodyWidth * 0.34, feetY - bodyHeight * 0.36 + bob)
      this.graphics.lineTo(x - bodyWidth * 0.54, feetY - bodyHeight * 0.06 + bob)
      this.graphics.lineTo(x - bodyWidth * 0.22, feetY - bodyHeight * 0.02 + bob)
      this.graphics.moveTo(x + bodyWidth * 0.34, feetY - bodyHeight * 0.36 + bob)
      this.graphics.lineTo(x + bodyWidth * 0.54, feetY - bodyHeight * 0.06 + bob)
      this.graphics.lineTo(x + bodyWidth * 0.22, feetY - bodyHeight * 0.02 + bob)
      this.graphics.strokePath()
      this.graphics.fillStyle(0xc3fbff, enemy.kind === 'decoy' ? 0.18 : 0.32)
      this.graphics.fillEllipse(x, feetY - bodyHeight * 0.28 + bob, bodyWidth * 0.28, bodyHeight * 0.18)
      this.graphics.fillStyle(0xa676ff, enemy.kind === 'decoy' ? 0.26 : 0.46)
      this.graphics.fillTriangle(x, feetY - bodyHeight * 1.06 + bob, x - bodyWidth * 0.18, feetY - bodyHeight * 0.9 + bob, x + bodyWidth * 0.18, feetY - bodyHeight * 0.9 + bob)
    }

    if (enemy.pattern === 'ghost') {
      if (bronzeReaper || ironReaper || goldReaper || ultimateReaper) {
        const cloakColor = bronzeReaper ? 0x4f3424 : ironReaper ? 0x343a44 : goldReaper ? 0x6f4f13 : 0x13060c
        const trimColor = bronzeReaper ? 0xd6a06c : ironReaper ? 0xe2ecff : goldReaper ? 0xffe39a : 0xffdf82
        const coreGlow = bronzeReaper ? 0xffc48a : ironReaper ? 0xeaf4ff : goldReaper ? 0xffe48a : 0xffd85e
        const eyeGlow = 0.14 + Math.sin(time * 0.009 + enemy.bobOffset * 8) * 0.06
        const moonGlow = 0.22 + Math.sin(time * 0.012 + enemy.bobOffset * 11) * 0.08
        const lightDriftX = Math.sin(time * 0.0034 + enemy.bobOffset * 9) * bodyWidth * 0.06
        const lightDriftY = Math.cos(time * 0.0028 + enemy.bobOffset * 7) * bodyHeight * 0.03
        const topLight = blendColor(cloakColor, 0xffffff, bronzeReaper ? 0.18 : ironReaper ? 0.22 : goldReaper ? 0.26 : 0.14)
        const deepShadow = blendColor(cloakColor, 0x000000, ultimateReaper ? 0.56 : 0.42)
        const headCenterY = feetY - bodyHeight * 0.92 + bob - hurtLift

        this.graphics.fillStyle(0x000000, ultimateReaper ? 0.3 : 0.2)
        this.graphics.fillEllipse(x + bodyWidth * 0.04 - lightDriftX * 0.35, feetY - bodyHeight * 0.08 + bob + lightDriftY * 0.2, bodyWidth * 0.76, bodyHeight * 0.22)
        this.graphics.fillStyle(cloakColor, ultimateReaper ? 0.96 : 0.92)
        this.graphics.fillTriangle(x, feetY - bodyHeight * 1.06 + bob, x - bodyWidth * 0.46, feetY - bodyHeight * 0.16 + bob, x + bodyWidth * 0.46, feetY - bodyHeight * 0.16 + bob)
        this.graphics.fillStyle(topLight, 0.32)
        this.graphics.fillTriangle(x - bodyWidth * 0.08 + lightDriftX, feetY - bodyHeight * 0.98 + bob + lightDriftY, x - bodyWidth * 0.32 + lightDriftX * 0.55, feetY - bodyHeight * 0.22 + bob + lightDriftY * 0.4, x + bodyWidth * 0.04 + lightDriftX * 0.3, feetY - bodyHeight * 0.24 + bob + lightDriftY * 0.2)
        this.graphics.fillStyle(deepShadow, 0.42)
        this.graphics.fillTriangle(x + bodyWidth * 0.1 - lightDriftX * 0.6, feetY - bodyHeight * 1.02 + bob - lightDriftY * 0.3, x - bodyWidth * 0.04 - lightDriftX * 0.36, feetY - bodyHeight * 0.2 + bob, x + bodyWidth * 0.34 - lightDriftX * 0.2, feetY - bodyHeight * 0.22 + bob)
        this.graphics.fillStyle(0x000000, 0.18)
        this.graphics.fillEllipse(x, feetY - bodyHeight * 0.2 + bob, bodyWidth * 0.52, bodyHeight * 0.16)
        this.graphics.fillStyle(0xffffff, goldReaper ? 0.16 : ironReaper ? 0.14 : 0.08)
        this.graphics.fillEllipse(x - bodyWidth * 0.12 + lightDriftX, headCenterY - bodyHeight * 0.02 + lightDriftY, bodyWidth * 0.16, bodyHeight * 0.06)
        this.graphics.lineStyle(Math.max(2, bodyWidth * 0.02), trimColor, 0.84)
        this.graphics.beginPath()
        this.graphics.moveTo(x - bodyWidth * 0.18, feetY - bodyHeight * 0.86 + bob)
        this.graphics.lineTo(x, feetY - bodyHeight * 0.76 + bob)
        this.graphics.lineTo(x + bodyWidth * 0.18, feetY - bodyHeight * 0.86 + bob)
        this.graphics.strokePath()
        this.graphics.fillStyle(coreGlow, bronzeReaper ? 0.18 : goldReaper ? 0.24 : ultimateReaper ? 0.3 : 0.16)
        this.graphics.fillEllipse(x + lightDriftX * 0.4, feetY - bodyHeight * 0.62 + bob + lightDriftY * 0.4, bodyWidth * 0.36, bodyHeight * 0.26)
        this.graphics.fillStyle(0xffffff, 0.12)
        this.graphics.fillEllipse(x - bodyWidth * 0.05 + lightDriftX * 0.8, feetY - bodyHeight * 0.88 + bob + lightDriftY * 0.65, bodyWidth * 0.18, bodyHeight * 0.08)

        if (bronzeReaper || ironReaper || goldReaper) {
          this.graphics.lineStyle(Math.max(3, bodyWidth * 0.032), trimColor, 0.9)
          this.graphics.beginPath()
          this.graphics.moveTo(x + bodyWidth * 0.14, feetY - bodyHeight * 0.74 + bob)
          this.graphics.lineTo(x + bodyWidth * 0.48, feetY - bodyHeight * 1.12 + bob)
          this.graphics.strokePath()
          this.graphics.lineStyle(Math.max(3, bodyWidth * 0.03), bronzeReaper ? 0xcdb8a6 : goldReaper ? 0xffe8b2 : 0xb8c6d8, 0.94)
          this.graphics.beginPath()
          this.graphics.moveTo(x + bodyWidth * 0.46, feetY - bodyHeight * 1.16 + bob)
          this.graphics.lineTo(x + bodyWidth * 0.12, feetY - bodyHeight * 1.3 + bob)
          this.graphics.lineTo(x - bodyWidth * 0.08, feetY - bodyHeight * 1.06 + bob)
          this.graphics.strokePath()
        }

        if (ultimateReaper) {
          const moonEyeX = x + bodyWidth * 0.16 + hurtLean
          const emptyEyeX = x - bodyWidth * 0.14 + hurtLean
          this.graphics.fillStyle(0xffefb0, 0.08 + moonGlow * 0.5)
          this.graphics.fillCircle(moonEyeX + lightDriftX * 0.45, faceY + lightDriftY * 0.4, bodyWidth * 0.34)
          this.graphics.fillStyle(0xffe07a, 0.18 + eyeGlow)
          this.graphics.fillCircle(moonEyeX + lightDriftX * 0.34, faceY + lightDriftY * 0.28, bodyWidth * 0.24)
          this.graphics.fillStyle(0xffecad, 0.96)
          this.graphics.fillCircle(moonEyeX + lightDriftX * 0.22, faceY + lightDriftY * 0.18, bodyWidth * 0.1)
          this.graphics.fillStyle(0xffcf4e, 0.84)
          this.graphics.fillCircle(moonEyeX + lightDriftX * 0.14, faceY + lightDriftY * 0.1, bodyWidth * 0.06)
          this.graphics.fillStyle(0xffffff, 0.42)
          this.graphics.fillCircle(moonEyeX - bodyWidth * 0.03 + lightDriftX * 0.16, faceY - bodyHeight * 0.03 + lightDriftY * 0.08, bodyWidth * 0.025)
          this.graphics.fillStyle(0x130d0c, 0.95)
          this.graphics.fillCircle(emptyEyeX - lightDriftX * 0.12, faceY + bodyHeight * 0.01, bodyWidth * 0.078)
          this.graphics.lineStyle(Math.max(2, bodyWidth * 0.016), 0x7e4f15, 0.55)
          this.graphics.strokeCircle(emptyEyeX - lightDriftX * 0.1, faceY + bodyHeight * 0.01, bodyWidth * 0.12)
          this.graphics.fillStyle(0xffd65e, 0.16 + moonGlow * 0.2)
          this.graphics.fillEllipse(x + lightDriftX * 0.4, feetY - bodyHeight * 0.98 + bob + lightDriftY * 0.3, bodyWidth * 0.84, bodyHeight * 0.36)
          this.graphics.fillStyle(0xffffff, 0.1)
          this.graphics.fillEllipse(moonEyeX - bodyWidth * 0.02 + lightDriftX * 0.18, faceY - bodyHeight * 0.02 + lightDriftY * 0.1, bodyWidth * 0.06, bodyHeight * 0.03)
          this.graphics.lineStyle(Math.max(2, bodyWidth * 0.016), 0xfff1bc, 0.42 + moonGlow * 0.4)
          this.graphics.strokeCircle(moonEyeX + lightDriftX * 0.22, faceY + lightDriftY * 0.14, bodyWidth * 0.16)
          this.graphics.lineStyle(Math.max(4, bodyWidth * 0.036), 0x2c201a, 0.95)
          this.graphics.beginPath()
          this.graphics.moveTo(x + bodyWidth * 0.24, feetY - bodyHeight * 0.76 + bob)
          this.graphics.lineTo(x + bodyWidth * 0.68, feetY - bodyHeight * 1.26 + bob)
          this.graphics.strokePath()
          this.graphics.lineStyle(Math.max(4, bodyWidth * 0.032), 0xffd86a, 0.92)
          this.graphics.beginPath()
          this.graphics.moveTo(x + bodyWidth * 0.66, feetY - bodyHeight * 1.28 + bob)
          this.graphics.lineTo(x + bodyWidth * 0.18, feetY - bodyHeight * 1.44 + bob)
          this.graphics.lineTo(x - bodyWidth * 0.12, feetY - bodyHeight * 1.12 + bob)
          this.graphics.strokePath()
        }
      }

      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.04), enemy.accentColor, 0.55)
      this.graphics.strokeEllipse(x, feetY - bodyHeight * 0.76 + bob, bodyWidth * 0.92, bodyHeight * 0.92)
      this.graphics.fillStyle(0xffffff, 0.16)
      this.graphics.fillEllipse(x, feetY - bodyHeight * 0.95 + bob, bodyWidth * 0.7, bodyHeight * 0.24)
      this.graphics.fillStyle(0xdbe4ff, 0.18)
      this.graphics.fillEllipse(x, feetY - bodyHeight * 0.42 + bob, bodyWidth * 0.36, bodyHeight * 0.26)

      if (enemy.bossCore) {
        this.graphics.fillStyle(0x434d56, 0.94)
        this.graphics.fillRoundedRect(x - bodyWidth * 0.34, feetY - bodyHeight * 0.68 + bob, bodyWidth * 0.68, bodyHeight * 0.46, 22)
        this.graphics.fillStyle(0x8d969c, 0.9)
        this.graphics.fillRoundedRect(x - bodyWidth * 0.22, feetY - bodyHeight * 0.92 + bob, bodyWidth * 0.44, bodyHeight * 0.18, 14)
        this.graphics.fillStyle(0xeff5ff, 0.88)
        this.graphics.fillRect(x - bodyWidth * 0.16, feetY - bodyHeight * 0.84 + bob, bodyWidth * 0.32, bodyHeight * 0.03)
        this.graphics.lineStyle(Math.max(3, bodyWidth * 0.04), 0xd9e3ea, 0.9)
        this.graphics.beginPath()
        this.graphics.moveTo(x + bodyWidth * 0.14, feetY - bodyHeight * 0.72 + bob)
        this.graphics.lineTo(x + bodyWidth * 0.5, feetY - bodyHeight * 1.1 + bob)
        this.graphics.strokePath()
        this.graphics.lineStyle(Math.max(3, bodyWidth * 0.04), 0xa7b8c6, 0.92)
        this.graphics.beginPath()
        this.graphics.moveTo(x + bodyWidth * 0.46, feetY - bodyHeight * 1.14 + bob)
        this.graphics.lineTo(x + bodyWidth * 0.14, feetY - bodyHeight * 1.26 + bob)
        this.graphics.lineTo(x - bodyWidth * 0.06, feetY - bodyHeight * 1.08 + bob)
        this.graphics.strokePath()
        this.graphics.fillStyle(0xb62525, 0.72)
        this.graphics.fillEllipse(x, feetY - bodyHeight * 0.5 + bob, bodyWidth * 0.2, bodyHeight * 0.12)
      }
    }

    if ((enemy.poisonUntil ?? 0) > time) {
      this.graphics.fillStyle(0xffd68a, 0.18)
      this.graphics.fillEllipse(x, feetY - bodyHeight * 0.56 + bob, bodyWidth * 0.88, bodyHeight * 0.52)
    }

    if ((enemy.entangledUntil ?? 0) > time) {
      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.03), 0x84d870, 0.82)
      this.graphics.beginPath()
      this.graphics.moveTo(x - bodyWidth * 0.24, feetY - bodyHeight * 0.26 + bob)
      this.graphics.lineTo(x - bodyWidth * 0.08, feetY - bodyHeight * 0.08 + bob)
      this.graphics.lineTo(x + bodyWidth * 0.08, feetY - bodyHeight * 0.26 + bob)
      this.graphics.lineTo(x + bodyWidth * 0.24, feetY - bodyHeight * 0.1 + bob)
      this.graphics.strokePath()
    }

    if (shadowPhantom) {
      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.028), 0x141922, 0.92)
      this.graphics.beginPath()
      this.graphics.moveTo(x - bodyWidth * 0.14, feetY - bodyHeight * 0.78 + bob)
      this.graphics.lineTo(x, feetY - bodyHeight * 0.62 + bob)
      this.graphics.lineTo(x + bodyWidth * 0.14, feetY - bodyHeight * 0.78 + bob)
      this.graphics.strokePath()
      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.024), 0xe7efff, 0.9)
      this.graphics.beginPath()
      this.graphics.moveTo(x - bodyWidth * 0.12, feetY - bodyHeight * 0.92 + bob)
      this.graphics.lineTo(x - bodyWidth * 0.02, feetY - bodyHeight * 0.98 + bob)
      this.graphics.moveTo(x + bodyWidth * 0.12, feetY - bodyHeight * 0.92 + bob)
      this.graphics.lineTo(x + bodyWidth * 0.02, feetY - bodyHeight * 0.98 + bob)
      this.graphics.strokePath()
      this.graphics.fillStyle(0x04060a, 0.1 + shadowFlicker * 0.1)
      this.graphics.fillEllipse(x + Math.sin(time * 0.013) * bodyWidth * 0.08, feetY - bodyHeight * 0.52 + bob, bodyWidth * 1.3, bodyHeight * 0.5)
    }

    if (enemy.telegraphUntil > time) {
      const pulse = 0.35 + Math.sin(time * 0.04) * 0.15
      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.05), enemy.accentColor, pulse)
      this.graphics.strokeEllipse(x, feetY - bodyHeight * 0.56 + bob, bodyWidth * 1.08, bodyHeight * 0.92)
    }

    if (enemy.pattern === 'spore') {
      this.graphics.fillStyle(enemy.accentColor, 0.72)
      for (let index = 0; index < 5; index += 1) {
        const angle = -Math.PI * 0.75 + index * 0.38
        this.graphics.fillTriangle(
          x + Math.cos(angle) * bodyWidth * 0.14,
          feetY - bodyHeight * 0.96 + bob + Math.sin(angle) * bodyHeight * 0.1,
          x + Math.cos(angle - 0.18) * bodyWidth * 0.28,
          feetY - bodyHeight * 1.14 + bob + Math.sin(angle - 0.18) * bodyHeight * 0.18,
          x + Math.cos(angle + 0.18) * bodyWidth * 0.28,
          feetY - bodyHeight * 1.14 + bob + Math.sin(angle + 0.18) * bodyHeight * 0.18,
        )
      }
    }

    if (projection.distance < 340) {
    this.graphics.fillStyle(0xffffff, 0.08)
      this.graphics.fillRect(0, viewHorizon, gameWidth, gameHeight - viewHorizon)
    }

    if (!sleeping) {
      this.graphics.fillStyle(0x0a0605, enemy.bossCore ? 0.32 : 0.18)
      this.graphics.fillEllipse(x, feetY - bodyHeight * 0.82 + bob, bodyWidth * 0.72, bodyHeight * 0.46)
    }
  }

  private drawEnemyHealthBar(
    enemy: EnemyUnit,
    projection: { screenX: number; feetY: number; width: number; height: number; distance: number },
    time: number,
  ) {
    if (enemy.bossCore || enemy.hp >= enemy.maxHp || projection.distance > 960) {
      return
    }

    const showPulse = enemy.hurtFlash > 0 || projection.distance < 420
    if (!showPulse) {
      return
    }

    const ratio = Phaser.Math.Clamp(enemy.hp / enemy.maxHp, 0, 1)
    const barWidth = Phaser.Math.Clamp(projection.width * 1.3, 28, 96)
    const barHeight = Phaser.Math.Clamp(projection.height * 0.06, 4, 8)
    const barX = projection.screenX - barWidth * 0.5
    const barY = projection.feetY - projection.height * 1.08 - 14 + Math.sin(time * 0.008 + enemy.bobOffset * 8) * 2
    const fillColor = ratio > 0.6 ? 0x9cf58d : ratio > 0.3 ? 0xffd77b : 0xff7c74

    this.graphics.fillStyle(0x140d0b, 0.72)
    this.graphics.fillRoundedRect(barX - 2, barY - 2, barWidth + 4, barHeight + 4, 4)
    this.graphics.fillStyle(0x2d1a17, 0.95)
    this.graphics.fillRoundedRect(barX, barY, barWidth, barHeight, 4)
    this.graphics.fillStyle(fillColor, 0.96)
    this.graphics.fillRoundedRect(barX, barY, Math.max(4, barWidth * ratio), barHeight, 4)
    this.graphics.lineStyle(1, 0xfff1d5, 0.18)
    this.graphics.strokeRoundedRect(barX, barY, barWidth, barHeight, 4)
  }

  private drawDeathEcho(
    echo: DeathEcho,
    projection: { screenX: number; feetY: number; width: number; height: number; distance: number },
  ) {
    const progress = Phaser.Math.Clamp(echo.age / echo.duration, 0, 1)
    const fade = 1 - progress
    const expand = 1 + progress * 0.35
    const bodyWidth = projection.width * expand
    const bodyHeight = projection.height * (1 - progress * 0.28)
    const x = projection.screenX
    const y = projection.feetY + progress * projection.height * 0.16

    this.graphics.fillStyle(0x000000, 0.18 * fade)
    this.graphics.fillEllipse(x, y + 10, bodyWidth * 0.9, bodyHeight * 0.16)
    this.graphics.fillStyle(blendColor(echo.bodyColor, 0xffffff, 0.18), 0.42 * fade)
    this.graphics.fillRoundedRect(x - bodyWidth * 0.24, y - bodyHeight * 0.62, bodyWidth * 0.48, bodyHeight * 0.44, 18)
    this.graphics.fillEllipse(x, y - bodyHeight * 0.76, bodyWidth * 0.52, bodyHeight * 0.28)
    this.graphics.lineStyle(Math.max(1, bodyWidth * 0.02), echo.accentColor, 0.55 * fade)
    this.graphics.strokeEllipse(x, y - bodyHeight * 0.52, bodyWidth * 0.92, bodyHeight * 0.72)

    if (!this.lowGraphics) {
      this.graphics.fillStyle(echo.accentColor, 0.12 * fade)
      this.graphics.fillEllipse(x, y - bodyHeight * 0.54, bodyWidth * 1.08, bodyHeight * 0.82)
    }

    if (echo.boss) {
      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.03), echo.accentColor, 0.75 * fade)
      this.graphics.strokeEllipse(x, y - bodyHeight * 0.58, bodyWidth * 1.18, bodyHeight * 0.9)
    }
  }

  private drawWeapon(time: number, shakeX: number, shakeY: number) {
    const bobX = Math.sin(this.footstepBob) * 12 + shakeX * 0.4
    const bobY = Math.cos(this.footstepBob * 1.6) * 8 + shakeY * 0.4
    const recoil = this.recoil * 18
    const aimSwayX = this.pointerTurn * 26 + Math.sin(time * 0.0028) * 4
    const aimSwayY = this.pointerPitch * 18 + Math.cos(time * 0.0032) * 3
    const baseX = gameWidth * 0.5 + bobX + aimSwayX
    const baseY = gameHeight - 84 + bobY + recoil + aimSwayY
    const color = weaponStats[this.currentWeapon].flashColor
    const weaponUpgradeLevel = this.getWeaponUpgradeLevel(this.currentWeapon)
    const handYOffset = Math.sin(time * 0.004) * 4 + this.muzzleFlash * 3
    const pump = Math.sin(time * 0.006 + this.recoil * 2.2) * 3

    this.graphics.fillStyle(0x120f0d, 0.96)
    this.graphics.fillEllipse(baseX, gameHeight + 28, 560, 230)
    this.graphics.fillStyle(0x5b6468, 0.98)
    this.graphics.fillRoundedRect(baseX - 20, baseY - 184, 40, 112, 14)
    this.graphics.fillStyle(0x9ca6ac, 0.86)
    this.graphics.fillRoundedRect(baseX - 12, baseY - 176, 24, 22, 8)
    this.graphics.fillStyle(color, 0.96)
    this.graphics.fillRoundedRect(baseX - 12, baseY - 156, 24, 82, 10)
    this.graphics.fillStyle(0x3c474e, 1)
    this.graphics.fillRoundedRect(baseX - 70, baseY - 34 + pump, 140, 120, 28)
    this.graphics.fillStyle(0x22292d, 1)
    this.graphics.fillRoundedRect(baseX - 44, baseY - 102 + pump * 0.8, 88, 82, 22)
    this.graphics.fillStyle(0x707d84, 0.9)
    this.graphics.fillRoundedRect(baseX - 58, baseY - 124 + pump * 0.6, 116, 28, 12)
    this.graphics.fillStyle(0x8b989f, 0.9)
    this.graphics.fillRect(baseX - 10, baseY - 150 + pump * 0.4, 20, 46)
    this.graphics.fillStyle(0x21272b, 1)
    this.graphics.fillRoundedRect(baseX - 62, baseY - 58 + pump, 124, 18, 8)
    this.graphics.fillStyle(0x6f7a81, 0.84)
    this.graphics.fillRoundedRect(baseX - 16, baseY - 52 + pump, 32, 10, 4)
    this.graphics.fillStyle(0x855838, 0.98)
    this.graphics.fillRoundedRect(baseX - 86, baseY + 4, 172, 28, 14)
    this.graphics.fillStyle(0x573723, 0.98)
    this.graphics.fillRoundedRect(baseX - 80, baseY + 10, 160, 10, 8)
    this.graphics.fillStyle(0x30383e, 0.96)
    this.graphics.fillRoundedRect(baseX + 52, baseY - 18 + pump, 26, 76, 10)
    this.graphics.fillStyle(0x1b2125, 1)
    this.graphics.fillRoundedRect(baseX + 42, baseY + 38 + pump, 42, 18, 8)
    this.graphics.fillStyle(0x181d20, 0.96)
    this.graphics.fillRoundedRect(baseX - 18, baseY - 216, 36, 36, 10)
    this.graphics.fillStyle(0x9ce5b5, 0.95)
    this.graphics.fillCircle(baseX, baseY - 198, 8)
    this.graphics.fillStyle(0xb8c1c7, 0.85)
    this.graphics.fillRoundedRect(baseX - 92, baseY - 12 + pump, 28, 44, 10)
    this.graphics.fillRoundedRect(baseX + 64, baseY - 12 + pump, 28, 44, 10)

    if (weaponUpgradeLevel > 0) {
      this.graphics.fillStyle(color, 0.08 + weaponUpgradeLevel * 0.05)
      this.graphics.fillEllipse(baseX, baseY - 118, 150 + weaponUpgradeLevel * 26, 180 + weaponUpgradeLevel * 18)
      this.graphics.lineStyle(2 + weaponUpgradeLevel, blendColor(color, 0xffffff, 0.24), 0.35 + weaponUpgradeLevel * 0.1)
      this.graphics.strokeEllipse(baseX, baseY - 126, 86 + weaponUpgradeLevel * 18, 112 + weaponUpgradeLevel * 14)
    }

    if (this.currentWeapon === 'rail-thorn') {
      this.graphics.fillStyle(0x223026, 0.98)
      this.graphics.fillRoundedRect(baseX - 16, baseY - 248, 32, 74, 14)
      this.graphics.fillStyle(0xb7ff8a, 0.96)
      this.graphics.fillRoundedRect(baseX - 10, baseY - 240, 20, 58, 10)
      this.graphics.fillStyle(0x1b2125, 0.98)
      this.graphics.fillRoundedRect(baseX - 54, baseY - 144, 108, 26, 10)
    } else if (this.currentWeapon === 'vine-sniper') {
      this.graphics.fillStyle(0x1b1731, 0.98)
      this.graphics.fillRoundedRect(baseX - 20, baseY - 278, 40, 104, 16)
      this.graphics.fillStyle(0x9df4ff, 0.95)
      this.graphics.fillTriangle(baseX, baseY - 286, baseX + 18, baseY - 248, baseX - 18, baseY - 248)
      this.graphics.fillStyle(0x8d6cff, 0.84)
      this.graphics.fillRoundedRect(baseX - 10, baseY - 254, 20, 68, 10)
      this.graphics.fillStyle(0x11131d, 0.96)
      this.graphics.fillRoundedRect(baseX - 48, baseY - 210, 96, 28, 12)
      this.graphics.fillStyle(0xc5fbff, 0.92)
      this.graphics.fillEllipse(baseX, baseY - 194, 32, 18)
      this.graphics.fillStyle(0x8fdfff, 0.76)
      this.graphics.fillTriangle(baseX - 30, baseY - 156, baseX - 10, baseY - 120, baseX - 44, baseY - 112)
      this.graphics.fillTriangle(baseX + 30, baseY - 156, baseX + 44, baseY - 112, baseX + 10, baseY - 120)
      this.graphics.fillStyle(0xa676ff, 0.64)
      this.graphics.fillTriangle(baseX, baseY - 132, baseX + 16, baseY - 100, baseX - 16, baseY - 100)
    } else if (this.currentWeapon === 'sap-cannon') {
      this.graphics.fillStyle(0x6a4122, 0.98)
      this.graphics.fillRoundedRect(baseX - 44, baseY - 154, 88, 38, 16)
      this.graphics.fillStyle(0xffc774, 0.92)
      this.graphics.fillEllipse(baseX, baseY - 136, 46, 20)
      this.graphics.fillStyle(0x2a2018, 0.96)
      this.graphics.fillRoundedRect(baseX - 66, baseY - 70, 132, 20, 10)
    } else if (this.currentWeapon === 'seedmg') {
      this.graphics.fillStyle(0x2f3520, 0.98)
      this.graphics.fillRoundedRect(baseX - 14, baseY - 176, 28, 52, 10)
      this.graphics.fillStyle(0xf7ff9b, 0.95)
      this.graphics.fillRoundedRect(baseX - 10, baseY - 170, 20, 40, 8)
      this.graphics.fillStyle(0x171a13, 0.96)
      this.graphics.fillRoundedRect(baseX - 72, baseY - 86, 144, 18, 8)
      this.graphics.fillRoundedRect(baseX + 38, baseY - 20, 22, 54, 8)
    } else if (this.currentWeapon === 'seed-shotgun') {
      this.graphics.fillStyle(0x3d2a18, 0.98)
      this.graphics.fillRoundedRect(baseX - 28, baseY - 142, 56, 26, 10)
      this.graphics.fillStyle(0xd1a65f, 0.92)
      this.graphics.fillRoundedRect(baseX - 34, baseY - 114, 68, 20, 10)
    } else if (this.currentWeapon === 'thorn-burst') {
      this.graphics.fillStyle(0x304620, 0.98)
      this.graphics.fillRoundedRect(baseX - 20, baseY - 196, 40, 72, 14)
      this.graphics.fillStyle(0xc6ff8b, 0.92)
      this.graphics.fillTriangle(baseX, baseY - 246, baseX - 22, baseY - 188, baseX + 22, baseY - 188)
      this.graphics.fillTriangle(baseX - 18, baseY - 222, baseX - 34, baseY - 182, baseX - 4, baseY - 182)
      this.graphics.fillTriangle(baseX + 18, baseY - 222, baseX + 4, baseY - 182, baseX + 34, baseY - 182)
      this.graphics.fillStyle(0x8baa4c, 0.82)
      this.graphics.fillRoundedRect(baseX - 34, baseY - 156, 68, 22, 10)
      if (weaponUpgradeLevel >= 1) {
        this.graphics.lineStyle(3, 0xe8ffd0, 0.82)
        this.graphics.strokeTriangle(baseX, baseY - 266, baseX - 32, baseY - 190, baseX + 32, baseY - 190)
      }
      if (weaponUpgradeLevel >= 2) {
        this.graphics.fillStyle(0xbaf45d, 0.56)
        this.graphics.fillCircle(baseX - 24, baseY - 188, 8)
        this.graphics.fillCircle(baseX + 24, baseY - 188, 8)
      }
      if (weaponUpgradeLevel >= 3) {
        this.graphics.lineStyle(4, 0xf4ffd8, 0.9)
        this.graphics.beginPath()
        this.graphics.moveTo(baseX - 52, baseY - 176)
        this.graphics.lineTo(baseX, baseY - 286)
        this.graphics.lineTo(baseX + 52, baseY - 176)
        this.graphics.strokePath()
      }
    } else if (this.currentWeapon === 'spore-sprayer') {
      this.graphics.fillStyle(0x5a4020, 0.98)
      this.graphics.fillRoundedRect(baseX - 26, baseY - 162, 52, 42, 16)
      this.graphics.fillStyle(0xffd68a, 0.92)
      this.graphics.fillEllipse(baseX, baseY - 146, 42, 28)
      this.graphics.fillStyle(0xc8ef72, 0.84)
      this.graphics.fillCircle(baseX - 12, baseY - 150, 7)
      this.graphics.fillCircle(baseX + 8, baseY - 140, 6)
      this.graphics.fillCircle(baseX + 16, baseY - 154, 5)
      this.graphics.fillStyle(0xffefc0, 0.32 + this.muzzleFlash * 0.22)
      this.graphics.fillEllipse(baseX, baseY - 198, 76, 34)
      if (weaponUpgradeLevel >= 1) {
        this.graphics.fillStyle(0xc8ef72, 0.44)
        this.graphics.fillEllipse(baseX, baseY - 196, 96, 42)
      }
      if (weaponUpgradeLevel >= 2) {
        this.graphics.fillStyle(0xfff5cd, 0.6)
        this.graphics.fillCircle(baseX - 24, baseY - 156, 5)
        this.graphics.fillCircle(baseX + 28, baseY - 152, 5)
      }
      if (weaponUpgradeLevel >= 3) {
        this.graphics.lineStyle(4, 0xfff7d2, 0.86)
        this.graphics.strokeEllipse(baseX, baseY - 208, 122, 52)
      }
    } else if (this.currentWeapon === 'seed-mine') {
      this.graphics.fillStyle(0x6d5a22, 0.98)
      this.graphics.fillRoundedRect(baseX - 22, baseY - 146, 44, 36, 14)
      this.graphics.fillStyle(0xf8df7a, 0.95)
      this.graphics.fillCircle(baseX, baseY - 128, 16)
      this.graphics.lineStyle(3, 0x3b6720, 0.9)
      this.graphics.beginPath()
      this.graphics.moveTo(baseX, baseY - 140)
      this.graphics.lineTo(baseX, baseY - 172)
      this.graphics.strokePath()
      this.graphics.fillStyle(0x8ccf55, 0.84)
      this.graphics.fillTriangle(baseX, baseY - 180, baseX - 12, baseY - 162, baseX + 12, baseY - 162)
      if (weaponUpgradeLevel >= 1) {
        this.graphics.fillStyle(0xffefb0, 0.46)
        this.graphics.fillCircle(baseX, baseY - 128, 24)
      }
      if (weaponUpgradeLevel >= 2) {
        this.graphics.lineStyle(3, 0xc9ff74, 0.84)
        this.graphics.strokeEllipse(baseX, baseY - 128, 56, 56)
      }
      if (weaponUpgradeLevel >= 3) {
        this.graphics.fillStyle(0xf6ffcb, 0.84)
        this.graphics.fillCircle(baseX, baseY - 128, 6)
      }
    } else if (this.currentWeapon === 'vine-trap') {
      this.graphics.lineStyle(6, 0x6cc26b, 0.94)
      this.graphics.beginPath()
      this.graphics.moveTo(baseX - 18, baseY - 120)
      this.graphics.lineTo(baseX - 34, baseY - 170)
      this.graphics.lineTo(baseX - 4, baseY - 212)
      this.graphics.lineTo(baseX + 20, baseY - 184)
      this.graphics.lineTo(baseX + 34, baseY - 228)
      this.graphics.strokePath()
      this.graphics.lineStyle(4, 0x9df3a8, 0.8)
      this.graphics.strokeEllipse(baseX + 10, baseY - 180, 60, 36)
      this.graphics.fillStyle(0xb8ffba, 0.18)
      this.graphics.fillEllipse(baseX + 10, baseY - 180, 72, 42)
      if (weaponUpgradeLevel >= 1) {
        this.graphics.lineStyle(3, 0xd8ffd6, 0.68)
        this.graphics.strokeEllipse(baseX + 10, baseY - 180, 88, 54)
      }
      if (weaponUpgradeLevel >= 2) {
        this.graphics.fillStyle(0x9ff0a8, 0.52)
        this.graphics.fillCircle(baseX - 12, baseY - 188, 7)
        this.graphics.fillCircle(baseX + 34, baseY - 170, 7)
      }
      if (weaponUpgradeLevel >= 3) {
        this.graphics.lineStyle(4, 0xf0ffe8, 0.86)
        this.graphics.beginPath()
        this.graphics.moveTo(baseX - 52, baseY - 208)
        this.graphics.lineTo(baseX + 10, baseY - 246)
        this.graphics.lineTo(baseX + 62, baseY - 208)
        this.graphics.strokePath()
      }
    } else if (this.currentWeapon === 'tomato-sword') {
      this.graphics.fillStyle(0x4a2b18, 0.98)
      this.graphics.fillRoundedRect(baseX - 14, baseY - 76, 28, 112, 10)
      this.graphics.fillStyle(0x6e1d19, 0.98)
      this.graphics.beginPath()
      this.graphics.moveTo(baseX, baseY - 292)
      this.graphics.lineTo(baseX + 28, baseY - 212)
      this.graphics.lineTo(baseX + 14, baseY - 110)
      this.graphics.lineTo(baseX - 14, baseY - 110)
      this.graphics.lineTo(baseX - 28, baseY - 212)
      this.graphics.fillPath()
      this.graphics.fillStyle(0xffb0a3, 0.76)
      this.graphics.fillEllipse(baseX, baseY - 214, 24, 116)
      this.graphics.fillStyle(0xa53126, 0.92)
      this.graphics.fillRoundedRect(baseX - 38, baseY - 96, 76, 16, 8)
      this.graphics.fillStyle(0xd94a3d, 0.82)
      this.graphics.fillEllipse(baseX - 10, baseY - 74 + Math.sin(time * 0.01) * 8, 8, 24)
      this.graphics.fillEllipse(baseX + 12, baseY - 56 + Math.cos(time * 0.012) * 8, 8, 30)
    }

    if (weaponUpgradeLevel >= 2) {
      this.graphics.fillStyle(blendColor(color, 0xffffff, 0.35), 0.4)
      this.graphics.fillCircle(baseX, baseY - 198, 12)
      this.graphics.fillCircle(baseX - 26, baseY - 164, 7)
      this.graphics.fillCircle(baseX + 26, baseY - 164, 7)
    }

    if (weaponUpgradeLevel >= 3) {
      this.graphics.lineStyle(3, blendColor(color, 0xffffff, 0.55), 0.75)
      this.graphics.beginPath()
      this.graphics.moveTo(baseX - 44, baseY - 236)
      this.graphics.lineTo(baseX, baseY - 274)
      this.graphics.lineTo(baseX + 44, baseY - 236)
      this.graphics.strokePath()
    }

    if (this.muzzleFlash > 0) {
      this.graphics.fillStyle(color, this.muzzleFlash * 0.9)
      this.graphics.fillCircle(baseX, baseY - 164, 24 + this.muzzleFlash * 22)
      this.graphics.fillStyle(0xffffff, this.muzzleFlash * 0.72)
      this.graphics.fillCircle(baseX, baseY - 164, 12 + this.muzzleFlash * 10)
    }

    this.graphics.fillStyle(0xd94a3d, 0.99)
    this.graphics.fillCircle(baseX - 154, baseY + 8 + handYOffset, 34)
    this.graphics.fillCircle(baseX + 154, baseY + 8 - handYOffset, 34)
    this.graphics.fillStyle(0xffb0a3, 0.76)
    this.graphics.fillCircle(baseX - 166, baseY - 3 + handYOffset, 11)
    this.graphics.fillCircle(baseX + 142, baseY - 3 - handYOffset, 11)
    this.graphics.fillStyle(0x1e8a43, 1)
    this.graphics.fillTriangle(baseX - 156, baseY - 18 + handYOffset, baseX - 178, baseY - 2 + handYOffset, baseX - 150, baseY + 2 + handYOffset)
    this.graphics.fillTriangle(baseX + 156, baseY - 18 - handYOffset, baseX + 178, baseY - 2 - handYOffset, baseX + 150, baseY + 2 - handYOffset)
    this.graphics.fillStyle(0x952a20, 0.96)
    this.graphics.fillEllipse(baseX - 126, baseY + 2 + handYOffset, 42, 22)
    this.graphics.fillEllipse(baseX + 126, baseY + 2 - handYOffset, 42, 22)
    this.graphics.fillStyle(0xd94a3d, 0.98)
    this.graphics.fillRoundedRect(baseX - 210, baseY - 2 + handYOffset, 106, 36, 18)
    this.graphics.fillRoundedRect(baseX + 104, baseY - 2 - handYOffset, 106, 36, 18)
    this.graphics.fillStyle(0xa53126, 0.94)
    this.graphics.fillEllipse(baseX - 188, baseY + 16 + handYOffset, 34, 18)
    this.graphics.fillEllipse(baseX + 188, baseY + 16 - handYOffset, 34, 18)
    this.graphics.fillStyle(0xffd0c8, 0.76)
    this.graphics.fillCircle(baseX - 170, baseY - 2 + handYOffset, 5)
    this.graphics.fillCircle(baseX + 146, baseY - 2 - handYOffset, 5)
  }

  private drawCrosshair(shakeX: number, shakeY: number) {
    const crosshair = this.getCrosshairPosition()
    const x = crosshair.x + shakeX * 0.12
    const y = crosshair.y + shakeY * 0.12
    const crosshairColor = this.sapScopeActiveUntil > this.time.now ? 0x9ef58c : this.melonArmorUntil > this.time.now ? 0xff8aa8 : 0xffffff
    this.graphics.lineStyle(2, crosshairColor, 0.82)
    this.graphics.strokeCircle(x, y, 14)
    this.graphics.beginPath()
    this.graphics.moveTo(x - 24, y)
    this.graphics.lineTo(x - 8, y)
    this.graphics.moveTo(x + 8, y)
    this.graphics.lineTo(x + 24, y)
    this.graphics.moveTo(x, y - 24)
    this.graphics.lineTo(x, y - 8)
    this.graphics.moveTo(x, y + 8)
    this.graphics.lineTo(x, y + 24)
    this.graphics.strokePath()
  }

  private getCrosshairPosition() {
    if (this.mobileMode) {
      return {
        x: gameWidth * 0.5 + this.mobileLook.x * 220,
        y: gameHeight * 0.52 + this.mobileLook.y * 120,
      }
    }

    return {
      x: this.pointerX,
      y: this.pointerY,
    }
  }

  private drawTracers() {
    this.tracers.forEach((tracer) => {
      this.graphics.lineStyle(tracer.width, tracer.color, tracer.life / 100)
      this.graphics.beginPath()
      this.graphics.moveTo(tracer.x1, tracer.y1)
      this.graphics.lineTo(tracer.x2, tracer.y2)
      this.graphics.strokePath()
    })
  }

  private drawDamageOverlay() {
    if (this.whisperDarken > 0 && !this.lowGraphics) {
      const nightmareWhisper = this.difficulty === 'nightmare'
      this.graphics.fillStyle(0x080204, this.whisperDarken * (nightmareWhisper ? 0.58 : 0.4))
      this.graphics.fillRect(0, 0, gameWidth, gameHeight)
      this.graphics.fillStyle(nightmareWhisper ? 0x120106 : 0x22060c, this.whisperDarken * (nightmareWhisper ? 0.42 : 0.28))
      this.graphics.fillEllipse(gameWidth * 0.5, gameHeight * 0.42, gameWidth * (nightmareWhisper ? 1.04 : 0.92), gameHeight * (nightmareWhisper ? 0.86 : 0.74))
    }

    if (this.graveFlash > 0 && !this.lowGraphics) {
      this.graphics.fillStyle(0xffd7cf, this.graveFlash * 0.32)
      this.graphics.fillRect(0, 0, gameWidth, gameHeight)
    }

    if (this.damageFlash <= 0 || this.lowGraphics) {
      return
    }

    this.graphics.fillStyle(0xff4f4f, this.damageFlash * 0.18)
    this.graphics.fillRect(0, 0, gameWidth, gameHeight)

    const scrapeAlpha = this.damageFlash * 0.65
    const heavyHit = this.damageFlashSeverity > 0.62
    const leftHandX = gameWidth * 0.18
    const rightHandX = gameWidth * 0.82
    const handY = gameHeight - 96

    this.graphics.fillStyle(0xc53b31, scrapeAlpha * 0.35)
    this.graphics.fillEllipse(leftHandX, handY, 180, 92)
    this.graphics.fillEllipse(rightHandX, handY, 180, 92)
    this.graphics.fillStyle(0xff9f92, scrapeAlpha * 0.2)
    this.graphics.fillEllipse(leftHandX - 18, handY - 10, 54, 28)
    this.graphics.fillEllipse(rightHandX - 18, handY - 10, 54, 28)

    this.graphics.lineStyle(5, 0xffd5ca, scrapeAlpha * 0.5)
    this.graphics.beginPath()
    this.graphics.moveTo(leftHandX - 34, handY - 18)
    this.graphics.lineTo(leftHandX + 24, handY + 10)
    this.graphics.moveTo(rightHandX - 34, handY - 18)
    this.graphics.lineTo(rightHandX + 24, handY + 10)
    this.graphics.strokePath()

    this.graphics.lineStyle(4, 0x891d16, scrapeAlpha * 0.8)
    this.graphics.beginPath()
    this.graphics.moveTo(leftHandX - 28, handY - 12)
    this.graphics.lineTo(leftHandX + 18, handY + 8)
    this.graphics.moveTo(leftHandX - 6, handY - 22)
    this.graphics.lineTo(leftHandX + 30, handY - 2)
    this.graphics.moveTo(rightHandX - 28, handY - 12)
    this.graphics.lineTo(rightHandX + 18, handY + 8)
    this.graphics.moveTo(rightHandX - 6, handY - 22)
    this.graphics.lineTo(rightHandX + 30, handY - 2)
    this.graphics.strokePath()

    if (heavyHit) {
      this.graphics.fillStyle(0x7e140f, scrapeAlpha * 0.34)
      this.graphics.fillEllipse(gameWidth * 0.5, gameHeight * 0.8, 420, 160)
      this.graphics.lineStyle(6, 0xffc1b1, scrapeAlpha * 0.6)
      this.graphics.beginPath()
      this.graphics.moveTo(gameWidth * 0.5 - 120, gameHeight - 136)
      this.graphics.lineTo(gameWidth * 0.5 - 20, gameHeight - 94)
      this.graphics.moveTo(gameWidth * 0.5 + 24, gameHeight - 140)
      this.graphics.lineTo(gameWidth * 0.5 + 126, gameHeight - 98)
      this.graphics.strokePath()
      this.graphics.lineStyle(5, 0x7f1812, scrapeAlpha * 0.88)
      this.graphics.beginPath()
      this.graphics.moveTo(gameWidth * 0.5 - 116, gameHeight - 132)
      this.graphics.lineTo(gameWidth * 0.5 - 24, gameHeight - 96)
      this.graphics.moveTo(gameWidth * 0.5 + 30, gameHeight - 136)
      this.graphics.lineTo(gameWidth * 0.5 + 122, gameHeight - 102)
      this.graphics.strokePath()
    }
  }

  private drawBossIntroOverlay() {
    if (!this.bossIntro) {
      return
    }

    const progress = Phaser.Math.Clamp(this.bossIntro.elapsed / this.bossIntro.duration, 0, 1)
    const fadeIn = Phaser.Math.Clamp(progress / 0.2, 0, 1)
    const fadeOut = Phaser.Math.Clamp((1 - progress) / 0.28, 0, 1)
    const alpha = Math.min(fadeIn, fadeOut)
    const slide = (1 - fadeIn) * 30
    const boxX = gameWidth - 420
    const boxY = 34 + slide

    this.graphics.fillStyle(0x050505, 0.44 * alpha)
    this.graphics.fillRect(0, 0, gameWidth, gameHeight)
    this.graphics.fillStyle(this.bossIntro.accentColor, 0.1 * alpha)
    this.graphics.fillRect(0, gameHeight * 0.18, gameWidth, 180)
    this.graphics.lineStyle(4, this.bossIntro.accentColor, 0.5 * alpha)
    this.graphics.beginPath()
    this.graphics.moveTo(0, gameHeight * 0.32)
    this.graphics.lineTo(gameWidth, gameHeight * 0.32)
    this.graphics.strokePath()

    wordBurstsEl.insertAdjacentHTML(
      'beforeend',
      `<span class="word-burst" style="left:${gameWidth * 0.5}px;top:${gameHeight * 0.21 + slide}px;color:#fff6dc;font-size:58px;opacity:${alpha};transform:translateX(-50%);letter-spacing:0.16em">${this.bossIntro.name.toUpperCase()}</span>`,
    )
    wordBurstsEl.insertAdjacentHTML(
      'beforeend',
      `<span class="word-burst" style="left:${gameWidth * 0.5}px;top:${gameHeight * 0.29 + slide}px;color:#ffe0bc;font-size:20px;opacity:${alpha * 0.94};transform:translateX(-50%);letter-spacing:0.08em">${this.bossIntro.subtitle}</span>`,
    )

    this.graphics.fillStyle(0x080808, 0.62 * alpha)
    this.graphics.fillRoundedRect(boxX, boxY, 360, 94, 18)
    this.graphics.fillStyle(this.bossIntro.accentColor, 0.12 * alpha)
    this.graphics.fillRoundedRect(boxX + 10, boxY + 10, 340, 74, 14)
    this.graphics.lineStyle(3, this.bossIntro.accentColor, 0.74 * alpha)
    this.graphics.strokeRoundedRect(boxX, boxY, 360, 94, 18)

    wordBurstsEl.insertAdjacentHTML(
      'beforeend',
      `<span class="word-burst" style="left:${boxX + 24}px;top:${boxY + 18}px;color:#fff6dc;font-size:28px;opacity:${alpha};letter-spacing:0.12em">${this.bossIntro.name.toUpperCase()}</span>`,
    )
    wordBurstsEl.insertAdjacentHTML(
      'beforeend',
      `<span class="word-burst" style="left:${boxX + 24}px;top:${boxY + 54}px;color:#ffe0bc;font-size:14px;opacity:${alpha * 0.94};letter-spacing:0.06em">${this.bossIntro.subtitle}</span>`,
    )
  }

  private drawFinisher(viewHorizon: number) {
    if (!this.finisher) {
      return
    }

    if (this.finisher.kind === 'splatted') {
      this.drawGhostFinisher(viewHorizon)
      return
    }

    if (this.finisher.kind === 'stung') {
      this.drawWaspFinisher(viewHorizon)
      return
    }

    if (this.finisher.kind === 'absorbed') {
      this.drawCombinedFinisher(viewHorizon)
      return
    }

    if (this.finisher.kind === 'eaten') {
      this.drawWolfFinisher(viewHorizon)
      return
    }

    this.drawHarvesterFinisher(viewHorizon)
  }

  private drawWolfFinisher(viewHorizon: number) {
    if (!this.finisher) {
      return
    }

    const progress = Phaser.Math.Clamp(this.finisher.elapsed / this.finisher.duration, 0, 1)
    const lunge = Phaser.Math.Easing.Cubic.In(progress)
    const jawOpen = Phaser.Math.Clamp((progress - 0.18) / 0.32, 0, 1)
    const faceY = viewHorizon + 230 + lunge * 120

    this.graphics.fillStyle(0x000000, 0.34 + progress * 0.38)
    this.graphics.fillRect(0, 0, gameWidth, gameHeight)

    ;[-1, 1].forEach((side, index) => {
      const faceX = gameWidth * 0.5 + side * (190 - lunge * 120)
      const furColor = index === 0 ? 0x8e6a56 : 0x5f4b47
      this.graphics.fillStyle(furColor, 0.96)
      this.graphics.fillEllipse(faceX, faceY, 280, 230)
      this.graphics.fillTriangle(faceX - 80, faceY - 60, faceX - 120, faceY - 180, faceX - 16, faceY - 100)
      this.graphics.fillTriangle(faceX + 80, faceY - 60, faceX + 120, faceY - 180, faceX + 16, faceY - 100)
      this.graphics.fillStyle(0xffe1c7, 0.9)
      this.graphics.fillCircle(faceX - 48, faceY - 36, 16)
      this.graphics.fillCircle(faceX + 48, faceY - 36, 16)
      this.graphics.fillStyle(0x120d0c, 0.96)
      this.graphics.fillCircle(faceX - 48, faceY - 36, 7)
      this.graphics.fillCircle(faceX + 48, faceY - 36, 7)
      this.graphics.fillStyle(0xf3d8bf, 0.94)
      this.graphics.fillEllipse(faceX, faceY + 10, 112, 80)
      this.graphics.fillStyle(0x1a100d, 0.96)
      this.graphics.fillEllipse(faceX, faceY + 4, 26, 18)
      this.graphics.fillStyle(0xffffff, 0.95)
      this.graphics.fillTriangle(faceX - 34, faceY + 26, faceX - 16, faceY + 26 + jawOpen * 40, faceX - 24, faceY + 62)
      this.graphics.fillTriangle(faceX + 34, faceY + 26, faceX + 16, faceY + 26 + jawOpen * 40, faceX + 24, faceY + 62)
    })
  }

  private drawCombinedFinisher(viewHorizon: number) {
    if (!this.finisher) {
      return
    }

    const progress = Phaser.Math.Clamp(this.finisher.elapsed / this.finisher.duration, 0, 1)
    const chestOpen = Phaser.Math.Clamp((progress - 0.22) / 0.5, 0, 1)
    const pull = Phaser.Math.Easing.Cubic.InOut(Phaser.Math.Clamp((progress - 0.08) / 0.76, 0, 1))
    const x = gameWidth * 0.5
    const y = viewHorizon + 250
    const scale = 260 + progress * 170
    const tomatoX = gameWidth * 0.5 + Math.sin(progress * 10) * (1 - pull) * 90
    const tomatoY = gameHeight - 120 - pull * 280

    this.graphics.fillStyle(0x020202, 0.44 + progress * 0.34)
    this.graphics.fillRect(0, 0, gameWidth, gameHeight)

    this.graphics.fillStyle(0x7d604a, 0.98)
    this.graphics.fillEllipse(x, y - 24, scale * 0.86, scale)
    this.graphics.fillStyle(0xffefcf, 0.92)
    this.graphics.fillCircle(x - scale * 0.17, y - scale * 0.22, scale * 0.05)
    this.graphics.fillCircle(x + scale * 0.17, y - scale * 0.22, scale * 0.05)
    this.graphics.fillStyle(0xd96d4f, 0.6 + chestOpen * 0.3)
    this.graphics.fillEllipse(x, y + scale * 0.03, scale * (0.16 + chestOpen * 0.12), scale * (0.08 + chestOpen * 0.14))
    this.graphics.fillStyle(0xffefcf, 0.18 + chestOpen * 0.26)
    this.graphics.fillEllipse(x, y + scale * 0.03, scale * (0.08 + chestOpen * 0.08), scale * (0.04 + chestOpen * 0.08))
    this.graphics.lineStyle(10, 0xc9ef77, 0.84)
    this.graphics.beginPath()
    this.graphics.moveTo(x - scale * 0.28, y - scale * 0.04)
    this.graphics.lineTo(x - scale * 0.44, y + scale * 0.22)
    this.graphics.lineTo(x - scale * 0.15, y + scale * 0.18)
    this.graphics.moveTo(x + scale * 0.28, y - scale * 0.04)
    this.graphics.lineTo(x + scale * 0.44, y + scale * 0.22)
    this.graphics.lineTo(x + scale * 0.15, y + scale * 0.18)
    this.graphics.strokePath()

    this.graphics.fillStyle(0xb8322a, 0.98)
    this.graphics.fillCircle(tomatoX, tomatoY, 34 - pull * 8)
    this.graphics.fillStyle(0x1e8a43, 1)
    this.graphics.fillTriangle(tomatoX - 6, tomatoY - 26, tomatoX - 30, tomatoY - 6, tomatoX - 8, tomatoY - 2)
    this.graphics.fillTriangle(tomatoX + 6, tomatoY - 26, tomatoX + 30, tomatoY - 6, tomatoX + 8, tomatoY - 2)

    this.graphics.lineStyle(5, 0xffe4c8, 0.28 + chestOpen * 0.44)
    this.finisher.seeds.forEach((seed) => {
      const orbit = 1 - pull
      const seedX = tomatoX + Math.cos(seed.angle + progress * 6 + seed.drift) * seed.radius * orbit
      const seedY = tomatoY + Math.sin(seed.angle + progress * 5) * seed.radius * orbit
      this.graphics.fillStyle(0xfff0d8, 0.72 * orbit)
      this.graphics.fillEllipse(seedX, seedY, 8, 5)
      this.graphics.beginPath()
      this.graphics.moveTo(seedX, seedY)
      this.graphics.lineTo(x, y + scale * 0.03)
      this.graphics.strokePath()
    })
  }

  private drawHarvesterFinisher(viewHorizon: number) {
    if (!this.finisher) {
      return
    }

    const progress = Phaser.Math.Clamp(this.finisher.elapsed / this.finisher.duration, 0, 1)
    const x = gameWidth * 0.5
    const y = viewHorizon + 250
    const rise = Phaser.Math.Easing.Cubic.Out(progress)
    const bossScale = 220 + rise * 220

    this.graphics.fillStyle(0x000000, 0.4 + progress * 0.35)
    this.graphics.fillRect(0, 0, gameWidth, gameHeight)

    this.graphics.fillStyle(0x91ba56, 0.96)
    this.graphics.fillEllipse(x, y - 40, bossScale * 0.68, bossScale * 0.9)
    this.graphics.fillStyle(0xbfe07e, 0.18 + progress * 0.14)
    this.graphics.fillEllipse(x, y - 10, bossScale * 0.24, bossScale * 0.16)
    this.graphics.fillStyle(0xe6f2a8, 0.95)
    this.graphics.fillCircle(x - bossScale * 0.12, y - bossScale * 0.2, bossScale * 0.04)
    this.graphics.fillCircle(x + bossScale * 0.12, y - bossScale * 0.2, bossScale * 0.04)
    this.graphics.lineStyle(10, 0xe6f2a8, 0.92)
    this.graphics.beginPath()
    this.graphics.moveTo(x - bossScale * 0.26, y - bossScale * 0.06)
    this.graphics.lineTo(x - bossScale * 0.44, y + bossScale * 0.22)
    this.graphics.lineTo(x - bossScale * 0.14, y + bossScale * 0.18)
    this.graphics.strokePath()
    this.graphics.beginPath()
    this.graphics.moveTo(x + bossScale * 0.26, y - bossScale * 0.06)
    this.graphics.lineTo(x + bossScale * 0.44, y + bossScale * 0.22)
    this.graphics.lineTo(x + bossScale * 0.14, y + bossScale * 0.18)
    this.graphics.strokePath()

    const seedOriginX = x
    const seedOriginY = gameHeight - 120 + Math.sin(progress * 16) * 12
    this.graphics.lineStyle(4, 0xbce27f, 0.55 + progress * 0.3)
    this.graphics.beginPath()
    this.graphics.moveTo(x, y + bossScale * 0.12)
    this.graphics.lineTo(seedOriginX, seedOriginY)
    this.graphics.strokePath()
    this.graphics.fillStyle(0xdff2a8, 0.2 + progress * 0.2)
    this.graphics.fillEllipse(seedOriginX, seedOriginY, 34, 18)

    this.finisher.seeds.forEach((seed, index) => {
      const spiral = 1 - progress
      const seedX = seedOriginX + Math.cos(seed.angle + progress * 6 + seed.drift) * seed.radius * spiral
      const seedY = seedOriginY + Math.sin(seed.angle + progress * 5) * seed.radius * spiral - progress * 220
      this.graphics.fillStyle(index % 2 === 0 ? 0xfff2a6 : 0xe6f2a8, 0.86)
      this.graphics.fillEllipse(seedX, seedY, 12, 8)
    })
  }

  private drawWaspFinisher(viewHorizon: number) {
    if (!this.finisher) {
      return
    }

    const progress = Phaser.Math.Clamp(this.finisher.elapsed / this.finisher.duration, 0, 1)
    const stingPhase = Phaser.Math.Clamp(progress / 0.45, 0, 1)
    const fallPhase = Phaser.Math.Clamp((progress - 0.45) / 0.55, 0, 1)
    const faceX = gameWidth * 0.5
    const faceY = horizonY + 180 + viewHorizon * 0.08 + fallPhase * 260

    this.graphics.fillStyle(0x000000, 0.24 + progress * 0.34)
    this.graphics.fillRect(0, 0, gameWidth, gameHeight)
    this.graphics.fillStyle(0x5f1d12, 0.84)
    this.graphics.fillEllipse(faceX, faceY, 320, 260)
    this.graphics.fillStyle(0x2a0e0c, 0.32)
    this.graphics.fillEllipse(faceX, faceY + 42, 180, 72)
    this.graphics.fillStyle(0xff9f8e, 0.8)
    this.graphics.fillCircle(faceX - 56, faceY - 34, 22)
    this.graphics.fillCircle(faceX + 56, faceY - 34, 22)

    for (let index = 0; index < 3; index += 1) {
      const dir = index - 1
      const waspX = faceX + dir * (110 - stingPhase * 70)
      const waspY = faceY - 90 + Math.sin(progress * 16 + index) * 10 - stingPhase * 20
      const wing = 26 + Math.sin(progress * 40 + index) * 8
      this.graphics.fillStyle(0xffd65c, 0.96)
      this.graphics.fillEllipse(waspX, waspY, 42, 28)
      this.graphics.fillStyle(0x2f220d, 0.95)
      this.graphics.fillRect(waspX - 16, waspY - 3, 32, 6)
      this.graphics.fillStyle(0xffffff, 0.28)
      this.graphics.fillEllipse(waspX - 18, waspY - 12, wing, 12)
      this.graphics.fillEllipse(waspX + 18, waspY - 12, wing, 12)
      this.graphics.fillStyle(0xffef98, 0.24)
      this.graphics.fillCircle(waspX, waspY, 18 + stingPhase * 8)
      this.graphics.lineStyle(3, 0x2f220d, 0.95)
      this.graphics.beginPath()
      this.graphics.moveTo(waspX + dir * 12, waspY)
      this.graphics.lineTo(waspX + dir * (36 + stingPhase * 24), waspY + dir * 4)
      this.graphics.strokePath()
    }

    if (fallPhase > 0) {
      this.graphics.fillStyle(0x1e2217, 0.7)
      this.graphics.fillRect(0, gameHeight - fallPhase * 260, gameWidth, fallPhase * 260)
    }
  }

  private drawGhostFinisher(viewHorizon: number) {
    if (!this.finisher) {
      return
    }

    const progress = Phaser.Math.Clamp(this.finisher.elapsed / this.finisher.duration, 0, 1)
    const possessionPhase = Phaser.Math.Clamp(progress / 0.34, 0, 1)
    const truckPhase = Phaser.Math.Clamp((progress - 0.28) / 0.42, 0, 1)
    const splatPhase = Phaser.Math.Clamp((progress - 0.46) / 0.54, 0, 1)
    const ghostPulse = 0.4 + Math.sin(progress * 22) * 0.16
    const fall = Phaser.Math.Easing.Cubic.In(Math.min(truckPhase * 1.4, 1))
    const textDrop = Phaser.Math.Easing.Bounce.Out(Math.min((progress - 0.42) / 0.42, 1))
    const truckY = -220 + fall * (viewHorizon + 360)

    this.graphics.fillStyle(0x030507, 0.32 + progress * 0.42)
    this.graphics.fillRect(0, 0, gameWidth, gameHeight)

    if (possessionPhase > 0) {
      this.graphics.fillStyle(0xcfd8ff, 0.1 + possessionPhase * 0.12)
      this.graphics.fillEllipse(gameWidth * 0.5, gameHeight * 0.5, 420 + possessionPhase * 360, 260 + possessionPhase * 140)
      this.graphics.lineStyle(6, 0xe9efff, ghostPulse)
      this.graphics.strokeEllipse(gameWidth * 0.5, gameHeight * 0.48, 250 + possessionPhase * 180, 130 + possessionPhase * 80)
      this.graphics.lineStyle(4, 0xaabaff, 0.55)
      this.graphics.beginPath()
      this.graphics.moveTo(gameWidth * 0.38, gameHeight * 0.46)
      this.graphics.lineTo(gameWidth * 0.5, gameHeight * 0.62)
      this.graphics.lineTo(gameWidth * 0.62, gameHeight * 0.46)
      this.graphics.strokePath()
    }

    this.graphics.fillStyle(0xb62626, 0.28 + splatPhase * 0.4)
    this.graphics.fillEllipse(gameWidth * 0.5, gameHeight * 0.72, 760 * splatPhase, 240 * splatPhase)
    this.graphics.fillStyle(0xdb3b30, 0.72)
    this.graphics.fillEllipse(gameWidth * 0.5, gameHeight * 0.78, 880 * splatPhase, 290 * splatPhase)
    this.graphics.fillEllipse(gameWidth * 0.34, gameHeight * 0.72, 260 * splatPhase, 120 * splatPhase)
    this.graphics.fillEllipse(gameWidth * 0.68, gameHeight * 0.74, 320 * splatPhase, 140 * splatPhase)

    this.graphics.fillStyle(0x4a535b, 0.96)
    this.graphics.fillRoundedRect(gameWidth * 0.18, truckY, gameWidth * 0.64, 190, 24)
    this.graphics.fillStyle(0x8f969d, 0.95)
    this.graphics.fillRoundedRect(gameWidth * 0.26, truckY - 80, gameWidth * 0.28, 90, 18)
    this.graphics.fillStyle(0xe8f0f6, 0.18)
    this.graphics.fillRoundedRect(gameWidth * 0.3, truckY - 60, gameWidth * 0.18, 28, 10)
    this.graphics.fillStyle(0x0b0e11, 1)
    this.graphics.fillCircle(gameWidth * 0.3, truckY + 186, 46)
    this.graphics.fillCircle(gameWidth * 0.7, truckY + 186, 46)

    if (splatPhase > 0.12) {
      this.graphics.fillStyle(0xf4e8d8, 0.95)
      this.graphics.fillRoundedRect(gameWidth * 0.2, 90 + textDrop * 170, gameWidth * 0.6, 120, 28)
      this.graphics.fillStyle(0xb01414, 0.95)
      this.graphics.fillEllipse(gameWidth * 0.5, 150 + textDrop * 170, gameWidth * 0.7, 170)
      this.graphics.fillStyle(0xf9f3e7, 1)
      this.graphics.fillRoundedRect(gameWidth * 0.27, 156 + textDrop * 170, gameWidth * 0.46, 18, 8)
    }
  }

  private projectWorld(x: number, y: number, size: number) {
    const dx = x - this.player.x
    const dy = y - this.player.y
    const distance = Math.hypot(dx, dy)
    const relativeAngle = wrapAngle(Math.atan2(dy, dx) - this.player.angle)

    if (distance < 40 || Math.abs(relativeAngle) > fov * 0.7) {
      return null
    }

    const horizontal = Math.tan(relativeAngle) / Math.tan(fov / 2)
    const height = Phaser.Math.Clamp((size * 19000) / distance, 18, 340)
    const width = height * (size > 1.3 ? 0.72 : 0.56)
    const feetY = horizonY + this.pointerPitch * 36 + 42 + 22000 / distance
    const screenX = gameWidth * 0.5 + horizontal * gameWidth * 0.42

    return {
      screenX,
      feetY,
      width,
      height,
      distance,
    }
  }

  private spawnImpactParticles(x: number, y: number, color: number, count: number) {
    const particleCount = this.lowGraphics ? Math.max(2, Math.floor(count * 0.35)) : count
    for (let index = 0; index < particleCount; index += 1) {
      this.particles.push({
        x,
        y,
        z: Phaser.Math.Between(0, 30),
        vx: Phaser.Math.Between(-90, 90),
        vy: Phaser.Math.Between(-90, 90),
        vz: Phaser.Math.Between(-40, 90),
        life: Phaser.Math.Between(180, 420),
        maxLife: 420,
        color,
        size: Phaser.Math.FloatBetween(0.7, 1.5),
      })
    }
  }

  private resolveWaveWeaponFinds(clearedWave: number) {
    const guaranteedByWave: Partial<Record<number, WeaponKey>> = {
      1: 'vine-rifle',
      2: 'burst-bloom',
      3: 'surekin',
      4: 'seed-shotgun',
      5: 'rail-thorn',
      6: 'bramble-smg',
      7: 'sap-cannon',
    }
    const foundWeapons: WeaponKey[] = []
    const guaranteed = guaranteedByWave[clearedWave]

    if (guaranteed && !this.unlockedWeapons.has(guaranteed)) {
      this.unlockedWeapons.add(guaranteed)
      this.currentWeapon = guaranteed
      foundWeapons.push(guaranteed)
    }

    Array.from(this.pendingWaveWeaponFinds).forEach((weapon) => {
      if (this.unlockedWeapons.has(weapon)) {
        return
      }

      const found = Phaser.Math.Between(1, 100) <= 22
      if (found) {
        this.unlockedWeapons.add(weapon)
        this.currentWeapon = weapon
        foundWeapons.push(weapon)
      }
    })

    this.pendingWaveWeaponFinds.clear()

    if (foundWeapons.length > 0) {
      const names = foundWeapons.map((weapon) => `${weaponStats[weapon].label} (${weaponRarities[weapon]})`).join(', ')
      this.betweenWaveMessage = `Wave cleared. You found ${names}!`
    }
  }

  private worldDistance(enemy: EnemyUnit) {
    return distanceBetween(enemy.x, enemy.y, this.player.x, this.player.y)
  }

  private setMessage(text: string) {
    messageEl.textContent = text
  }

  private getNightmareEnemySpeedMultiplier(enemy: EnemyUnit) {
    if (this.difficulty !== 'nightmare') {
      return 1
    }

    return enemy.bossCore ? 1.26 : 1.18
  }

  private getNightmareEnemyCooldownMultiplier(enemy: EnemyUnit) {
    if (this.difficulty !== 'nightmare') {
      return 1
    }

    return enemy.bossCore ? 0.76 : 0.84
  }

  private getEnemyAttackDamage(enemy: EnemyUnit, amount: number) {
    if (amount <= 0) {
      return 0
    }

    if (this.difficulty !== 'nightmare') {
      return Math.max(1, Math.round(amount))
    }

    return Math.max(1, Math.round(amount * (enemy.bossCore ? 1.24 : 1.18)))
  }

  private setMobilePaused(paused: boolean) {
    this.mobilePaused = paused
    this.firing = false
    mobileMenuEl.classList.toggle('hidden', !paused)
    setStickKnob(moveStickKnobEl, 0, 0)
    setStickKnob(lookStickKnobEl, 0, 0)
    this.mobileMove.x = 0
    this.mobileMove.y = 0
    this.mobileLook.x = 0
    this.mobileLook.y = 0
    this.refreshMobileSettingsUi()
  }

  private setTutorialOpen(open: boolean) {
    this.tutorialOpen = open
    tutorialScreenEl.classList.toggle('hidden', !open)
    if (open) {
      this.firing = false
      this.gamepadFiring = false
      this.mobileMove.x = 0
      this.mobileMove.y = 0
      this.mobileLook.x = 0
      this.mobileLook.y = 0
      setStickKnob(moveStickKnobEl, 0, 0)
      setStickKnob(lookStickKnobEl, 0, 0)
      this.markTutorialSeen()
    }
  }

  private readTutorialSeen() {
    try {
      return window.localStorage.getItem(tutorialSeenStorageKey) === 'yes'
    } catch {
      return false
    }
  }

  private markTutorialSeen() {
    try {
      window.localStorage.setItem(tutorialSeenStorageKey, 'yes')
    } catch {
      return
    }
  }

  private refreshMobileSettingsUi() {
    lookSensValueEl.textContent = this.mobileLookSensitivity.toFixed(2)
    moveSensValueEl.textContent = this.mobileMoveSensitivity.toFixed(2)
    graphicsToggleEl.textContent = this.lowGraphics ? 'On' : 'Off'
  }

  private bindMobileControls() {
    if (!this.mobileMode) {
      mobileControlsEl.classList.add('hidden')
      mobileTopbarEl.classList.add('hidden')
      return
    }

    mobileControlsEl.classList.remove('hidden')
    mobileTopbarEl.classList.remove('hidden')
    mobileWeaponButtons.forEach((button) => {
      bindPress(button, () => {
        const weapon = button.dataset.weapon as WeaponKey | undefined
        if (!weapon || !this.unlockedWeapons.has(weapon)) {
          return
        }

        this.currentWeapon = weapon
        this.setMessage(`${weaponStats[weapon].label} equipped.`)
      })
    })

    const updateFromTouch = (element: HTMLElement, knob: HTMLElement, touch: Touch, assign: (x: number, y: number) => void) => {
      const rect = element.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2
      const dx = touch.clientX - centerX
      const dy = touch.clientY - centerY
      const radius = rect.width * 0.32
      const length = Math.min(radius, Math.hypot(dx, dy))
      const angle = Math.atan2(dy, dx)
      const knobX = Math.cos(angle) * length
      const knobY = Math.sin(angle) * length
      setStickKnob(knob, knobX, knobY)
      assign(normalizeStick(knobX / radius, 0.18), normalizeStick(knobY / radius, 0.18))
    }

    moveStickEl.addEventListener('touchstart', (event) => {
      event.preventDefault()
      const touch = event.changedTouches[0]
      this.moveTouchId = touch.identifier
      updateFromTouch(moveStickEl, moveStickKnobEl, touch, (x, y) => {
        this.mobileMove.x = Phaser.Math.Clamp(x, -1, 1)
        this.mobileMove.y = Phaser.Math.Clamp(y, -1, 1) * -1
      })
    })
    moveStickEl.addEventListener('touchmove', (event) => {
      const touch = Array.from(event.changedTouches).find((item) => item.identifier === this.moveTouchId)
      if (!touch) {
        return
      }
      event.preventDefault()
      updateFromTouch(moveStickEl, moveStickKnobEl, touch, (x, y) => {
        this.mobileMove.x = Phaser.Math.Clamp(x, -1, 1)
        this.mobileMove.y = Phaser.Math.Clamp(y, -1, 1) * -1
      })
    })
    const clearMove = (event: TouchEvent) => {
      if (!Array.from(event.changedTouches).some((item) => item.identifier === this.moveTouchId)) {
        return
      }
      this.moveTouchId = null
      setStickKnob(moveStickKnobEl, 0, 0)
      this.mobileMove.x = 0
      this.mobileMove.y = 0
    }
    moveStickEl.addEventListener('touchend', clearMove)
    moveStickEl.addEventListener('touchcancel', clearMove)
    window.addEventListener('touchend', clearMove)
    window.addEventListener('touchcancel', clearMove)

    lookStickEl.addEventListener('touchstart', (event) => {
      event.preventDefault()
      const touch = event.changedTouches[0]
      this.lookTouchId = touch.identifier
      updateFromTouch(lookStickEl, lookStickKnobEl, touch, (x, y) => {
        this.mobileLook.x = Phaser.Math.Clamp(x, -1, 1)
        this.mobileLook.y = Phaser.Math.Clamp(y, -1, 1)
      })
    })
    lookStickEl.addEventListener('touchmove', (event) => {
      const touch = Array.from(event.changedTouches).find((item) => item.identifier === this.lookTouchId)
      if (!touch) {
        return
      }
      event.preventDefault()
      updateFromTouch(lookStickEl, lookStickKnobEl, touch, (x, y) => {
        this.mobileLook.x = Phaser.Math.Clamp(x, -1, 1)
        this.mobileLook.y = Phaser.Math.Clamp(y, -1, 1)
      })
    })
    const clearLook = (event: TouchEvent) => {
      if (!Array.from(event.changedTouches).some((item) => item.identifier === this.lookTouchId)) {
        return
      }
      this.lookTouchId = null
      setStickKnob(lookStickKnobEl, 0, 0)
      this.mobileLook.x = 0
      this.mobileLook.y = 0
    }
    lookStickEl.addEventListener('touchend', clearLook)
    lookStickEl.addEventListener('touchcancel', clearLook)
    window.addEventListener('touchend', clearLook)
    window.addEventListener('touchcancel', clearLook)

    mobileFireEl.addEventListener('touchstart', (event) => {
      event.preventDefault()

      if (this.tryBreakWolfPin()) {
        return
      }

      this.ensureAudio()
      this.firing = true
    })
    mobileFireEl.addEventListener('touchmove', (event) => {
      event.preventDefault()
    })
    mobileFireEl.addEventListener('touchend', () => {
      this.firing = false
    })
    mobileFireEl.addEventListener('touchcancel', () => {
      this.firing = false
    })
    window.addEventListener('touchend', () => {
      this.firing = false
    })
  }

  private getSurekinWord() {
    return surekinWordAtLevel(this.surekinLevel)
  }

  private updateGamepadControls() {
    const gamepad = navigator.getGamepads?.()[0]
    if (!gamepad) {
      this.gamepadMove = { x: 0, y: 0 }
      this.gamepadLook = { x: 0, y: 0 }
      this.gamepadFiring = false
      this.previousGamepadButtons = []
      return
    }

    this.gamepadMove = {
      x: normalizeStick(gamepad.axes[0] ?? 0, 0.18),
      y: normalizeStick((gamepad.axes[1] ?? 0) * -1, 0.18),
    }
    this.gamepadLook = {
      x: normalizeStick(gamepad.axes[2] ?? 0, 0.16),
      y: normalizeStick(gamepad.axes[3] ?? 0, 0.16),
    }

    const pressedButtons = gamepad.buttons.map((button) => button.pressed)
    const justPressed = (index: number) => pressedButtons[index] && !this.previousGamepadButtons[index]

    if (justPressed(14)) {
      this.cycleWeapon(-1)
    }

    if (justPressed(15)) {
      this.cycleWeapon(1)
    }

    if (justPressed(8)) {
      this.setTutorialOpen(!this.tutorialOpen)
    }

    if (this.tutorialOpen) {
      this.previousGamepadButtons = pressedButtons
      return
    }

    if (justPressed(9)) {
      this.setMobilePaused(!this.mobilePaused)
    }

    if (!this.mobilePaused) {
      if (justPressed(2)) {
        this.useSapScope()
      }

      if (justPressed(3)) {
        this.useMelonSeeds()
      }

      if (justPressed(1)) {
        this.useSleepySeed()
      }
    }

    if (this.wolfPin && [0, 1, 2, 3, 4, 5, 6, 7].some((index) => justPressed(index))) {
      this.tryBreakWolfPin()
    }

    this.gamepadFiring = Boolean(gamepad.buttons[7]?.pressed || gamepad.buttons[5]?.pressed || gamepad.buttons[0]?.pressed)
    this.previousGamepadButtons = pressedButtons
  }

  private startWolfPin(pinner: EnemyUnit, eater: EnemyUnit) {
    this.wolfPin = {
      pinnerId: pinner.id,
      eaterId: eater.id,
      hits: 0,
      goal: 12,
      endAt: this.time.now + 2100,
    }
    this.firing = false
    this.gamepadFiring = false
    this.setMessage('Pinned down. Mash click, tap, or controller buttons to break free before the other wolf eats you.')
  }

  private tryBreakWolfPin() {
    if (!this.wolfPin) {
      return false
    }

    this.wolfPin.hits += 1
    this.playHitSound(240 + this.wolfPin.hits * 20, 0.012)

    if (this.wolfPin.hits >= this.wolfPin.goal) {
      this.releaseWolfPin(true)
      return true
    }

    const remaining = this.wolfPin.goal - this.wolfPin.hits
    this.setMessage(`Pinned down. ${remaining} more fast hits to break free.`)
    return true
  }

  private releaseWolfPin(escaped: boolean) {
    this.wolfPin = null
    this.screenShake = Math.max(this.screenShake, escaped ? 10 : 18)
    if (escaped) {
      this.spawnImpactParticles(this.player.x, this.player.y, 0xffdfb6, this.lowGraphics ? 4 : 10)
      this.spawnWordBurst('FREE', gameWidth * 0.5, gameHeight * 0.48, '#fff1d6')
      this.setMessage('You kicked free from the wolf pin.')
    }
  }

  private updateWolfPin(time: number) {
    if (!this.wolfPin) {
      return
    }

    const pinner = this.enemies.find((enemy) => enemy.alive && enemy.id === this.wolfPin?.pinnerId)
    const eater = this.enemies.find((enemy) => enemy.alive && enemy.id === this.wolfPin?.eaterId)

    if (!pinner || !eater || !this.player.alive) {
      this.releaseWolfPin(true)
      return
    }

    if (time >= this.wolfPin.endAt) {
      this.wolfPin = null
      this.damagePlayer(this.player.maxHp * 4, eater)
    }
  }

  private chainLanternDamage(primary: EnemyUnit) {
    const chained = this.enemies
      .filter((enemy) => enemy.alive && enemy !== primary)
      .sort(
        (left, right) =>
          distanceBetween(primary.x, primary.y, left.x, left.y) - distanceBetween(primary.x, primary.y, right.x, right.y),
      )[0]

    if (!chained || distanceBetween(primary.x, primary.y, chained.x, chained.y) > 240) {
      return
    }

    this.damageEnemy(chained, 6 + this.damageBonus, true)
    this.spawnImpactParticles(chained.x, chained.y, 0xffef9b, 5)
    const fromProjection = this.projectWorld(primary.x, primary.y, primary.size)
    const toProjection = this.projectWorld(chained.x, chained.y, chained.size)
    if (fromProjection && toProjection) {
      this.tracers.push({
        x1: fromProjection.screenX,
        y1: fromProjection.feetY - fromProjection.height * 0.45,
        x2: toProjection.screenX,
        y2: toProjection.feetY - toProjection.height * 0.45,
        life: 90,
        color: 0xffef9b,
        width: 2,
      })
    }
  }

  private gainXp(amount: number) {
    this.xp += amount

    while (this.xp >= this.nextLevelXp) {
      this.xp -= this.nextLevelXp
      this.level += 1
      this.nextLevelXp = Math.round(this.nextLevelXp * 1.25)
      this.pendingLevelChoices += 1
    }

    this.showNextLevelChoice()
  }

  private showNextLevelChoice() {
    if (this.awaitingLevelChoice || this.pendingLevelChoices <= 0) {
      return
    }

    const pool: LevelChoice[] = [
      { key: 'damage', label: 'Seed Power', description: '+2 damage on your guns', rarity: 'common' },
      { key: 'rate', label: 'Fast Cycle', description: 'Weapons fire faster', rarity: 'common' },
      { key: 'armor', label: 'Armor Plates', description: '+1 armor reduction', rarity: 'common' },
      { key: 'hull', label: 'Hull Growth', description: '+10 max HP and heal 10', rarity: 'legendary' },
      { key: 'speed', label: 'Quick Roots', description: '+14 move speed', rarity: 'legendary' },
      { key: 'support', label: 'Drone Amp', description: '+1 support damage', rarity: 'common' },
    ]

    if (this.unlockedWeapons.has('surekin') && this.surekinLevel < 4) {
      pool.push({
        key: 'surekin',
        label: 'Bigger Letters',
        description: `Upgrade SUREkin to ${surekinWordAtLevel(this.surekinLevel + 1).toUpperCase()}`,
        rarity: 'mythic',
      })
    }

    if (!this.lanternSeeds) {
      pool.push({
        key: 'lantern',
        label: 'Lantern Seeds',
        description: 'Shots chain glowing damage to a nearby enemy',
        rarity: 'mythic',
      })
    }

    if (this.unlockedWeapons.has(this.currentWeapon) && this.getWeaponUpgradeLevel(this.currentWeapon) < 3) {
      const nextLevel = this.getWeaponUpgradeLevel(this.currentWeapon) + 1
      pool.push({
        key: 'weapon',
        label: `${weaponStats[this.currentWeapon].label} Bloom ${nextLevel}`,
        description: 'Make this weapon stronger and change its look',
        rarity: nextLevel >= 3 ? 'mythic' : 'legendary',
      })
    }

    this.levelChoices = Phaser.Utils.Array.Shuffle(pool).slice(0, 3)
    levelupOptionsEl.innerHTML = this.levelChoices
      .map(
        (choice) =>
          `<button class="levelup-button levelup-${choice.rarity}" data-level-choice="${choice.key}"><em>${choice.rarity}</em><strong>${choice.label}</strong><span>${choice.description}</span></button>`,
      )
      .join('')
    levelupScreenEl.classList.remove('hidden')
    this.awaitingLevelChoice = true
    this.firing = false
  }

  private chooseLevelUpgrade(choiceKey: LevelChoiceKey) {
    switch (choiceKey) {
      case 'damage':
        this.damageBonus += 2
        this.setMessage(`Level ${this.level}: seed damage boosted.`)
        break
      case 'rate':
        this.cooldownMultiplier *= 0.94
        this.setMessage(`Level ${this.level}: weapons cycle faster.`)
        break
      case 'armor':
        this.armor = Math.min(this.armor + 1, 18)
        this.setMessage(`Level ${this.level}: armor plating thickened.`)
        break
      case 'hull':
        this.player.maxHp += 10
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + 10)
        this.setMessage(`Level ${this.level}: hull capacity expanded.`)
        break
      case 'speed':
        this.player.speed += 14
        this.setMessage(`Level ${this.level}: drive speed improved.`)
        break
      case 'support':
        this.supportDamage += 1
        this.setMessage(`Level ${this.level}: support drones hit harder.`)
        break
      case 'surekin':
        this.surekinLevel = Math.min(this.surekinLevel + 1, 4)
        this.setMessage(`Level ${this.level}: SUREkin upgraded to ${this.getSurekinWord().toUpperCase()}.`)
        break
      case 'lantern':
        this.lanternSeeds = true
        this.setMessage(`Level ${this.level}: Lantern Seeds awaken in your shots.`)
        break
      case 'weapon': {
        const nextLevel = Math.min(3, this.getWeaponUpgradeLevel(this.currentWeapon) + 1)
        this.weaponUpgradeLevels[this.currentWeapon] = nextLevel
        this.setMessage(`Level ${this.level}: ${weaponStats[this.currentWeapon].label} blooms to tier ${nextLevel}.`)
        break
      }
    }

    this.pendingLevelChoices = Math.max(0, this.pendingLevelChoices - 1)
    this.awaitingLevelChoice = false
    levelupScreenEl.classList.add('hidden')
    levelupOptionsEl.innerHTML = ''

    if (this.pendingLevelChoices > 0) {
      this.showNextLevelChoice()
    } else if (this.betweenWaves) {
      this.setMessage(this.betweenWaveMessage || `Wave cleared. Spend salvage, then brace for wave ${this.wave} in the forest.`)
      const delay = this.runMode === 'speedrun' ? 450 : 1200
      this.time.delayedCall(delay, () => {
        if (!this.missionOver && !this.finisher && !this.awaitingLevelChoice && this.enemies.every((enemy) => !enemy.alive)) {
          this.spawnWave(this.wave)
        }
      })
    }
  }

  private spawnWordBurst(text: string, x: number, y: number, color: string) {
    this.wordBursts.push({
      id: this.wordBurstSerial++,
      text,
      x,
      y,
      life: 520,
      size: 18 + this.surekinLevel * 7,
      color,
      pop: 1,
    })
  }

  private renderWordBursts() {
    wordBurstsEl.innerHTML = this.wordBursts
      .map(
        (burst) =>
          `<span class="word-burst" style="left:${burst.x}px;top:${burst.y}px;color:${burst.color};font-size:${burst.size * (1 + burst.pop * 0.45)}px;opacity:${Math.max(0, burst.life / 520)};transform:translate(-50%, -50%) scale(${1 + burst.pop * 0.28})">${burst.text}</span>`,
      )
      .join('')
  }

  private readBestSpeedrun() {
    try {
      const value = window.localStorage.getItem(bestSpeedrunStorageKey)
      if (!value) {
        return null
      }

      const parsed = Number(value)
      return Number.isFinite(parsed) && parsed > 0 ? parsed : null
    } catch {
      return null
    }
  }

  private readSavedRun(): RunSaveData | null {
    try {
      const value = window.localStorage.getItem(runSaveStorageKey)
      if (!value) {
        return null
      }

      return JSON.parse(value) as RunSaveData
    } catch {
      return null
    }
  }

  private writeBestSpeedrun(value: number) {
    try {
      window.localStorage.setItem(bestSpeedrunStorageKey, String(value))
    } catch {
    }
  }

  private readNightmareAchievement() {
    try {
      return window.localStorage.getItem(nightmareAchievementStorageKey) === 'unlocked'
    } catch {
      return false
    }
  }

  private writeNightmareAchievement() {
    try {
      window.localStorage.setItem(nightmareAchievementStorageKey, 'unlocked')
    } catch {
    }
  }

  private readEndingAchievement(key: string) {
    try {
      return window.localStorage.getItem(key) === 'unlocked'
    } catch {
      return false
    }
  }

  private writeEndingAchievement(key: string) {
    try {
      window.localStorage.setItem(key, 'unlocked')
    } catch {
    }
  }

  private ensureAudio() {
    if (!this.audioContext) {
      this.audioContext = new AudioContext()
    }

    if (this.audioContext.state === 'suspended') {
      void this.audioContext.resume()
    }
  }

  private playWeaponSound(sound: WeaponStats['sound']) {
    this.ensureAudio()

    if (!this.audioContext) {
      return
    }

    const oscillator = this.audioContext.createOscillator()
    const gain = this.audioContext.createGain()
    const start = this.audioContext.currentTime
    const end = start + sound.duration

    oscillator.type = sound.type
    oscillator.frequency.setValueAtTime(sound.frequency, start)
    if (sound.slideTo) {
      oscillator.frequency.exponentialRampToValueAtTime(sound.slideTo, end)
    }

    gain.gain.setValueAtTime(sound.gain, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    oscillator.connect(gain)
    gain.connect(this.audioContext.destination)
    oscillator.start(start)
    oscillator.stop(end)
  }

  private playHitSound(frequency: number, gainValue: number) {
    this.ensureAudio()

    if (!this.audioContext) {
      return
    }

    const oscillator = this.audioContext.createOscillator()
    const gain = this.audioContext.createGain()
    const start = this.audioContext.currentTime
    const end = start + 0.05

    oscillator.type = 'triangle'
    oscillator.frequency.setValueAtTime(frequency, start)
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(90, frequency * 0.6), end)
    gain.gain.setValueAtTime(gainValue, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    oscillator.connect(gain)
    gain.connect(this.audioContext.destination)
    oscillator.start(start)
    oscillator.stop(end)
  }

  private playTelegraphSound(frequency: number, gainValue: number, duration: number) {
    this.ensureAudio()

    if (!this.audioContext) {
      return
    }

    const oscillator = this.audioContext.createOscillator()
    const gain = this.audioContext.createGain()
    const start = this.audioContext.currentTime
    const end = start + duration

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(frequency, start)
    oscillator.frequency.linearRampToValueAtTime(frequency * 1.8, end)
    gain.gain.setValueAtTime(gainValue, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    oscillator.connect(gain)
    gain.connect(this.audioContext.destination)
    oscillator.start(start)
    oscillator.stop(end)
  }

  private playSploshSound(gainValue: number) {
    this.ensureAudio()

    if (!this.audioContext) {
      return
    }

    const oscillator = this.audioContext.createOscillator()
    const gain = this.audioContext.createGain()
    const filter = this.audioContext.createBiquadFilter()
    const start = this.audioContext.currentTime
    const end = start + 0.12

    oscillator.type = 'sawtooth'
    oscillator.frequency.setValueAtTime(160, start)
    oscillator.frequency.exponentialRampToValueAtTime(70, end)
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(520, start)
    filter.frequency.exponentialRampToValueAtTime(180, end)
    gain.gain.setValueAtTime(gainValue, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    oscillator.connect(filter)
    filter.connect(gain)
    gain.connect(this.audioContext.destination)
    oscillator.start(start)
    oscillator.stop(end)
  }

  private playBossIntroVoice(baseFrequency: number, style: BossIntroState['voiceStyle']) {
    this.ensureAudio()

    if (!this.audioContext) {
      return
    }

    const start = this.audioContext.currentTime
    const patterns: Record<BossIntroState['voiceStyle'], Array<{ offset: number; type: OscillatorType; gain: number; rise: number; drop: number }>> = {
      brute: [
        { offset: 0, type: 'sawtooth', gain: 0.04, rise: -16, drop: -30 },
        { offset: 0.18, type: 'square', gain: 0.05, rise: -6, drop: -26 },
        { offset: 0.38, type: 'sawtooth', gain: 0.035, rise: 10, drop: -18 },
      ],
      queen: [
        { offset: 0, type: 'triangle', gain: 0.026, rise: 140, drop: 80 },
        { offset: 0.11, type: 'sine', gain: 0.02, rise: 190, drop: 120 },
        { offset: 0.22, type: 'triangle', gain: 0.024, rise: 170, drop: 90 },
        { offset: 0.34, type: 'sine', gain: 0.018, rise: 220, drop: 150 },
      ],
      wolves: [
        { offset: 0, type: 'square', gain: 0.03, rise: 20, drop: -12 },
        { offset: 0.08, type: 'square', gain: 0.028, rise: 62, drop: 16 },
        { offset: 0.24, type: 'sawtooth', gain: 0.032, rise: 10, drop: -22 },
        { offset: 0.34, type: 'square', gain: 0.026, rise: 58, drop: 10 },
      ],
      reaper: [
        { offset: 0, type: 'sawtooth', gain: 0.03, rise: -32, drop: -54 },
        { offset: 0.16, type: 'triangle', gain: 0.024, rise: -10, drop: -42 },
        { offset: 0.33, type: 'sawtooth', gain: 0.028, rise: -22, drop: -62 },
      ],
    }

    patterns[style].forEach((step, index) => {
      const oscillator = this.audioContext!.createOscillator()
      const gain = this.audioContext!.createGain()
      const noteStart = start + step.offset
      const noteEnd = noteStart + 0.09 + index * 0.025
      oscillator.type = step.type
      oscillator.frequency.setValueAtTime(Math.max(50, baseFrequency + step.rise), noteStart)
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, baseFrequency + step.drop), noteEnd)
      gain.gain.setValueAtTime(0.0001, noteStart)
      gain.gain.exponentialRampToValueAtTime(step.gain, noteStart + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, noteEnd)
      oscillator.connect(gain)
      gain.connect(this.audioContext!.destination)
      oscillator.start(noteStart)
      oscillator.stop(noteEnd)
    })
  }

  private playThunderSound() {
    this.ensureAudio()

    if (!this.audioContext) {
      return
    }

    const start = this.audioContext.currentTime
    const rumble = this.audioContext.createOscillator()
    const crack = this.audioContext.createOscillator()
    const growl = this.audioContext.createOscillator()
    const rumbleGain = this.audioContext.createGain()
    const crackGain = this.audioContext.createGain()
    const growlGain = this.audioContext.createGain()
    const rumbleEnd = start + 0.9
    const crackEnd = start + 0.18
    const growlEnd = start + 1.2

    rumble.type = 'sawtooth'
    rumble.frequency.setValueAtTime(66, start)
    rumble.frequency.exponentialRampToValueAtTime(34, rumbleEnd)
    rumbleGain.gain.setValueAtTime(0.0001, start)
    rumbleGain.gain.exponentialRampToValueAtTime(0.028, start + 0.05)
    rumbleGain.gain.exponentialRampToValueAtTime(0.0001, rumbleEnd)

    crack.type = 'triangle'
    crack.frequency.setValueAtTime(260, start)
    crack.frequency.exponentialRampToValueAtTime(72, crackEnd)
    crackGain.gain.setValueAtTime(0.0001, start)
    crackGain.gain.exponentialRampToValueAtTime(0.028, start + 0.01)
    crackGain.gain.exponentialRampToValueAtTime(0.0001, crackEnd)

    growl.type = 'square'
    growl.frequency.setValueAtTime(48, start + 0.08)
    growl.frequency.exponentialRampToValueAtTime(28, growlEnd)
    growlGain.gain.setValueAtTime(0.0001, start + 0.08)
    growlGain.gain.exponentialRampToValueAtTime(0.018, start + 0.16)
    growlGain.gain.exponentialRampToValueAtTime(0.0001, growlEnd)

    rumble.connect(rumbleGain)
    crack.connect(crackGain)
    growl.connect(growlGain)
    rumbleGain.connect(this.audioContext.destination)
    crackGain.connect(this.audioContext.destination)
    growlGain.connect(this.audioContext.destination)
    rumble.start(start)
    crack.start(start)
    growl.start(start + 0.08)
    rumble.stop(rumbleEnd)
    crack.stop(crackEnd)
    growl.stop(growlEnd)
  }

  private playExplosionSound(gainValue: number, frequency: number, duration: number) {
    this.ensureAudio()

    if (!this.audioContext) {
      return
    }

    const oscillator = this.audioContext.createOscillator()
    const gain = this.audioContext.createGain()
    const start = this.audioContext.currentTime
    const end = start + duration

    oscillator.type = 'sawtooth'
    oscillator.frequency.setValueAtTime(frequency, start)
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(40, frequency * 0.28), end)
    gain.gain.setValueAtTime(gainValue, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    oscillator.connect(gain)
    gain.connect(this.audioContext.destination)
    oscillator.start(start)
    oscillator.stop(end)
  }

  private playItemSound(kind: 'scope' | 'melon' | 'sleepy') {
    this.ensureAudio()

    if (!this.audioContext) {
      return
    }

    const oscillator = this.audioContext.createOscillator()
    const gain = this.audioContext.createGain()
    const start = this.audioContext.currentTime
    const end = start + (kind === 'sleepy' ? 0.28 : 0.18)

    oscillator.type = kind === 'melon' ? 'square' : 'sine'
    oscillator.frequency.setValueAtTime(kind === 'scope' ? 520 : kind === 'melon' ? 180 : 240, start)
    oscillator.frequency.exponentialRampToValueAtTime(kind === 'scope' ? 760 : kind === 'melon' ? 110 : 130, end)
    gain.gain.setValueAtTime(kind === 'scope' ? 0.028 : kind === 'melon' ? 0.04 : 0.03, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    oscillator.connect(gain)
    gain.connect(this.audioContext.destination)
    oscillator.start(start)
    oscillator.stop(end)
  }

  private playHeadshotSound() {
    this.ensureAudio()

    if (!this.audioContext) {
      return
    }

    const oscillator = this.audioContext.createOscillator()
    const gain = this.audioContext.createGain()
    const start = this.audioContext.currentTime
    const end = start + 0.12

    oscillator.type = 'triangle'
    oscillator.frequency.setValueAtTime(780, start)
    oscillator.frequency.exponentialRampToValueAtTime(1240, end)
    gain.gain.setValueAtTime(0.035, start)
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    oscillator.connect(gain)
    gain.connect(this.audioContext.destination)
    oscillator.start(start)
    oscillator.stop(end)
  }
}

const scene = new ZonefallScene()

restartRunEl.addEventListener('click', () => {
  scene.restartRun()
})

speedrunToggleEl.addEventListener('click', () => {
  scene.toggleSpeedrunMode()
})

difficultyToggleEl.addEventListener('click', () => {
  scene.toggleDifficulty()
})

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: gameRootEl,
  width: gameWidth,
  height: gameHeight,
  backgroundColor: '#080c12',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene,
})

void game
