/**
 * API payload contracts shared by screens and route handlers.
 *
 * These mirror what the services serialise; keeping them in one file makes the
 * wire format explicit and avoids per-screen type drift.
 */

export type CustomerDto = {
  id: number;
  fullName: string;
  phone: string;
  nationalCode: string | null;
  gender: string;
  birthDate: string | null;
  address: string | null;
  insurance: string;
  insuranceNumber: string | null;
  chronicConditions: string | null;
  allergies: string | null;
  loyaltyTier: string;
  loyaltyPoints: number;
  totalSpent: string;
  visitsCount: number;
  smsOptIn: boolean;
  notes: string | null;
  lastVisitAt: string | null;
};

export type MedicineDto = {
  id: number;
  name: string;
  genericName: string | null;
  category: string;
  manufacturer: string | null;
  form: string;
  price: string;
  stock: number;
  reorderLevel: number;
  expiryDate: string | null;
  requiresPrescription: boolean;
  barcode: string | null;
};

export type SaleDto = {
  id: number;
  invoiceNo: string;
  customerId: number | null;
  customerName: string | null;
  totalAmount: string;
  discount: string;
  finalAmount: string;
  paymentMethod: string;
  pointsEarned: number;
  createdAt: string;
};

export type SaleItemDto = {
  id: number;
  saleId: number;
  medicineName: string;
  quantity: number;
  lineTotal: string;
};

export type PrescriptionDto = {
  id: number;
  customerId: number | null;
  customerName: string | null;
  customerPhone: string | null;
  doctorName: string | null;
  doctorSpecialty: string | null;
  insurance: string;
  status: string;
  notes: string | null;
  totalAmount: string;
  issuedAt: string | null;
  createdAt: string;
};

export type PrescriptionItemDto = {
  id: number;
  prescriptionId: number;
  medicineId: number | null;
  quantity: number;
  dosage: string | null;
  unitPrice: string;
  medicineName: string | null;
};

/** A draft line inside the "new prescription" cart, before it is persisted. */
export type PrescriptionCartItem = {
  medicineId: number;
  name: string;
  quantity: number;
  dosage: string;
  price: number;
};

export type InteractionDto = {
  id: number;
  customerId: number | null;
  customerName: string | null;
  customerPhone: string | null;
  type: string;
  subject: string;
  message: string | null;
  dueDate: string;
  status: string;
  assignedTo: string | null;
  createdAt: string;
  completedAt: string | null;
};

export type CampaignDto = {
  id: number;
  title: string;
  channel: string;
  audience: string;
  message: string;
  status: string;
  scheduledFor: string | null;
  sentCount: number;
  createdAt: string;
};
