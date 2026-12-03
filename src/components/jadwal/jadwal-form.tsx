"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Save } from "lucide-react";
import { createJadwalAction, updateJadwalAction } from "@/actions/jadwal";
import { CapacityAlert } from "@/components/jadwal/capacity-alert";
import { ConflictAlert } from "@/components/jadwal/conflict-alert";
import {
  DosenTeamFields,
  type DosenOption,
} from "@/components/jadwal/dosen-team-fields";
import { KelasJumlahFields } from "@/components/jadwal/kelas-jumlah-fields";
import { KelasMultiSelect } from "@/components/jadwal/kelas-multi-select";
import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useConflictCheck } from "@/hooks/use-conflict-check";
import { HARI_LIST } from "@/lib/constants";
import type { JadwalWithRelations } from "@/types";

interface JadwalFormProps {
  mode: "create" | "edit";
  initialData?: JadwalWithRelations | null;
  defaultValues?: {
    tahunAkademikId?: string;
    hari?: string;
    slotJamId?: string;
    ruanganId?: string;
  };
  tahunAkademikList: Array<{ id: string; nama: string; isActive: boolean }>;
  mataKuliahList: Array<{
    id: string;
    kode: string;
    nama: string;
    sks: number;
    semester: number;
    sifatProdi: string;
  }>;
  ruanganList: Array<{
    id: string;
    kode: string;
    nama: string;
    kapasitas: number;
  }>;
  slotJamList: Array<{
    id: string;
    hari: string;
    jamMulai: string;
    jamSelesai: string;
    label: string;
  }>;
  dosenList: DosenOption[];
}

export function JadwalForm({
  mode,
  initialData,
  defaultValues,
  tahunAkademikList,
  mataKuliahList,
  ruanganList,
  slotJamList,
  dosenList,
}: JadwalFormProps) {
  const router = useRouter();
  const { isChecking, hasConflict, conflicts, capacity, checkConflict } =
    useConflictCheck();

  const activeTA =
    tahunAkademikList.find((t) => t.isActive) ?? tahunAkademikList[0];

  const [tahunAkademikId, setTahunAkademikId] = React.useState(
    initialData?.tahunAkademikId ??
      defaultValues?.tahunAkademikId ??
      activeTA?.id ??
      ""
  );
  const [mataKuliahId, setMataKuliahId] = React.useState(
    initialData?.mataKuliahId ?? ""
  );
  const [hari, setHari] = React.useState(
    initialData?.slotJam.hari ?? defaultValues?.hari ?? HARI_LIST[0]
  );
  const [slotJamId, setSlotJamId] = React.useState(
    initialData?.slotJamId ?? defaultValues?.slotJamId ?? ""
  );
  const [ruanganId, setRuanganId] = React.useState(
    initialData?.ruanganId ?? defaultValues?.ruanganId ?? ""
  );
  const [pjId, setPjId] = React.useState(initialData?.pjId ?? "");
  const [pd1Id, setPd1Id] = React.useState(initialData?.pd1Id ?? "");
  const [pd2Id, setPd2Id] = React.useState(initialData?.pd2Id ?? "");
  const [pd3Id, setPd3Id] = React.useState(initialData?.pd3Id ?? "");
  const [kelas, setKelas] = React.useState<string[]>(
    initialData ? initialData.kelas.map((k) => k.kelas) : []
  );
  const [jumlah, setJumlah] = React.useState<Record<string, string>>(() =>
    initialData
      ? Object.fromEntries(
          initialData.kelas.map((k) => [
            k.kelas,
            k.jumlahMahasiswa > 0 ? String(k.jumlahMahasiswa) : "",
          ])
        )
      : {}
  );
  const [keterangan, setKeterangan] = React.useState(
    initialData?.keterangan ?? ""
  );
  const [isLocked, setIsLocked] = React.useState(
    initialData?.isLocked ?? false
  );

  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string[]>>(
    {}
  );

  const jumlahPayload = React.useMemo(() => {
    const result: Record<string, number> = {};
    for (const k of kelas) {
      const n = parseInt(jumlah[k] ?? "", 10);
      result[k] = Number.isFinite(n) && n > 0 ? n : 0;
    }
    return result;
  }, [kelas, jumlah]);

  const filteredSlots = React.useMemo(
    () => slotJamList.filter((s) => s.hari === hari),
    [slotJamList, hari]
  );

  function handleHariChange(nextHari: string) {
    setHari(nextHari);
    const matchesCurrent = slotJamList.some(
      (s) => s.id === slotJamId && s.hari === nextHari
    );
    if (!matchesCurrent) {
      setSlotJamId("");
    }
  }

  function handleJumlahChange(kelasKode: string, value: string) {
    setJumlah((prev) => ({ ...prev, [kelasKode]: value }));
  }

  React.useEffect(() => {
    const timer = setTimeout(() => {
      void checkConflict({
        tahunAkademikId: tahunAkademikId || undefined,
        mataKuliahId: mataKuliahId || undefined,
        ruanganId: ruanganId || undefined,
        slotJamId: slotJamId || undefined,
        pjId: pjId || undefined,
        pd1Id: pd1Id || null,
        pd2Id: pd2Id || null,
        pd3Id: pd3Id || null,
        kelas,
        jumlahMahasiswa: jumlahPayload,
        excludeJadwalId: mode === "edit" ? initialData?.id : undefined,
      });
    }, 150);

    return () => clearTimeout(timer);
  }, [
    tahunAkademikId,
    mataKuliahId,
    ruanganId,
    slotJamId,
    pjId,
    pd1Id,
    pd2Id,
    pd3Id,
    kelas,
    jumlahPayload,
    mode,
    initialData?.id,
    checkConflict,
  ]);

  const wasLockedOriginally = mode === "edit" && Boolean(initialData?.isLocked);
  const blockedByLock = wasLockedOriginally && isLocked;
  const capacityExceeded = Boolean(capacity?.exceeded);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (hasConflict || isChecking || capacityExceeded) return;

    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    const payload = {
      tahunAkademikId,
      mataKuliahId,
      ruanganId,
      slotJamId,
      pjId,
      pd1Id: pd1Id || null,
      pd2Id: pd2Id || null,
      pd3Id: pd3Id || null,
      kelas,
      jumlahMahasiswa: jumlahPayload,
      isLocked,
      keterangan,
    };

    try {
      const res =
        mode === "edit" && initialData
          ? await updateJadwalAction(initialData.id, payload)
          : await createJadwalAction(payload);

      if (!res.ok) {
        setFormError(res.message);
        if (res.errors) setFieldErrors(res.errors);
        return;
      }

      router.push("/admin/jadwal");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  const readyToCheck = Boolean(
    slotJamId && (ruanganId || pjId || (mataKuliahId && kelas.length > 0))
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {wasLockedOriginally ? (
        <Alert variant="warning" title="Jadwal Sedang Dikunci">
          Jadwal ini berstatus terkunci. Hapus centang{" "}
          <strong>Kunci Jadwal</strong> di bawah terlebih dahulu jika ingin
          menyimpan perubahan.
        </Alert>
      ) : null}

      {formError ? (
        <Alert variant="error" title="Gagal Menyimpan Jadwal">
          {formError}
        </Alert>
      ) : null}

      <ConflictAlert
        isChecking={isChecking}
        hasConflict={hasConflict}
        conflicts={conflicts}
        readyToCheck={readyToCheck}
      />

      <CapacityAlert capacity={capacity} />

      <div className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Select
            label="Tahun Akademik"
            required
            value={tahunAkademikId}
            onChange={(e) => setTahunAkademikId(e.target.value)}
            placeholder="Pilih Tahun Akademik"
            options={tahunAkademikList.map((ta) => ({
              value: ta.id,
              label: ta.isActive ? `${ta.nama} (Aktif)` : ta.nama,
            }))}
            error={fieldErrors.tahunAkademikId?.[0]}
          />

          <Select
            label="Mata Kuliah"
            required
            value={mataKuliahId}
            onChange={(e) => setMataKuliahId(e.target.value)}
            placeholder="Pilih Mata Kuliah"
            options={mataKuliahList.map((mk) => ({
              value: mk.id,
              label: `${mk.kode} - ${mk.nama} (${mk.sks} SKS, Smt ${mk.semester}, ${mk.sifatProdi})`,
            }))}
            error={fieldErrors.mataKuliahId?.[0]}
          />
        </div>

        <KelasMultiSelect
          value={kelas}
          onChange={setKelas}
          error={fieldErrors.kelas?.[0]}
        />

        <KelasJumlahFields
          kelas={kelas}
          value={jumlah}
          onChange={handleJumlahChange}
          error={fieldErrors.jumlahMahasiswa?.[0]}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Select
            label="Hari"
            required
            value={hari}
            onChange={(e) => handleHariChange(e.target.value)}
            options={HARI_LIST.map((h) => ({ value: h, label: h }))}
          />

          <Select
            label="Slot Jam"
            required
            value={slotJamId}
            onChange={(e) => setSlotJamId(e.target.value)}
            placeholder={
              filteredSlots.length > 0
                ? "Pilih Slot Jam"
                : "Tidak ada slot pada hari ini"
            }
            options={filteredSlots.map((slot) => ({
              value: slot.id,
              label: `${slot.label} (${slot.jamMulai} - ${slot.jamSelesai})`,
            }))}
            error={fieldErrors.slotJamId?.[0]}
          />

          <Select
            label="Ruangan"
            required
            value={ruanganId}
            onChange={(e) => setRuanganId(e.target.value)}
            placeholder="Pilih Ruangan"
            options={ruanganList.map((r) => ({
              value: r.id,
              label: `${r.kode} - ${r.nama} (${r.kapasitas} kursi)`,
            }))}
            error={fieldErrors.ruanganId?.[0]}
          />
        </div>

        <DosenTeamFields
          dosenList={dosenList}
          pjId={pjId}
          pd1Id={pd1Id}
          pd2Id={pd2Id}
          pd3Id={pd3Id}
          onChange={(field, val) => {
            if (field === "pjId") setPjId(val);
            if (field === "pd1Id") setPd1Id(val);
            if (field === "pd2Id") setPd2Id(val);
            if (field === "pd3Id") setPd3Id(val);
          }}
          error={fieldErrors.pjId?.[0]}
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            label="Keterangan (Opsional)"
            placeholder="Contoh: Kelas gabungan angkatan atau catatan praktikum"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
          />

          <div className="flex items-end pb-1">
            <label className="flex w-full cursor-pointer items-center gap-3 rounded-lg border border-blue-200/80 bg-blue-50/50 px-4 py-2.5 text-sm transition-colors hover:bg-blue-50">
              <input
                type="checkbox"
                checked={isLocked}
                onChange={(e) => setIsLocked(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-blue-700"
              />
              <span className="flex items-center gap-1.5 font-medium text-blue-950">
                <Lock className="h-3.5 w-3.5 text-blue-700" />
                Kunci Jadwal (Lindungi dari perubahan/penghapusan)
              </span>
            </label>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link href="/admin/jadwal" className={buttonClasses("outline", "md")}>
          Batal
        </Link>
        <Button
          type="submit"
          variant="primary"
          size="md"
          loading={submitting}
          disabled={hasConflict || isChecking || blockedByLock || capacityExceeded}
        >
          <Save className="h-4 w-4" />
          {mode === "edit" ? "Simpan Perubahan" : "Simpan Jadwal"}
        </Button>
      </div>
    </form>
  );
}