import Phaser from 'phaser'
import './style.css'

type UpgradeKey = 'damage' | 'rate' | 'squad' | 'repair' | 'surekin' | 'armor' | 'thrusters' | 'hull' | 'overdrive'
type WeaponKey = 'pea-shooter' | 'vine-rifle' | 'seed-shotgun' | 'surekin' | 'burst-bloom' | 'rail-thorn' | 'bramble-smg' | 'sap-cannon'
type EnemyPattern = 'grunt' | 'mirror' | 'brute' | 'harvester' | 'spore' | 'wasp' | 'shield' | 'banner' | 'mantis' | 'ghost' | 'tick' | 'slug' | 'binder' | 'worm' | 'rebel' | 'combined'
type RunMode = 'standard' | 'speedrun'

type WeaponStats = {
  label: string
  damage: number
  cooldown: number
  spread: number[]
  flashColor: number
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
  weapon: WeaponKey
  x: number
  y: number
  phase: number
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
}

type LevelChoiceKey = 'damage' | 'rate' | 'armor' | 'hull' | 'speed' | 'support' | 'surekin' | 'lantern'

type LevelChoice = {
  key: LevelChoiceKey
  label: string
  description: string
  rarity: 'common' | 'legendary' | 'mythic'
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
  elapsedRunMs: number
  surekinLevel: number
  level: number
  xp: number
  nextLevelXp: number
  pendingWaveWeaponFinds: WeaponKey[]
  betweenWaveMessage: string
  lanternSeeds: boolean
  mobileMoveSensitivity: number
  mobileLookSensitivity: number
  lowGraphics: boolean
  secretBossAwakened: boolean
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

const bestSpeedrunStorageKey = 'zonefall-best-speedrun-ms'
const runSaveStorageKey = 'last-crop-save'
const maxActiveProjectiles = 64
const maxActiveEnemies = 22

const weaponRarities: Record<WeaponKey, 'common' | 'legendary' | 'mythic'> = {
  'pea-shooter': 'common',
  'vine-rifle': 'common',
  'seed-shotgun': 'legendary',
  surekin: 'mythic',
  'burst-bloom': 'legendary',
  'rail-thorn': 'legendary',
  'bramble-smg': 'common',
  'sap-cannon': 'legendary',
}

const weaponStats: Record<WeaponKey, WeaponStats> = {
  'pea-shooter': {
    label: 'Pea Shooter',
    damage: 18,
    cooldown: 230,
    spread: [0],
    flashColor: 0xf7f3a1,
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
    cooldown: 410,
    spread: [-0.2, -0.1, 0, 0.1, 0.2],
    flashColor: 0xffd27e,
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
    cooldown: 180,
    spread: [-0.06, 0, 0.06],
    flashColor: 0xff8fc6,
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
    damage: 32,
    cooldown: 520,
    spread: [0],
    flashColor: 0xb7ff8a,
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
    cooldown: 620,
    spread: [0],
    flashColor: 0xffc774,
    sound: {
      type: 'sawtooth',
      frequency: 150,
      duration: 0.12,
      gain: 0.05,
      slideTo: 90,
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
      </div>
    </section>
    <section class="game-panel">
      <div class="game-frame">
        <div class="loading-screen" id="loading-screen">
          <div class="title-hero" aria-hidden="true">
            <div class="title-horde">
              <i class="title-alien one"></i>
              <i class="title-alien two"></i>
              <i class="title-alien three"></i>
              <i class="title-alien four"></i>
            </div>
            <div class="title-gun"></div>
            <div class="title-tomato">
              <div class="title-bandana"></div>
              <div class="title-eye left"></div>
              <div class="title-eye right"></div>
              <div class="title-mouth"></div>
              <div class="title-leaf left"></div>
              <div class="title-leaf right"></div>
            </div>
          </div>
          <strong>THE LAST CROP</strong>
          <span>by nehb</span>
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
        <div class="mobile-topbar" id="mobile-topbar">
          <span class="mobile-brand"><i class="mini-crop-logo compact" aria-hidden="true"><i class="mini-crop-horde"></i><i class="mini-crop-gun"></i><i class="mini-crop-tomato"><i class="mini-crop-leaf left"></i><i class="mini-crop-leaf right"></i><i class="mini-crop-bandana"></i><i class="mini-crop-eye left"></i><i class="mini-crop-eye right"></i><i class="mini-crop-mouth"></i></i></i>TLC</span>
          <span id="mobile-hp">HP 100</span>
          <span id="mobile-wave">W1</span>
          <span id="mobile-salvage">S0</span>
          <span id="mobile-gun">Pea</span>
        </div>
        <div class="mobile-controls" id="mobile-controls">
          <div class="mobile-stick" id="move-stick">
            <div class="mobile-stick-knob" id="move-stick-knob"></div>
          </div>
          <div class="mobile-actions">
            <div class="mobile-weapon-row" id="mobile-weapon-row">
              <button class="mobile-weapon" data-weapon="pea-shooter">1</button>
              <button class="mobile-weapon" data-weapon="vine-rifle">2</button>
              <button class="mobile-weapon" data-weapon="seed-shotgun">3</button>
              <button class="mobile-weapon" data-weapon="surekin">4</button>
              <button class="mobile-weapon" data-weapon="burst-bloom">5</button>
              <button class="mobile-weapon" data-weapon="rail-thorn">6</button>
              <button class="mobile-weapon" data-weapon="bramble-smg">7</button>
              <button class="mobile-weapon" data-weapon="sap-cannon">8</button>
            </div>
            <button class="mobile-pause" id="mobile-pause">Pause</button>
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
          <strong id="death-title">HARVESTED</strong>
          <span id="death-subtitle">Your seeds were taken.</span>
        </div>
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
        <button class="control-button" id="speedrun-toggle">Speedrun Mode: Off</button>
        <button class="control-button" id="save-run">Save Run</button>
        <button class="control-button" id="load-run">Load Run</button>
        <button class="control-button" id="fullscreen-toggle">Fullscreen</button>
        <button class="control-button" id="restart-run">Restart Run</button>
      </div>
      <p class="note">Controls: <strong>WASD</strong> move, <strong>mouse</strong> turn, <strong>hold left click</strong> fire, <strong>F</strong> fullscreen, <strong>1 2 3 4 5 6 7 8</strong> switch guns. On mobile, use the on-screen sticks and fire button. On controller, use <strong>left stick</strong> move, <strong>right stick</strong> aim, <strong>RT/RB/A</strong> fire, and <strong>D-pad left/right</strong> switch guns.</p>
    </aside>
  </div>
`

const loadingScreenEl = must<HTMLElement>('#loading-screen')
const levelupScreenEl = must<HTMLElement>('#levelup-screen')
const levelupOptionsEl = must<HTMLElement>('#levelup-options')
const gameRootEl = must<HTMLDivElement>('#game-root')
const wordBurstsEl = must<HTMLDivElement>('#word-bursts')
const mobileTopbarEl = must<HTMLElement>('#mobile-topbar')
const mobileHpEl = must<HTMLElement>('#mobile-hp')
const mobileWaveEl = must<HTMLElement>('#mobile-wave')
const mobileSalvageEl = must<HTMLElement>('#mobile-salvage')
const mobileGunEl = must<HTMLElement>('#mobile-gun')
const mobileControlsEl = must<HTMLElement>('#mobile-controls')
const moveStickEl = must<HTMLElement>('#move-stick')
const moveStickKnobEl = must<HTMLElement>('#move-stick-knob')
const lookStickEl = must<HTMLElement>('#look-stick')
const lookStickKnobEl = must<HTMLElement>('#look-stick-knob')
const mobileFireEl = must<HTMLButtonElement>('#mobile-fire')
const mobilePauseEl = must<HTMLButtonElement>('#mobile-pause')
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
const messageEl = must<HTMLElement>('#message-box')
const bossBarShellEl = must<HTMLElement>('#boss-bar-shell')
const bossBarFillEl = must<HTMLElement>('#boss-bar-fill')
const bossNameEl = must<HTMLElement>('#boss-name')
const deathBannerEl = must<HTMLElement>('#death-banner')
const deathTitleEl = must<HTMLElement>('#death-title')
const deathSubtitleEl = must<HTMLElement>('#death-subtitle')
const speedrunToggleEl = must<HTMLButtonElement>('#speedrun-toggle')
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

class ZonefallScene extends Phaser.Scene {
  private graphics!: Phaser.GameObjects.Graphics
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys
  private keys!: Record<'w' | 'a' | 's' | 'd' | 'one' | 'two' | 'three' | 'four' | 'five' | 'six' | 'seven' | 'eight' | 'fullscreen', Phaser.Input.Keyboard.Key>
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
  private particles: WorldParticle[] = []
  private tracers: ScreenTracer[] = []
  private wordBursts: WordBurst[] = []
  private wave = 1
  private maxWaves = 5
  private salvage = 0
  private betweenWaves = false
  private missionOver = false
  private pointerTurn = 0
  private pointerPitch = 0
  private pointerX = gameWidth * 0.5
  private pointerY = gameHeight * 0.52
  private firing = false
  private currentWeapon: WeaponKey = 'pea-shooter'
  private unlockedWeapons = new Set<WeaponKey>(['pea-shooter'])
  private damageBonus = 0
  private cooldownMultiplier = 1
  private supportDrones = 2
  private supportDamage = 7
  private supportCooldownMultiplier = 1
  private supportLastShotAt = 0
  private armor = 2
  private screenShake = 0
  private damageFlash = 0
  private muzzleFlash = 0
  private recoil = 0
  private footstepBob = 0
  private finisher: FinisherState | null = null
  private audioContext: AudioContext | null = null
  private enemySerial = 0
  private runMode: RunMode = 'standard'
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
  private wolfPin: WolfPinState | null = null
  private gamepadMove = { x: 0, y: 0 }
  private gamepadLook = { x: 0, y: 0 }
  private gamepadFiring = false
  private previousGamepadButtons: boolean[] = []

  create() {
    this.graphics = this.add.graphics()
    this.cursors = this.input.keyboard!.createCursorKeys()
    this.keys = {
      w: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      a: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      s: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      d: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      one: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
      two: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
      three: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.THREE),
      four: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR),
      five: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.FIVE),
      six: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SIX),
      seven: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.SEVEN),
      eight: this.input.keyboard!.addKey(Phaser.Input.Keyboard.KeyCodes.EIGHT),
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
    upgradeButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const upgrade = button.dataset.upgrade as UpgradeKey | undefined

        if (upgrade) {
          this.buyUpgrade(upgrade)
        }
      })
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
    })

    bindPress(mobilePauseEl, () => {
      this.setMobilePaused(true)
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

    if (this.mobilePaused) {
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
    this.handlePlayerFire(time)
    this.updateSupportFire(time)
    this.updateEnemies(time, dt)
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
    if (this.missionOver || this.finisher) {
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
      elapsedRunMs: this.elapsedRunMs,
      surekinLevel: this.surekinLevel,
      level: this.level,
      xp: this.xp,
      nextLevelXp: this.nextLevelXp,
      pendingWaveWeaponFinds: Array.from(this.pendingWaveWeaponFinds),
      betweenWaveMessage: this.betweenWaveMessage,
      lanternSeeds: this.lanternSeeds,
      mobileMoveSensitivity: this.mobileMoveSensitivity,
      mobileLookSensitivity: this.mobileLookSensitivity,
      lowGraphics: this.lowGraphics,
      secretBossAwakened: this.secretBossAwakened,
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
    this.elapsedRunMs = saveData.elapsedRunMs
    this.runStartAt = this.time.now - this.elapsedRunMs
    this.surekinLevel = saveData.surekinLevel
    this.level = saveData.level
    this.xp = saveData.xp
    this.nextLevelXp = saveData.nextLevelXp
    this.pendingWaveWeaponFinds = new Set<WeaponKey>(saveData.pendingWaveWeaponFinds)
    this.betweenWaveMessage = saveData.betweenWaveMessage
    this.lanternSeeds = saveData.lanternSeeds
    this.mobileMoveSensitivity = saveData.mobileMoveSensitivity
    this.mobileLookSensitivity = saveData.mobileLookSensitivity
    this.lowGraphics = saveData.lowGraphics
    this.secretBossAwakened = saveData.secretBossAwakened ?? false
    this.wolfPin = null
    this.pendingLevelChoices = 0
    this.awaitingLevelChoice = false
    this.levelChoices = []
    this.firing = false
    this.mobilePaused = false
    deathBannerEl.classList.add('hidden')
    deathBannerEl.classList.remove('live')
    mobileMenuEl.classList.add('hidden')
    levelupScreenEl.classList.add('hidden')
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

  private resetRunState() {
    this.player = {
      x: 0,
      y: 0,
      angle: 0,
      hp: 140,
      maxHp: 140,
      speed: 280,
      lastShotAt: 0,
      alive: true,
    }
    this.enemies = []
    this.projectiles = []
    this.pickups = []
    this.particles = []
    this.tracers = []
    this.wordBursts = []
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
    this.unlockedWeapons = new Set<WeaponKey>(['pea-shooter'])
    this.surekinLevel = 0
    this.level = 1
    this.xp = 0
    this.nextLevelXp = 40
    this.pendingLevelChoices = 0
    this.awaitingLevelChoice = false
    this.levelChoices = []
    this.pendingWaveWeaponFinds = new Set<WeaponKey>()
    this.betweenWaveMessage = ''
    this.lanternSeeds = false
    this.moveTouchId = null
    this.lookTouchId = null
    this.mobileMove = { x: 0, y: 0 }
    this.mobileLook = { x: 0, y: 0 }
    this.mobilePaused = false
    this.secretBossAwakened = false
    this.wolfPin = null
    this.gamepadMove = { x: 0, y: 0 }
    this.gamepadLook = { x: 0, y: 0 }
    this.gamepadFiring = false
    this.previousGamepadButtons = []
    this.damageBonus = 0
    this.cooldownMultiplier = 1
    this.supportDrones = this.runMode === 'speedrun' ? 1 : 2
    this.supportDamage = this.runMode === 'speedrun' ? 9 : 7
    this.supportCooldownMultiplier = 1
    this.supportLastShotAt = 0
    this.armor = 2
    this.screenShake = 0
    this.damageFlash = 0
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
    levelupScreenEl.classList.add('hidden')
    levelupOptionsEl.innerHTML = ''
    mobileMenuEl.classList.add('hidden')
    wordBurstsEl.innerHTML = ''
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
  }

  private handleWeaponSwitch() {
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
    const cooldown = activeWeapon.cooldown * this.cooldownMultiplier

    if (time - this.player.lastShotAt < cooldown) {
      return
    }

    this.player.lastShotAt = time
    this.muzzleFlash = 1
    this.recoil = Math.min(this.recoil + 1, 1.8)
    this.playWeaponSound(activeWeapon.sound)
    const surekinWord = this.currentWeapon === 'surekin' ? this.getSurekinWord() : null
    const crosshair = this.getCrosshairPosition()

    activeWeapon.spread.forEach((spread) => {
      const shotAngle = this.player.angle + spread + Phaser.Math.FloatBetween(-0.015, 0.015)
      const target = this.getShotTarget(shotAngle, crosshair.x + spread * 260, crosshair.y)
      const baseDamage = surekinWord ? surekinWord.length : activeWeapon.damage + this.damageBonus
      const damage = this.getDamageAgainstEnemy(target?.enemy, baseDamage)
      const startX = gameWidth * 0.5
      const startY = gameHeight - 122

      if (!target) {
        if (surekinWord) {
          this.spawnWordBurst(surekinWord, crosshair.x, crosshair.y, '#9fe3ff')
        }
        this.tracers.push({
          x1: startX,
          y1: startY,
          x2: crosshair.x + spread * 120,
          y2: crosshair.y,
          life: 70,
          color: activeWeapon.flashColor,
          width: 2,
        })
        return
      }

      this.damageEnemy(target.enemy, damage, false)
      this.spawnImpactParticles(target.enemy.x, target.enemy.y, target.enemy.color, target.distance > 360 ? 4 : 7)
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
        color: activeWeapon.flashColor,
        width: 2 + Math.max(0, 1.5 - target.distance / 500),
      })
    })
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

      const distance = distanceBetween(enemy.x, enemy.y, this.player.x, this.player.y)
      const angleToPlayer = Math.atan2(this.player.y - enemy.y, this.player.x - enemy.x)
      const lateralAngle = angleToPlayer + Math.PI * 0.5
      const nearBanner = bannerHornets.some(
        (hornet) => hornet !== enemy && distanceBetween(hornet.x, hornet.y, enemy.x, enemy.y) < 260,
      )
      let velocityX = 0
      let velocityY = 0
      let moveSpeed = enemy.speed * (nearBanner ? 1.18 : 1)
      const effectiveCooldown = enemy.fireCooldown * (nearBanner ? 0.8 : 1)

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
        enemy.specialAt = time + 3000
        enemy.telegraphUntil = time + 720
        this.playTelegraphSound(320, 0.03, 0.16)
        this.spawnWorkerWasps(enemy, 2)
        this.spawnWaspFan(enemy)
        this.setMessage('Wasp Queen releases a brood swarm.')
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

      if (enemy.pattern === 'ghost' && enemy.bossCore && time > enemy.specialAt) {
        enemy.specialAt = time + 3200
        enemy.telegraphUntil = time + 980
        this.playTelegraphSound(100, 0.04, 0.3)
        this.spawnRadialBurst(enemy.x, enemy.y, 8, 300, 0xdbe4ff, 8, 7, enemy.id)
        this.setMessage('Iron Reaper bends the lane and calls the steel down.')
      }

      if (enemy.pattern === 'mirror' && enemy.bossCore && time > enemy.specialAt) {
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
          this.setMessage('Prism Bloom slips between reflections.')
        }
      }

      if (enemy.pattern === 'mirror' && enemy.kind === 'decoy' && realMirrorBoss) {
        const orbitRadius = 180 + Number(enemy.id.slice(-1)) * 22
        const orbitAngle = time * 0.0012 + enemy.bobOffset * 2.8
        enemy.x = realMirrorBoss.x + Math.cos(orbitAngle) * orbitRadius
        enemy.y = realMirrorBoss.y + Math.sin(orbitAngle) * orbitRadius * 0.65
      } else {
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
        this.damagePlayer(enemy.pattern === 'harvester' ? enemy.damage + 4 : enemy.pattern === 'tick' ? enemy.damage + 5 : enemy.damage, enemy)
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
    switch (enemy.pattern) {
      case 'mirror': {
        ;[-0.18, -0.08, 0, 0.08, 0.18].forEach((spread) => {
          this.spawnProjectile(enemy, enemy.damage * (enemy.kind === 'decoy' ? 0 : 1), enemy.accentColor, 420, spread)
        })
        this.playHitSound(320, enemy.kind === 'decoy' ? 0.01 : 0.02)
        break
      }
      case 'brute': {
        ;[-0.2, -0.08, 0.08, 0.2].forEach((spread) => {
          this.spawnProjectile(enemy, enemy.damage, 0xffb27e, 520, spread, 10)
        })
        this.playHitSound(220, 0.028)
        break
      }
      case 'harvester': {
        ;[-0.18, -0.06, 0.06, 0.18].forEach((spread) => {
          this.spawnProjectile(enemy, enemy.damage, 0x9fd46b, 510, spread, 10)
        })
        this.playHitSound(190, 0.03)
        break
      }
      case 'spore': {
        this.spawnProjectile(enemy, enemy.damage, 0xffd27e, 280, 0, 12, {
          burstCount: enemy.hp < enemy.maxHp * 0.5 ? 12 : 8,
          burstSpeed: 360,
          burstDamage: 6,
        })
        ;[-0.2, 0.2].forEach((spread) => {
          this.spawnProjectile(enemy, 8, 0xfff2a6, 390, spread, 7)
        })
        this.playHitSound(280, 0.02)
        break
      }
      case 'wasp': {
        ;[-0.22, -0.08, 0.08, 0.22].forEach((spread) => {
          this.spawnProjectile(enemy, enemy.damage, 0xffde70, 560, spread, enemy.kind === 'boss' ? 9 : 6)
        })
        this.playHitSound(640, enemy.kind === 'boss' ? 0.02 : 0.012)
        break
      }
      case 'shield': {
        this.spawnProjectile(enemy, enemy.damage, 0x9fd6ff, 430, 0, 9)
        this.playHitSound(240, 0.016)
        break
      }
      case 'banner': {
        ;[-0.14, 0.14].forEach((spread) => {
          this.spawnProjectile(enemy, enemy.damage, 0x7ef6b8, 500, spread, 6)
        })
        this.playHitSound(540, 0.012)
        break
      }
      case 'mantis': {
        this.spawnProjectile(enemy, enemy.damage, 0xb7ff8a, 760, 0, 5)
        this.playHitSound(180, 0.03)
        break
      }
      case 'ghost': {
        ;[-0.16, 0, 0.16].forEach((spread) => {
          this.spawnProjectile(enemy, enemy.damage, 0xdbe4ff, 460, spread, 8)
        })
        this.playHitSound(130, 0.026)
        break
      }
      case 'tick': {
        this.spawnProjectile(enemy, enemy.damage, 0xffb86c, 520, 0, 6)
        this.playHitSound(480, 0.012)
        break
      }
      case 'slug': {
        this.spawnProjectile(enemy, enemy.damage, 0xa1ff8f, 240, 0, 10, {
          burstCount: 5,
          burstSpeed: 240,
          burstDamage: 5,
        })
        this.playHitSound(220, 0.016)
        break
      }
      case 'binder': {
        ;[-0.08, 0.08].forEach((spread) => {
          this.spawnProjectile(enemy, enemy.damage, 0x7ddf74, 420, spread, 7)
        })
        this.playHitSound(300, 0.014)
        break
      }
      case 'rebel': {
        ;[-0.05, 0.05].forEach((spread) => {
          this.spawnProjectile(enemy, enemy.damage, 0xffdfb6, 640, spread, 5)
        })
        this.spawnProjectile(enemy, enemy.damage + 2, 0xfff6e9, 820, 0, 4)
        this.playHitSound(390, 0.018)
        break
      }
      case 'combined': {
        ;[-0.22, -0.1, 0, 0.1, 0.22].forEach((spread) => {
          this.spawnProjectile(enemy, enemy.damage, enemy.accentColor, 540, spread, 7)
        })
        ;[-0.04, 0.04].forEach((spread) => {
          this.spawnProjectile(enemy, enemy.damage - 4, 0xffdfb6, 720, spread, 5)
        })
        this.spawnProjectile(enemy, enemy.damage + 4, 0xb7ff8a, 860, 0, 5)
        this.spawnProjectile(enemy, 10, 0xffd27e, 300, 0, 12, {
          burstCount: 6,
          burstSpeed: 320,
          burstDamage: 6,
        })
        this.playHitSound(250, 0.03)
        break
      }
      case 'worm': {
        break
      }
      default: {
        this.spawnProjectile(enemy, enemy.damage, 0xff9e7a, 430)
        this.playHitSound(420, 0.016)
      }
    }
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

  private spawnWaspFan(enemy: EnemyUnit) {
    ;[-0.24, -0.08, 0.08, 0.24].forEach((spread) => {
      this.spawnProjectile(enemy, 10, 0xffe27e, 600, spread, 7)
    })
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

  private updatePickups(time: number) {
    this.pickups.forEach((pickup) => {
      pickup.phase += 0.016 + time * 0.00000002
    })
  }

  private updateEffects(delta: number) {
    this.muzzleFlash = Math.max(0, this.muzzleFlash - delta / 90)
    this.recoil = Math.max(0, this.recoil - delta / 110)
    this.damageFlash = Math.max(0, this.damageFlash - delta / 240)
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
        y: burst.y - delta * 0.045,
        life: burst.life - delta,
      }))
      .filter((burst) => burst.life > 0)
  }

  private collectPickups() {}

  private checkWaveState() {
    if (this.betweenWaves || this.missionOver || this.finisher) {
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
    const costs: Record<UpgradeKey, number> = {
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

    if (this.salvage < costs[upgrade]) {
      this.setMessage('Not enough salvage for that upgrade.')
      return
    }

    this.salvage -= costs[upgrade]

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
          this.salvage += costs.surekin
          this.setMessage('You need to recover the SUREkin first.')
          break
        }

        if (this.surekinLevel >= 4) {
          this.salvage += costs.surekin
          this.setMessage('SUREkin lettering is already at max size.')
          break
        }

        this.surekinLevel += 1
        this.setMessage(`SUREkin upgraded to ${this.getSurekinWord().toUpperCase()}. Letters hit harder and render larger.`)
        break
    }
  }

  private spawnWave(wave: number) {
    this.betweenWaves = false
    this.enemies = this.enemies.filter((enemy) => enemy.alive)
    const gruntCount = Math.min(4 + wave, 10)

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
        hp: 18 + wave * 10,
        maxHp: 18 + wave * 10,
        speed: (95 + wave * 10) * (this.runMode === 'speedrun' ? 1.15 : 1),
        preferredRange: 420,
        fireCooldown: Math.max(1100 - wave * 90, 600) * (this.runMode === 'speedrun' ? 0.86 : 1),
        damage: 8 + wave * 2,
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
      this.spawnShieldBugs(Math.min(Math.max(1, wave - 2), 2))
    }

    if (wave >= 3) {
      this.spawnBannerHornets(1)
    }

    if (wave >= 4) {
      this.spawnGlassMantises(Math.min(wave - 3, 2))
    }

    if (wave >= 3) {
      this.spawnSpitterSlugs(Math.min(Math.max(1, wave - 2), 2))
    }

    if (wave >= 5) {
      this.spawnBurrowTicks(1)
    }

    if (wave >= 5) {
      this.spawnVineBinders(1)
    }

    if (wave >= 4) {
      this.spawnRebels(Math.min(Math.max(1, wave - 3), 3))
    }

    if (wave >= 4 && !this.unlockedWeapons.has('bramble-smg')) {
      this.pendingWaveWeaponFinds.add('bramble-smg')
    }

    if (wave >= 5 && !this.unlockedWeapons.has('sap-cannon')) {
      this.pendingWaveWeaponFinds.add('sap-cannon')
    }

    if (wave === 2) {
      this.spawnRustBrute()
      this.spawnBannerHornets(1)
      this.setMessage('Boss wave: Rust Brute slams into the lane.')
    } else if (wave === 3) {
      this.spawnWaspQueen()
      this.spawnShieldBugs(1)
      this.setMessage('Boss wave: Wasp Queen drives the swarm straight at you.')
    } else if (wave === 4) {
      this.spawnTwinWolves()
      this.spawnBurrowTicks(1)
      this.setMessage('Boss wave: Twin Wolf Alpha and Twin Wolf Beta start the hunt.')
    } else if (wave === 5) {
      this.spawnGhostRig()
      this.spawnBannerHornets(2)
      this.spawnShieldBugs(3)
      this.spawnGlassMantises(2)
      this.spawnVineBinders(1)
      this.setMessage('Final wave: Iron Reaper pulls the lane into its graveyard.')
    } else {
      this.setMessage(`Wave ${wave} incoming. Alien signatures are closing in.`)
    }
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

  private spawnCombinedOneAt(x: number, y: number) {
    const boss = this.createBoss({
      name: 'The Combined One',
      pattern: 'combined',
      x,
      y,
      hp: 760,
      speed: 118,
      preferredRange: 430,
      fireCooldown: 520,
      damage: 18,
      bounty: 120,
      color: 0x7d604a,
      accentColor: 0xffefcf,
      size: 1.78,
      finisher: 'absorbed',
    })
    boss.specialAt = 1200
    boss.phase = 0
    this.enemies.push(boss)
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

  private getShotTarget(shotAngle: number, crosshairX: number, crosshairY: number) {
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
          angleDiff,
          screenX: projection.screenX,
          screenY: projection.feetY - projection.height * 0.45,
          cursorDistance: Phaser.Math.Distance.Between(
            crosshairX,
            crosshairY,
            projection.screenX,
            projection.feetY - projection.height * 0.45,
          ),
        }
      })
      .filter(
        (entry): entry is { enemy: EnemyUnit; distance: number; angleDiff: number; screenX: number; screenY: number; cursorDistance: number } =>
          entry !== null && entry.cursorDistance < 80,
      )
      .sort((left, right) => left.cursorDistance - right.cursorDistance || left.distance - right.distance)

    return candidates[0]
  }

  private damageEnemy(enemy: EnemyUnit, amount: number, silent: boolean) {
    if (!enemy.alive) {
      return
    }

    enemy.hp = Math.max(enemy.hp - amount, 0)
    enemy.hurtFlash = 1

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
    this.spawnImpactParticles(enemy.x, enemy.y, enemy.kind === 'boss' ? 0xffd27e : enemy.color, enemy.kind === 'boss' ? 18 : 10)
    this.spawnEnemyDeathBurst(enemy)
    this.playExplosionSound(enemy.kind === 'boss' ? 0.07 : 0.032, enemy.kind === 'boss' ? 90 : 220, enemy.kind === 'boss' ? 0.22 : 0.1)
    this.screenShake = Math.max(this.screenShake, enemy.kind === 'boss' ? 20 : 10)

    const weaponDrop = enemy.weaponDrop
    if (weaponDrop && !this.unlockedWeapons.has(weaponDrop)) {
      this.pendingWaveWeaponFinds.add(weaponDrop)
    }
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
    }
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
    this.setMessage('Iron Reaper rips open its ribcage. The Combined One crawls out to protect it.')
    this.spawnCombinedOneAt(enemy.x, enemy.y - 40)
  }

  private getDamageAgainstEnemy(enemy: EnemyUnit | undefined, amount: number) {
    if (!enemy) {
      return amount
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

  private damagePlayer(amount: number, enemy?: EnemyUnit) {
    if (!this.player.alive || this.finisher) {
      return
    }

    const reducedAmount = Math.max(1, Math.round(amount * (1 - this.armor / 30)))
    this.player.hp = Math.max(this.player.hp - reducedAmount, 0)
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
    deathTitleEl.textContent = 'ABSORBED'
    deathSubtitleEl.textContent = 'The last thing in the forest made room for you.'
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
    this.setMessage('It opens and pulls you inside.')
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
    if (victory) {
      if (this.runMode === 'speedrun' && this.finalRunMs > 0) {
        if (this.bestSpeedrunMs === null || this.finalRunMs < this.bestSpeedrunMs) {
          this.bestSpeedrunMs = this.finalRunMs
          this.writeBestSpeedrun(this.finalRunMs)
        }
      }
      deathBannerEl.classList.remove('live')
      deathBannerEl.classList.remove('hidden')
      deathTitleEl.textContent = 'THE LAST CROP CLEARED'
      deathSubtitleEl.textContent = `${this.runMode === 'speedrun' ? 'Speedrun clear' : 'Run complete'} - ${formatRunTime(this.finalRunMs)}`
      this.setMessage(`Sector clear in ${formatRunTime(this.finalRunMs)}. Use Restart Run to go again.`)
      return
    }

    if (deathBannerEl.classList.contains('hidden')) {
      deathTitleEl.textContent = 'SYSTEM FAILURE'
      deathSubtitleEl.textContent = `Run ended at ${formatRunTime(this.finalRunMs ?? this.elapsedRunMs)}.`
      deathBannerEl.classList.remove('hidden')
    }

    this.setMessage('Strike tomato lost. Use Restart Run to redeploy.')
  }

  private refreshUi() {
    if (!this.missionOver && !this.finisher) {
      this.elapsedRunMs = Math.max(0, this.time.now - this.runStartAt)
    }

    healthEl.textContent = `${Math.max(this.player.hp, 0)} / ${this.player.maxHp}`
    healthFillEl.style.width = `${(Math.max(this.player.hp, 0) / this.player.maxHp) * 100}%`
    squadEl.textContent = `${this.supportDrones} drones / ${this.supportDamage} dmg`
    waveEl.textContent = `${Math.min(this.wave, this.maxWaves)} / ${this.maxWaves}`
    salvageEl.textContent = `${this.salvage}`
    armorEl.textContent = `${this.armor}`
    weaponEl.textContent =
      this.currentWeapon === 'surekin'
        ? `${weaponStats[this.currentWeapon].label} ${this.getSurekinWord().toUpperCase()}`
        : weaponStats[this.currentWeapon].label
    weaponRarityEl.textContent = weaponRarities[this.currentWeapon]
    modeEl.textContent = this.runMode === 'speedrun' ? 'Speedrun' : 'Standard'
    timerEl.textContent = formatRunTime(this.finalRunMs ?? this.elapsedRunMs)
    bestTimeEl.textContent = this.bestSpeedrunMs === null ? '--:--.-' : formatRunTime(this.bestSpeedrunMs)
    levelEl.textContent = `${this.level}`
    xpEl.textContent = `${this.xp} / ${this.nextLevelXp}`
    speedrunToggleEl.textContent = `Speedrun Mode: ${this.runMode === 'speedrun' ? 'On' : 'Off'}`
    mobileHpEl.textContent = `HP ${Math.max(this.player.hp, 0)}`
    mobileWaveEl.textContent = `W${Math.min(this.wave, this.maxWaves)}`
    mobileSalvageEl.textContent = `S${this.salvage}`
    mobileGunEl.textContent = weaponStats[this.currentWeapon].label.replace(' Shooter', '').replace(' Rifle', '')
    mobileWeaponButtons.forEach((button) => {
      const weapon = button.dataset.weapon as WeaponKey | undefined
      if (!weapon) {
        return
      }

      button.classList.toggle('active', this.currentWeapon === weapon)
      button.classList.toggle('locked', !this.unlockedWeapons.has(weapon))
    })

    const activeBoss = this.enemies.find((enemy) => enemy.alive && enemy.bossCore)
    if (activeBoss) {
      bossBarShellEl.classList.remove('hidden')
      bossNameEl.textContent = activeBoss.name
      bossBarFillEl.style.width = `${(activeBoss.hp / activeBoss.maxHp) * 100}%`
    } else {
      bossBarShellEl.classList.add('hidden')
      bossBarFillEl.style.width = '0%'
    }
  }

  private renderScene(time: number) {
    const graphics = this.graphics
    graphics.clear()

    const shakeX = this.screenShake > 0 ? Phaser.Math.FloatBetween(-this.screenShake, this.screenShake) : 0
    const shakeY = this.screenShake > 0 ? Phaser.Math.FloatBetween(-this.screenShake, this.screenShake) : 0
    const viewHorizon = horizonY + this.pointerPitch * 36 + shakeY * 0.3

    graphics.fillGradientStyle(0x183047, 0x416b4b, 0x6b5135, 0x294127, 1)
    graphics.fillRect(0, 0, gameWidth, gameHeight)

    graphics.fillStyle(0x162117, 0.74)
    graphics.fillRect(0, viewHorizon, gameWidth, gameHeight - viewHorizon)
    graphics.fillStyle(0x45603a, this.lowGraphics ? 0.2 : 0.3)
    for (let index = 0; index < (this.lowGraphics ? 5 : 9); index += 1) {
      const y = viewHorizon + 18 + index * 50
      graphics.fillRect(0, y, gameWidth, 2 + index)
    }

    graphics.lineStyle(2, 0x709462, this.lowGraphics ? 0.14 : 0.28)
    for (let index = this.lowGraphics ? -3 : -5; index <= (this.lowGraphics ? 3 : 5); index += 1) {
      const startX = gameWidth * 0.5 + index * 84 + shakeX * 0.1
      graphics.beginPath()
      graphics.moveTo(startX, viewHorizon)
      graphics.lineTo(gameWidth * 0.5 + index * 220 + shakeX, gameHeight)
      graphics.strokePath()
    }

    if (!this.lowGraphics) {
      graphics.fillStyle(0x20351f, 0.22)
      for (let index = 0; index < 6; index += 1) {
        const treeX = index * 180 + ((index % 2) * 60)
        graphics.fillTriangle(treeX, viewHorizon + 30, treeX + 50, 30, treeX + 100, viewHorizon + 30)
        graphics.fillTriangle(treeX + 20, viewHorizon + 70, treeX + 50, 10, treeX + 80, viewHorizon + 70)
      }
    }

    this.drawGroundReference(viewHorizon, shakeX, shakeY, time)
    this.drawWorldObjects(viewHorizon, shakeX, shakeY, time)
    if (!this.lowGraphics) {
      this.drawTracers()
    }
    this.drawWeapon(time, shakeX, shakeY)
    this.drawCrosshair(shakeX, shakeY)
    this.drawDamageOverlay()

    if (this.finisher) {
      this.drawFinisher(viewHorizon)
    }
  }

  private drawGroundReference(viewHorizon: number, shakeX: number, shakeY: number, time: number) {
    const centerX = gameWidth * 0.5 + shakeX * 0.15
    const nearY = gameHeight + shakeY * 0.2
    const laneOffset = Math.sin(this.player.angle) * 110

    this.graphics.fillStyle(0x2e2418, 0.76)
    this.graphics.fillTriangle(centerX - 210 + laneOffset, nearY, centerX + 210 + laneOffset, nearY, centerX, viewHorizon + 18)

    this.graphics.lineStyle(3, 0x8d744d, 0.72)
    this.graphics.beginPath()
    this.graphics.moveTo(centerX - 136 + laneOffset, nearY)
    this.graphics.lineTo(centerX - 18, viewHorizon + 24)
    this.graphics.moveTo(centerX + 136 + laneOffset, nearY)
    this.graphics.lineTo(centerX + 18, viewHorizon + 24)
    this.graphics.strokePath()

    for (let index = 0; index < 6; index += 1) {
      const depth = index / 5
      const y = Phaser.Math.Linear(nearY - 28, viewHorizon + 28, depth)
      const width = Phaser.Math.Linear(200, 18, depth)
      const drift = laneOffset * (1 - depth * 0.82)
      this.graphics.lineStyle(2, 0xb89961, Phaser.Math.Linear(0.28, 0.08, depth))
      this.graphics.beginPath()
      this.graphics.moveTo(centerX - width + drift, y)
      this.graphics.lineTo(centerX + width + drift, y)
      this.graphics.strokePath()
    }

    for (let side = -1; side <= 1; side += 2) {
      for (let index = 0; index < 5; index += 1) {
        const depth = index / 4
        const postY = Phaser.Math.Linear(nearY - 34, viewHorizon + 60, depth)
        const postX = centerX + side * Phaser.Math.Linear(310, 46, depth) + laneOffset * (1 - depth)
        const postHeight = Phaser.Math.Linear(34, 10, depth)
        this.graphics.fillStyle(0x5a4029, Phaser.Math.Linear(0.78, 0.18, depth))
        this.graphics.fillRect(postX - 3, postY - postHeight, 6, postHeight)
      }
    }

    if (this.lowGraphics) {
      return
    }

    for (let index = 0; index < 12; index += 1) {
      const depth = ((index + (time * 0.00018 + this.player.angle * 0.4)) % 12) / 12
      const rockY = Phaser.Math.Linear(nearY - 20, viewHorizon + 34, depth)
      const spread = Phaser.Math.Linear(280, 34, depth)
      const rockX = centerX + Math.sin(index * 19.31) * spread + laneOffset * (1 - depth)
      const rockSize = Phaser.Math.Linear(12, 3, depth)
      this.graphics.fillStyle(index % 2 === 0 ? 0x4e5d35 : 0x6a5640, 0.16 + (1 - depth) * 0.14)
      this.graphics.fillEllipse(rockX, rockY, rockSize * 1.3, rockSize)
    }
  }

  private drawWorldObjects(viewHorizon: number, shakeX: number, shakeY: number, time: number) {
    const renderables: Array<{ distance: number; draw: () => void }> = []

    this.pickups.forEach((pickup) => {
      const projection = this.projectWorld(pickup.x, pickup.y, 0.7)
      if (!projection) {
        return
      }

      renderables.push({
        distance: projection.distance,
        draw: () => {
          const y = projection.feetY - projection.height * (0.5 + Math.sin(time * 0.003 + pickup.phase) * 0.08)
          this.graphics.fillStyle(weaponStats[pickup.weapon].flashColor, 0.9)
          this.graphics.fillPoints(
            [
              new Phaser.Geom.Point(projection.screenX, y - projection.height * 0.25),
              new Phaser.Geom.Point(projection.screenX + projection.height * 0.2, y),
              new Phaser.Geom.Point(projection.screenX, y + projection.height * 0.25),
              new Phaser.Geom.Point(projection.screenX - projection.height * 0.2, y),
            ],
            true,
          )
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
        draw: () => this.drawEnemy(enemy, projection, viewHorizon, shakeX, shakeY, time),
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
    const bodyColor = enemy.hurtFlash > 0 ? blendColor(enemy.color, 0xffffff, enemy.hurtFlash) : enemy.color
    const x = projection.screenX + shakeX * 0.08
    const feetY = projection.feetY + shakeY * 0.08
    const bodyWidth = projection.width
    const bodyHeight = projection.height
    const bob = Math.sin(time * 0.004 + enemy.bobOffset * 10) * Math.max(2, bodyHeight * 0.02)

    this.graphics.fillStyle(0x000000, 0.24)
    this.graphics.fillEllipse(x, feetY + 8, bodyWidth * 0.95, bodyHeight * 0.18)

    this.graphics.fillStyle(bodyColor, 0.96)
    this.graphics.fillRoundedRect(x - bodyWidth * 0.26, feetY - bodyHeight * 0.78 + bob, bodyWidth * 0.52, bodyHeight * 0.56, 18)
    this.graphics.fillEllipse(x, feetY - bodyHeight * 0.92 + bob, bodyWidth * 0.58, bodyHeight * 0.38)
    this.graphics.fillStyle(blendColor(bodyColor, 0xffffff, 0.2), 0.32)
    this.graphics.fillEllipse(x - bodyWidth * 0.08, feetY - bodyHeight * 0.98 + bob, bodyWidth * 0.2, bodyHeight * 0.12)

    this.graphics.lineStyle(Math.max(1, bodyWidth * 0.02), 0x160d0a, 0.3)
    this.graphics.beginPath()
    this.graphics.moveTo(x - bodyWidth * 0.14, feetY - bodyHeight * 0.58 + bob)
    this.graphics.lineTo(x - bodyWidth * 0.26, feetY - bodyHeight * 0.08 + bob)
    this.graphics.moveTo(x + bodyWidth * 0.14, feetY - bodyHeight * 0.58 + bob)
    this.graphics.lineTo(x + bodyWidth * 0.26, feetY - bodyHeight * 0.08 + bob)
    this.graphics.strokePath()

    this.graphics.fillStyle(enemy.accentColor, 0.95)
    this.graphics.fillCircle(x - bodyWidth * 0.11, feetY - bodyHeight * 0.95 + bob, bodyWidth * 0.05)
    this.graphics.fillCircle(x + bodyWidth * 0.11, feetY - bodyHeight * 0.95 + bob, bodyWidth * 0.05)
    this.graphics.fillStyle(0x120d0c, 0.95)
    this.graphics.fillEllipse(x - bodyWidth * 0.11, feetY - bodyHeight * 0.95 + bob, bodyWidth * 0.025, bodyHeight * 0.028)
    this.graphics.fillEllipse(x + bodyWidth * 0.11, feetY - bodyHeight * 0.95 + bob, bodyWidth * 0.025, bodyHeight * 0.028)
    this.graphics.lineStyle(Math.max(1, bodyWidth * 0.018), 0x130d0b, 0.7)
    this.graphics.beginPath()
    this.graphics.moveTo(x - bodyWidth * 0.1, feetY - bodyHeight * 0.84 + bob)
    this.graphics.lineTo(x, feetY - bodyHeight * 0.8 + bob)
    this.graphics.lineTo(x + bodyWidth * 0.1, feetY - bodyHeight * 0.84 + bob)
    this.graphics.strokePath()

    if (enemy.pattern === 'mirror') {
      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.04), enemy.accentColor, enemy.kind === 'decoy' ? 0.45 : 0.72)
      this.graphics.strokeCircle(x, feetY - bodyHeight * 0.9 + bob, bodyWidth * 0.34)
      this.graphics.fillStyle(0xffffff, enemy.kind === 'decoy' ? 0.14 : 0.22)
      this.graphics.fillEllipse(x, feetY - bodyHeight * 0.82 + bob, bodyWidth * 0.22, bodyHeight * 0.22)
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
      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.04), 0xffefcf, 0.9)
      this.graphics.strokeEllipse(x, feetY - bodyHeight * 0.82 + bob, bodyWidth * 0.82, bodyHeight * 0.42)
      this.graphics.fillStyle(0xb8322a, 0.74)
      this.graphics.fillCircle(x, feetY - bodyHeight * 0.52 + bob, bodyWidth * 0.13)
      this.graphics.lineStyle(Math.max(2, bodyWidth * 0.04), 0xc9ef77, 0.9)
      this.graphics.beginPath()
      this.graphics.moveTo(x - bodyWidth * 0.34, feetY - bodyHeight * 0.36 + bob)
      this.graphics.lineTo(x - bodyWidth * 0.54, feetY - bodyHeight * 0.06 + bob)
      this.graphics.lineTo(x - bodyWidth * 0.22, feetY - bodyHeight * 0.02 + bob)
      this.graphics.moveTo(x + bodyWidth * 0.34, feetY - bodyHeight * 0.36 + bob)
      this.graphics.lineTo(x + bodyWidth * 0.54, feetY - bodyHeight * 0.06 + bob)
      this.graphics.lineTo(x + bodyWidth * 0.22, feetY - bodyHeight * 0.02 + bob)
      this.graphics.strokePath()
      this.graphics.fillStyle(0xffd27e, 0.28)
      this.graphics.fillEllipse(x, feetY - bodyHeight * 0.28 + bob, bodyWidth * 0.28, bodyHeight * 0.18)
      this.graphics.fillStyle(0xb7ff8a, 0.42)
      this.graphics.fillTriangle(x, feetY - bodyHeight * 1.06 + bob, x - bodyWidth * 0.18, feetY - bodyHeight * 0.9 + bob, x + bodyWidth * 0.18, feetY - bodyHeight * 0.9 + bob)
    }

    if (enemy.pattern === 'ghost') {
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
  }

  private drawWeapon(time: number, shakeX: number, shakeY: number) {
    const bobX = Math.sin(this.footstepBob) * 12 + shakeX * 0.4
    const bobY = Math.cos(this.footstepBob * 1.6) * 8 + shakeY * 0.4
    const recoil = this.recoil * 18
    const baseX = gameWidth * 0.5 + bobX
    const baseY = gameHeight - 84 + bobY + recoil
    const color = weaponStats[this.currentWeapon].flashColor
    const handYOffset = Math.sin(time * 0.004) * 4

    this.graphics.fillStyle(0x120f0d, 0.96)
    this.graphics.fillEllipse(baseX, gameHeight + 28, 560, 230)
    this.graphics.fillStyle(0x5b6468, 0.98)
    this.graphics.fillRoundedRect(baseX - 20, baseY - 184, 40, 112, 14)
    this.graphics.fillStyle(0x9ca6ac, 0.86)
    this.graphics.fillRoundedRect(baseX - 12, baseY - 176, 24, 22, 8)
    this.graphics.fillStyle(color, 0.96)
    this.graphics.fillRoundedRect(baseX - 12, baseY - 156, 24, 82, 10)
    this.graphics.fillStyle(0x3c474e, 1)
    this.graphics.fillRoundedRect(baseX - 70, baseY - 34, 140, 120, 28)
    this.graphics.fillStyle(0x22292d, 1)
    this.graphics.fillRoundedRect(baseX - 44, baseY - 102, 88, 82, 22)
    this.graphics.fillStyle(0x707d84, 0.9)
    this.graphics.fillRoundedRect(baseX - 58, baseY - 124, 116, 28, 12)
    this.graphics.fillStyle(0x8b989f, 0.9)
    this.graphics.fillRect(baseX - 10, baseY - 150, 20, 46)
    this.graphics.fillStyle(0x21272b, 1)
    this.graphics.fillRoundedRect(baseX - 62, baseY - 58, 124, 18, 8)
    this.graphics.fillStyle(0x6f7a81, 0.84)
    this.graphics.fillRoundedRect(baseX - 16, baseY - 52, 32, 10, 4)
    this.graphics.fillStyle(0x855838, 0.98)
    this.graphics.fillRoundedRect(baseX - 86, baseY + 4, 172, 28, 14)
    this.graphics.fillStyle(0x573723, 0.98)
    this.graphics.fillRoundedRect(baseX - 80, baseY + 10, 160, 10, 8)
    this.graphics.fillStyle(0x30383e, 0.96)
    this.graphics.fillRoundedRect(baseX + 52, baseY - 18, 26, 76, 10)
    this.graphics.fillStyle(0x1b2125, 1)
    this.graphics.fillRoundedRect(baseX + 42, baseY + 38, 42, 18, 8)

    if (this.muzzleFlash > 0) {
      this.graphics.fillStyle(color, this.muzzleFlash * 0.9)
      this.graphics.fillCircle(baseX, baseY - 164, 24 + this.muzzleFlash * 22)
      this.graphics.fillStyle(0xffffff, this.muzzleFlash * 0.72)
      this.graphics.fillCircle(baseX, baseY - 164, 12 + this.muzzleFlash * 10)
    }

    this.graphics.fillStyle(0xc4372f, 0.99)
    this.graphics.fillCircle(baseX - 154, baseY + 8 + handYOffset, 34)
    this.graphics.fillCircle(baseX + 154, baseY + 8 - handYOffset, 34)
    this.graphics.fillStyle(0xff8b7f, 0.72)
    this.graphics.fillCircle(baseX - 166, baseY - 3 + handYOffset, 11)
    this.graphics.fillCircle(baseX + 142, baseY - 3 - handYOffset, 11)
    this.graphics.fillStyle(0x1e8a43, 1)
    this.graphics.fillTriangle(baseX - 156, baseY - 18 + handYOffset, baseX - 178, baseY - 2 + handYOffset, baseX - 150, baseY + 2 + handYOffset)
    this.graphics.fillTriangle(baseX + 156, baseY - 18 - handYOffset, baseX + 178, baseY - 2 - handYOffset, baseX + 150, baseY + 2 - handYOffset)
    this.graphics.fillStyle(0x7a221a, 0.96)
    this.graphics.fillEllipse(baseX - 126, baseY + 2 + handYOffset, 42, 22)
    this.graphics.fillEllipse(baseX + 126, baseY + 2 - handYOffset, 42, 22)
    this.graphics.fillStyle(0xc4372f, 0.98)
    this.graphics.fillRoundedRect(baseX - 210, baseY - 2 + handYOffset, 106, 36, 18)
    this.graphics.fillRoundedRect(baseX + 104, baseY - 2 - handYOffset, 106, 36, 18)
    this.graphics.fillStyle(0x8e2a21, 0.94)
    this.graphics.fillEllipse(baseX - 188, baseY + 16 + handYOffset, 34, 18)
    this.graphics.fillEllipse(baseX + 188, baseY + 16 - handYOffset, 34, 18)
  }

  private drawCrosshair(shakeX: number, shakeY: number) {
    const crosshair = this.getCrosshairPosition()
    const x = crosshair.x + shakeX * 0.12
    const y = crosshair.y + shakeY * 0.12
    this.graphics.lineStyle(2, 0xffffff, 0.82)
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
    if (this.damageFlash <= 0 || this.lowGraphics) {
      return
    }

    this.graphics.fillStyle(0xff4f4f, this.damageFlash * 0.18)
    this.graphics.fillRect(0, 0, gameWidth, gameHeight)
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
    })
  }

  private renderWordBursts() {
    wordBurstsEl.innerHTML = this.wordBursts
      .map(
        (burst) =>
          `<span class="word-burst" style="left:${burst.x}px;top:${burst.y}px;color:${burst.color};font-size:${burst.size}px;opacity:${Math.max(0, burst.life / 520)}">${burst.text}</span>`,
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
}

const scene = new ZonefallScene()

restartRunEl.addEventListener('click', () => {
  scene.restartRun()
})

speedrunToggleEl.addEventListener('click', () => {
  scene.toggleSpeedrunMode()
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
