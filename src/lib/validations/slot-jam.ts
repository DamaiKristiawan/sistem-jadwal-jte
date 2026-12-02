import { HARI_LIST } from "@/lib/constants";
import {
  formatTimeLabel,
  isValidTimeString,
  normalizeTimeString,
  parseTimeToMinutes,
} from "@/lib/time";
import {
  asTrimmedString,
  validationError,
  type ValidationResult,
} from "@/lib/validations/common";

export interface SlotJamInput {
  hari: string;
  jamMulai: string;
  jamSelesai: string;
  label: string;
}

export function validateSlotJamInput(raw: unknown): ValidationResult<SlotJamInput> {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const hari = asTrimmedString(obj.hari);
  const jamMulaiRaw = asTrimmedString(obj.jamMulai);
  const jamSelesaiRaw = asTrimmedString(obj.jamSelesai);
  const labelRaw = asTrimmedString(obj.label);

  const errors: Record<string, string[]> = {};

  if (!hari || !(HARI_LIST as readonly string[]).includes(hari)) {
    errors.hari = [`Hari harus salah satu dari: ${HARI_LIST.join(", ")}`];
  }

  if (!isValidTimeString(jamMulaiRaw)) {
    errors.jamMulai = ["Jam mulai harus berformat HH:mm (contoh: 07:30)"];
  }
  if (!isValidTimeString(jamSelesaiRaw)) {
    errors.jamSelesai = ["Jam selesai harus berformat HH:mm (contoh: 09:10)"];
  }

  if (!errors.jamMulai && !errors.jamSelesai) {
    if (parseTimeToMinutes(jamMulaiRaw) >= parseTimeToMinutes(jamSelesaiRaw)) {
      errors.jamSelesai = ["Jam selesai harus lebih besar dari jam mulai"];
    }
  }

  if (Object.keys(errors).length > 0) {
    return validationError(errors);
  }

  const jamMulai = normalizeTimeString(jamMulaiRaw);
  const jamSelesai = normalizeTimeString(jamSelesaiRaw);
  const label = labelRaw || formatTimeLabel(jamMulai, jamSelesai);

  return {
    success: true,
    data: { hari, jamMulai, jamSelesai, label },
  };
}
