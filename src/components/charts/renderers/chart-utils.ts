import type { Row, LegendPosition } from '@/types';

/**
 * Aggregates data by xAxis, optionally grouping by a groupBy column.
 * Returns chart-ready data and the list of series keys.
 */
export function getGroupedData(
  data: Row[],
  xAxis: string | null,
  yAxis: string | null,
  groupBy: string | null
): { chartData: Record<string, unknown>[]; groupKeys: string[] } {
  if (!xAxis || !yAxis) {
    return { chartData: [], groupKeys: [] };
  }

  if (!groupBy) {
    // Simple: each row becomes a data point
    const chartData = data.map((row) => ({
      xValue: row[xAxis] ?? '',
      [yAxis]: typeof row[yAxis] === 'number' ? row[yAxis] : Number(row[yAxis]) || 0,
    }));
    return { chartData, groupKeys: [yAxis] };
  }

  // Grouped: pivot data so each unique groupBy value becomes a series
  const groupValues = new Set<string>();
  const xMap = new Map<string, Record<string, unknown>>();

  for (const row of data) {
    const xVal = String(row[xAxis] ?? '');
    const gVal = String(row[groupBy] ?? '');
    const yVal = typeof row[yAxis] === 'number' ? row[yAxis] : Number(row[yAxis]) || 0;

    groupValues.add(gVal);

    if (!xMap.has(xVal)) {
      xMap.set(xVal, { xValue: xVal });
    }
    const entry = xMap.get(xVal)!;
    entry[gVal] = ((entry[gVal] as number) || 0) + (yVal as number);
  }

  return {
    chartData: Array.from(xMap.values()),
    groupKeys: Array.from(groupValues),
  };
}

/**
 * Returns Recharts Legend component props for a given position.
 */
export function getLegendProps(position: LegendPosition) {
  switch (position) {
    case 'top':
      return { verticalAlign: 'top' as const, align: 'center' as const };
    case 'bottom':
      return { verticalAlign: 'bottom' as const, align: 'center' as const };
    case 'left':
      return { verticalAlign: 'middle' as const, align: 'left' as const, layout: 'vertical' as const };
    case 'right':
      return { verticalAlign: 'middle' as const, align: 'right' as const, layout: 'vertical' as const };
    default:
      return { verticalAlign: 'bottom' as const, align: 'center' as const };
  }
}

/**
 * Prepare pie chart data from raw data.
 */
export function getPieData(
  data: Row[],
  xAxis: string | null,
  yAxis: string | null
): { name: string; value: number }[] {
  if (!xAxis || !yAxis) return [];

  const aggregated = new Map<string, number>();
  for (const row of data) {
    const name = String(row[xAxis] ?? '');
    const val = typeof row[yAxis] === 'number' ? row[yAxis] : Number(row[yAxis]) || 0;
    aggregated.set(name, (aggregated.get(name) || 0) + (val as number));
  }

  return Array.from(aggregated.entries()).map(([name, value]) => ({ name, value }));
}

/**
 * Prepare scatter plot data.
 */
export function getScatterData(
  data: Row[],
  xAxis: string | null,
  yAxis: string | null
): { x: number; y: number; name: string }[] {
  if (!xAxis || !yAxis) return [];

  return data
    .map((row) => ({
      x: typeof row[xAxis] === 'number' ? row[xAxis] as number : Number(row[xAxis]) || 0,
      y: typeof row[yAxis] === 'number' ? row[yAxis] as number : Number(row[yAxis]) || 0,
      name: String(row[xAxis] ?? ''),
    }));
}

/**
 * Prepare heatmap data.
 */
export function getHeatmapData(
  data: Row[],
  xAxis: string | null,
  yAxis: string | null,
  color: string | null
): {
  matrix: { x: string; y: string; value: number }[];
  xLabels: string[];
  yLabels: string[];
  maxValue: number;
} {
  if (!xAxis || !yAxis) {
    return { matrix: [], xLabels: [], yLabels: [], maxValue: 0 };
  }

  const valueKey = color || yAxis;
  const xSet = new Set<string>();
  const ySet = new Set<string>();
  const cellMap = new Map<string, number>();

  for (const row of data) {
    const xVal = String(row[xAxis] ?? '');
    const yVal = String(row[yAxis] ?? '');
    const val = typeof row[valueKey] === 'number' ? row[valueKey] as number : Number(row[valueKey]) || 0;

    xSet.add(xVal);
    ySet.add(yVal);
    const key = `${xVal}__${yVal}`;
    cellMap.set(key, (cellMap.get(key) || 0) + val);
  }

  const xLabels = Array.from(xSet);
  const yLabels = Array.from(ySet);
  let maxValue = 0;

  const matrix: { x: string; y: string; value: number }[] = [];
  for (const x of xLabels) {
    for (const y of yLabels) {
      const value = cellMap.get(`${x}__${y}`) || 0;
      if (value > maxValue) maxValue = value;
      matrix.push({ x, y, value });
    }
  }

  return { matrix, xLabels, yLabels, maxValue };
}
