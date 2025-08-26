export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  surname: string;
  cellNumber: string;
  createdAt: string;
}

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: number;
  notes?: string;
  category: string;
  image?: string;
  completed: boolean;
  createdAt: string;
}

export interface ShoppingList {
  id: string;
  name: string;
  userId: string;
  items: ShoppingItem[];
  createdAt: string;
  updatedAt: string;
  shared: boolean;
  sharedWith: string[];
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface ShoppingState {
  lists: ShoppingList[];
  currentList: ShoppingList | null;
  loading: boolean;
  error: string | null;
  searchTerm: string;
  sortBy: 'name' | 'category' | 'date';
  sortOrder: 'asc' | 'desc';
}

export interface RootState {
  auth: AuthState;
  shopping: ShoppingState;
}

export type SortOption = 'name' | 'category' | 'date';
export type SortOrder = 'asc' | 'desc';

export interface SharedList {
  id: string;
  listId: string;
  sharedBy: string;
  sharedWith: string;
  createdAt: string;
}