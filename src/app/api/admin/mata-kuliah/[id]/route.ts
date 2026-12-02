import { createItemHandlers } from "@/lib/admin-route-factory";
import { validateMataKuliahInput } from "@/lib/validations/mata-kuliah";
import {
  deleteMataKuliah,
  getMataKuliahById,
  updateMataKuliah,
} from "@/services/master-data-service";

export const { GET, PUT, PATCH, DELETE } = createItemHandlers({
  getById: getMataKuliahById,
  validate: validateMataKuliahInput,
  update: updateMataKuliah,
  remove: deleteMataKuliah,
  notFoundMessage: "Mata kuliah tidak ditemukan",
  updatedMessage: "Mata kuliah berhasil diperbarui",
  deletedMessage: "Mata kuliah berhasil dihapus",
});
