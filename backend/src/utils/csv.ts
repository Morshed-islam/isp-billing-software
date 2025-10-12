import { Parser } from 'json2csv';

export function toCsv<T extends object>(rows: T[]): string {
  const parser = new Parser({ excelStrings: true });
  return parser.parse(rows);
}
