import { createCollectionHandlers } from "@/lib/admin-route-factory";
import { validateMataKuliahInput } from "@/lib/validations/mata-kuliah";
import {
  createMataKuliah,
  listMataKuliah,
} from "@/services/master-data-service";

export const { GET, POST } = createCollectionHandlers({
  list: listMataKuliah,
  validate: validateMataKuliahInput,
  create: createMataKuliah,
  createdMessage: "Mata kuliah berhasil ditambahkan",
});
