import * as d3 from 'd3';
import type { AppState } from '../state';
import type { StressState } from '../stress';
import { generateAngleData } from '../stress';

const MARGIN = { top: 30, right: 30, bottom: 50, left: 60 };

export function createAnglePlot(container: HTMLElement, state: AppState) {
  const width = container.clientWidth || 700;
  const height = 320;
  const iw = width - MARGIN.left - MARGIN.right;
  const ih = height - MARGIN.top - MARGIN.bottom;

  const svg = d3.select(container).append('svg').attr('viewBox', `0 0 ${width} ${height}`);
  const g = svg.append('g').attr('transform', `translate(${MARGIN.left},${MARGIN.top})`);

  const xScale = d3.scaleLinear().domain([0, 360]).range([0, iw]);
  const yScale = d3.scaleLinear().range([ih, 0]);

  g.append('g').attr('class', 'x-axis').attr('transform', `translate(0,${ih})`);
  g.append('g').attr('class', 'y-axis');

  g.append('text')
    .attr('class', 'axis-label')
    .attr('x', iw / 2).attr('y', ih + 40)
    .attr('text-anchor', 'middle')
    .style('font-size', '13.5px')
    .text('Ángulo de rotación (°)');

  g.append('text')
    .attr('class', 'axis-label')
    .attr('transform', 'rotate(-90)')
    .attr('x', -ih / 2).attr('y', -45)
    .attr('text-anchor', 'middle')
    .style('font-size', '13.5px')
    .text('Esfuerzo (MPa)');

  const lineSigma = g.append('path').attr('class', 'line-sigma').attr('fill', 'none').attr('stroke', 'var(--accent-blue)').attr('stroke-width', 2.5);
  const lineTau = g.append('path').attr('class', 'line-tau').attr('fill', 'none').attr('stroke', 'var(--accent-orange)').attr('stroke-width', 2.5);
  const zeroLine = g.append('line').attr('class', 'zero-line').attr('stroke', 'var(--zero-line)').attr('stroke-width', 1.5).attr('stroke-dasharray', '6,3');
  const vertLine = g.append('line').attr('class', 'vert-marker').attr('stroke', 'var(--accent-purple)').attr('stroke-width', 1.5).attr('stroke-dasharray', '4,3');
  const dotSigma = g.append('circle').attr('r', 6).attr('fill', 'var(--accent-blue)').attr('stroke', '#fff').attr('stroke-width', 2);
  const dotTau = g.append('circle').attr('r', 6).attr('fill', 'var(--accent-orange)').attr('stroke', '#fff').attr('stroke-width', 2);
  const labelSigma = g.append('text').attr('font-size', '12.5px').attr('font-weight', '600').attr('fill', 'var(--accent-blue)').style('paint-order', 'stroke').attr('stroke', '#fff').attr('stroke-width', '3.5px').attr('stroke-linejoin', 'round');
  const labelTau = g.append('text').attr('font-size', '12.5px').attr('font-weight', '600').attr('fill', 'var(--accent-orange)').style('paint-order', 'stroke').attr('stroke', '#fff').attr('stroke-width', '3.5px').attr('stroke-linejoin', 'round');

  // Legend
  const legend = g.append('g').attr('transform', `translate(${iw - 180}, 0)`);
  legend.append('line').attr('x1', 0).attr('x2', 20).attr('y1', 7).attr('y2', 7).attr('stroke', 'var(--accent-blue)').attr('stroke-width', 2.5);
  legend.append('text').attr('x', 26).attr('y', 11).style('font-size', '12px').text('σ_n (esfuerzo normal)');
  legend.append('line').attr('x1', 0).attr('x2', 20).attr('y1', 25).attr('y2', 25).attr('stroke', 'var(--accent-orange)').attr('stroke-width', 2.5);
  legend.append('text').attr('x', 26).attr('y', 29).style('font-size', '12px').text('τ_n (esfuerzo cortante)');

  function update(st: StressState) {
    const data = generateAngleData(st);
    const allVals = data.flatMap(d => [d.sigmaN, d.tauN]);
    const yMin = Math.min(-10, ...allVals);
    const yMax = Math.max(10, ...allVals);
    const yPad = (yMax - yMin) * 0.1;
    yScale.domain([yMin - yPad, yMax + yPad]);

    const xAxis = d3.axisBottom(xScale).tickValues(d3.range(0, 361, 30)).tickFormat(d => `${d}°`);
    const yAxis = d3.axisLeft(yScale).ticks(8);
    g.select<SVGGElement>('.x-axis').call(xAxis).selectAll('text').style('font-size', '11px');
    g.select<SVGGElement>('.y-axis').call(yAxis).selectAll('text').style('font-size', '11px');

    const lineGen = (sel: 'sigmaN' | 'tauN') =>
      d3.line<typeof data[0]>().x(d => xScale(d.angle)).y(d => yScale(d[sel]));

    lineSigma.attr('d', lineGen('sigmaN')(data));
    lineTau.attr('d', lineGen('tauN')(data));

    zeroLine.attr('x1', 0).attr('x2', iw).attr('y1', yScale(0)).attr('y2', yScale(0));

    const thX = xScale(st.thetaDeg);
    vertLine.attr('x1', thX).attr('x2', thX).attr('y1', 0).attr('y2', ih);

    const sn = data[Math.round((st.thetaDeg / 360) * (data.length - 1))];
    if (sn) {
      const sy = yScale(sn.sigmaN);
      const ty = yScale(sn.tauN);
      dotSigma.attr('cx', thX).attr('cy', sy);
      dotTau.attr('cx', thX).attr('cy', ty);
      labelSigma.attr('x', thX + 10).attr('y', sy - 6).text(`${sn.sigmaN.toFixed(1)} MPa`);
      labelTau.attr('x', thX + 10).attr('y', ty + 14).text(`${sn.tauN.toFixed(1)} MPa`);
    }
  }

  state.subscribe(update);
  update(state.get());
}
