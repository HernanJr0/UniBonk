import { Entity } from './Entity';

export class Projectile extends Entity {
    public damage: number;
    public pierce: number;
    private lifespan: number = 2; // seconds
    private age: number = 0;
    private vx: number;
    private vy: number;

    constructor(x: number, y: number, vx: number, vy: number, speed: number, damage: number, pierce: number) {
        super(x, y, 10, 10, speed, '#ffff00');
        this.vx = vx;
        this.vy = vy;
        this.damage = damage;
        this.pierce = pierce;
    }

    public update(deltaTime: number): void {
        this.x += this.vx * this.speed * deltaTime;
        this.y += this.vy * this.speed * deltaTime;

        this.age += deltaTime;
        if (this.age >= this.lifespan) {
            this.isDead = true;
        }
    }

    public onHit(): void {
        this.pierce--;
        if (this.pierce <= 0) {
            this.isDead = true;
        }
    }
}
