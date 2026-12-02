import { HARI_LIST } from "@/lib/constants";

export const HARI_ORDER: Record<string, number> = {
  Senin: 1,
  Selasa: 2,
  Rabu: 3,
  Kamis: 4,
  Jumat: 5,
  Sabtu: 6,
  Minggu: 7,
};

const TIME_PATTERN = /^([01]\d|2[0-3])[:.]([0-5]\d)$/;

/**
 * Validates whether a time string uses HH:mm or HH.mm format (00:00 - 23:59).
 */
export function isValidTimeString(time: string): boolean {
  return TIME_PATTERN.test(time.trim());
}

/**
 * Normalizes a valid time string into "HH:mm".
 */
export function normalizeTimeString(time: string): string {
  const match = TIME_PATTERN.exec(time.trim());
  if (!match) {
    throw new Error(`Format waktu tidak valid: ${time}`);
  }
  return `${match[1]}:${match[2]}`;
}

/**
 * Converts a time string ("HH:mm" or "HH.mm") to total minutes from midnight.
 */
export function parseTimeToMinutes(time: string): number {
  const match = TIME_PATTERN.exec(time.trim());
  if (!match) {
    throw new Error(`Format waktu tidak valid: ${time}`);
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours * 60 + minutes;
}

/**
 * Checks strict half-open interval overlap: StartA < EndB && EndA > StartB.
 */
export function isTimeOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  const aStart = parseTimeToMinutes(startA);
  const aEnd = parseTimeToMinutes(endA);
  const bStart = parseTimeToMinutes(startB);
  const bEnd = parseTimeToMinutes(endB);
  return aStart < bEnd && aEnd > bStart;
}

/**
 * Formats a time range for display, e.g. "07.30-09.10".
 */
export function formatTimeLabel(jamMulai: string, jamSelesai: string): string {
  const start = normalizeTimeString(jamMulai).replace(":", ".");
  const end = normalizeTimeString(jamSelesai).replace(":", ".");
  return `${start}-${end}`;
}

/**
 * Returns the Indonesian day name (Senin - Sabtu, or Minggu) in Asia/Jakarta timezone.
 */
export function getIndonesianDayName(date: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Jakarta",
    weekday: "short",
  });
  const shortDay = formatter.format(date);
  const dayMap: Record<string, string> = {
    Mon: "Senin",
    Tue: "Selasa",
    Wed: "Rabu",
    Thu: "Kamis",
    Fri: "Jumat",
    Sat: "Sabtu",
    Sun: "Minggu",
  };
  return dayMap[shortDay] ?? HARI_LIST[0];
}
