# The Last Crop Devlog

## Project Overview

`The Last Crop` is a browser-based action shooter prototype built with Vite, TypeScript, and Phaser.

The current version focuses on a simple, playable loop:
- control a tomato character
- move with keyboard and aim with mouse
- shoot enemies with multiple guns
- survive waves and bosses
- collect salvage and buy upgrades

## Current Features

### Core Gameplay
- tomato player character
- WASD movement
- mouse-following scope/crosshair
- hold left click to fire toward the cursor
- visible player health display and health bar
- AI squadmates that follow and support the player

### Weapons
- `Pea Shooter`
- `Vine Rifle`
- `Seed Shotgun`
- weapon switching with `1`, `2`, `3`
- bullet projectiles travel toward the aimed point
- hit sounds, gun sounds, muzzle flashes, and shell effects

### Enemies
- regular enemies chase and shoot the player
- enemies damage the player by contact and by bullets
- enemies die when shot
- enemy death explosions and sound feedback

### Bosses
- `Rust Brute`
- `Wasp Queen`
- `Twin Fang Alpha`
- `Twin Fang Beta`
- `Iron Reaper`
- boss health bar with active boss name

### Progression
- wave-based combat
- salvage pickups from kills
- field upgrades between rounds
- weapon pickups unlock stronger guns

## Controls

- `WASD` or arrow keys: move
- mouse: aim
- hold left click: fire
- `1`: Pea Shooter
- `2`: Vine Rifle
- `3`: Seed Shotgun

## Important Files

- `zonefall-web/src/main.ts` - main game logic
- `zonefall-web/src/style.css` - UI and page styling
- `zonefall-web/index.html` - app entry HTML

## Run Notes

Development server:
- `npm run dev -- --host 0.0.0.0 --port 4173`

Build:
- `npm run build`

## Good Next Steps

- add a restart / game over screen
- add music and ambient audio
- add normal enemy health bars
- add stronger boss attack patterns
- split `main.ts` into smaller files
