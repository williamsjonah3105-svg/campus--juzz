export interface Magazine {
  id: string;
  title: string;
  description: string;
  issueDate: string;
  issueNumber: string;
  coverImage: string;
  pages: MagazinePage[];
  category: MagazineCategory;
  isFeatured: boolean;
  allowDownload: boolean;
  views: number;
  likes: number;
  likedBy: string[]; // Track which users liked
  isPremium: boolean;
  price?: number;
  hasAds: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MagazinePage {
  id: string;
  pageNumber: number;
  imageUrl?: string;
  pdfUrl?: string;
  type: 'png' | 'pdf';
}

export type MagazineCategory = 
  | 'All'
  | 'Campus News'
  | 'Fashion'
  | 'Events'
  | 'Sports'
  | 'Lifestyle'
  | 'Culture'
  | 'Nightlife'
  | 'Voices';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'user';
  subscribed: boolean;
  avatar?: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  magazineId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  likes: number;
  likedBy: string[];
  createdAt: string;
  isDeleted: boolean;
}

export interface Analytics {
  magazineId: string;
  views: number;
  uniqueViews: number;
  downloads: number;
  likes: number;
  comments: number;
  shares: number;
  revenue: number;
  lastViewed: string;
  dailyStats: DailyStat[];
}

export interface DailyStat {
  date: string;
  views: number;
  downloads: number;
  likes: number;
  revenue: number;
}

export interface SiteAnalytics {
  totalMagazines: number;
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  totalDownloads: number;
  totalRevenue: number;
  activeUsers: number;
  topMagazines: TopMagazine[];
  recentActivity: Activity[];
}

export interface TopMagazine {
  id: string;
  title: string;
  views: number;
  likes: number;
  coverImage: string;
}

export interface Activity {
  id: string;
  type: 'view' | 'like' | 'comment' | 'download' | 'purchase';
  magazineTitle: string;
  userName: string;
  timestamp: string;
}

export interface AdConfig {
  enabled: boolean;
  adSlots: AdSlot[];
}

export interface AdSlot {
  id: string;
  position: 'header' | 'sidebar' | 'between-content' | 'footer';
  code: string;
  isActive: boolean;
}
