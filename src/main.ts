import './style.css';
import { Game } from './engine/Game';

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
  if (!canvas) throw new Error('Could not find game canvas');

  const game = new Game(canvas);

  // UI Elements
  const btnStart = document.getElementById('btn-start');
  const btnRestart = document.getElementById('btn-restart');
  const btnMenu = document.getElementById('btn-menu');
  const btnShop = document.getElementById('btn-shop');
  const btnCloseShop = document.getElementById('btn-close-shop');
  const btnHelp = document.getElementById('btn-help');
  const btnCloseHelp = document.getElementById('btn-close-help');

  const mainMenu = document.getElementById('main-menu');
  const gameOverScreen = document.getElementById('game-over-screen');
  const shopScreen = document.getElementById('shop-screen');
  const helpScreen = document.getElementById('help-screen');
  const hud = document.getElementById('hud');
  const shopPointsSpan = document.getElementById('shop-points');
  const highscoreList = document.getElementById('highscore-list');
  const shopItemsContainer = document.getElementById('shop-items-container');

  const pauseScreen = document.getElementById('pause-screen');
  const btnResume = document.getElementById('btn-resume');
  const btnRestartPause = document.getElementById('btn-restart-pause');
  const btnMenuPause = document.getElementById('btn-menu-pause');

  const showScreen = (screen: HTMLElement | null) => {
    [mainMenu, gameOverScreen, shopScreen, helpScreen, hud, pauseScreen].forEach(s => s?.classList.add('hidden'));
    screen?.classList.remove('hidden');
  };

  btnStart?.addEventListener('click', () => {
    showScreen(hud);
    game.start();
  });

  btnRestart?.addEventListener('click', () => {
    showScreen(hud);
    game.start();
  });

  btnMenu?.addEventListener('click', () => {
    updateMenuData();
    showScreen(mainMenu);
  });

  btnShop?.addEventListener('click', () => {
    updateShopData();
    showScreen(shopScreen);
  });

  btnCloseShop?.addEventListener('click', () => {
    updateMenuData();
    showScreen(mainMenu);
  });

  btnHelp?.addEventListener('click', () => {
    helpScreen?.classList.remove('hidden');
  });

  btnCloseHelp?.addEventListener('click', () => {
    helpScreen?.classList.add('hidden');
  });

  // Pause Logic
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Escape') {
      game.togglePause();
    }
  });

  window.addEventListener('gamePaused', (e: any) => {
    if (e.detail) {
      pauseScreen?.classList.remove('hidden');
    } else {
      pauseScreen?.classList.add('hidden');
    }
  });

  btnResume?.addEventListener('click', () => {
    game.togglePause();
  });

  btnRestartPause?.addEventListener('click', () => {
    pauseScreen?.classList.add('hidden');
    game.start();
  });

  btnMenuPause?.addEventListener('click', () => {
    pauseScreen?.classList.add('hidden');
    game.stop();
    updateMenuData();
    showScreen(mainMenu);
  });

  // Listen to Game Over event to refresh data
  window.addEventListener('gameStateChanged', () => {
    // data is already saved to localStorage by Game.ts
    updateMenuData();
  });

  const updateMenuData = () => {
    if (!highscoreList) return;
    const scores = JSON.parse(localStorage.getItem('unibonk_highscores') || '[]');
    highscoreList.innerHTML = scores.length === 0 ? '<li>No scores yet</li>' : '';
    scores.forEach((s: any) => {
      const li = document.createElement('li');
      li.innerHTML = `<span>${s.score}</span> <span>${s.date}</span>`;
      highscoreList.appendChild(li);
    });

    const isGameOverOpen = !gameOverScreen?.classList.contains('hidden');
    if (!isGameOverOpen) {
      // ensuring menu logic is isolated
    }
  };

  const updateShopData = () => {
    if (!shopPointsSpan || !shopItemsContainer) return;

    let points = parseInt(localStorage.getItem('unibonk_points') || '0');
    shopPointsSpan.innerText = points.toString();

    // Base stats in shop
    const shopConfig = [
      { id: 'unibonk_baseHp', name: 'Max Health', desc: 'Increase starting HP by 20', cost: 50, increment: 20, default: 100 },
      { id: 'unibonk_baseSpeed', name: 'Movement Speed', desc: 'Increase base speed by 10', cost: 100, increment: 10, default: 200 },
      { id: 'unibonk_baseDamage', name: 'Damage', desc: 'Increase base bullet damage by 5', cost: 150, increment: 5, default: 20 }
    ];

    shopItemsContainer.innerHTML = '';
    shopConfig.forEach(item => {
      const currentValue = parseInt(localStorage.getItem(item.id) || item.default.toString());

      const el = document.createElement('div');
      el.className = 'shop-item';

      const canAfford = points >= item.cost;

      el.innerHTML = `
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
        <p class="cost">Cost: ${item.cost} points</p>
        <p>Current: ${currentValue}</p>
        <button class="btn ${canAfford ? 'primary' : ''}" ${!canAfford ? 'disabled' : ''}>Buy Upgrade</button>
      `;

      el.querySelector('button')?.addEventListener('click', () => {
        if (points >= item.cost) {
          points -= item.cost;
          localStorage.setItem('unibonk_points', points.toString());
          localStorage.setItem(item.id, (currentValue + item.increment).toString());
          updateShopData(); // Refresh UI
        }
      });

      shopItemsContainer.appendChild(el);
    });
  };

  // Initial render
  updateMenuData();
  showScreen(mainMenu);
});
