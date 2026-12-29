import { Game } from './game.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) return;

  const hud = {
    level: document.getElementById('hud-level'),
    score: document.getElementById('hud-score'),
    best: document.getElementById('hud-best'),
    objective: document.getElementById('hud-objective'),
    time: document.getElementById('hud-time'),
    combo: document.getElementById('hud-combo'),
    tide: document.getElementById('hud-tide'),
    beam: document.getElementById('hud-beam'),
    state: document.getElementById('hud-state'),
    completeOverlay: document.getElementById('level-complete-overlay'),
    completeEyebrow: document.getElementById('complete-eyebrow'),
    completeScore: document.getElementById('complete-score'),
    completeBest: document.getElementById('complete-best'),
    completePasses: document.getElementById('complete-passes'),
    completeCombo: document.getElementById('complete-combo'),
    completeObj: document.getElementById('complete-obj'),
    completeTime: document.getElementById('complete-time'),
    nextLevelBtn: document.getElementById('next-level-btn'),
    gameOverOverlay: document.getElementById('game-over-overlay'),
    overLevel: document.getElementById('over-level'),
    overScore: document.getElementById('over-score'),
    overCombo: document.getElementById('over-combo'),
    retryBtn: document.getElementById('retry-btn'),
    startOverlay: document.getElementById('start-overlay'),
    playBtn: document.getElementById('play-btn'),
    levelSelectOverlay: document.getElementById('level-select-overlay'),
    level1Btn: document.getElementById('level-1-btn'),
    level2Btn: document.getElementById('level-2-btn'),
    level1Status: document.getElementById('level-1-status'),
    level2Status: document.getElementById('level-2-status'),
    levelSelectBackBtn: document.getElementById('level-select-back-btn'),
    instructionsOverlay: document.getElementById('instructions-overlay'),
    instructionsBtn: document.getElementById('instructions-btn'),
    instructionsBackBtn: document.getElementById('instructions-back-btn'),
    soundBtn: document.getElementById('sound-btn'),
    settingsOverlay: document.getElementById('settings-overlay'),
    settingSfx: document.getElementById('setting-sfx'),
    settingAmbience: document.getElementById('setting-ambience'),
    settingsBackBtn: document.getElementById('settings-back-btn'),
    exitBtn: document.getElementById('exit-btn'),
    pauseOverlay: document.getElementById('pause-overlay'),
    resumeBtn: document.getElementById('resume-btn'),
    pauseRestartBtn: document.getElementById('pause-restart-btn'),
    pauseMenuBtn: document.getElementById('pause-menu-btn'),
  };

  const game = new Game(canvas, hud);
  if (hud.playBtn && hud.levelSelectOverlay && hud.startOverlay) {
    hud.playBtn.addEventListener('click', () => {
      game.refreshLevelSelectUI();
      hud.startOverlay.classList.remove('visible');
      hud.levelSelectOverlay.classList.add('visible');
    });
  }
  if (hud.levelSelectBackBtn && hud.levelSelectOverlay && hud.startOverlay) {
    hud.levelSelectBackBtn.addEventListener('click', () => {
      hud.levelSelectOverlay.classList.remove('visible');
      hud.startOverlay.classList.add('visible');
    });
  }
  if (hud.level1Btn) {
    hud.level1Btn.addEventListener('click', () => game.startLevel(1));
  }
  if (hud.level2Btn) {
    hud.level2Btn.addEventListener('click', () => {
      if (game.unlockedLevel >= 2) game.startLevel(2);
    });
  }
  if (hud.instructionsBtn && hud.instructionsOverlay && hud.startOverlay) {
    hud.instructionsBtn.addEventListener('click', () => {
      hud.startOverlay.classList.remove('visible');
      hud.instructionsOverlay.classList.add('visible');
    });
  }
  if (hud.instructionsBackBtn && hud.instructionsOverlay && hud.startOverlay) {
    hud.instructionsBackBtn.addEventListener('click', () => {
      hud.instructionsOverlay.classList.remove('visible');
      hud.startOverlay.classList.add('visible');
    });
  }
  // Session-scoped settings persistence
  const savedSfx = sessionStorage.getItem('hc_sfx');
  const savedAmbience = sessionStorage.getItem('hc_ambience');
  if (savedSfx === 'false') {
    game.sound.muted = true;
    if (hud.settingSfx) hud.settingSfx.checked = false;
  }
  if (savedAmbience === 'false') {
    game.sound.setAmbienceEnabled(false);
    if (hud.settingAmbience) hud.settingAmbience.checked = false;
  }

  if (hud.soundBtn && hud.settingsOverlay && hud.startOverlay) {
    hud.soundBtn.addEventListener('click', () => {
      hud.startOverlay.classList.remove('visible');
      hud.settingsOverlay.classList.add('visible');
    });
  }
  if (hud.settingsBackBtn && hud.settingsOverlay && hud.startOverlay) {
    hud.settingsBackBtn.addEventListener('click', () => {
      hud.settingsOverlay.classList.remove('visible');
      hud.startOverlay.classList.add('visible');
    });
  }
  if (hud.settingSfx) {
    hud.settingSfx.addEventListener('change', (e) => {
      game.sound.muted = !e.target.checked;
      sessionStorage.setItem('hc_sfx', String(e.target.checked));
    });
  }
  if (hud.settingAmbience) {
    hud.settingAmbience.addEventListener('change', (e) => {
      game.sound.setAmbienceEnabled(e.target.checked);
      sessionStorage.setItem('hc_ambience', String(e.target.checked));
    });
  }
  if (hud.exitBtn) {
    hud.exitBtn.addEventListener('click', () => {
      window.close();
      hud.exitBtn.textContent = 'Close tab to exit';
    });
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
