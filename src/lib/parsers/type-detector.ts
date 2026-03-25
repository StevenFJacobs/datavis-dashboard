import type { ColumnType, CellValue } from '@/types';

const CURRENCY_REGEX = /^[$\u00A3\u20AC\u00A5][\s]?[\d,]+\.?\d*$|^[\d,]+\.?\d*[\s]?[$\u00A3\u20AC\u00A5]$/;
const NUMBER_REGEX = /^-?[\d,]+\.?\d*$/;
const DATE_PATTERNS = [
  /^\d{4}-\d{2}-\d{2}$/,                       // 2024-01-15
  /^\d{1,2}\/\d{1,2}\/\d{2,4}$/,               // 1/15/2024 or 01/15/24
  /^\d{1,2}-\d{1,2}-\d{2,4}$/,                 // 01-15-2024
  /^\d{4}\/\d{2}\/\d{2}$/,                     // 2024/01/15
  /^\w{3,9}\s+\d{1,2},?\s+\d{4}$/,             // January 15, 2024
  /^\d{1,2}\s+\w{3,9}\s+\d{4}$/,               // 15 January 2024
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/,     // ISO 8601
];

function looksLikeCurrency(value: string): boolean {
  return CURRENCY_REGEX.test(value.trim());
}

function looksLikeNumber(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed === '') return false;
  return NUMBER_REGEX.test(trimmed);
}

function looksLikeDate(value: string): boolean {
  const trimmed = value.trim();
  if (trimmed === '') return false;
  for (const pattern of DATE_PATTERNS) {
    if (pattern.test(trimmed)) return true;
  }
  // Fallback: try Date.parse for other formats
  if (trimmed.length >= 6 && trimmed.length <= 30) {
    const parsed = Date.parse(trimmed);
    if (!isNaN(parsed)) {
      // Ensure it's not just a plain number being interpreted as a date
      if (!/^\d+$/.test(trimmed)) return true;
    }
  }
  return false;
}

/**
 * Detect the column type from a sample of string values.
 * Uses majority voting: if more than 60% of non-empty values match a type, that wins.
 */
export function detectColumnType(values: CellValue[]): ColumnType {
  const stringValues = values
    .filter((v): v is string | number => v != null && v !== '')
    .map(String);

  if (stringValues.length === 0) return 'string';

  // Sample up to 100 values for performance
  const sample = stringValues.length > 100
    ? stringValues.filter((_, i) => i % Math.ceil(stringValues.length / 100) === 0).slice(0, 100)
    : stringValues;

  let currencyCount = 0;
  let numberCount = 0;
  let dateCount = 0;

  for (const val of sample) {
    if (looksLikeCurrency(val)) {
      currencyCount++;
    } else if (looksLikeNumber(val)) {
      numberCount++;
    } else if (looksLikeDate(val)) {
      dateCount++;
    }
  }

  const threshold = sample.length * 0.6;

  // Check currency first (more specific than number)
  if (currencyCount >= threshold) return 'currency';
  if (numberCount >= threshold) return 'number';
  if (dateCount >= threshold) return 'date';

  // If combined numeric types (currency + number) exceed threshold
  if (currencyCount + numberCount >= threshold) {
    return currencyCount > numberCount ? 'currency' : 'number';
  }

  return 'string';
}

/**
 * Parse a raw cell value into the appropriate JS type based on detected column type.
 */
export function parseCellValue(raw: unknown, type: ColumnType): CellValue {
  if (raw == null || raw === '') return null;

  const str = String(raw).trim();

  switch (type) {
    case 'number': {
      const cleaned = str.replace(/,/g, '');
      const num = Number(cleaned);
      return isNaN(num) ? str : num;
    }
    case 'currency': {
      const cleaned = str.replace(/[$\u00A3\u20AC\u00A5,\s]/g, '');
      const num = Number(cleaned);
      return isNaN(num) ? str : num;
    }
    case 'date':
      return str;
    default:
      return str;
  }
}
