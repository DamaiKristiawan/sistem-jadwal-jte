export type ValidationResult<T> =
  | { success: true; data: T }
  | { success: false; message: string; errors: Record<string, string[]> };

export function validationError(
  errors: Record<string, string[]>,
  fallbackMessage = "Data input tidak valid"
): { success: false; message: string; errors: Record<string, string[]> } {
  const firstMsg = Object.values(errors).flat()[0];
  return {
    success: false,
    message: firstMsg || fallbackMessage,
    errors,
  };
}

export function asTrimmedString(val: unknown): string {
  return typeof val === "string" ? val.trim() : "";
}

export function asOptionalTrimmedString(val: unknown): string | null {
  if (typeof val !== "string") return null;
  const trimmed = val.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function asBoolean(val: unknown, defaultValue = false): boolean {
  if (typeof val === "boolean") return val;
  if (typeof val === "string") {
    const lower = val.trim().toLowerCase();
    if (lower === "true" || lower === "1" || lower === "on") return true;
    if (lower === "false" || lower === "0" || lower === "off") return false;
  }
  return defaultValue;
}
