import type { UserRole } from "@/types";
import {
  asOptionalTrimmedString,
  asTrimmedString,
  validationError,
  type ValidationResult,
} from "@/lib/validations/common";

export interface CreatePenggunaInput {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}

export interface UpdatePenggunaInput {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateCreatePenggunaInput(
  raw: unknown
): ValidationResult<CreatePenggunaInput> {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const name = asTrimmedString(obj.name);
  const email = asTrimmedString(obj.email).toLowerCase();
  const password = typeof obj.password === "string" ? obj.password : "";
  const roleRaw = asTrimmedString(obj.role || "ADMIN").toUpperCase();

  const errors: Record<string, string[]> = {};

  if (!name) errors.name = ["Kolom nama wajib diisi."];
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = ["Format email tidak valid."];
  }
  if (password.length < 6) {
    errors.password = ["Kata sandi minimal 6 karakter."];
  }
  if (roleRaw !== "ADMIN" && roleRaw !== "KAJUR") {
    errors.role = ["Peran akun harus ADMIN atau KAJUR."];
  }

  if (Object.keys(errors).length > 0) {
    return validationError(errors);
  }

  return {
    success: true,
    data: { name, email, password, role: roleRaw as UserRole },
  };
}

export function validateUpdatePenggunaInput(
  raw: unknown
): ValidationResult<UpdatePenggunaInput> {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const name = asTrimmedString(obj.name);
  const email = asTrimmedString(obj.email).toLowerCase();
  const password = asOptionalTrimmedString(obj.password) ?? undefined;
  const roleRaw = asTrimmedString(obj.role || "ADMIN").toUpperCase();

  const errors: Record<string, string[]> = {};

  if (!name) errors.name = ["Kolom nama wajib diisi."];
  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = ["Format email tidak valid."];
  }
  if (password !== undefined && password.length < 6) {
    errors.password = ["Kata sandi minimal 6 karakter jika diubah."];
  }
  if (roleRaw !== "ADMIN" && roleRaw !== "KAJUR") {
    errors.role = ["Peran akun harus ADMIN atau KAJUR."];
  }

  if (Object.keys(errors).length > 0) {
    return validationError(errors);
  }

  return {
    success: true,
    data: { name, email, password, role: roleRaw as UserRole },
  };
}
