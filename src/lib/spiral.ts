export type Point = { x: number; y: number };

export type Chamber = {
  index: number;
  path: string;
  centroid: Point;
  angle: number;
  radius: number;
};

export type SpiralGeometry = {
  outline: string;
  chambers: Chamber[];
  coreRadius: number;
  center: Point;
};

function polar(center: Point, angle: number, radius: number): Point {
  return {
    x: center.x + Math.cos(angle) * radius,
    y: center.y + Math.sin(angle) * radius,
  };
}

function toPath(points: Point[]): string {
  if (points.length === 0) return "";
  return points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join(" ");
}

/**
 * Géométrie du nautile : une spirale logarithmique découpée en loges.
 * Le rapport des rayons par tour (`growth`) reproduit la coquille réelle.
 */
export function buildSpiral(options?: {
  center?: Point;
  chamberCount?: number;
  growth?: number;
  initialRadius?: number;
  minRadius?: number;
  turns?: number;
  viewBox?: number;
}): SpiralGeometry {
  const viewBox = options?.viewBox ?? 400;
  const center = options?.center ?? { x: viewBox / 2, y: viewBox / 2 };
  const chamberCount = options?.chamberCount ?? 30;
  const growth = options?.growth ?? 1.95;
  const turns = options?.turns ?? 2.6;
  const initialRadius = options?.initialRadius ?? 30;
  const minRadius = options?.minRadius ?? 7;

  const tau = Math.PI * 2;
  const totalAngle = turns * tau;
  const step = totalAngle / chamberCount;
  const radiusAt = (angle: number) => initialRadius * Math.pow(growth, angle / tau);

  const outlinePoints: Point[] = [];
  for (let a = 0; a <= totalAngle + 1e-6; a += step / 14) {
    outlinePoints.push(polar(center, a, radiusAt(a)));
  }
  outlinePoints.push(polar(center, totalAngle, radiusAt(totalAngle)));

  const chambers: Chamber[] = [];
  const segments = 10;
  for (let i = 0; i < chamberCount; i += 1) {
    const a0 = i * step;
    const a1 = (i + 1) * step;
    const outerR0 = radiusAt(a0);
    const outerR1 = radiusAt(a1);
    const innerR0 = Math.max(minRadius, outerR0 / growth);
    const innerR1 = Math.max(minRadius, outerR1 / growth);

    const points: Point[] = [];
    for (let s = 0; s <= segments; s += 1) {
      const a = a0 + ((a1 - a0) * s) / segments;
      points.push(polar(center, a, radiusAt(a)));
    }
    points.push(polar(center, a1, innerR1));
    for (let s = segments; s >= 0; s -= 1) {
      const a = a0 + ((a1 - a0) * s) / segments;
      points.push(polar(center, a, Math.max(minRadius, radiusAt(a) / growth)));
    }
    points.push(polar(center, a0, outerR0));

    const midAngle = (a0 + a1) / 2;
    const midRadius = (Math.max(innerR0, minRadius) + outerR1) / 2;
    chambers.push({
      index: i,
      path: `${toPath(points)} Z`,
      centroid: polar(center, midAngle, midRadius * 0.98),
      angle: midAngle,
      radius: midRadius,
    });
  }

  return {
    outline: toPath(outlinePoints),
    chambers,
    coreRadius: minRadius * 1.5,
    center,
  };
}
