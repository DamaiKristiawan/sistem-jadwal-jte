import { HARI_LIST, SKS_DURASI_MENIT } from "@/lib/constants";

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

/**
 * Returns the duration in minutes of a time slot [jamMulai, jamSelesai].
 */
export function getSlotDurationMinutes(
  jamMulai: string,
  jamSelesai: string
): number {
  const start = parseTimeToMinutes(jamMulai);
  const end = parseTimeToMinutes(jamSelesai);
  return Math.max(0, end - start);
}

/**
 * Returns the recommended duration in minutes based on course SKS (1 SKS = 50 min).
 */
export function getRecommendedDurationMinutes(sks: number): number {
  if (!Number.isFinite(sks) || sks <= 0) return 0;
  return Math.round(sks * SKS_DURASI_MENIT);
}

/**
 * Adds minutes to a HH:mm string and returns normalized HH:mm (clamped to 23:59).
 */
export function addMinutesToTime(time: string, minutesToAdd: number): string {
  const base = parseTimeToMinutes(time);
  const total = Math.min(23 * 60 + 59, Math.max(0, base + minutesToAdd));
  const hh = String(Math.floor(total / 60)).padStart(2, "0");
  const mm = String(total % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

/**
 * Formats a minute count cleanly, e.g., "100 menit (2 SKS)".
 */
export function formatDurationLabel(minutes: number): string {
  const maxSks = Math.floor(minutes / SKS_DURASI_MENIT);
  if (maxSks >= 1) {
    return `${minutes} menit (s.d. ${maxSks} SKS)`;
  }
  return `${minutes} menit`;
}
