export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  token?: string;
}

export interface Field {
  id: string;
  name: string;
  location: string;
  pricePerHour: number;
  description: string;
  imageUrl: string;
}

export interface Booking {
  id: string;
  userId: string;
  fieldId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  status: 'pending' | 'confirmed' | 'cancelled';
  totalAmount: number;
  field?: Field;
}

export interface AuthResponse {
  user: User;
  token: string;
}
