import * as d3 from 'd3';
import type { AppState } from '../state';
import type { StressState } from '../stress';
import { sigmaN, tauN, sigmaNY } from '../stress';

const SIZE = 380;
const HALF = 50;
const SCALE = HALF / 200;

export function createElementView(container: HTMLElement, state: AppState) {
  const svg = d3.select(container)
    .append('svg')
    .attr('viewBox', `0 0 ${SIZE} ${SIZE}`);

  const defs = svg.append('defs');
  const makeMarker = (id: string, color: string) => {
    defs.append('marker')
      .attr('id', id)
      .attr('viewBox', '0 0 10 10')
      .attr('refX', 9).attr('refY', 5)
      .attr('markerWidth', 7).attr('markerHeight', 7)
      .attr('orient', 'auto-start-reverse')
      .append('path')
      .attr('d', 'M 0 2 L 9 5 L 0 8 z')
      .attr('fill', color);
  };
  makeMarker('el-sig', '#2563eb');
  makeMarker('el-sig-n', '#2563eb');
  makeMarker('el-tau', '#e8590c');
  makeMarker('el-tau-n', '#e8590c');

  const root = svg.append('g').attr('transform', `translate(${SIZE / 2},${SIZE / 2})`);

  // Fixed reference axes
  root.append('line')
    .attr('x1', -(SIZE / 2 - 20)).attr('x2', SIZE / 2 - 20)
    .attr('y1', 0).attr('y2', 0)
    .attr('stroke', '#ddd').attr('stroke-width', 0.8).attr('stroke-dasharray', '4,3');
  root.append('line')
    .attr('x1', 0).attr('x2', 0)
    .attr('y1', -(SIZE / 2 - 20)).attr('y2', SIZE / 2 - 20)
    .attr('stroke', '#ddd').attr('stroke-width', 0.8).attr('stroke-dasharray', '4,3');

  // Axis labels (fixed)
  root.append('text')
    .attr('x', SIZE / 2 - 28).attr('y', -6)
    .attr('font-size', '12px').attr('fill', '#aaa').text('x');
  root.append('text')
    .attr('x', 6).attr('y', -(SIZE / 2 - 26))
    .attr('font-size', '12px').attr('fill', '#aaa').text('y');

  // Angle arc
  const angleArc = root.append('path')
    .attr('fill', 'none')
    .attr('stroke', 'var(--accent-purple)')
    .attr('stroke-width', 1.5)
    .attr('stroke-dasharray', '4,2');
  const angleLabel = root.append('text')
    .attr('font-size', '12px')
    .attr('fill', 'var(--accent-purple)')
    .attr('font-weight', '600');

  // Rotatable group
  const elemG = root.append('g');

  // Square
  elemG.append('rect')
    .attr('x', -HALF).attr('y', -HALF)
    .attr('width', HALF * 2).attr('height', HALF * 2)
    .attr('fill', '#f0f4ff')
    .attr('stroke', '#333')
    .attr('stroke-width', 2)
    .attr('rx', 2);

  // Face labels
  const fl = elemG.append('text').attr('font-size', '11px').attr('fill', '#999').attr('text-anchor', 'middle');
  elemG.append('text').attr('x', 0).attr('y', HALF + 16).attr('font-size', '11px').attr('fill', '#999').attr('text-anchor', 'middle').text("+x'");
  elemG.append('text').attr('x', 0).attr('y', -HALF - 8).attr('font-size', '11px').attr('fill', '#999').attr('text-anchor', 'middle').text("+y'");
  elemG.append('text').attr('x', -HALF - 14).attr('y', 4).attr('font-size', '11px').attr('fill', '#999').attr('text-anchor', 'middle').text("-x'");
  elemG.append('text').attr('x', HALF + 14).attr('y', 4).attr('font-size', '11px').attr('fill', '#999').attr('text-anchor', 'middle').text("−y'");

  // Helper: create line + label pair
  interface ArrowPair {
    line: d3.Selection<SVGLineElement, unknown, null, undefined>;
    label: d3.Selection<SVGTextElement, unknown, null, undefined>;
  }
  const arrow = (color: string): ArrowPair => ({
    line: elemG.append('line').attr('stroke', color).attr('stroke-width', 2.5) as any,
    label: elemG.append('text').attr('font-size', '11px').attr('font-weight', '600').attr('fill', color).style('paint-order', 'stroke').attr('stroke', '#fff').attr('stroke-width', '3px').attr('stroke-linejoin', 'round') as any,
  });

  const sigR = arrow('#2563eb');
  const sigL = arrow('#2563eb');
  const sigT = arrow('#2563eb');
  const sigB = arrow('#2563eb');
  const tauR = arrow('#e8590c');
  const tauL = arrow('#e8590c');
  const tauT = arrow('#e8590c');
  const tauB = arrow('#e8590c');

  function ext(v: number) {
    return Math.min(Math.abs(v) * SCALE, 60);
  }

  function setArrow(
    ap: ArrowPair,
    x1: number, y1: number, x2: number, y2: number,
    lx: number, ly: number,
    value: number,
    positiveMarker: string,
    negativeMarker: string
  ) {
    if (Math.abs(value) < 0.5) {
      ap.line.attr('x1', 0).attr('y1', 0).attr('x2', 0).attr('y2', 0).attr('marker-end', null);
      ap.label.attr('x', lx).attr('y', ly).text('~0');
      return;
    }
    ap.line
      .attr('x1', x1).attr('y1', y1)
      .attr('x2', x2).attr('y2', y2)
      .attr('marker-end', `url(#${value >= 0 ? positiveMarker : negativeMarker})`);
    ap.label.attr('x', lx).attr('y', ly).text(`${value.toFixed(1)}`);
  }

  function update(st: StressState) {
    const sx = sigmaN(st);
    const sy = sigmaNY(st);
    const t = tauN(st);

    elemG.attr('transform', `rotate(${-st.thetaDeg})`);

    // Angle arc
    if (st.thetaDeg > 0.5) {
      const r = 30;
      const endAngle = -st.thetaDeg * Math.PI / 180;
      const arc = d3.arc()({ startAngle: 0, endAngle, innerRadius: r, outerRadius: r });
      angleArc.attr('d', arc as string);
      const midA = endAngle / 2;
      angleLabel
        .attr('x', (r + 14) * Math.cos(midA))
        .attr('y', (r + 14) * Math.sin(midA))
        .text(`${st.thetaDeg}°`);
    } else {
      angleArc.attr('d', '');
      angleLabel.text('');
    }

    // --- Normal stress (blue) ---
    // Right face (+x'): tension (σ>0) → arrow points right outward
    const rd = sx >= 0 ? 1 : -1;
    setArrow(sigR, HALF, 0, HALF + rd * ext(sx), 0, HALF + rd * (ext(sx) + 10), 4, sx, 'el-sig', 'el-sig-n');
    // Left face (-x'): opposite
    setArrow(sigL, -HALF, 0, -HALF - rd * ext(sx), 0, -HALF - rd * (ext(sx) + 10), 4, sx, 'el-sig', 'el-sig-n');
    // Top face (+y'): tension → arrow points up (negative y in SVG)
    const td = sy >= 0 ? -1 : 1;
    setArrow(sigT, 0, -HALF, 0, -HALF + td * ext(sy), 8, -HALF + td * (ext(sy) + 10), sy, 'el-sig', 'el-sig-n');
    // Bottom face (-y'): opposite
    setArrow(sigB, 0, HALF, 0, HALF - td * ext(sy), 8, HALF - td * (ext(sy) + 10), sy, 'el-sig', 'el-sig-n');

    // --- Shear stress (orange) ---
    // On +x' face: positive τ → points upward (−y in SVG screen)
    const tauD = t >= 0 ? -1 : 1;
    setArrow(tauR, HALF + 4, 0, HALF + 4, tauD * ext(t), HALF + 16, tauD * ext(t), t, 'el-tau', 'el-tau-n');
    // On -x' face: complementary → points opposite
    setArrow(tauL, -HALF - 4, 0, -HALF - 4, -tauD * ext(t), -HALF - 16, -tauD * ext(t), t, 'el-tau', 'el-tau-n');
    // On +y' face: positive τ → points right (+x in SVG)
    setArrow(tauT, 0, -HALF - 4, tauD * ext(t) * -1, -HALF - 4, tauD * ext(t) * -1, -HALF - 14, t, 'el-tau', 'el-tau-n');
    // On -y' face: complementary
    setArrow(tauB, 0, HALF + 4, -tauD * ext(t) * -1, HALF + 4, -tauD * ext(t) * -1, HALF + 18, t, 'el-tau', 'el-tau-n');
  }

  state.subscribe(update);
  update(state.get());
}
