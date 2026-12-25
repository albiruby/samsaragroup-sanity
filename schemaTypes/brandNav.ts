import { defineArrayMember, defineField, defineType } from "sanity";

/**
 * One row = one line in the BRANDS dropdown. The site renders these in array
 * order, so reordering here is what moves a row in the header.
 */
const ROW = defineArrayMember({
  name: "navRow",
  title: "Row",
  type: "object",
  fields: [
    defineField({
      name: "title",
      title: "Row Title",
      type: "string",
      description:
        "Judul di kolom kiri dropdown, mis. The Listening Room. Kosongkan untuk memakai Tagline brand pertama di baris ini.",
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: "brands",
      title: "Brands",
      type: "array",
      description:
        "Brand di bawah judul ini. Urutan tampil mengikuti urutan di sini. Brand harus Status = Active, kalau tidak tidak muncul di situs.",
      of: [{ type: "reference", to: [{ type: "world" }] }],
      validation: (rule) => rule.required().min(1).unique(),
    }),
  ],
  preview: {
    select: { title: "title", brands: "brands", a: "brands.0.name", b: "brands.1.name", c: "brands.2.name" },
    prepare({ title, brands, a, b, c }: { title?: string; brands?: object; a?: string; b?: string; c?: string }) {
      // Selecting brands.0.name turns `brands` into an index-keyed object.
      const count = brands ? Object.keys(brands).length : 0;
      return {
        title: title || "Row — Judul Kosong (Pakai Tagline Brand)",
        subtitle: count
          ? [a, b, c].filter(Boolean).join(", ") + (count > 3 ? ` +${count - 3}` : "")
          : "Belum ada brand",
      };
    },
  },
});

export default defineType({
  name: "brandNav",
  title: "Menu Header BRANDS",
  type: "document",
  description:
    "Isi dropdown BRANDS di header (desktop & popup mobile). Dokumen ini yang menentukan urutan baris dan brand apa saja yang tampil. Cukup satu dokumen.",
  groups: [
    { name: "rows", title: "1 — Dropdown Rows", default: true },
    { name: "labels", title: "2 — Labels" },
  ],
  fields: [
    defineField({
      name: "rows",
      title: "Rows",
      type: "array",
      group: "rows",
      description:
        "Urutan array = urutan baris di dropdown. Di desktop hanya 6 brand pertama yang tampil, sisanya lewat pencarian dan See All.",
      of: [ROW],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: "seeAllLabel",
      title: "See All Brands Link",
      type: "string",
      group: "labels",
      initialValue: "See All Brands",
      description: "Tautan di bawah panel dropdown. Cukup teks: panah dan emoji otomatis dihapus di website. Kosongkan untuk menyembunyikannya.",
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: "emptyLabel",
      title: "Empty State Label",
      type: "string",
      group: "labels",
      initialValue: "Hover a brand",
      description: "Tampil jika tidak ada baris yang aktif.",
      validation: (rule) => rule.max(40),
    }),
  ],
  orderings: [
    {
      title: "Document order",
      name: "docOrder",
      by: [{ field: "_createdAt", direction: "asc" }],
    },
  ],
  preview: {
    prepare() {
      return { title: "Menu Header BRANDS" };
    },
  },
});