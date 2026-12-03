const KNOWN_PRODI = ["TI", "TE", "TTL", "ELKAKEN", "TELTI"] as const;

const PRODI_LABEL: Record<string, string> = {
  TI: "TI",
  TE: "TE",
  TTL: "TTL",
  ELKAKEN: "Elkaken",
  TELTI: "Telti",
  KONSENTRASI: "P/W Konsentrasi",
};

/**
 * Menentukan kelompok mahasiswa dari kolom W/P, contoh: "W/TI" -> "TI".
 * Untuk "P/W Konsentrasi": kode MK berawalan "INF" dianggap bagian TI
 * (sesuai jadwal JTE). Selain itu masuk kelompok "KONSENTRASI".
 */
export function getProdiGroup(sifatProdi: string, kodeMk?: string): string {
  const part = sifatProdi.split("/")[1]?.trim().toUpperCase() ?? "";

  if ((KNOWN_PRODI as readonly string[]).includes(part)) {
    return part;
  }

  if (kodeMk && kodeMk.trim().toUpperCase().startsWith("INF")) {
    return "TI";
  }

  return "KONSENTRASI";
}

export function getProdiLabel(group: string): string {
  return PRODI_LABEL[group] ?? group;
}