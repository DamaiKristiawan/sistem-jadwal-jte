import { createItemHandlers } from "@/lib/admin-route-factory";
import { validateDosenInput } from "@/lib/validations/dosen";
import {
  deleteDosen,
  getDosenById,
  updateDosen,
} from "@/services/master-data-service";

export const { GET, PUT, PATCH, DELETE } = createItemHandlers({
  getById: getDosenById,
  validate: validateDosenInput,
  update: updateDosen,
  remove: deleteDosen,
  notFoundMessage: "Dosen tidak ditemukan",
  updatedMessage: "Dosen berhasil diperbarui",
  deletedMessage: "Dosen berhasil dihapus",
});
