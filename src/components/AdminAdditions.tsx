export type AdminUser = {
  _id: string;
  name: string;
  email: string;
  role: "super_admin" | "admin" | "approver" | "contributor";
  pincode?: string;
  majorPlatforms?: string[];
  active: boolean;
};
