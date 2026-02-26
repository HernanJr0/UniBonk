import { Entity } from './Entity';

export class Enemy extends Entity {
    public hp: number;
    public maxHp: number;
    public damage: number;
    public xpValue: number;

    constructor(x: number, y: number, hp: number, speed: number, damage: number, xpValue: number) {
        super(x, y, 20, 20, speed, '#ff3366');
        this.maxHp = hp;
        this.hp = hp;
        this.damage = damage;
        this.xpValue = xpValue;
    }

    public update(deltaTime: number, targetX: number, targetY: number): void {
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
            this.x += (dx / distance) * this.speed * deltaTime;
            this.y += (dy / distance) * this.speed * deltaTime;
        }
    }

    public takeDamage(amount: number) {
        this.hp -= amount;
        // flash white effect could be added here by changing color temporarily
        if (this.hp <= 0) {
            this.hp = 0;
            this.isDead = true;
        }
    }
}
