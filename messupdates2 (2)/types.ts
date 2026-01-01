
export type UserRole = 'admin' | 'chief' | 'manager' | 'viewer';
export type Language = 'en' | 'bn';

export interface Member {
  id: string;
  name: string;
  phone: string;
  meal: number;
  deposit: number;
  isManager: boolean;
  isChief: boolean; // New: Permanent Chief Manager status
  photo: string;
  isPaid?: boolean; // New: Tracks if the member has cleared dues
}

export interface FixedCosts {
  rent: number;
  maid: number;
  gas: number;
  wifi: number;
  masala: number;
  utility: number;
  totalMealCost: number;
}

export interface CalculatedMember extends Member {
  mealCost: number;
  fixedCostShare: number;
  totalCost: number;
  balance: number; // Positive = Receivable (Pabe), Negative = Payable (Dibe)
  actualMeals: number; // New: The real number of meals eaten
  penaltyMeals: number; // New: The difference if actual < 35
  billedMeals: number; // New: The count used for calculation (max(actual, 35))
}

export interface CalculationResult {
  members: CalculatedMember[];
  stats: {
    totalMeals: number;
    totalMealCost: number;
    totalFixedCost: number;
    grandTotalCost: number;
    totalDeposit: number;
    mealRate: number;
    fixedPerMember: number;
    managerName: string;
  };
  generatedAt: string;
  reportMonth: string; // New: Fixed month for the report
  lastUpdated?: string; // New: Timestamp of last modification
  updatedBy?: string; // New: Role/User who modified it
}

export interface HistoryRecord {
  id: string;
  monthYear: string; // e.g., "November 2023"
  archivedAt: string;
  data: {
    members: Member[];
    fixedCosts: FixedCosts;
    adminPhoto: string;
    result: CalculationResult | null;
    bazaarList?: BazaarEntry[];
    dailyMeals?: DailyMealEntry[];
    verifications?: { admin: boolean; chief: boolean; manager: boolean; };
    chiefSignature?: string;
    adminSignature?: string; // Added to preserve admin signature
    signature?: string; // Added to preserve specific manager signature for that month
    newsTicker?: NewsItem[]; // Archive news for that month
  }
}

// --- NEW INTERFACES ---

export interface BazaarEntry {
  id: string;
  date: string;
  memberId: string;
  memberName: string;
  amount: number;
  items: string; // Description
  category?: 'Market' | 'Grocery' | 'Utility' | 'Other'; // New Field
  addedBy: string;
  timestamp: string;
}

export interface DailyMealEntry {
  id: string; // composite key: date_memberId
  date: string;
  memberId: string;
  breakfast: boolean; // 0.5
  lunch: boolean; // 1.0
  dinner: boolean; // 1.0
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string; // e.g. "Added Bazaar", "Updated Meal"
  details: string;
}

export interface NewsItem {
  id: string;
  category: 'NOTICE' | 'EMERGENCY' | 'NEWS' | 'UPDATE'; 
  text: string;
  mediaUrl?: string; // URL for Image or GIF
  priority: 'urgent' | 'info' | 'success';
  addedBy: string;
  timestamp: string;
}

export interface Task {
  id: string;
  text: string;
  assignedTo: string; // "All", "Manager", or specific name
  isCompleted: boolean;
  dueDate?: string;
  addedBy: string;
  image?: string; // New: Base64 image string for task attachments
}
