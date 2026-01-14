
export interface ShortLink {
  id: string;
  originalUrl: string;
  shortCode: string;
  createdAt: string;
  clicks: number;
  qrCodeUrl: string;
  status: 'active' | 'disabled';
  params: Record<string, string>;
  password?: string; // Optional password protection
  expiresAt?: string;
}

export interface AnalyticsData {
  totalClicks: number;
  clicksByCountry: Array<{ country: string; clicks: number }>;
  clicksByDevice: Array<{ device: string; clicks: number }>;
  dailyClicks: Array<{ date: string; clicks: number }>;
}

export interface CreateLinkRequest {
  url: string;
  customAlias?: string;
  params?: Record<string, string>;
  password?: string;
}
