import { createCollectionHandlers } from "@/lib/admin-route-factory";
import { validateDosenInput } from "@/lib/validations/dosen";
import { createDosen, listDosen } from "@/services/master-data-service";

export const { GET, POST } = createCollectionHandlers({
  list: listDosen,
  validate: validateDosenInput,
  create: createDosen,
  createdMessage: "Dosen berhasil ditambahkan",
});
