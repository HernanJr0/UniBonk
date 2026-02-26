import { Entity } from './Entity';

export class Particle extends Entity {
    private vx: number;
    private vy: number;
    private lifespan: number; // in seconds
    private age: number = 0;
    private initialWidth: number;

    constructor(x: number, y: number, vx: number, vy: number, speed: number, size: number, color: string, lifespan: number) {
        super(x, y, size, size, speed, color);
        this.vx = vx;
        this.vy = vy;
        this.lifespan = lifespan;
        this.initialWidth = size;
    }

    public update(deltaTime: number): void {
        this.x += this.vx * this.speed * deltaTime;
        this.y += this.vy * this.speed * deltaTime;

        // Friction
        this.speed *= 0.95;

        this.age += deltaTime;
        if (this.age >= this.lifespan) {
            this.isDead = true;
        }

        // Shrink over time
        const ratio = 1 - (this.age / this.lifespan);
        this.width = this.initialWidth * ratio;
        this.height = this.initialWidth * ratio;
    }
}
