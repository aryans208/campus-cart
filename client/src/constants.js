import { BookOpen, Calculator, Laptop, Cpu, Bike, BedDouble, Armchair, PencilRuler, Package } from 'lucide-react';

// Mirrors server/src/config/constants.js (the server remains the source of truth and validates everything)
export const CATEGORIES = [
  { name: 'Textbooks', icon: BookOpen },
  { name: 'Calculators', icon: Calculator },
  { name: 'Laptops & Computers', icon: Laptop },
  { name: 'Electronics', icon: Cpu },
  { name: 'Cycles', icon: Bike },
  { name: 'Hostel Essentials', icon: BedDouble },
  { name: 'Furniture', icon: Armchair },
  { name: 'Stationery', icon: PencilRuler },
  { name: 'Other', icon: Package },
];
export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);
export const CONDITIONS = ['New', 'Like New', 'Good', 'Used'];
export const REPORT_REASONS = ['Spam or scam', 'Prohibited item', 'Wrong category', 'Misleading details', 'Harassment', 'Other'];
export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
];
export const MAX_IMAGES = 6;
export const MAX_IMAGE_MB = 5;
export const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const TOKEN_KEY = 'campuscart_token';
export const RECENT_KEY = 'campuscart_recent';
