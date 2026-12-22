import { GameEngine } from './engine/GameEngine.js';
import { UIManager } from './ui/UIManager.js';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
if (!canvas) {
  throw new Error('Could not find #game-canvas element');
}

let ui: UIManager;

const engine = new GameEngine(canvas, {
  onStatsChange: (stats) => ui?.updateStats(stats),
  onToolChange: (tool) => ui?.updateToolUI(tool),
  onSpeedChange: (speed) => ui?.updateSpeedUI(speed),
  onSelectBuilding: (building) => ui?.updateSelectedBuilding(building),
  onSelectGuest: (guest) => ui?.updateSelectedGuest(guest),
  onStaffChange: () => ui?.renderStaffRoster(),
  onWorldChange: () => ui?.onWorldChange(),
  onAuthChange: (user) => ui?.updateAuthUI(user),
  onVisitChange: (visit) => ui?.updateVisitUI(visit),
  onWalkChange: (active, nearby) => ui?.updateWalkUI(active, nearby),
  onRideCamChange: (telemetry) => ui?.updateRideCamUI(telemetry),
  onToast: (message, kind) => ui?.showToast(message, kind),
});

ui = new UIManager(engine);
engine.start();

engine.initSession().then((sessionUser) => {
  ui.updateAuthUI(sessionUser);
  if (!sessionUser) {
    ui.showAuthModal(true);
  }
});

// Expose for debugging/testing in browser console
(window as unknown as { __parkEngine: GameEngine }).__parkEngine = engine;
