/** Prescription domain vocabulary shared by the screen and its dialog. */

export const STATUSES = ["در انتظار", "آماده", "تحویل شده", "لغو شده"];

export const DOSAGES = [
  "روزی یک عدد",
  "هر ۸ ساعت یک عدد",
  "هر ۱۲ ساعت یک عدد",
  "شب‌ها قبل از خواب",
  "صبح ناشتا",
  "در صورت نیاز",
];

export type PrescriptionForm = {
  customerId: string;
  doctorName: string;
  doctorSpecialty: string;
  issuedAt: string;
  notes: string;
};

export const EMPTY_PRESCRIPTION_FORM: PrescriptionForm = {
  customerId: "",
  doctorName: "",
  doctorSpecialty: "",
  issuedAt: new Date().toISOString().slice(0, 10),
  notes: "",
};
