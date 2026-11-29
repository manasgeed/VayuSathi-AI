// ============================================================
// src/components/shared/sparklineGeometry.ts
// Pure SVG coordinate projection & smooth cubic Bezier builder
// ============================================================

export interface SparklinePoint {
  x: number;
  y: number;
  v: number;
}

export interface SparklineGeometry {
  minVal: number;
  maxVal: number;
  latest: number;
  minIdx: number;
  maxIdx: number;
  innerW: number;
  coords: SparklinePoint[];
  linePath: string;
  areaPath: string;
}

function buildSmoothPath(pts: SparklinePoint[]): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

/**
 * Computes scaled point coordinates, extreme indices, and Bezier paths for Sparkline.
 */
export function computeSparklineGeometry(
  values: number[],
  width: number,
  height: number,
  padX: number,
  padY: number
): SparklineGeometry {
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const latest = values[values.length - 1];
  const span = Math.max(1, maxVal - minVal);
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = values.map((v, idx) => ({
    x: Math.round((padX + (idx / (values.length - 1)) * innerW) * 10) / 10,
    y: Math.round((padY + (1 - (v - minVal) / span) * innerH) * 10) / 10,
    v,
  }));

  const linePath = buildSmoothPath(coords);
  const last = coords[coords.length - 1];
  const areaPath = `${linePath} L ${last.x} ${height - 2} L ${coords[0].x} ${height - 2} Z`;

  return {
    minVal,
    maxVal,
    latest,
    minIdx: values.indexOf(minVal),
    maxIdx: values.indexOf(maxVal),
    innerW,
    coords,
    linePath,
    areaPath,
  };
}
