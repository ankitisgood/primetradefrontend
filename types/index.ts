export interface User {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
}

export interface Task {
  _id: string;
  title: string;
  description: string;
  status: 'pending' | 'completed';
  userId: string;
  createdAt: string;
}

export interface AuthResponse {
  status: string;
  token: string;
  user: User;
}

export interface ApiError {
  status: string;
  message: string;
}
