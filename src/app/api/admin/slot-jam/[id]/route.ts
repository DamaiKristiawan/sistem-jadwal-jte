import { createItemHandlers } from "@/lib/admin-route-factory";
import { validateSlotJamInput } from "@/lib/validations/slot-jam";
import {
  deleteSlotJam,
  getSlotJamById,
  updateSlotJam,
} from "@/services/master-data-service";

export const { GET, PUT, PATCH, DELETE } = createItemHandlers({
  getById: getSlotJamById,
  validate: validateSlotJamInput,
  update: updateSlotJam,
  remove: deleteSlotJam,
  notFoundMessage: "Slot jam tidak ditemukan",
  updatedMessage: "Slot jam berhasil diperbarui",
  deletedMessage: "Slot jam berhasil dihapus",
});
