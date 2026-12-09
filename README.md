# UniBonk

An endless roguelike shooter built with TypeScript and rendered on a 2D HTML Canvas. No frameworks — pure vanilla TS.

**[Play online](https://uni-bonk.vercel.app)** — works on desktop and mobile.

## Gameplay

Survive waves of enemies for as long as possible on a 3000×3000 world map. Enemies scale in difficulty over time, getting stronger every 2 minutes and faster every 4 minutes. Defeat enemies to collect XP gems, level up, and choose upgrades that stack into powerful builds.

Between runs, spend earned points in the shop to permanently upgrade your base stats.

### Controls

| Platform | Move | Aim |
|----------|------|-----|
| PC | WASD / Arrow Keys | Mouse cursor |
| Mobile | Left virtual joystick | Right virtual joystick |

Press `ESC` to pause.

### Level-up Upgrades

- **Multi-Shot** — fires an additional projectile
- **Pierce** — projectiles pass through an additional enemy
- **Damage Up** — +10 bullet damage
- **Speed Up** — +30 movement speed
- **Heal** — restore 50% HP

### Points Shop

Points are earned each run based on score, kills, and level reached. Use them to permanently increase base HP, movement speed, or bullet damage.

## Tech Stack

- **TypeScript** — all game logic
- **HTML Canvas** — 2D rendering
- **Vite** — dev server and bundler

## Getting Started

```bash
npm install
npm run dev       # start dev server with hot reload
```

```bash
npm run build     # type-check + production bundle
npm run preview   # preview production build locally
```

## Project Structure

```
src/
  main.ts               # entry point, DOM wiring, screen transitions
  engine/
    Game.ts             # main game loop, spawner, score, camera
    EntityManager.ts    # entity arrays, collision detection, events
    Renderer.ts         # canvas wrapper, camera transform, draw helpers
    Camera.ts           # camera offset + zoom (0.75 on mobile, 1.0 on desktop)
    InputManager.ts     # keyboard, mouse, virtual joysticks, touch detection
  entities/
    Entity.ts           # base class with AABB collision
    Player.ts           # movement, shooting, leveling
    Enemy.ts            # AI movement, HP/damage scaling
    Projectile.ts       # straight-line travel, pierce logic
    Gem.ts              # XP pickup with magnetic attraction
    Particle.ts         # short-lived visual effect
```

## Persistent State

Stored in `localStorage`:

| Key | Description |
|-----|-------------|
| `unibonk_points` | Accumulated meta-currency |
| `unibonk_highscores` | Top-5 scores (JSON array) |
| `unibonk_baseHp` | Shop-upgraded starting HP |
| `unibonk_baseSpeed` | Shop-upgraded move speed |
| `unibonk_baseDamage` | Shop-upgraded bullet damage |
