import * as d3 from 'd3';
import type { AppState } from '../state';
import type { StressState } from '../stress';
import { mohrCenter, mohrRadius, sigmaN, tauN } from '../stress';

const SIZE = 380;
const MARGIN = 55;

export function createMohrCircle(container: HTMLElement, state: AppState) {
  const svg = d3.select(container)
    .append('svg')
    .attr('viewBox', `0 0 ${SIZE} ${SIZE}`);

  const defs = svg.append('defs');
  defs.append('marker')
    .attr('id', 'mc-arrow')
    .attr('viewBox', '0 0 10 10')
    .attr('refX', 9).attr('refY', 5)
    .attr('markerWidth', 7).attr('markerHeight', 7)
    .attr('orient', 'auto')
    .append('path')
    .attr('d', 'M 0 2 L 9 5 L 0 8 z')
    .attr('fill', '#7c3aed');

  const g = svg.append('g');

  // Scales (σ horizontal, τ vertical — positive τ DOWNWARD in screen)
  const xScale = d3.scaleLinear().range([MARGIN, SIZE - MARGIN]);
  const yScale = d3.scaleLinear().range([MARGIN, SIZE - MARGIN]);

  // Axes groups
  const xAxisG = g.append('g').attr('class', 'mc-xaxis');
  const yAxisG = g.append('g').attr('class', 'mc-yaxis');

  // Axis labels
  g.append('text')
    .attr('x', SIZE - MARGIN + 8).attr('y', SIZE / 2 + 4)
    .attr('font-size', '13px').attr('fill', '#666').attr('font-weight', '600')
    .text('σ');
  g.append('text')
    .attr('x', SIZE / 2 + 8).attr('y', MARGIN - 10)
    .attr('font-size', '13px').attr('fill', '#666').attr('font-weight', '600')
    .text('τ ↓');

  // Grid lines
  const gridG = g.append('g').attr('class', 'mc-grid');

  // The circle itself
  const circle = g.append('circle')
    .attr('fill', 'none')
    .attr('stroke', '#2563eb')
    .attr('stroke-width', 2)
    .attr('stroke-opacity', 0.6);

  // Diameter line X-Y
  const diameter = g.append('line')
    .attr('stroke', '#aaa')
    .attr('stroke-width', 1)
    .attr('stroke-dasharray', '4,3');

  // Center point
  const centerDot = g.append('circle')
    .attr('r', 4).attr('fill', '#888');

  // Reference points X and Y
  const dotX = g.append('circle').attr('r', 5).attr('fill', '#2563eb').attr('stroke', '#fff').attr('stroke-width', 1.5);
  const dotY = g.append('circle').attr('r', 5).attr('fill', '#e8590c').attr('stroke', '#fff').attr('stroke-width', 1.5);
  const labelX = g.append('text').attr('font-size', '12px').attr('font-weight', '700').attr('fill', '#2563eb').style('paint-order', 'stroke').attr('stroke', '#fff').attr('stroke-width', '3px').attr('stroke-linejoin', 'round');
  const labelY = g.append('text').attr('font-size', '12px').attr('font-weight', '700').attr('fill', '#e8590c').style('paint-order', 'stroke').attr('stroke', '#fff').attr('stroke-width', '3px').attr('stroke-linejoin', 'round');

  // Current point (θ slider)
  const dotTh = g.append('circle').attr('r', 7).attr('fill', 'var(--accent-purple)').attr('stroke', '#fff').attr('stroke-width', 2);
  const labelTh = g.append('text').attr('font-size', '12px').attr('font-weight', '700').attr('fill', 'var(--accent-purple)').style('paint-order', 'stroke').attr('stroke', '#fff').attr('stroke-width', '3px').attr('stroke-linejoin', 'round');
  const radialLine = g.append('line').attr('stroke', 'var(--accent-purple)').attr('stroke-width', 1.5).attr('stroke-dasharray', '4,2').attr('marker-end', 'url(#mc-arrow)');
  const angleArc2 = g.append('path').attr('fill', 'none').attr('stroke', 'var(--accent-purple)').attr('stroke-width', 1.2).attr('stroke-dasharray', '3,2');
  const angleLabel2 = g.append('text').attr('font-size', '11px').attr('fill', 'var(--accent-purple)').attr('font-weight', '600').style('paint-order', 'stroke').attr('stroke', '#fff').attr('stroke-width', '3px').attr('stroke-linejoin', 'round');

  // Principal stress markers
  const dotS1 = g.append('circle').attr('r', 4).attr('fill', 'none').attr('stroke', '#16a34a').attr('stroke-width', 2).attr('stroke-dasharray', '3,2');
  const dotS2 = g.append('circle').attr('r', 4).attr('fill', 'none').attr('stroke', '#16a34a').attr('stroke-width', 2).attr('stroke-dasharray', '3,2');
  const labelS1 = g.append('text').attr('font-size', '11px').attr('fill', '#16a34a').attr('font-weight', '600').style('paint-order', 'stroke').attr('stroke', '#fff').attr('stroke-width', '3px').attr('stroke-linejoin', 'round');
  const labelS2 = g.append('text').attr('font-size', '11px').attr('fill', '#16a34a').attr('font-weight', '600').style('paint-order', 'stroke').attr('stroke', '#fff').attr('stroke-width', '3px').attr('stroke-linejoin', 'round');

  // τmax marker (top of circle)
  const dotTmax = g.append('circle').attr('r', 4).attr('fill', 'none').attr('stroke', '#e8590c').attr('stroke-width', 2).attr('stroke-dasharray', '3,2');
  const labelTmax = g.append('text').attr('font-size', '11px').attr('fill', '#e8590c').attr('font-weight', '600').style('paint-order', 'stroke').attr('stroke', '#fff').attr('stroke-width', '3px').attr('stroke-linejoin', 'round');

  // Convention note
  g.append('text')
    .attr('x', SIZE / 2).attr('y', SIZE - 8)
    .attr('text-anchor', 'middle')
    .attr('font-size', '10px')
    .attr('fill', '#aaa')
    .attr('font-style', 'italic')
    .text('Convención: τ positivo hacia abajo');

  function update(st: StressState) {
    const C = mohrCenter(st);
    const R = mohrRadius(st);

    // Determine domain with margin
    const lo = Math.min(C - R, st.sigmaX, st.sigmaY, C - R * 1.1) - 20;
    const hi = Math.max(C + R, st.sigmaX, st.sigmaY, C + R * 1.1) + 20;
    const span = hi - lo;
    const halfSpan = span / 2;
    const mid = (lo + hi) / 2;

    // Square aspect ratio: use same range for both axes
    xScale.domain([mid - halfSpan, mid + halfSpan]);
    // τ positive downward: larger yScale value = more positive τ
    yScale.domain([-halfSpan, halfSpan]);

    // Axes
    const xAxis = d3.axisBottom(xScale).ticks(6).tickFormat(d3.format('.0f'));
    const yAxis = d3.axisLeft(yScale).ticks(6).tickFormat(d3.format('.0f'));
    xAxisG.attr('transform', `translate(0,${yScale(0)})`).call(xAxis).selectAll('text').style('font-size', '11px');
    yAxisG.attr('transform', `translate(${xScale(0)},0)`).call(yAxis).selectAll('text').style('font-size', '11px');

    // Circle
    if (R > 0.5) {
      const cx = xScale(C);
      const cy = yScale(0); // center is always on σ axis (τ=0)
      const rPx = xScale(C + R) - xScale(C);
      circle.attr('cx', cx).attr('cy', cy).attr('r', rPx).attr('display', null);

      // Diameter line
      const sxPx = xScale(st.sigmaX);
      const syPx = xScale(st.sigmaY);
      const txPx = yScale(st.tauXY);
      const tyPx = yScale(-st.tauXY);
      diameter.attr('x1', sxPx).attr('y1', txPx).attr('x2', syPx).attr('y2', tyPx).attr('display', null);

      // Center
      centerDot.attr('cx', cx).attr('cy', cy);

      // Reference points
      dotX.attr('cx', sxPx).attr('cy', txPx);
      dotY.attr('cx', syPx).attr('cy', tyPx);
      labelX.attr('x', sxPx + 8).attr('y', txPx - 8).text(`X(${st.sigmaX}, ${st.tauXY})`);
      labelY.attr('x', syPx + 8).attr('y', tyPx + 14).text(`Y(${st.sigmaY}, ${-st.tauXY})`);

      // Current point at angle θ: 2θ from X on the circle
      // In the SVG, τ positive is DOWN (matches our yScale with τ↓)
      // The point X is at angle α = atan2(-τxy, (σx-C)) from positive σ axis in math coords
      // where τ_n positive is down in screen → atan2(-τxy_screen, dx)
      // Simpler: parametric. X = (C + R cos α, R sin α) where sin α corresponds to τ down
      // From equations: at θ=0, σ_n = σx = C + R cos α → cos α = (σx-C)/R
      // and τ_n = τxy = -R sin α (because screen τ is down) → sin α = -τxy/R
      // Wait, let me reconsider. The standard parametrization:
      // σ_n(θ) = C + R cos(2θ - 2θp)
      // τ_n(θ) = -R sin(2θ - 2θp) (note: negative sign)
      // At θ=0: σx = C + R cos(-2θp) = C + R cos(2θp), τxy = -R sin(-2θp) = R sin(2θp)
      // So X corresponds to angle 2θp on the circle (measured from positive σ axis, counterclockwise in math)
      // In SVG: τ positive down → counterclockwise in math = clockwise in SVG
      // The SVG circle angle: point at angle φ_svg (clockwise from +σ) has:
      //   x_screen = cx + rPx * cos(φ_svg), y_screen = cy + rPx * sin(φ_svg)
      // We need φ_svg for X: sin(φ_svg) = τxy/R (positive τxy → positive y → below center ✓)
      //   cos(φ_svg) = (σx-C)/R
      // φ_svg = atan2(τxy/R, (σx-C)/R) = atan2(τxy, σx-C)
      // For the θ point: rotate 2θ from X → φ_svg(θ) = φ_svg_X - 2θ (negative because in SVG, clockwise from +σ)
      // Hmm wait. Let me just compute directly from σ_n, τ_n.
      // The point (σ_n(θ), τ_n(θ)) on the Mohr circle: in SVG, x = xScale(σ_n), y = yScale(τ_n).
      // That's the simplest approach — no angle math needed for positioning!

      const sn = sigmaN(st);
      const tn = tauN(st);
      const ptX = xScale(sn);
      const ptY = yScale(tn);
      dotTh.attr('cx', ptX).attr('cy', ptY);
      labelTh.attr('x', ptX + 10).attr('y', ptY - 10).text(`θ=${st.thetaDeg}°`);

      // Radial line from center to current point
      radialLine.attr('x1', cx).attr('y1', cy).attr('x2', ptX).attr('y2', ptY);

      // Angle arc: 2θ from X reference point
      // X reference angle in SVG coords: atan2(tauXY, σx - C)
      const refAngle = Math.atan2(st.tauXY, st.sigmaX - C);
      const curAngle = Math.atan2(tn, sn - C);
      // Arc from refAngle to curAngle (clockwise in SVG = negative d3 arc angle)
      // d3.arc uses standard math angles (counterclockwise from +x)
      // In SVG, our y-axis for τ is inverted (down = positive τ)
      // d3.arc: startAngle and endAngle measured counterclockwise from +x (3 o'clock)
      // Our SVG: +σ is right, +τ is down → this matches d3.arc convention!
      // So: startAngle = refAngle, endAngle = curAngle
      if (Math.abs(curAngle - refAngle) > 0.02) {
        const arcR = 25;
        const arcPath = d3.arc()({
          startAngle: refAngle,
          endAngle: curAngle,
          innerRadius: arcR,
          outerRadius: arcR,
        });
        angleArc2.attr('d', arcPath as string)
          .attr('transform', `translate(${cx},${cy})`);
        const midAngle = (refAngle + curAngle) / 2;
        angleLabel2
          .attr('x', cx + (arcR + 12) * Math.cos(midAngle))
          .attr('y', cy + (arcR + 12) * Math.sin(midAngle))
          .text(`2θ=${(st.thetaDeg * 2).toFixed(0)}°`);
      } else {
        angleArc2.attr('d', '');
        angleLabel2.text('');
      }

      // Principal stresses
      const s1 = C + R;
      const s2 = C - R;
      dotS1.attr('cx', xScale(s1)).attr('cy', yScale(0));
      dotS2.attr('cx', xScale(s2)).attr('cy', yScale(0));
      labelS1.attr('x', xScale(s1) + 6).attr('y', yScale(0) + 14).text(`σ₁=${s1.toFixed(1)}`);
      labelS2.attr('x', xScale(s2) - 50).attr('y', yScale(0) + 14).text(`σ₂=${s2.toFixed(1)}`);

      // τmax (top of circle in math = bottom in SVG since τ positive is down)
      dotTmax.attr('cx', cx).attr('cy', yScale(R));
      labelTmax.attr('x', cx + 8).attr('y', yScale(R) + 4).text(`τₘₐₓ=${R.toFixed(1)}`);

    } else {
      // Degenerate: R ≈ 0 (hydrostatic state)
      circle.attr('display', 'none');
      diameter.attr('display', 'none');
      centerDot.attr('cx', xScale(C)).attr('cy', yScale(0));
      dotX.attr('cx', xScale(C)).attr('cy', yScale(0));
      dotY.attr('cx', xScale(C)).attr('cy', yScale(0));
      labelX.attr('x', xScale(C) + 8).attr('y', yScale(0) - 8).text(`(${C.toFixed(1)}, 0)`);
      labelY.text('');
      dotTh.attr('cx', xScale(C)).attr('cy', yScale(0));
      labelTh.text('');
      radialLine.attr('x1', xScale(C)).attr('y1', yScale(0)).attr('x2', xScale(C)).attr('y2', yScale(0));
      angleArc2.attr('d', '');
      angleLabel2.text('');
      dotS1.attr('cx', xScale(C)).attr('cy', yScale(0));
      dotS2.attr('cx', xScale(C)).attr('cy', yScale(0));
      labelS1.attr('x', xScale(C) + 6).attr('y', yScale(0) + 14).text(`σ₁=${C.toFixed(1)}`);
      labelS2.text('');
      dotTmax.attr('display', 'none');
      labelTmax.text('');
    }
    if (R > 0.5) {
      dotTmax.attr('display', null);
    }
  }

  state.subscribe(update);
  update(state.get());
}
