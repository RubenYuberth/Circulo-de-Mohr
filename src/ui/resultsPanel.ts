import type { AppState } from '../state';
import { principals } from '../stress';

export function createResultsPanel(container: HTMLElement, state: AppState): void {
  container.innerHTML = `
    <div class="results-grid">
      <div class="result-item"><span class="result-label">σ₁ (principal máx.)</span><span class="result-value" id="res-sigma1">—</span></div>
      <div class="result-item"><span class="result-label">σ₂ (principal mín.)</span><span class="result-value" id="res-sigma2">—</span></div>
      <div class="result-item"><span class="result-label">τₘₐₓ (in-plane)</span><span class="result-value" id="res-taumax">—</span></div>
      <div class="result-item"><span class="result-label">σ_prom</span><span class="result-value" id="res-sigmaavg">—</span></div>
      <div class="result-item"><span class="result-label">θₚ (áng. principal)</span><span class="result-value" id="res-thetap">—</span></div>
      <div class="result-item"><span class="result-label">θₛ (áng. corte máx.)</span><span class="result-value" id="res-thetas">—</span></div>
    </div>
  `;

  const els = {
    sigma1: container.querySelector('#res-sigma1')!,
    sigma2: container.querySelector('#res-sigma2')!,
    taumax: container.querySelector('#res-taumax')!,
    sigmaavg: container.querySelector('#res-sigmaavg')!,
    thetap: container.querySelector('#res-thetap')!,
    thetas: container.querySelector('#res-thetas')!,
  };

  const fmt = (v: number, unit = ' MPa') => v.toFixed(2) + unit;
  const fmtDeg = (v: number) => v.toFixed(2) + '°';

  const update = () => {
    const p = principals(state.get());
    els.sigma1.textContent = fmt(p.sigma1);
    els.sigma2.textContent = fmt(p.sigma2);
    els.taumax.textContent = fmt(p.tauMax);
    els.sigmaavg.textContent = fmt(p.sigmaAvg);
    els.thetap.textContent = fmtDeg(p.thetaPDeg);
    els.thetas.textContent = fmtDeg(p.thetaSDeg);
  };

  state.subscribe(update);
  update();
}
