"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Building2,
  Clock,
  Lock,
  Save,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { createJadwalAction, updateJadwalAction } from "@/actions/jadwal";
import { CapacityAlert } from "@/components/jadwal/capacity-alert";
import { ConflictAlert } from "@/components/jadwal/conflict-alert";
import {
  DosenTeamFields,
  type DosenOption,
} from "@/components/jadwal/dosen-team-fields";
import { DurationAlert } from "@/components/jadwal/duration-alert";
import { KelasJumlahFields } from "@/components/jadwal/kelas-jumlah-fields";
import { KelasMultiSelect } from "@/components/jadwal/kelas-multi-select";
import { RoomRecommendationPanel } from "@/components/jadwal/room-recommendation-panel";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useConflictCheck } from "@/hooks/use-conflict-check";
import { HARI_LIST, SKS_DURASI_MENIT } from "@/lib/constants";
import {
  addMinutesToTime,
  getRecommendedDurationMinutes,
  getSlotDurationMinutes,
  isValidTimeString,
} from "@/lib/time";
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
    jumlahPeserta: number;
  }>;
  ruanganList: Array<{
    id: string;
    kode: string;
    nama: string;
    lokasi: string;
    jenis: string;
    lantai: number;
    aksesLansia: boolean;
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

function SectionHeading({
  step,
  title,
  subtitle,
  icon: Icon,
}: {
  step: number;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-slate-100 pb-3.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-900 text-xs font-bold text-white shadow-xs">
        {step}
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="flex items-center gap-2 text-sm font-bold text-blue-950">
          <Icon className="h-4 w-4 text-blue-700" />
          {title}
        </h2>
        <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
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
  const {
    isChecking,
    hasConflict,
    conflicts,
    capacity,
    duration,
    checkConflict,
  } = useConflictCheck();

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

  // Mode waktu: "preset" = pilih dari SlotJam, "sks" = atur jam mulai + durasi SKS otomatis
  const [timeMode, setTimeMode] = React.useState<"preset" | "sks">("preset");
  const [slotJamId, setSlotJamId] = React.useState(
    initialData?.slotJamId ?? defaultValues?.slotJamId ?? ""
  );
  const [sksFilter, setSksFilter] = React.useState<number | "ALL">("ALL");
  const [customJamMulai, setCustomJamMulai] = React.useState(
    initialData?.slotJam.jamMulai ?? "07:30"
  );
  const [customSksDuration, setCustomSksDuration] = React.useState<number>(
    initialData?.mataKuliah.sks ?? 2
  );
  const [customJamSelesai, setCustomJamSelesai] = React.useState(
    initialData?.slotJam.jamSelesai ?? "09:10"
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

  const totalPesertaInput = React.useMemo(
    () => Object.values(jumlahPayload).reduce((sum, n) => sum + n, 0),
    [jumlahPayload]
  );

  const selectedMk = React.useMemo(
    () => mataKuliahList.find((mk) => mk.id === mataKuliahId) ?? null,
    [mataKuliahList, mataKuliahId]
  );

  const effectiveTotalPeserta =
    totalPesertaInput > 0 ? totalPesertaInput : selectedMk?.jumlahPeserta ?? 0;

  // Sinkronkan durasi SKS kustom saat mata kuliah berubah
  function handleMataKuliahChange(nextMkId: string) {
    setMataKuliahId(nextMkId);
    const nextMk = mataKuliahList.find((m) => m.id === nextMkId);
    if (nextMk) {
      setCustomSksDuration(nextMk.sks);
      if (isValidTimeString(customJamMulai)) {
        setCustomJamSelesai(
          addMinutesToTime(
            customJamMulai,
            getRecommendedDurationMinutes(nextMk.sks)
          )
        );
      }
    }
  }

  function applySksDurationPreset(sksCount: number) {
    setCustomSksDuration(sksCount);
    if (isValidTimeString(customJamMulai)) {
      setCustomJamSelesai(
        addMinutesToTime(customJamMulai, sksCount * SKS_DURASI_MENIT)
      );
    }
  }

  function handleCustomStartChange(nextStart: string) {
    setCustomJamMulai(nextStart);
    if (isValidTimeString(nextStart)) {
      setCustomJamSelesai(
        addMinutesToTime(nextStart, customSksDuration * SKS_DURASI_MENIT)
      );
    }
  }

  const filteredSlots = React.useMemo(() => {
    const byDay = slotJamList.filter((s) => s.hari === hari);
    if (sksFilter === "ALL") return byDay;
    const minNeeded = sksFilter * SKS_DURASI_MENIT;
    const exactOrEnough = byDay.filter(
      (s) => getSlotDurationMinutes(s.jamMulai, s.jamSelesai) === minNeeded
    );
    return exactOrEnough.length > 0
      ? exactOrEnough
      : byDay.filter(
          (s) => getSlotDurationMinutes(s.jamMulai, s.jamSelesai) >= minNeeded
        );
  }, [slotJamList, hari, sksFilter]);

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
        slotJamId: timeMode === "preset" ? slotJamId || undefined : undefined,
        customHari: timeMode === "sks" ? hari : undefined,
        customJamMulai: timeMode === "sks" ? customJamMulai : undefined,
        customJamSelesai: timeMode === "sks" ? customJamSelesai : undefined,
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
    timeMode,
    slotJamId,
    hari,
    customJamMulai,
    customJamSelesai,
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
      slotJamId: timeMode === "preset" ? slotJamId : "",
      ...(timeMode === "sks"
        ? {
            customHari: hari,
            customJamMulai,
            customJamSelesai,
          }
        : {}),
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

  const hasTimeSelected =
    timeMode === "preset"
      ? Boolean(slotJamId)
      : Boolean(
          hari &&
            isValidTimeString(customJamMulai) &&
            isValidTimeString(customJamSelesai)
        );

  const readyToCheck = Boolean(
    hasTimeSelected && (ruanganId || pjId || (mataKuliahId && kelas.length > 0))
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {wasLockedOriginally ? (
        <Alert variant="warning" title="Jadwal Sedang Dikunci">
          Jadwal ini berstatus terkunci. Hapus centang{" "}
          <strong>Kunci Jadwal</strong> di bagian bawah terlebih dahulu jika
          ingin menyimpan perubahan.
        </Alert>
      ) : null}

      {formError ? (
        <Alert variant="error" title="Gagal Menyimpan Jadwal">
          {formError}
        </Alert>
      ) : null}

      <div className="space-y-3">
        <ConflictAlert
          isChecking={isChecking}
          hasConflict={hasConflict}
          conflicts={conflicts}
          readyToCheck={readyToCheck}
        />
        <CapacityAlert capacity={capacity} />
        <DurationAlert duration={duration} />
      </div>

      {/* Bagian 1: Mata Kuliah & Kelas */}
      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <SectionHeading
          step={1}
          icon={BookOpen}
          title="Mata Kuliah & Peserta Kelas"
          subtitle="Pilih tahun akademik, mata kuliah, serta kelas dan jumlah peserta."
        />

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
            onChange={(e) => handleMataKuliahChange(e.target.value)}
            placeholder="Pilih Mata Kuliah"
            options={mataKuliahList.map((mk) => ({
              value: mk.id,
              label: `${mk.kode} - ${mk.nama} (${mk.sks} SKS / ${
                mk.sks * SKS_DURASI_MENIT
              } mnt, Smt ${mk.semester}, ${mk.sifatProdi})`,
            }))}
            error={fieldErrors.mataKuliahId?.[0]}
          />
        </div>

        {selectedMk ? (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/50 px-3.5 py-2.5 text-xs text-blue-950">
            <Badge variant="dark">{selectedMk.sks} SKS</Badge>
            <span>
              Kebutuhan durasi ideal:{" "}
              <strong>{selectedMk.sks * SKS_DURASI_MENIT} menit</strong>
            </span>
            <span className="text-slate-300">&bull;</span>
            <span>
              Estimasi peserta MK:{" "}
              <strong>{selectedMk.jumlahPeserta} mahasiswa</strong>
            </span>
            <span className="text-slate-300">&bull;</span>
            <span>
              Semester <strong>{selectedMk.semester}</strong> (
              {selectedMk.sifatProdi})
            </span>
          </div>
        ) : null}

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
      </section>

      {/* Bagian 2: Hari & Pengaturan Jam Berdasarkan SKS */}
      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-3.5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-900 text-xs font-bold text-white shadow-xs">
              2
            </span>
            <div>
              <h2 className="flex items-center gap-2 text-sm font-bold text-blue-950">
                <Clock className="h-4 w-4 text-blue-700" />
                Hari &amp; Waktu Perkuliahan (Penyesuaian SKS)
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                1 SKS = 50 mnt &bull; 2 SKS = 100 mnt &bull; 3 SKS = 150 mnt
                &bull; 4 SKS = 200 mnt
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setTimeMode("preset")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 transition ${
                timeMode === "preset"
                  ? "bg-white text-blue-950 shadow-xs"
                  : "text-slate-600 hover:text-blue-900"
              }`}
            >
              Pilih Slot Tersedia
            </button>
            <button
              type="button"
              onClick={() => setTimeMode("sks")}
              className={`cursor-pointer rounded-lg px-3 py-1.5 transition ${
                timeMode === "sks"
                  ? "bg-white text-blue-950 shadow-xs"
                  : "text-slate-600 hover:text-blue-900"
              }`}
            >
              Sesuaikan Jam SKS
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Select
            label="Hari Perkuliahan"
            required
            value={hari}
            onChange={(e) => handleHariChange(e.target.value)}
            options={HARI_LIST.map((h) => ({ value: h, label: h }))}
          />

          {timeMode === "preset" ? (
            <div className="space-y-2 md:col-span-2">
              <Select
                label="Slot Jam Tersedia"
                required
                value={slotJamId}
                onChange={(e) => setSlotJamId(e.target.value)}
                placeholder={
                  filteredSlots.length > 0
                    ? "Pilih Slot Jam"
                    : "Tidak ada slot yang cocok"
                }
                options={filteredSlots.map((slot) => {
                  const mins = getSlotDurationMinutes(
                    slot.jamMulai,
                    slot.jamSelesai
                  );
                  const sksFit =
                    selectedMk && mins === selectedMk.sks * SKS_DURASI_MENIT
                      ? ` • ✓ Pas ${selectedMk.sks} SKS`
                      : "";
                  return {
                    value: slot.id,
                    label: `${slot.label} (${mins} menit${sksFit})`,
                  };
                })}
                error={fieldErrors.slotJamId?.[0]}
              />

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-slate-500">
                  Filter durasi SKS:
                </span>
                {(["ALL", 1, 2, 3, 4] as const).map((opt) => (
                  <button
                    key={String(opt)}
                    type="button"
                    onClick={() => setSksFilter(opt)}
                    className={`cursor-pointer rounded-md border px-2 py-0.5 text-[11px] font-semibold transition ${
                      sksFilter === opt
                        ? "border-blue-700 bg-blue-700 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                    }`}
                  >
                    {opt === "ALL"
                      ? "Semua"
                      : `${opt} SKS (${opt * SKS_DURASI_MENIT} mnt)`}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3 md:col-span-2">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Input
                  label="Jam Mulai"
                  type="time"
                  required
                  value={customJamMulai}
                  onChange={(e) => handleCustomStartChange(e.target.value)}
                />
                <Input
                  label="Jam Selesai (Otomatis / Edit)"
                  type="time"
                  required
                  value={customJamSelesai}
                  onChange={(e) => setCustomJamSelesai(e.target.value)}
                  error={fieldErrors.slotJamId?.[0]}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/50 px-3.5 py-2.5">
                <span className="text-[11px] font-semibold text-blue-950">
                  Preset Durasi SKS:
                </span>
                {[1, 2, 3, 4].map((sksOpt) => (
                  <button
                    key={sksOpt}
                    type="button"
                    onClick={() => applySksDurationPreset(sksOpt)}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                      customSksDuration === sksOpt
                        ? "border-blue-700 bg-blue-700 text-white"
                        : "border-blue-200 bg-white text-blue-800 hover:border-blue-500"
                    }`}
                  >
                    {sksOpt} SKS ({sksOpt * SKS_DURASI_MENIT} mnt)
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Bagian 3: Tim Dosen Pengampu */}
      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <SectionHeading
          step={3}
          icon={Users}
          title="Tim Dosen Pengajar & Prioritas Lansia"
          subtitle="Dosen dengan status Prioritas Lansia otomatis mengutamakan ruang lantai dasar / ramah akses."
        />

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
      </section>

      {/* Bagian 4: Ruangan & Rekomendasi Prioritas */}
      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <SectionHeading
          step={4}
          icon={Building2}
          title="Pemilihan & Rekomendasi Prioritas Ruangan"
          subtitle="Pilih langsung dari daftar rekomendasi prioritas atau tentukan ruangan secara manual."
        />

        <Select
          label="Ruangan Terpilih"
          required
          value={ruanganId}
          onChange={(e) => setRuanganId(e.target.value)}
          placeholder="Pilih Ruangan"
          options={ruanganList.map((r) => ({
            value: r.id,
            label: `${r.kode} - ${r.nama} (Lt. ${r.lantai}, ${r.jenis}, ${
              r.kapasitas
            } kursi${r.aksesLansia ? " • Ramah Lansia" : ""})`,
          }))}
          error={fieldErrors.ruanganId?.[0]}
        />

        <RoomRecommendationPanel
          tahunAkademikId={tahunAkademikId || undefined}
          slotJamId={timeMode === "preset" ? slotJamId || undefined : undefined}
          customHari={timeMode === "sks" ? hari : undefined}
          customJamMulai={timeMode === "sks" ? customJamMulai : undefined}
          customJamSelesai={timeMode === "sks" ? customJamSelesai : undefined}
          mataKuliahId={mataKuliahId || undefined}
          totalPeserta={effectiveTotalPeserta}
          pjId={pjId || undefined}
          pd1Id={pd1Id || null}
          pd2Id={pd2Id || null}
          pd3Id={pd3Id || null}
          selectedRuanganId={ruanganId}
          excludeJadwalId={mode === "edit" ? initialData?.id : undefined}
          onSelectRoom={(id) => setRuanganId(id)}
        />
      </section>

      {/* Bagian 5: Catatan & Kunci */}
      <section className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <SectionHeading
          step={5}
          icon={SlidersHorizontal}
          title="Keterangan & Penguncian Jadwal"
          subtitle="Tambahkan catatan khusus atau kunci jadwal agar tidak terubah secara tidak sengaja."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            label="Keterangan (Opsional)"
            placeholder="Contoh: Kelas gabungan angkatan atau catatan praktikum"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
          />

          <div className="flex items-end pb-1">
            <label className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-blue-200/80 bg-blue-50/50 px-4 py-2.5 text-sm transition-colors hover:bg-blue-50">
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
      </section>

      <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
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
