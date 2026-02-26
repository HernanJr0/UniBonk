import { Entity } from './Entity';
import { InputManager } from '../engine/InputManager';
import { Projectile } from './Projectile';

export class Player extends Entity {
    public maxHp: number = 100;
    public hp: number = 100;
    public xp: number = 0;
    public xpToNextLevel: number = 100;
    public level: number = 1;
    public damageRadius: number = 20;

    // Shooting stats
    private lastShotTime: number = 0;
    private fireRate: number = 0.5; // seconds between shots
    public projectileSpeed: number = 400;
    public projectileDamage: number = 20;

    // Powerup stats
    public multiShot: number = 1;
    public pierce: number = 1;
    private input: InputManager;

    constructor(x: number, y: number, input: InputManager) {
        super(x, y, 30, 30, 200, '#00ffcc');
        this.input = input;
    }

    public update(deltaTime: number): void {
        // Movement
        let dx = 0;
        let dy = 0;

        if (this.input.isKeyDown('KeyW') || this.input.isKeyDown('ArrowUp')) dy -= 1;
        if (this.input.isKeyDown('KeyS') || this.input.isKeyDown('ArrowDown')) dy += 1;
        if (this.input.isKeyDown('KeyA') || this.input.isKeyDown('ArrowLeft')) dx -= 1;
        if (this.input.isKeyDown('KeyD') || this.input.isKeyDown('ArrowRight')) dx += 1;

        // Normalize diagonal movement
        if (dx !== 0 && dy !== 0) {
            const length = Math.sqrt(dx * dx + dy * dy);
            dx /= length;
            dy /= length;
        }

        this.x += dx * this.speed * deltaTime;
        this.y += dy * this.speed * deltaTime;
    }

    public tryShoot(time: number, projectiles: Projectile[], cameraX: number, cameraY: number) {
        if (!this.input.isMouseDown()) return;

        // Convert time to seconds
        const timeInSeconds = time / 1000;
        if (timeInSeconds - this.lastShotTime < this.fireRate) return;

        this.lastShotTime = timeInSeconds;

        const mousePos = this.input.getMousePosition();

        // We assume the player is always screen-centered (or adjust based on camera if we implement it)
        // If player is world-relative, and mouse is screen-relative, we need to adjust
        // For now, let's assume world coordinates = screen coordinates since the canvas is the window
        // We will handle camera later if needed. Let's just shoot towards mouse from player center.
        // wait, if world is larger than screen, camera is needed. Let's start with no camera, simple bounds.

        const targetX = mousePos.x + cameraX;
        const targetY = mousePos.y + cameraY;

        // Direction vector
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        const dirX = dx / distance;
        const dirY = dy / distance;

        this.spawnProjectiles(dirX, dirY, projectiles);
    }

    private spawnProjectiles(dirX: number, dirY: number, projectiles: Projectile[]) {
        // Handling multishot spread
        const spreadAngle = 0.2; // radians
        const baseAngle = Math.atan2(dirY, dirX);

        const startAngle = baseAngle - (spreadAngle * (this.multiShot - 1)) / 2;

        for (let i = 0; i < this.multiShot; i++) {
            const angle = startAngle + i * spreadAngle;
            const vx = Math.cos(angle);
            const vy = Math.sin(angle);
            projectiles.push(new Projectile(this.x, this.y, vx, vy, this.projectileSpeed, this.projectileDamage, this.pierce));
        }
    }

    public takeDamage(amount: number) {
        this.hp -= amount;
        if (this.hp <= 0) {
            this.hp = 0;
            this.isDead = true;
        }
    }

    public gainXp(amount: number): boolean {
        this.xp += amount;
        if (this.xp >= this.xpToNextLevel) {
            this.xp -= this.xpToNextLevel;
            this.level++;
            this.xpToNextLevel = Math.floor(this.xpToNextLevel * 1.5);
            return true; // Leveled up
        }
        return false;
    }
}
