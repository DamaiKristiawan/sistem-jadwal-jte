import {
  asTrimmedString,
  validationError,
  type ValidationResult,
} from "@/lib/validations/common";

export interface LoginInput {
  email: string;
  password: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLoginInput(raw: unknown): ValidationResult<LoginInput> {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const email = asTrimmedString(obj.email).toLowerCase();
  const password = typeof obj.password === "string" ? obj.password : "";

  const errors: Record<string, string[]> = {};

  if (!email || !EMAIL_REGEX.test(email)) {
    errors.email = ["Format email tidak valid."];
  }
  if (!password) {
    errors.password = ["Kolom kata sandi wajib diisi."];
  }

  if (Object.keys(errors).length > 0) {
    return validationError(errors);
  }

  return { success: true, data: { email, password } };
}
