export interface User {
  id: string;
  email: string;
  name?: string;
  phone?: string;
  floor?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserPreference {
  id: string;
  userId: string;
  status?: string; // 增肌、减肥、贴秋膘、养生、随便
  loveFoods?: string[]; // ["牛肉", "猪肉", "鸡肉"]
  avoidFoods?: string[]; // ["花生", "牛奶", "海鲜"]
  taste?: string; // 口味偏好：辣、清真等
  createdAt: Date;
  updatedAt: Date;
}

export interface Meal {
  id: string;
  name: string;
  restaurant: string;
  ingredients?: string[];
  calories?: number;
  price: number;
  tags?: string[]; // ["辣", "清真"]
  imageUrl?: string;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Order {
  id: string;
  userId: string;
  date: Date;
  status: string; // pending, confirmed, cancelled, transferred
  totalAmount: number;
  createdAt: Date;
  updatedAt: Date;
  orderItems?: OrderItem[];
}

export interface OrderItem {
  id: string;
  orderId: string;
  mealId: string;
  mealType: string; // breakfast, lunch, dinner
  price: number;
  isTransferred: boolean;
  createdAt: Date;
  meal?: Meal;
}

export interface Review {
  id: string;
  userId: string;
  mealId: string;
  rating: number; // 1-5 stars
  comment?: string;
  type: string; // red or black (红榜/黑榜)
  createdAt: Date;
  updatedAt: Date;
}

export interface Transfer {
  id: string;
  orderItemId: string;
  userId: string; // 转让者
  receiverId?: string; // 接收者
  status: string; // available, taken, expired
  createdAt: Date;
  updatedAt: Date;
}

export interface WeekDay {
  date: Date;
  dayName: string;
  isOrdered: boolean;
  order?: Order;
  meals?: {
    breakfast: boolean;
    lunch: boolean;
    dinner: boolean;
  };
}