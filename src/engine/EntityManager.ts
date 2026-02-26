import { Player } from '../entities/Player';
import { Projectile } from '../entities/Projectile';
import { Enemy } from '../entities/Enemy';
import { Gem } from '../entities/Gem';
import { Particle } from '../entities/Particle';
import { Renderer } from './Renderer';

export class EntityManager {
    public player: Player;
    public projectiles: Projectile[] = [];
    public enemies: Enemy[] = [];
    public gems: Gem[] = [];
    public particles: Particle[] = [];

    constructor(player: Player) {
        this.player = player;
    }

    public update(deltaTime: number, cameraX: number, cameraY: number, worldWidth: number, worldHeight: number) {
        // Player
        this.player.update(deltaTime, worldWidth, worldHeight);
        // Let player shoot (we pass cameraX, cameraY as 0 for now since we don't have a camera class)
        // The player's tryShoot handles input checking.
        this.player.tryShoot(performance.now(), this.projectiles, cameraX, cameraY);

        // Projectiles
        this.projectiles.forEach(p => p.update(deltaTime));
        this.projectiles = this.projectiles.filter(p => !p.isDead);

        // Enemies
        this.enemies.forEach(e => e.update(deltaTime, this.player.x, this.player.y));
        this.enemies = this.enemies.filter(e => !e.isDead);

        // Gems
        this.gems.forEach(g => g.update(deltaTime, this.player.x, this.player.y, 80)); // 80 is player base pull radius
        this.gems = this.gems.filter(g => !g.isDead);

        // Collisions
        this.checkCollisions();
    }

    public render(renderer: Renderer) {
        this.gems.forEach(g => g.render(renderer));
        this.projectiles.forEach(p => p.render(renderer));
        this.enemies.forEach(e => e.render(renderer));
        this.player.render(renderer);
    }

    private checkCollisions() {
        // Projectiles hit Enemies
        for (const p of this.projectiles) {
            if (p.isDead) continue;
            for (const e of this.enemies) {
                if (e.isDead) continue;
                if (p.collidesWith(e)) {
                    e.takeDamage(p.damage);
                    p.onHit();
                    if (e.isDead) {
                        // Spawn gem
                        this.gems.push(new Gem(e.x, e.y, e.xpValue));
                        window.dispatchEvent(new CustomEvent('enemyDied', { detail: { scoreValue: 10 } }));
                        // Generate particles on enemy death
                        for (let i = 0; i < 5; i++) {
                            const vx = (Math.random() - 0.5) * 2;
                            const vy = (Math.random() - 0.5) * 2;
                            this.particles.push(new Particle(e.x, e.y, vx, vy, 100, 5, 'red', 0.5));
                        }
                    }
                }
            }
        }

        // Player hits Enemies (Damage)
        // To prevent rapid damage, we should implement iframe (invincibility frames) or damage cooldown in Player
        // For now, let's just do simple collision damage (e.g., 10 dm/s)
        for (const e of this.enemies) {
            if (e.collidesWith(this.player)) {
                // The actual damage application should probably be rate-limited
                // Let's apply a small damage every frame, or give player a cooldown
                this.player.takeDamage(e.damage * 0.016); // basic frame-based damage approx
            }
        }

        // Player collects Gems
        for (const g of this.gems) {
            if (g.collidesWith(this.player)) {
                g.isDead = true;
                const leveledUp = this.player.gainXp(g.xpValue);
                if (leveledUp) {
                    // Fire custom event to pause for upgrade
                    window.dispatchEvent(new CustomEvent('playerLevelUp', { detail: this.player.level }));
                }
            }
        }
    }

    public spawnEnemy(rendererWidth: number, rendererHeight: number, gameTime: number) {
        // Basic spawning logical outline: spawn off-screen
        const side = Math.floor(Math.random() * 4);
        let x = 0;
        let y = 0;
        const padding = 50;

        switch (side) {
            case 0: // Top
                x = Math.random() * rendererWidth;
                y = -padding;
                break;
            case 1: // Right
                x = rendererWidth + padding;
                y = Math.random() * rendererHeight;
                break;
            case 2: // Bottom
                x = Math.random() * rendererWidth;
                y = rendererHeight + padding;
                break;
            case 3: // Left
                x = -padding;
                y = Math.random() * rendererHeight;
                break;
        }

        // Scaling enemies by time
        // The scale goes up aggressively. Example: +100% every minute for HP/Damage, +50% for Speed
        const scale = 1 + (gameTime / 60);
        const speedScale = 1 + (gameTime / 120);

        const hp = 50 * scale;
        const speed = 100 * speedScale;
        const damage = 10 * scale;

        this.enemies.push(new Enemy(x, y, hp, speed, damage, 10));
    }
}
