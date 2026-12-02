/** Inventory vocabulary and the shape of the add/edit item form. */

export const MEDICINE_FORMS = [
  "قرص",
  "کپسول",
  "شربت",
  "آمپول",
  "قطره",
  "پماد",
  "اسپری",
  "پودر",
  "بسته",
  "دستگاه",
];

/** Inventory quick-filters offered above the table. */
export const MEDICINE_FILTERS = [
  { value: "", label: "همه اقلام" },
  { value: "low", label: "زیر نقطهٔ سفارش" },
  { value: "expiring", label: "نزدیک انقضا" },
];

export type MedicineForm = {
  name: string;
  genericName: string;
  category: string;
  manufacturer: string;
  form: string;
  price: string;
  stock: string;
  reorderLevel: string;
  expiryDate: string;
  barcode: string;
  requiresPrescription: boolean;
};

export const EMPTY_MEDICINE_FORM: MedicineForm = {
  name: "",
  genericName: "",
  category: "عمومی",
  manufacturer: "",
  form: MEDICINE_FORMS[0],
  price: "0",
  stock: "0",
  reorderLevel: "20",
  expiryDate: "",
  barcode: "",
  requiresPrescription: false,
};
