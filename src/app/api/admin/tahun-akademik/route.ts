import { createCollectionHandlers } from "@/lib/admin-route-factory";
import { validateTahunAkademikInput } from "@/lib/validations/tahun-akademik";
import {
  createTahunAkademik,
  listTahunAkademik,
} from "@/services/master-data-service";

export const { GET, POST } = createCollectionHandlers({
  list: listTahunAkademik,
  validate: validateTahunAkademikInput,
  create: createTahunAkademik,
  createdMessage: "Tahun akademik berhasil ditambahkan",
});
