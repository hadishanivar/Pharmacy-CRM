/** Shared follow-up vocabulary and the shape of the scheduling form. */

export const TYPES = ["تماس", "پیامک", "تمدید دارو", "تبریک تولد", "مشاوره", "پیگیری درمان"];
export const STAFF = ["دکتر سارا رضایی", "دکتر امین فرهادی", "خانم نیکو", "آقای مرادی"];

export type FollowupForm = {
  customerId: string;
  type: string;
  subject: string;
  message: string;
  dueDate: string;
  assignedTo: string;
};

export const EMPTY_FOLLOWUP_FORM: FollowupForm = {
  customerId: "",
  type: TYPES[0],
  subject: "",
  message: "",
  dueDate: new Date().toISOString().slice(0, 10),
  assignedTo: STAFF[0],
};
