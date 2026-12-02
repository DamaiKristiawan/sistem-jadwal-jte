import { createItemHandlers } from "@/lib/admin-route-factory";
import { validateRuanganInput } from "@/lib/validations/ruangan";
import {
  deleteRuangan,
  getRuanganById,
  updateRuangan,
} from "@/services/master-data-service";

export const { GET, PUT, PATCH, DELETE } = createItemHandlers({
  getById: getRuanganById,
  validate: validateRuanganInput,
  update: updateRuangan,
  remove: deleteRuangan,
  notFoundMessage: "Ruangan tidak ditemukan",
  updatedMessage: "Ruangan berhasil diperbarui",
  deletedMessage: "Ruangan berhasil dihapus",
});
