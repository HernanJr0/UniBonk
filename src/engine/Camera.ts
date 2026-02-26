export class Camera {
    public x: number = 0;
    public y: number = 0;
    private width: number;
    private height: number;

    constructor(width: number, height: number) {
        this.width = width;
        this.height = height;
    }

    public update(targetX: number, targetY: number, worldWidth: number, worldHeight: number) {
        // Center camera on target
        this.x = targetX - this.width / 2;
        this.y = targetY - this.height / 2;

        // Clamp to world bounds
        if (this.x < 0) this.x = 0;
        if (this.y < 0) this.y = 0;
        if (this.x > worldWidth - this.width) this.x = worldWidth - this.width;
        if (this.y > worldHeight - this.height) this.y = worldHeight - this.height;
    }

    public resize(width: number, height: number) {
        this.width = width;
        this.height = height;
    }
}
