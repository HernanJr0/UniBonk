export class InputManager {
    private keys: Set<string> = new Set();
    private mouseX: number = 0;
    private mouseY: number = 0;
    private mouseDown: boolean = false;
    private canvas: HTMLCanvasElement;

    // Joystick vectors (values between -1 and 1)
    public leftJoystick: { x: number, y: number } = { x: 0, y: 0 };
    public rightJoystick: { x: number, y: number } = { x: 0, y: 0 };
    private usingTouch: boolean = false;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        window.addEventListener('keydown', (e) => this.keys.add(e.code));
        window.addEventListener('keyup', (e) => this.keys.delete(e.code));

        // Mouse relative to canvas
        window.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouseX = e.clientX - rect.left;
            this.mouseY = e.clientY - rect.top;
        });

        window.addEventListener('mousedown', () => this.mouseDown = true);
        window.addEventListener('mouseup', () => this.mouseDown = false);

        this.setupTouchJoysticks();
    }

    private setupTouchJoysticks() {
        const leftZone = document.getElementById('joystick-left-zone');
        const leftBase = document.getElementById('joystick-left-base');
        const leftStick = document.getElementById('joystick-left-stick');

        const rightZone = document.getElementById('joystick-right-zone');
        const rightBase = document.getElementById('joystick-right-base');
        const rightStick = document.getElementById('joystick-right-stick');

        if (!leftZone || !rightZone || !leftBase || !rightBase || !leftStick || !rightStick) return;

        const maxRadius = 60; // radius of base

        const handleTouchStart = (e: TouchEvent, base: HTMLElement, stick: HTMLElement) => {
            e.preventDefault();
            this.usingTouch = true;
            const touch = e.changedTouches[0];
            const rect = (e.target as HTMLElement).getBoundingClientRect();

            // Show joystick UI
            base.style.display = 'block';
            stick.style.display = 'block';

            // Position base at touch start
            base.style.left = `${touch.clientX - rect.left}px`;
            base.style.top = `${touch.clientY - rect.top}px`;

            // Store origin data on the base element
            base.dataset.originX = String(touch.clientX);
            base.dataset.originY = String(touch.clientY);
        };

        const handleTouchMove = (e: TouchEvent, base: HTMLElement, stick: HTMLElement, isLeft: boolean) => {
            e.preventDefault();
            const touch = e.changedTouches[0];

            const originX = parseFloat(base.dataset.originX || '0');
            const originY = parseFloat(base.dataset.originY || '0');

            let deltaX = touch.clientX - originX;
            let deltaY = touch.clientY - originY;

            const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
            if (distance > maxRadius) {
                deltaX = (deltaX / distance) * maxRadius;
                deltaY = (deltaY / distance) * maxRadius;
            }

            stick.style.transform = `translate(calc(-50% + ${deltaX}px), calc(-50% + ${deltaY}px))`;

            // Normalize for entity consumption (-1 to 1)
            const normX = deltaX / maxRadius;
            const normY = deltaY / maxRadius;

            if (isLeft) {
                this.leftJoystick.x = normX;
                this.leftJoystick.y = normY;
            } else {
                this.rightJoystick.x = normX;
                this.rightJoystick.y = normY;
            }
        };

        const handleTouchEnd = (e: TouchEvent, base: HTMLElement, stick: HTMLElement, isLeft: boolean) => {
            e.preventDefault();
            base.style.display = 'none';
            stick.style.display = 'none';
            stick.style.transform = `translate(-50%, -50%)`;

            if (isLeft) {
                this.leftJoystick = { x: 0, y: 0 };
            } else {
                // For right joystick (aim), we might want to keep the last aim direction
                // However, setting to 0,0 means we stop firing
                this.rightJoystick = { x: 0, y: 0 };
            }
        };

        // Left processing
        leftZone.addEventListener('touchstart', (e) => handleTouchStart(e, leftBase, leftStick));
        leftZone.addEventListener('touchmove', (e) => handleTouchMove(e, leftBase, leftStick, true));
        leftZone.addEventListener('touchend', (e) => handleTouchEnd(e, leftBase, leftStick, true));
        leftZone.addEventListener('touchcancel', (e) => handleTouchEnd(e, leftBase, leftStick, true));

        // Right processing
        rightZone.addEventListener('touchstart', (e) => handleTouchStart(e, rightBase, rightStick));
        rightZone.addEventListener('touchmove', (e) => handleTouchMove(e, rightBase, rightStick, false));
        rightZone.addEventListener('touchend', (e) => handleTouchEnd(e, rightBase, rightStick, false));
        rightZone.addEventListener('touchcancel', (e) => handleTouchEnd(e, rightBase, rightStick, false));
    }

    public isKeyDown(code: string): boolean {
        return this.keys.has(code);
    }

    public getMousePosition(): { x: number, y: number } {
        return { x: this.mouseX, y: this.mouseY };
    }

    public isMouseDown(): boolean {
        return this.mouseDown;
    }

    public isUsingTouch(): boolean {
        return this.usingTouch;
    }
}
