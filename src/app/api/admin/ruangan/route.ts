import { createCollectionHandlers } from "@/lib/admin-route-factory";
import { validateRuanganInput } from "@/lib/validations/ruangan";
import { createRuangan, listRuangan } from "@/services/master-data-service";

export const { GET, POST } = createCollectionHandlers({
  list: listRuangan,
  validate: validateRuanganInput,
  create: createRuangan,
  createdMessage: "Ruangan berhasil ditambahkan",
});
