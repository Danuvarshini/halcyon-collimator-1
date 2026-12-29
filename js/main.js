import { Game } from './game.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;

  const hud = {
    level: document.getElementById('hud-level'),
    score: document.getElementById('hud-score'),
    objective: document.getElementById('hud-objective'),
    time: document.getElementById('hud-time'),
    combo: document.getElementById('hud-combo'),
    tide: document.getElementById('hud-tide'),
    beam: document.getElementById('hud-beam'),
    state: document.getElementById('hud-state'),
    completeOverlay: document.getElementById('level-complete-overlay'),
    completeEyebrow: document.getElementById('complete-eyebrow'),
    completeScore: document.getElementById('complete-score'),
    completeCombo: document.getElementById('complete-combo'),
    completeTime: document.getElementById('complete-time'),
    nextLevelBtn: document.getElementById('next-level-btn'),
    gameOverOverlay: document.getElementById('game-over-overlay'),
    overLevel: document.getElementById('over-level'),
    overScore: document.getElementById('over-score'),
    overCombo: document.getElementById('over-combo'),
    retryBtn: document.getElementById('retry-btn'),
    startOverlay: document.getElementById('start-overlay'),
    playBtn: document.getElementById('play-btn'),
    pauseOverlay: document.getElementById('pause-overlay'),
    resumeBtn: document.getElementById('resume-btn'),
    pauseRestartBtn: document.getElementById('pause-restart-btn'),
    pauseMenuBtn: document.getElementById('pause-menu-btn'),
  };

  const game = new Game(canvas, hud);
  if (hud.playBtn) {
    hud.playBtn.addEventListener('click', () => game.startFromMenu());
  }
  if (hud.resumeBtn) {
    hud.resumeBtn.addEventListener('click', () => game.togglePause());
  }
  if (hud.pauseRestartBtn) {
    hud.pauseRestartBtn.addEventListener('click', () => {
      game.togglePause();
      game.resetRoutesAndAngles();
    });
  }
  if (hud.pauseMenuBtn) {
    hud.pauseMenuBtn.addEventListener('click', () => game.returnToMenu());
  }
  if (hud.nextLevelBtn) {
    hud.nextLevelBtn.addEventListener('click', () => {
      if (game.level >= 2) {
        game.resetRoutesAndAngles();
      } else {
        game.nextLevel();
      }
    });
  }
  if (hud.retryBtn) {
    hud.retryBtn.addEventListener('click', () => game.restartCurrentLevel());
  }
  game.start();
});
