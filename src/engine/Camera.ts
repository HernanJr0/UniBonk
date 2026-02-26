export class Camera {
    public x: number = 0;
    public y: number = 0;
    private width: number;
    private height: number;

    constructor(width: number, height: number) {
        this.width = width;
        this.height = height;
    }

    public update(targetX: number, targetY: number, worldWidth: number, worldHeight: number, zoom: number = 1) {
        const viewWidth = this.width / zoom;
        const viewHeight = this.height / zoom;

        // Center camera on target
        this.x = targetX - viewWidth / 2;
        this.y = targetY - viewHeight / 2;

        // Clamp to world bounds
        if (this.x < 0) this.x = 0;
        if (this.y < 0) this.y = 0;
        if (this.x > worldWidth - viewWidth) this.x = worldWidth - viewWidth;
        if (this.y > worldHeight - viewHeight) this.y = worldHeight - viewHeight;
    }

    public resize(width: number, height: number) {
        this.width = width;
        this.height = height;
    }
}
