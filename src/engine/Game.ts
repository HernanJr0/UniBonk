import { Renderer } from './Renderer';
import { InputManager } from './InputManager';
import { EntityManager } from './EntityManager';
import { Player } from '../entities/Player';
import { Camera } from './Camera';

export class Game {
    private renderer: Renderer;
    private input: InputManager;
    private entityManager: EntityManager;
    private isRunning: boolean = false;
    private isPaused: boolean = false;
    private lastTime: number = 0;
    private camera: Camera;
    private zoom: number = 1;

    // World decorations
    private decorations: { x: number, y: number, size: number, color: string, type: string }[] = [];

    // World dimensions
    private worldWidth: number = 3000;
    private worldHeight: number = 3000;

    // Game state
    private score: number = 0; // Now based on kills
    private kills: number = 0;
    private gameTime: number = 0; // seconds
    private pointsEarned: number = 0;

    // Enemy spawning
    private enemySpawnTimer: number = 0;
    private enemySpawnRate: number = 2.0; // spawn an enemy every 2 seconds initially

    // UI Elements
    private hudScore = document.getElementById('hud-score')!;
    private hudTime = document.getElementById('hud-time')!;
    private healthBar = document.getElementById('health-bar')!;
    private healthText = document.getElementById('health-text')!;
    private xpBar = document.getElementById('xp-bar')!;
    private levelText = document.getElementById('level-text')!;
    private levelUpScreen = document.getElementById('level-up-screen')!;
    private upgradeOptionsContainer = document.getElementById('upgrade-options')!;
    private gameOverScreen = document.getElementById('game-over-screen')!;
    private finalScoreDisplay = document.getElementById('final-score')!;
    private pointsEarnedDisplay = document.getElementById('points-earned')!;
    private hud = document.getElementById('hud')!;

    constructor(canvas: HTMLCanvasElement) {
        this.renderer = new Renderer(canvas);
        this.input = new InputManager(canvas);
        this.camera = new Camera(this.renderer.getWidth(), this.renderer.getHeight());

        window.addEventListener('resize', () => {
            this.camera.resize(this.renderer.getWidth(), this.renderer.getHeight());
        });

        // Apply Shop Upgrades to base stats later
        // For now base stats:
        const baseHp = parseInt(localStorage.getItem('unibonk_baseHp') || '100');
        const baseSpeed = parseInt(localStorage.getItem('unibonk_baseSpeed') || '200');

        const player = new Player(this.worldWidth / 2, this.worldHeight / 2, this.input);
        player.maxHp = baseHp;
        player.hp = baseHp;
        player.speed = baseSpeed;

        this.entityManager = new EntityManager(player);

        // Listen to enemy deaths to increase score and kills
        window.addEventListener('enemyDied', (e: Event) => {
            const detail = (e as CustomEvent).detail;
            this.kills += 1;
            this.score += detail.scoreValue || 10;
        });

        window.addEventListener('playerLevelUp', (e: Event) => {
            const level = (e as CustomEvent).detail;
            this.handleLevelUp(level);
        });
    }

    public start() {
        if (this.isRunning) return;

        // Reset state for new game
        this.score = 0;
        this.kills = 0;
        this.gameTime = 0;
        this.pointsEarned = 0;
        this.enemySpawnTimer = 0;
        this.enemySpawnRate = 2.0;

        this.generateDecorations();

        const baseHp = parseInt(localStorage.getItem('unibonk_baseHp') || '100');
        const baseSpeed = parseInt(localStorage.getItem('unibonk_baseSpeed') || '200');
        const baseDamage = parseInt(localStorage.getItem('unibonk_baseDamage') || '20');

        const player = new Player(this.worldWidth / 2, this.worldHeight / 2, this.input);
        player.maxHp = baseHp;
        player.hp = baseHp;
        player.speed = baseSpeed;
        player.projectileDamage = baseDamage;

        this.entityManager = new EntityManager(player);

        this.isRunning = true;
        this.isPaused = false;
        this.lastTime = performance.now();
        requestAnimationFrame(this.gameLoop.bind(this));
    }

    public stop() {
        this.isRunning = false;
    }

    private gameLoop(time: number) {
        if (!this.isRunning) return;

        const deltaTime = (time - this.lastTime) / 1000;
        this.lastTime = time;

        if (!this.isPaused) {
            this.update(deltaTime);
        }
        this.render();

        requestAnimationFrame(this.gameLoop.bind(this));
    }

    private update(deltaTime: number) {
        this.gameTime += deltaTime;
        // passive score removed

        // Spawner logic
        this.enemySpawnTimer += deltaTime;
        if (this.enemySpawnTimer >= this.enemySpawnRate) {
            this.enemySpawnTimer = 0;
            this.entityManager.spawnEnemy(this.worldWidth, this.worldHeight, this.gameTime);
        }

        this.entityManager.update(deltaTime, this.camera.x, this.camera.y, this.worldWidth, this.worldHeight);

        // Increase difficulty continuously by time (capped)
        // Every 30 seconds, spawn rate decreases by about 10%
        this.enemySpawnRate = Math.max(0.3, 2.0 * Math.pow(0.9, this.gameTime / 30));
        // Update zoom based on device
        this.zoom = this.input.isUsingTouch() ? 0.75 : 1.0;

        // Update camera position
        this.camera.update(this.entityManager.player.x, this.entityManager.player.y, this.worldWidth, this.worldHeight, this.zoom);

        this.updateHUD();

        if (this.entityManager.player.isDead) {
            this.handleGameOver();
        }
    }

    private render() {
        this.renderer.clear();

        // Apply camera offset and zoom
        this.renderer.setTransform(this.camera.x, this.camera.y, this.zoom);

        // Render game world (Background Texture)
        const ctx = this.renderer.getCtx();

        // Let's create a textured floor feel with grid and some tiles
        ctx.fillStyle = '#0f0f13';
        ctx.fillRect(0, 0, this.worldWidth, this.worldHeight);

        // Draw Decorations
        this.decorations.forEach(d => {
            if (d.type === 'rock') {
                this.renderer.drawRect(d.x, d.y, d.size, d.size, d.color);
            } else {
                this.renderer.drawCircle(d.x, d.y, d.size / 2, d.color);
            }
        });

        ctx.strokeStyle = '#1a1a24';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= this.worldWidth; i += 100) {
            ctx.moveTo(i, 0);
            ctx.lineTo(i, this.worldHeight);
        }
        for (let j = 0; j <= this.worldHeight; j += 100) {
            ctx.moveTo(0, j);
            ctx.lineTo(this.worldWidth, j);
        }
        ctx.stroke();

        // World Bounds
        ctx.strokeStyle = '#ff3366';
        ctx.lineWidth = 5;
        ctx.strokeRect(0, 0, this.worldWidth, this.worldHeight);

        this.entityManager.render(this.renderer);

        // Reset transform for UI drawing and minimap
        this.renderer.resetTransform();

        this.renderMinimap();
    }

    private renderMinimap() {
        const ctx = this.renderer.getCtx();
        const mapSize = 150;
        const padding = 20;
        const mapX = this.renderer.getWidth() - mapSize - padding;
        const mapY = padding; // top right

        // Minimap background
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.strokeStyle = 'rgba(0, 255, 204, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(mapX + mapSize / 2, mapY + mapSize / 2, mapSize / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Save Context for clipping
        ctx.save();
        ctx.beginPath();
        ctx.arc(mapX + mapSize / 2, mapY + mapSize / 2, mapSize / 2, 0, Math.PI * 2);
        ctx.clip();

        const scale = mapSize / this.worldWidth;

        // Draw Player
        const pX = mapX + this.entityManager.player.x * scale;
        const pY = mapY + this.entityManager.player.y * scale;

        this.renderer.drawCircle(pX, pY, 3, '#00ffcc');

        // Draw Enemies
        for (let e of this.entityManager.enemies) {
            const eX = mapX + e.x * scale;
            const eY = mapY + e.y * scale;
            this.renderer.drawCircle(eX, eY, 2, '#ff3366');
        }

        // Draw Gems
        for (let g of this.entityManager.gems) {
            const gX = mapX + g.x * scale;
            const gY = mapY + g.y * scale;
            this.renderer.drawCircle(gX, gY, 1.5, '#ffff00');
        }

        ctx.restore();
    }

    private updateHUD() {
        this.hudScore.innerText = Math.floor(this.score).toString();

        const minutes = Math.floor(this.gameTime / 60);
        const seconds = Math.floor(this.gameTime % 60);
        this.hudTime.innerText = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        const player = this.entityManager.player;
        this.healthText.innerText = `${Math.ceil(player.hp)} / ${player.maxHp}`;
        this.healthBar.style.width = `${(player.hp / player.maxHp) * 100}%`;

        this.levelText.innerText = `Lvl ${player.level}`;
        this.xpBar.style.width = `${(player.xp / player.xpToNextLevel) * 100}%`;
    }

    public togglePause() {
        if (!this.isRunning || this.entityManager.player.isDead) return;

        // Don't unpause if level up screen is active
        if (this.isPaused && !document.getElementById('level-up-screen')!.classList.contains('hidden')) return;

        this.isPaused = !this.isPaused;
        if (!this.isPaused) {
            this.lastTime = performance.now(); // catch up delta time
        }
        window.dispatchEvent(new CustomEvent('gamePaused', { detail: this.isPaused }));
    }

    private handleLevelUp(_level: number) {
        this.isPaused = true;
        this.levelUpScreen.classList.remove('hidden');
        this.upgradeOptionsContainer.innerHTML = ''; // clear old options

        const upgrades = [
            { id: 'multishot', name: 'Multi-Shot', desc: 'Fires an additional projectile.', apply: () => this.entityManager.player.multiShot++ },
            { id: 'pierce', name: 'Pierce', desc: 'Projectiles hit an additional enemy.', apply: () => this.entityManager.player.projectileSpeed += 50, applyReal: () => this.entityManager.player.pierce++ }, // little abstraction gap, fixing logic
            { id: 'damage', name: 'Damage Up', desc: 'Increase bullet damage by 10.', apply: () => this.entityManager.player.projectileDamage += 10 },
            { id: 'speed', name: 'Speed Up', desc: 'Increase movement speed.', apply: () => this.entityManager.player.speed += 30 },
            { id: 'heal', name: 'Heal', desc: 'Restore 50% HP.', apply: () => this.entityManager.player.hp = Math.min(this.entityManager.player.maxHp, this.entityManager.player.hp + this.entityManager.player.maxHp * 0.5) },
        ];

        // Pick 3 random distinct upgrades
        const shuffled = upgrades.sort(() => 0.5 - Math.random());
        const selected = shuffled.slice(0, 3);

        selected.forEach(upgrade => {
            const card = document.createElement('div');
            card.className = 'upgrade-card';
            card.innerHTML = `
        <h3>${upgrade.name}</h3>
        <p>${upgrade.desc}</p>
      `;
            card.addEventListener('click', () => {
                if (upgrade.id === 'pierce') {
                    this.entityManager.player.pierce++;
                } else {
                    upgrade.apply();
                }
                this.levelUpScreen.classList.add('hidden');
                this.isPaused = false;
                this.lastTime = performance.now(); // prevent huge delta time jump
            });
            this.upgradeOptionsContainer.appendChild(card);
        });
    }

    private handleGameOver() {
        this.isRunning = false;
        this.hud.classList.add('hidden');
        this.gameOverScreen.classList.remove('hidden');

        // Update Round Stats
        this.finalScoreDisplay.innerText = Math.floor(this.score).toString();

        const minutes = Math.floor(this.gameTime / 60);
        const seconds = Math.floor(this.gameTime % 60);
        document.getElementById('stats-time')!.innerText = `${minutes}m ${seconds}s`;
        document.getElementById('stats-kills')!.innerText = this.kills.toString();
        document.getElementById('stats-level')!.innerText = this.entityManager.player.level.toString();

        // Calculate points (e.g., 1 point per 100 score + 5 per level + 1 per kill)
        this.pointsEarned = Math.floor(this.score / 100) + (this.entityManager.player.level * 5) + this.kills;
        this.pointsEarnedDisplay.innerText = this.pointsEarned.toString();

        // Save points
        let currentPoints = parseInt(localStorage.getItem('unibonk_points') || '0');
        currentPoints += this.pointsEarned;
        localStorage.setItem('unibonk_points', currentPoints.toString());

        // Save highscore
        let highscores = JSON.parse(localStorage.getItem('unibonk_highscores') || '[]');
        highscores.push({ score: Math.floor(this.score), date: new Date().toLocaleDateString() });
        highscores.sort((a: any, b: any) => b.score - a.score);
        highscores = highscores.slice(0, 5); // keep top 5
        localStorage.setItem('unibonk_highscores', JSON.stringify(highscores));

        // Dispatch event to update menu UI
        window.dispatchEvent(new Event('gameStateChanged'));
    }

    private generateDecorations() {
        this.decorations = [];
        const count = 100;
        for (let i = 0; i < count; i++) {
            const x = Math.random() * this.worldWidth;
            const y = Math.random() * this.worldHeight;
            const size = 5 + Math.random() * 15;
            const type = Math.random() > 0.5 ? 'rock' : 'debris';
            const grey = 30 + Math.floor(Math.random() * 30);
            const color = `rgb(${grey},${grey},${grey})`;
            this.decorations.push({ x, y, size, color, type });
        }
    }
}
