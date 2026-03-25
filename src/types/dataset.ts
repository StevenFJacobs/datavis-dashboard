export type ColumnType = 'number' | 'string' | 'date' | 'currency';

export interface Column {
  /** Unique key for the column (derived from header name) */
  key: string;
  /** Display name of the column */
  name: string;
  /** Auto-detected data type */
  type: ColumnType;
}

export type CellValue = string | number | boolean | null;

export interface Row {
  /** Auto-generated row identifier */
  _id: string;
  /** Dynamic column key -> value mapping */
  [columnKey: string]: CellValue;
}

export interface Dataset {
  id: string;
  name: string;
  /** Original filename that was uploaded */
  fileName: string;
  columns: Column[];
  rows: Row[];
  rowCount: number;
  createdAt: string;
  updatedAt: string;
}
