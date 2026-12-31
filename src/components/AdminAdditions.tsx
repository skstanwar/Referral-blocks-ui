export type AdminUser = {
  _id: string;
  name: string;
  email: string;
  role: "super_admin" | "admin" | "approver" | "contributor" | "customer";
  permissionOverrides?: Record<string, boolean | null>;
  pincode?: string;
  majorPlatforms?: string[];
  active: boolean;
};
