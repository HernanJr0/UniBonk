export class Renderer {
    private ctx: CanvasRenderingContext2D;
    private width: number;
    private height: number;
    private canvas: HTMLCanvasElement;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Could not get 2d context for canvas');
        this.ctx = ctx;
        this.width = canvas.width;
        this.height = canvas.height;

        this.resizeData();
        window.addEventListener('resize', this.resizeData.bind(this));
    }

    private resizeData() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.width = this.canvas.width;
        this.height = this.canvas.height;
    }

    public getWidth(): number {
        return this.width;
    }

    public getHeight(): number {
        return this.height;
    }

    public getCtx(): CanvasRenderingContext2D {
        return this.ctx;
    }

    public clear() {
        this.ctx.clearRect(0, 0, this.width, this.height);
    }

    // Camera offset and zoom support
    public setTransform(x: number, y: number, scale: number = 1) {
        this.ctx.setTransform(scale, 0, 0, scale, -x * scale, -y * scale);
    }

    public resetTransform() {
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    public drawRect(x: number, y: number, width: number, height: number, color: string) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y, width, height);
    }

    public drawCircle(x: number, y: number, radius: number, color: string) {
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fillStyle = color;
        this.ctx.fill();
        this.ctx.closePath();
    }
}
