import { createState } from './state';
import { createSliders } from './ui/sliders';
import { createResultsPanel } from './ui/resultsPanel';
import { createAnglePlot } from './charts/anglePlot';
import { createElementView } from './charts/elementView';
import { createMohrCircle } from './charts/mohrCircle';

const state = createState({
  sigmaX: 100,
  sigmaY: 60,
  tauXY: 50,
  thetaDeg: 0,
});

const slidersEl = document.getElementById('sliders-container')!;
const resultsEl = document.getElementById('results-container')!;
const angleEl = document.getElementById('angle-plot')!;
const elemEl = document.getElementById('element-view')!;
const mohrEl = document.getElementById('mohr-circle')!;

createSliders(slidersEl, state);
createResultsPanel(resultsEl, state);
createAnglePlot(angleEl, state);
createElementView(elemEl, state);
createMohrCircle(mohrEl, state);
