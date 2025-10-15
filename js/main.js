import { Router } from './core/router.js';
import { appState } from './core/state.js';
import { SetupView } from './views/setupView.js';
import { MazeView } from './views/mazeView.js';

const routes = {
  setup: () => new SetupView(),
  maze: () => new MazeView(),
};

const router = new Router(document.getElementById('app-root'), routes);
appState.router = router;

router.go('setup');

