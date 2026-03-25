import Papa from 'papaparse';
import type { Column, Row, Dataset } from '@/types';
import { detectColumnType, parseCellValue } from './type-detector';

export interface ParseResult {
  dataset: Dataset;
}

export interface ParseError {
  message: string;
  row?: number;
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

export function parseCSV(file: File): Promise<ParseResult> {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      complete(results) {
        try {
          if (!results.data || results.data.length === 0) {
            reject({ message: 'File is empty or contains no data rows.' } as ParseError);
            return;
          }

          const rawRows = results.data as Record<string, string>[];
          const headers = results.meta.fields || Object.keys(rawRows[0]);

          if (headers.length === 0) {
            reject({ message: 'No column headers found.' } as ParseError);
            return;
          }

          const keyMap = makeUniqueKeys(headers);

          // Detect column types using raw values
          const columns: Column[] = headers.map((header) => {
            const key = keyMap.get(header)!;
            const values = rawRows.map((row) => row[header]);
            const type = detectColumnType(values);
            return { key, name: header.trim(), type };
          });

          // Build rows with parsed values
          const rows: Row[] = rawRows.slice(0, 10000).map((rawRow, index) => {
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

          resolve({ dataset });
        } catch (err) {
          reject({
            message: err instanceof Error ? err.message : 'Failed to process CSV data.',
          } as ParseError);
        }
      },
      error(err) {
        reject({ message: err.message || 'Failed to parse CSV file.' } as ParseError);
      },
    });
  });
}
