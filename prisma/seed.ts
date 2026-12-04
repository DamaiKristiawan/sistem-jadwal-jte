import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Mulai seeding database Sistem Jadwal Kelas JTE...");

  const adminPassword = await bcrypt.hash("admin123", 10);
  const kajurPassword = await bcrypt.hash("kajur123", 10);

  await prisma.user.upsert({
    where: { email: "admin@jte.ac.id" },
    update: {},
    create: {
      name: "Admin JTE",
      email: "admin@jte.ac.id",
      password: adminPassword,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: "kajur@jte.ac.id" },
    update: {},
    create: {
      name: "Ketua Jurusan Teknik Elektro",
      email: "kajur@jte.ac.id",
      password: kajurPassword,
      role: Role.KAJUR,
    },
  });

  const tahunAkademik = await prisma.tahunAkademik.upsert({
    where: { nama: "Semester Ganjil 2026-2027" },
    update: { isActive: true },
    create: {
      nama: "Semester Ganjil 2026-2027",
      isActive: true,
    },
  });

  await prisma.tahunAkademik.upsert({
    where: { nama: "Semester Genap 2025-2026" },
    update: { isActive: false },
    create: {
      nama: "Semester Genap 2025-2026",
      isActive: false,
    },
  });

  const ruanganData = [
    {
      kode: "H5",
      nama: "Ruang Kuliah H5",
      lokasi: "Gedung H Lt. 1, Fakultas Teknik UNILA",
      jenis: "Ruang Kuliah",
      lantai: 1,
      aksesLansia: true,
      kapasitas: 45,
    },
    {
      kode: "H17",
      nama: "Ruang Kuliah H17",
      lokasi: "Gedung H Lt. 2, Fakultas Teknik UNILA",
      jenis: "Ruang Kuliah",
      lantai: 2,
      aksesLansia: false,
      kapasitas: 45,
    },
    {
      kode: "MEKTAN-3.1",
      nama: "Mektan 3.1",
      lokasi: "Gedung Mektan Lt. 3, Fakultas Teknik UNILA",
      jenis: "Ruang Kuliah",
      lantai: 3,
      aksesLansia: false,
      kapasitas: 70,
    },
    {
      kode: "LAB-KENDALI",
      nama: "Lab Kendali & Instrumentasi",
      lokasi: "Gedung Lab Teknik Elektro Lt. 1",
      jenis: "Laboratorium",
      lantai: 1,
      aksesLansia: true,
      kapasitas: 35,
    },
    {
      kode: "LAB-DIGITAL",
      nama: "Lab Sistem Digital & Mikroprosesor",
      lokasi: "Gedung Lab Teknik Elektro Lt. 2",
      jenis: "Laboratorium",
      lantai: 2,
      aksesLansia: false,
      kapasitas: 35,
    },
  ];

  const ruanganMap: Record<string, { id: string }> = {};
  for (const r of ruanganData) {
    const created = await prisma.ruangan.upsert({
      where: { kode: r.kode },
      update: {
        nama: r.nama,
        lokasi: r.lokasi,
        jenis: r.jenis,
        lantai: r.lantai,
        aksesLansia: r.aksesLansia,
        kapasitas: r.kapasitas,
      },
      create: r,
    });
    ruanganMap[r.kode] = created;
  }

  const dosenData = [
    { nama: "Dr. Ir. Ahmad Fauzi, M.T.", nip: "197501102000031001", status: "AKTIF", isLansia: true },
    { nama: "Dr. Siti Rahmawati, S.T., M.Eng.", nip: "198005142005012002", status: "AKTIF", isLansia: false },
    { nama: "Ir. Budi Santoso, M.T.", nip: "197809212003121003", status: "AKTIF", isLansia: true },
    { nama: "Rizky Pratama, S.T., M.T.", nip: "198811032015041004", status: "AKTIF", isLansia: false },
    { nama: "Dewi Lestari, S.T., M.Sc.", nip: "199002192018032005", status: "AKTIF", isLansia: false },
  ];

  const dosenList = [];
  for (const d of dosenData) {
    const created = await prisma.dosen.upsert({
      where: { nip: d.nip },
      update: { nama: d.nama, status: d.status, isLansia: d.isLansia },
      create: d,
    });
    dosenList.push(created);
  }

  const mkData = [
    { kode: "TE101", nama: "Rangkaian Listrik I", sks: 3, semester: 1, sifatProdi: "W/TE", jumlahPeserta: 60 },
    { kode: "TI102", nama: "Algoritma dan Pemrograman", sks: 3, semester: 1, sifatProdi: "W/TI", jumlahPeserta: 55 },
    { kode: "TE301", nama: "Sistem Kendali Dasar", sks: 3, semester: 3, sifatProdi: "W/Elkaken", jumlahPeserta: 32 },
    { kode: "TTL501", nama: "Transmisi dan Distribusi Daya", sks: 3, semester: 5, sifatProdi: "W/TTL", jumlahPeserta: 40 },
    { kode: "TE502", nama: "Sistem Digital & Mikroprosesor", sks: 2, semester: 5, sifatProdi: "W/Telti", jumlahPeserta: 30 },
    { kode: "TE701", nama: "Kecerdasan Buatan Terapan", sks: 2, semester: 7, sifatProdi: "P/W Konsentrasi", jumlahPeserta: 38 },
  ];

  const mkMap: Record<string, { id: string }> = {};
  for (const mk of mkData) {
    const created = await prisma.mataKuliah.upsert({
      where: { kode: mk.kode },
      update: mk,
      create: mk,
    });
    mkMap[mk.kode] = created;
  }

  const hariList = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  const jamList = [
    // 2 SKS (100 menit)
    { jamMulai: "07:30", jamSelesai: "09:10", label: "07.30-09.10" },
    { jamMulai: "09:20", jamSelesai: "11:00", label: "09.20-11.00" },
    { jamMulai: "11:10", jamSelesai: "12:50", label: "11.10-12.50" },
    { jamMulai: "13:30", jamSelesai: "15:10", label: "13.30-15.10" },
    { jamMulai: "15:30", jamSelesai: "17:10", label: "15.30-17.10" },
    // 3 SKS (150 menit)
    { jamMulai: "07:30", jamSelesai: "10:00", label: "07.30-10.00" },
    { jamMulai: "10:10", jamSelesai: "12:40", label: "10.10-12.40" },
    { jamMulai: "13:30", jamSelesai: "16:00", label: "13.30-16.00" },
  ];

  const slotMap: Record<string, { id: string }> = {};
  for (const hari of hariList) {
    for (const jam of jamList) {
      const created = await prisma.slotJam.upsert({
        where: {
          hari_jamMulai_jamSelesai: {
            hari,
            jamMulai: jam.jamMulai,
            jamSelesai: jam.jamSelesai,
          },
        },
        update: { label: jam.label },
        create: {
          hari,
          jamMulai: jam.jamMulai,
          jamSelesai: jam.jamSelesai,
          label: jam.label,
        },
      });
      slotMap[`${hari}-${jam.jamMulai}`] = created;
    }
  }

  // Contoh Jadwal JTE (multi-kelas & tim dosen)
  const sampleJadwals = [
    {
      tahunAkademikId: tahunAkademik.id,
      mataKuliahId: mkMap["TE101"].id,
      ruanganId: ruanganMap["MEKTAN-3.1"].id,
      slotJamId: slotMap["Senin-07:30"].id,
      pjId: dosenList[0].id,
      pd1Id: dosenList[2].id,
      pd2Id: null,
      pd3Id: null,
      isLocked: true,
      keterangan: "Kelas gabungan Angkatan Baru",
      kelasList: ["A", "B"],
    },
    {
      tahunAkademikId: tahunAkademik.id,
      mataKuliahId: mkMap["TE301"].id,
      ruanganId: ruanganMap["LAB-KENDALI"].id,
      slotJamId: slotMap["Selasa-09:20"].id,
      pjId: dosenList[1].id,
      pd1Id: dosenList[3].id,
      pd2Id: dosenList[4].id,
      pd3Id: null,
      isLocked: false,
      keterangan: "Praktikum & Teori Kendali",
      kelasList: ["C", "D"],
    },
    {
      tahunAkademikId: tahunAkademik.id,
      mataKuliahId: mkMap["TE701"].id,
      ruanganId: ruanganMap["H5"].id,
      slotJamId: slotMap["Rabu-13:30"].id,
      pjId: dosenList[3].id,
      pd1Id: null,
      pd2Id: null,
      pd3Id: null,
      isLocked: false,
      keterangan: "Kelas mengulang & reguler",
      kelasList: ["A", "2020"],
    },
    {
      tahunAkademikId: tahunAkademik.id,
      mataKuliahId: mkMap["TI102"].id,
      ruanganId: ruanganMap["LAB-DIGITAL"].id,
      slotJamId: slotMap["Kamis-07:30"].id,
      pjId: dosenList[4].id,
      pd1Id: dosenList[3].id,
      pd2Id: null,
      pd3Id: null,
      isLocked: false,
      keterangan: "Pemrograman terstruktur angkatan baru",
      kelasList: ["A", "B"],
    },
    {
      tahunAkademikId: tahunAkademik.id,
      mataKuliahId: mkMap["TTL501"].id,
      ruanganId: ruanganMap["H5"].id,
      slotJamId: slotMap["Jumat-07:30"].id,
      pjId: dosenList[0].id,
      pd1Id: dosenList[2].id,
      pd2Id: null,
      pd3Id: null,
      isLocked: true,
      keterangan: "Prioritas ruang lantai 1 untuk dosen senior",
      kelasList: ["A"],
    },
    {
      tahunAkademikId: tahunAkademik.id,
      mataKuliahId: mkMap["TE502"].id,
      ruanganId: ruanganMap["H17"].id,
      slotJamId: slotMap["Jumat-09:20"].id,
      pjId: dosenList[1].id,
      pd1Id: dosenList[4].id,
      pd2Id: null,
      pd3Id: null,
      isLocked: false,
      keterangan: "Kuliah sistem digital & mikroprosesor",
      kelasList: ["B"],
    },
  ];

  for (const item of sampleJadwals) {
    const existing = await prisma.jadwal.findUnique({
      where: {
        tahunAkademikId_ruanganId_slotJamId: {
          tahunAkademikId: item.tahunAkademikId,
          ruanganId: item.ruanganId,
          slotJamId: item.slotJamId,
        },
      },
    });

    if (!existing) {
      await prisma.jadwal.create({
        data: {
          tahunAkademikId: item.tahunAkademikId,
          mataKuliahId: item.mataKuliahId,
          ruanganId: item.ruanganId,
          slotJamId: item.slotJamId,
          pjId: item.pjId,
          pd1Id: item.pd1Id,
          pd2Id: item.pd2Id,
          pd3Id: item.pd3Id,
          isLocked: item.isLocked,
          keterangan: item.keterangan,
          kelas: {
            create: item.kelasList.map((kelas) => ({ kelas })),
          },
        },
      });
    }
  }

  console.log("Seeding selesai!");
}

main()
  .catch((e) => {
    console.error("Error saat seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
