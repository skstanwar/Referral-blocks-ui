export interface Product {
  _id: string;
  title: string;
  slug: string;
  description: string;
  affiliateUrl: string;
  originalUrl?: string;
  platform: string;
  category: string;
  gender?: "Men" | "Women" | "Unisex";
  bannerImage: string;
  bannerImages?: string[];
  price?: number;
  originalPrice?: number;
  discount?: string;
  status: "active" | "inactive";
  featured: boolean;
  createdAt: string;
  updatedAt: string;
  approvalStatus?: "pending" | "approved" | "rejected";
  rejectionReason?: string;
  trendingScore?: number;
  submittedBy?: { _id: string; name: string; email: string } | string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}
