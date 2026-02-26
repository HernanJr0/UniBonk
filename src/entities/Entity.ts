import { Renderer } from '../engine/Renderer';

export abstract class Entity {
    public id: string;
    public x: number;
    public y: number;
    public width: number;
    public height: number;
    public speed: number;
    public color: string;
    public isDead: boolean = false;

    constructor(x: number, y: number, width: number, height: number, speed: number, color: string) {
        this.id = Math.random().toString(36).substring(2, 9);
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.speed = speed;
        this.color = color;
    }

    public abstract update(deltaTime: number, ...args: any[]): void;

    public render(renderer: Renderer): void {
        renderer.drawRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height, this.color);
    }

    // Simple AABB Collision
    public collidesWith(other: Entity): boolean {
        return (
            this.x - this.width / 2 < other.x + other.width / 2 &&
            this.x + this.width / 2 > other.x - other.width / 2 &&
            this.y - this.height / 2 < other.y + other.height / 2 &&
            this.y + this.height / 2 > other.y - other.height / 2
        );
    }
}
