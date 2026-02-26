import { Entity } from './Entity';

export class Gem extends Entity {
    public xpValue: number;
    private pullRadius: number = 80; // How close player needs to be to pull gem

    constructor(x: number, y: number, xpValue: number) {
        super(x, y, 8, 8, 300, '#00ffcc');
        this.xpValue = xpValue;
    }

    public update(deltaTime: number, playerX: number, playerY: number, playerPullRadius: number): void {
        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        // If player is close enough, move towards player
        if (distance < this.pullRadius + playerPullRadius) {
            this.x += (dx / distance) * this.speed * deltaTime;
            this.y += (dy / distance) * this.speed * deltaTime;
        }
    }
}
