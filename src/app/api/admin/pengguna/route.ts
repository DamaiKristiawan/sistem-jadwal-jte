import { createCollectionHandlers } from "@/lib/admin-route-factory";
import { validateCreatePenggunaInput } from "@/lib/validations/pengguna";
import { createPengguna, listPengguna } from "@/services/master-data-service";

export const { GET, POST } = createCollectionHandlers({
  list: listPengguna,
  validate: validateCreatePenggunaInput,
  create: createPengguna,
  createdMessage: "Pengguna berhasil ditambahkan",
});
