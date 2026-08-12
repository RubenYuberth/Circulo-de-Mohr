import type { AppState } from '../state';

interface SliderDef {
  key: 'sigmaX' | 'sigmaY' | 'tauXY' | 'thetaDeg';
  label: string;
  symbol: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  className?: string;
}

const SLIDERS: SliderDef[] = [
  { key: 'sigmaX', label: 'Esfuerzo normal X', symbol: 'σₓ', unit: 'MPa', min: -200, max: 200, step: 1 },
  { key: 'sigmaY', label: 'Esfuerzo normal Y', symbol: 'σᵧ', unit: 'MPa', min: -200, max: 200, step: 1 },
  { key: 'tauXY', label: 'Esfuerzo cortante', symbol: 'τₓᵧ', unit: 'MPa', min: -200, max: 200, step: 1 },
  { key: 'thetaDeg', label: 'Ángulo de rotación', symbol: 'θ', unit: '°', min: 0, max: 180, step: 1, className: 'angle-slider' },
];

export function createSliders(container: HTMLElement, state: AppState): void {
  const current = state.get();

  for (const s of SLIDERS) {
    const group = document.createElement('div');
    group.className = `slider-group ${s.className ?? ''}`;

    const label = document.createElement('label');
    const nameSpan = document.createElement('span');
    nameSpan.innerHTML = `${s.symbol} <small style="font-weight:400;color:#888">(${s.label})</small>`;
    const valSpan = document.createElement('span');
    valSpan.className = 'slider-value';
    valSpan.id = `val-${s.key}`;
    label.appendChild(nameSpan);
    label.appendChild(valSpan);

    const input = document.createElement('input');
    input.type = 'range';
    input.min = String(s.min);
    input.max = String(s.max);
    input.step = String(s.step);
    input.value = String(current[s.key]);
    input.id = `slider-${s.key}`;

    const updateLabel = () => {
      valSpan.textContent = `${input.value} ${s.unit}`;
    };
    updateLabel();

    input.addEventListener('input', () => {
      state.set({ [s.key]: Number(input.value) });
      updateLabel();
    });

    state.subscribe((st) => {
      const v = String(st[s.key]);
      if (input.value !== v) input.value = v;
      valSpan.textContent = `${v} ${s.unit}`;
    });

    group.appendChild(label);
    group.appendChild(input);
    container.appendChild(group);
  }
}
