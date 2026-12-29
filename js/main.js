import { Game } from './game.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;

  const hud = {
    time: document.getElementById('hud-time'),
    tide: document.getElementById('hud-tide'),
    beam: document.getElementById('hud-beam'),
    state: document.getElementById('hud-state'),
  };

  const game = new Game(canvas, hud);
  game.start();
});
