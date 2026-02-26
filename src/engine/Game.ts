import { Renderer } from './Renderer';
import { InputManager } from './InputManager';
import { EntityManager } from './EntityManager';
import { Player } from '../entities/Player';

export class Game {
    private renderer: Renderer;
    private input: InputManager;
    private entityManager: EntityManager;
    private isRunning: boolean = false;
    private isPaused: boolean = false;
    private lastTime: number = 0;

    // Game state
    private score: number = 0;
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

        // Apply Shop Upgrades to base stats later
        // For now base stats:
        const baseHp = parseInt(localStorage.getItem('unibonk_baseHp') || '100');
        const baseSpeed = parseInt(localStorage.getItem('unibonk_baseSpeed') || '200');

        const player = new Player(this.renderer.getWidth() / 2, this.renderer.getHeight() / 2, this.input);
        player.maxHp = baseHp;
        player.hp = baseHp;
        player.speed = baseSpeed;

        this.entityManager = new EntityManager(player);

        window.addEventListener('playerLevelUp', (e: Event) => {
            const level = (e as CustomEvent).detail;
            this.handleLevelUp(level);
        });
    }

    public start() {
        if (this.isRunning) return;

        // Reset state for new game
        this.score = 0;
        this.gameTime = 0;
        this.pointsEarned = 0;
        this.enemySpawnTimer = 0;
        this.enemySpawnRate = 2.0;

        const baseHp = parseInt(localStorage.getItem('unibonk_baseHp') || '100');
        const baseSpeed = parseInt(localStorage.getItem('unibonk_baseSpeed') || '200');
        const baseDamage = parseInt(localStorage.getItem('unibonk_baseDamage') || '20');

        const player = new Player(this.renderer.getWidth() / 2, this.renderer.getHeight() / 2, this.input);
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
        this.score += deltaTime * 10; // passive score

        // Spawner logic
        this.enemySpawnTimer += deltaTime;
        if (this.enemySpawnTimer >= this.enemySpawnRate) {
            this.enemySpawnTimer = 0;
            this.entityManager.spawnEnemy(this.renderer.getWidth(), this.renderer.getHeight());

            // Increase difficulty continuously
            this.enemySpawnRate = Math.max(0.2, this.enemySpawnRate * 0.99); // gets slightly faster
        }

        this.entityManager.update(deltaTime);
        this.updateHUD();

        if (this.entityManager.player.isDead) {
            this.handleGameOver();
        }
    }

    private render() {
        this.renderer.clear();

        // Grid background
        const ctx = this.renderer.getCtx();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < this.renderer.getWidth(); i += 50) {
            ctx.moveTo(i, 0);
            ctx.lineTo(i, this.renderer.getHeight());
        }
        for (let j = 0; j < this.renderer.getHeight(); j += 50) {
            ctx.moveTo(0, j);
            ctx.lineTo(this.renderer.getWidth(), j);
        }
        ctx.stroke();

        this.entityManager.render(this.renderer);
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

        this.finalScoreDisplay.innerText = Math.floor(this.score).toString();

        // Calculate points (e.g., 1 point per 100 score + 10 points per level)
        this.pointsEarned = Math.floor(this.score / 100) + (this.entityManager.player.level * 10);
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
}
