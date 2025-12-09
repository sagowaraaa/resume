// tests/service/helpers/ftlExcel.ts
import path from 'path';
import * as XLSX from 'xlsx';

export interface FtlTariffRow {
  from: string;        // "Откуда"
  to: string;          // "Куда"
  body: string;        // "Кузов" (Тент, Реф и т.п.)
  capacityTons: number; // 1.5, 3, 5, 10, 20
  price: number;       // цена из файла
}

// Абсолютный путь к clever-logistics.xlsx от корня проекта
export const CLEVER_XLSX_PATH = path.resolve(
  process.cwd(),              // C:\Users\Azat\ot.do\otdo-web-e2e
  'tests',
  'service',
  'data',
  'clever-logistics.xlsx',
);

// соответствие колонок грузоподъёмности
const CAPACITY_COLUMNS: { header: string; capacity: number }[] = [
  { header: 'до 1,5 тонн', capacity: 1.5 },
  { header: 'до 3 тонн', capacity: 3 },
  { header: 'до 5 тонн', capacity: 5 },
  { header: 'до 10 тонн', capacity: 10 },
  { header: 'до 20 тонн', capacity: 20 },
];

export function loadFtlTariffs(
  xlsxPath: string = CLEVER_XLSX_PATH,
): FtlTariffRow[] {
  const workbook = XLSX.readFile(xlsxPath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  const rows = XLSX.utils.sheet_to_json<any>(sheet, { defval: null });

  const result: FtlTariffRow[] = [];

  for (const row of rows) {
    const from = String(row['Откуда'] ?? '').trim();
    const to = String(row['Куда'] ?? '').trim();
    const body = String(row['Кузов'] ?? '').trim();

    if (!from || !to || !body) continue;

    for (const { header, capacity } of CAPACITY_COLUMNS) {
      let rawPrice = row[header];

      if (rawPrice === null || rawPrice === undefined) continue;
      if (typeof rawPrice === 'string' && rawPrice.trim() === '—') continue;

      if (typeof rawPrice === 'string') {
        // убираем пробелы "61 600"
        rawPrice = rawPrice.replace(/\s+/g, '');
      }

      const priceNumber = Number(rawPrice);
      if (!Number.isFinite(priceNumber)) continue;

      result.push({
        from,
        to,
        body,
        capacityTons: capacity,
        price: priceNumber,
      });
    }
  }

  return result;
}

export function mapBodyToApi(body: string): string {
  const normalized = body.trim().toLowerCase();

  if (normalized.includes('тент')) return 'tent';
  if (normalized.includes('реф')) return 'refrigerated';
  if (normalized.includes('изотерм')) return 'isotherm';
  if (normalized.includes('борт')) return 'board';

  throw new Error(`Неизвестный тип кузова из Excel: "${body}"`);
}

export function mapCapacityToSize(capacityTons: number): string {
  if (capacityTons <= 1.5) return 'sm';
  if (capacityTons <= 5) return 'md';
  if (capacityTons <= 10) return 'lg';
  if (capacityTons <= 20) return 'xl';

  throw new Error(`Неизвестная грузоподъёмность: ${capacityTons}`);
}

/**
 * Детерминированный рандом, одинаковый во всех процессах.
 * Сид можно переопределить через переменную окружения FTL_EXCEL_SEED.
 */
const FTL_RANDOM_SEED = Number(process.env.FTL_EXCEL_SEED ?? '123456');

function createSeededRng(seed: number) {
  let value = (seed || 1) % 2147483647;
  if (value <= 0) value += 2147483646;

  return () => {
    value = (value * 16807) % 2147483647;
    // число в диапазоне [0, 1)
    return (value - 1) / 2147483646;
  };
}

const rng = createSeededRng(FTL_RANDOM_SEED);

/**
 * Берём count случайных строк из массива, но с детерминированным сидом.
 * Для одного и того же сида порядок будет одинаковый и в раннере, и в воркере.
 */
export function sampleTariffs<T>(rows: T[], count: number): T[] {
  if (rows.length <= count) return [...rows];

  const copy = [...rows];

  for (let i = copy.length - 1; i > 0; i--) {
    const r = rng();
    const j = Math.floor(r * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy.slice(0, count);
}
