import * as XLSX from 'xlsx';
import type { Column, Row, Dataset } from '@/types';
import { detectColumnType, parseCellValue } from './type-detector';

export interface ParseError {
  message: string;
}

function generateId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function sanitizeKey(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '') || 'column';
}

function makeUniqueKeys(headers: string[]): Map<string, string> {
  const keyMap = new Map<string, string>();
  const usedKeys = new Set<string>();

  for (const header of headers) {
    let key = sanitizeKey(header);
    if (usedKeys.has(key)) {
      let i = 2;
      while (usedKeys.has(`${key}_${i}`)) i++;
      key = `${key}_${i}`;
    }
    usedKeys.add(key);
    keyMap.set(header, key);
  }

  return keyMap;
}

export async function parseXLSX(file: File): Promise<{ dataset: Dataset }> {
  const buffer = await file.arrayBuffer();
  let workbook: XLSX.WorkBook;

  try {
    workbook = XLSX.read(buffer, { type: 'array' });
  } catch {
    throw { message: 'Failed to read XLSX file. The file may be corrupted.' } as ParseError;
  }

  const sheetName = workbook.SheetNames[0];
  if (!sheetName) {
    throw { message: 'XLSX file contains no sheets.' } as ParseError;
  }

  const sheet = workbook.Sheets[sheetName];
  const rawData: Record<string, unknown>[] = XLSX.utils.sheet_to_json(sheet, {
    defval: '',
    raw: false,
  });

  if (rawData.length === 0) {
    throw { message: 'Sheet is empty or contains no data rows.' } as ParseError;
  }

  const headers = Object.keys(rawData[0]);
  if (headers.length === 0) {
    throw { message: 'No column headers found.' } as ParseError;
  }

  const keyMap = makeUniqueKeys(headers);

  // Detect column types
  const columns: Column[] = headers.map((header) => {
    const key = keyMap.get(header)!;
    const values = rawData.map((row) => row[header] as string);
    const type = detectColumnType(values);
    return { key, name: header.trim(), type };
  });

  // Build rows
  const rows: Row[] = rawData.slice(0, 10000).map((rawRow, index) => {
    const row: Row = { _id: `row_${index}` };
    for (const header of headers) {
      const col = columns.find((c) => c.name === header.trim());
      if (col) {
        row[col.key] = parseCellValue(rawRow[header], col.type);
      }
    }
    return row;
  });

  const now = new Date().toISOString();
  const name = file.name.replace(/\.(csv|xlsx?)$/i, '');

  const dataset: Dataset = {
    id: generateId(),
    name,
    fileName: file.name,
    columns,
    rows,
    rowCount: rows.length,
    createdAt: now,
    updatedAt: now,
  };

  return { dataset };
}
