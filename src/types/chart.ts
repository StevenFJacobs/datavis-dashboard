export type ChartType = 'bar' | 'line' | 'area' | 'pie' | 'scatter' | 'heatmap';

export type LegendPosition = 'top' | 'bottom' | 'left' | 'right' | 'none';

export interface FieldMapping {
  /** Column key used for the X axis */
  xAxis: string | null;
  /** Column key used for the Y axis */
  yAxis: string | null;
  /** Column key used for grouping */
  groupBy: string | null;
  /** Column key used for color encoding */
  color: string | null;
}

export interface ChartCustomization {
  title: string;
  colors: string[];
  legendPosition: LegendPosition;
  xAxisLabel: string;
  yAxisLabel: string;
  showGrid: boolean;
  showTooltip: boolean;
}

export interface ChartConfig {
  chartType: ChartType;
  fieldMapping: FieldMapping;
  customization: ChartCustomization;
}

export interface Chart {
  id: string;
  name: string;
  datasetId: string;
  config: ChartConfig;
  createdAt: string;
  updatedAt: string;
}

export const DEFAULT_CHART_COLORS = [
  '#5E6AD2',
  '#26B5CE',
  '#F2C94C',
  '#EB5757',
  '#6FCF97',
  '#BB6BD9',
  '#F2994A',
  '#56CCF2',
];

export const DEFAULT_CUSTOMIZATION: ChartCustomization = {
  title: '',
  colors: DEFAULT_CHART_COLORS,
  legendPosition: 'bottom',
  xAxisLabel: '',
  yAxisLabel: '',
  showGrid: true,
  showTooltip: true,
};

export const DEFAULT_FIELD_MAPPING: FieldMapping = {
  xAxis: null,
  yAxis: null,
  groupBy: null,
  color: null,
};
