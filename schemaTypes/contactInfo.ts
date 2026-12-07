import { defineField, defineType } from "sanity";
import { suggestionInput } from "../components/SuggestionTextInput";

const CITIES = ["Bogor", "Sukabumi", "Singapore"];

const CITY_FIELD = suggestionInput(CITIES);

export default defineType({
  name: "contactInfo",
  title: "Contact Info (Legacy)",
  type: "document",
  description:
    "Legacy — halaman Contact sekarang membaca field lokasi di masing-masing dokumen brand. Field di sini tidak lagi dipakai website. Untuk mengubah nomor, alamat, atau jam, edit grup 7 - Location & Map pada brand terkait.",
  fields: [
    defineField({
      name: "whatsapp",
      title: "Nomor WhatsApp (Legacy)",
      type: "array",
      description:
        "Legacy — tidak lagi dipakai halaman Contact. Edit nomor di grup 7 - Location & Map pada dokumen brand.",
      of: [
        {
          type: "object",
          fields: [
            {
              name: "label",
              title: "Nama Brand",
              type: "string",
              description: "Contoh: Samsara.",
              validation: (rule) => rule.required().max(40),
            },
            {
              name: "city",
              title: "Kota",
              type: "string",
              description: "Tampil kecil di samping nama. Contoh: Bogor.",
              components: { input: CITY_FIELD },
              validation: (rule) => rule.max(40),
            },
            {
              name: "display",
              title: "Nomor Tampil",
              type: "string",
              description:
                "Nomor yang dilihat pembaca, boleh pakai garis. Contoh: +62 852-8127-1988.",
              validation: (rule) => rule.required().max(24),
            },
            {
              name: "phone",
              title: "Nomor untuk Link wa.me",
              type: "string",
              description:
                "Hanya angka, tanpa '+', tanpa spasi, tanpa garis. Contoh: 6285281271988.",
              validation: (rule) =>
                rule
                  .required()
                  .regex(/^[0-9]{8,15}$/, { name: "digitsOnly", invert: false }),
            },
          ],
          preview: {
            select: { title: "label", city: "city", display: "display" },
            prepare: ({ title, city, display }) => ({
              title: city ? `${title} · ${city}` : title,
              subtitle: display,
            }),
          },
        },
      ],
    }),
    defineField({
      name: "addresses",
      title: "Alamat (Legacy)",
      type: "array",
      description:
        "Legacy — tidak lagi dipakai halaman Contact. Edit alamat di grup 7 - Location & Map pada dokumen brand.",
      of: [
        {
          type: "object",
          fields: [
            { name: "label", title: "Label", type: "string" },
            { name: "address", title: "Alamat", type: "text" },
          ],
          preview: {
            select: { title: "label", subtitle: "address" },
          },
        },
      ],
    }),
    defineField({
      name: "hours",
      title: "Jam Operasional (Legacy)",
      type: "string",
      description:
        "Legacy — tidak lagi dipakai halaman Contact. Edit jam buka di grup 7 - Location & Map pada dokumen brand.",
    }),
  ],
  preview: {
    select: { whatsapp: "whatsapp", addresses: "addresses", hours: "hours" },
    prepare: ({ whatsapp, addresses, hours }) => ({
      title: "Contact Information",
      subtitle: [
        whatsapp?.length ? `${whatsapp.length} WhatsApp` : null,
        addresses?.length ? `${addresses.length} alamat` : null,
        hours || null,
      ]
        .filter(Boolean)
        .join(" · "),
    }),
  },
});