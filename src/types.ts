export type PlatformType = 'Instagram' | 'Facebook' | 'WhatsApp' | 'Telegram' | 'Other';

export type RiskLevel = 'Safe' | 'Warning' | 'High Risk';

export type ComplaintStatus = 'Processing' | 'Under Review' | 'Approved' | 'Rejected';

export interface UserProfile {
  uid: string;
  email: string;
  role: 'user' | 'admin';
  displayName?: string;
  photoURL?: string;
}

export interface Seller {
  id: string;
  name: string;
  platform_type: PlatformType;
  platform_id: string;
  trust_score: number;
  risk_level: RiskLevel;
  items_sold?: string[];
  isVerified?: boolean;
  average_rating?: number;
  rating_count?: number;
  created_at?: any; // Firestore Timestamp
}

export interface Rating {
  id: string;
  seller_id: string;
  user_id: string;
  rating: number; // 1 to 5
  comment?: string;
  created_at: any; // Firestore Timestamp
}

export interface Complaint {
  id: string;
  seller_id: string;
  user_id: string;
  platform_type: string;
  category?: string;
  description: string;
  proof_url?: string;
  proof_urls?: string[];
  status: ComplaintStatus;
  created_at: any; // Firestore Timestamp
}
