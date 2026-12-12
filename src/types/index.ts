export type CareLevel = 'easy' | 'moderate' | 'expert';

export type ProductCategory = 'indoor' | 'outdoor' | 'succulents' | 'seeds' | 'tools';

export type SunlightLevel = 'low' | 'medium' | 'bright';

export type WaterLevel = 'low' | 'moderate' | 'frequent';

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered';

export type PaymentMethod = 'cod';

export type ScanSeverity = 'none' | 'low' | 'moderate' | 'critical';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  botanicalName: string;
  category: ProductCategory;
  price: number;
  stock: number;
  careLevel: CareLevel;
  sunlight: SunlightLevel;
  water: WaterLevel;
  imageUrl: string;
  description: string;
  remedyFor: string[];
  createdAt: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  updatedAt: string;
}

export interface ShippingAddress {
  name: string;
  phone: string;
  line: string;
  city: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  totalAmount: number;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  shippingAddress: ShippingAddress;
  createdAt: string;
}

export interface ScanResult {
  id: string;
  userId: string;
  imagePath: string;
  imageToken?: string;
  plantType: string;
  diseaseId: string;
  diseaseName: string;
  confidence: number;
  severity: ScanSeverity;
  symptoms: string[];
  treatments: string[];
  prevention: string[];
  createdAt: string;
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
  };
}
