import { createCollectionHandlers } from "@/lib/admin-route-factory";
import { validateSlotJamInput } from "@/lib/validations/slot-jam";
import { createSlotJam, listSlotJam } from "@/services/master-data-service";

export const { GET, POST } = createCollectionHandlers({
  list: listSlotJam,
  validate: validateSlotJamInput,
  create: createSlotJam,
  createdMessage: "Slot jam berhasil ditambahkan",
});
