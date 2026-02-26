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

    public update(deltaTime: number, worldWidth: number, worldHeight: number): void {
        // Movement
        let dx = 0;
        let dy = 0;

        if (this.input.isKeyDown('KeyW') || this.input.isKeyDown('ArrowUp')) dy -= 1;
        if (this.input.isKeyDown('KeyS') || this.input.isKeyDown('ArrowDown')) dy += 1;
        if (this.input.isKeyDown('KeyA') || this.input.isKeyDown('ArrowLeft')) dx -= 1;
        if (this.input.isKeyDown('KeyD') || this.input.isKeyDown('ArrowRight')) dx += 1;

        // Add joystick input
        dx += this.input.leftJoystick.x;
        dy += this.input.leftJoystick.y;

        // Normalize diagonal movement
        if (dx !== 0 && dy !== 0) {
            const length = Math.sqrt(dx * dx + dy * dy);
            // Prevent hyper speed when combining keys + joystick
            if (length > 1) {
                dx /= length;
                dy /= length;
            }
        }

        this.x += dx * this.speed * deltaTime;
        this.y += dy * this.speed * deltaTime;

        // Clamp to world bounds
        if (this.x < this.width / 2) this.x = this.width / 2;
        if (this.y < this.height / 2) this.y = this.height / 2;
        if (this.x > worldWidth - this.width / 2) this.x = worldWidth - this.width / 2;
        if (this.y > worldHeight - this.height / 2) this.y = worldHeight - this.height / 2;
    }

    public tryShoot(time: number, projectiles: Projectile[], cameraX: number, cameraY: number) {

        // Convert time to seconds
        const timeInSeconds = time / 1000;
        if (timeInSeconds - this.lastShotTime < this.fireRate) return;

        this.lastShotTime = timeInSeconds;

        let dirX = 0;
        let dirY = 0;

        if (this.input.isUsingTouch()) {
            const rx = this.input.rightJoystick.x;
            const ry = this.input.rightJoystick.y;
            // Only shoot if stick is pushed somewhat
            if (Math.abs(rx) > 0.1 || Math.abs(ry) > 0.1) {
                const dist = Math.sqrt(rx * rx + ry * ry);
                dirX = rx / dist;
                dirY = ry / dist;
            } else {
                return; // don't shoot if stick is idle
            }
        } else {
            const mousePos = this.input.getMousePosition();
            const targetX = mousePos.x + cameraX;
            const targetY = mousePos.y + cameraY;

            const dx = targetX - this.x;
            const dy = targetY - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance > 0) {
                dirX = dx / distance;
                dirY = dy / distance;
            }
        }

        if (dirX !== 0 || dirY !== 0) {
            this.spawnProjectiles(dirX, dirY, projectiles);
        }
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
