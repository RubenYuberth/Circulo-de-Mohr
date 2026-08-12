export interface StressState {
  sigmaX: number;
  sigmaY: number;
  tauXY: number;
  thetaDeg: number;
}

export interface PrincipalStresses {
  sigma1: number;
  sigma2: number;
  tauMax: number;
  sigmaAvg: number;
  thetaPDeg: number;
  thetaSDeg: number;
}

const DEG2RAD = Math.PI / 180;

export function sigmaN(s: StressState): number {
  const th = s.thetaDeg * DEG2RAD;
  return (
    (s.sigmaX + s.sigmaY) / 2 +
    ((s.sigmaX - s.sigmaY) / 2) * Math.cos(2 * th) +
    s.tauXY * Math.sin(2 * th)
  );
}

export function tauN(s: StressState): number {
  const th = s.thetaDeg * DEG2RAD;
  return (
    -((s.sigmaX - s.sigmaY) / 2) * Math.sin(2 * th) +
    s.tauXY * Math.cos(2 * th)
  );
}

export function sigmaNY(s: StressState): number {
  const th = (s.thetaDeg + 90) * DEG2RAD;
  return (
    (s.sigmaX + s.sigmaY) / 2 +
    ((s.sigmaX - s.sigmaY) / 2) * Math.cos(2 * th) +
    s.tauXY * Math.sin(2 * th)
  );
}

export function principals(s: StressState): PrincipalStresses {
  const avg = (s.sigmaX + s.sigmaY) / 2;
  const dx = (s.sigmaX - s.sigmaY) / 2;
  const R = Math.sqrt(dx * dx + s.tauXY * s.tauXY);
  let thetaP = (0.5 * Math.atan2(s.tauXY, dx)) * (180 / Math.PI);
  if (thetaP < 0) thetaP += 180;
  return {
    sigma1: avg + R,
    sigma2: avg - R,
    tauMax: R,
    sigmaAvg: avg,
    thetaPDeg: thetaP,
    thetaSDeg: thetaP + 45,
  };
}

export function mohrCenter(s: StressState): number {
  return (s.sigmaX + s.sigmaY) / 2;
}

export function mohrRadius(s: StressState): number {
  const dx = (s.sigmaX - s.sigmaY) / 2;
  return Math.sqrt(dx * dx + s.tauXY * s.tauXY);
}

export function generateAngleData(
  s: StressState,
  steps = 361
): { angle: number; sigmaN: number; tauN: number }[] {
  const data: { angle: number; sigmaN: number; tauN: number }[] = [];
  for (let i = 0; i < steps; i++) {
    const angle = (i / (steps - 1)) * 360;
    const th = angle * DEG2RAD;
    const dx = (s.sigmaX - s.sigmaY) / 2;
    const avg = (s.sigmaX + s.sigmaY) / 2;
    data.push({
      angle,
      sigmaN: avg + dx * Math.cos(2 * th) + s.tauXY * Math.sin(2 * th),
      tauN: -dx * Math.sin(2 * th) + s.tauXY * Math.cos(2 * th),
    });
  }
  return data;
}
