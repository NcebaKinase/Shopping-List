import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { v4 as uuidv4 } from 'uuid';
import { ShoppingList, ShoppingItem, ShoppingState, SortOption, SortOrder } from '../../types';

const initialState: ShoppingState = {
  lists: [],
  currentList: null,
  loading: false,
  error: null,
  searchTerm: '',
  sortBy: 'name',
  sortOrder: 'asc',
};

// Fetch shopping lists
export const fetchShoppingLists = createAsyncThunk(
  'shopping/fetchLists',
  async (userId: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`http://localhost:3001/shoppingLists?userId=${userId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch lists');
      }
      const lists = await response.json();
      return lists;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// Create shopping list
export const createShoppingList = createAsyncThunk(
  'shopping/createList',
  async ({ name, userId }: { name: string; userId: string }, { rejectWithValue }) => {
    try {
      const newList: ShoppingList = {
        id: uuidv4(),
        name,
        userId,
        items: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        shared: false,
        sharedWith: [],
      };

      const response = await fetch('http://localhost:3001/shoppingLists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newList),
      });

      if (!response.ok) {
        throw new Error('Failed to create list');
      }

      const createdList = await response.json();
      return createdList;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// Update shopping list
export const updateShoppingList = createAsyncThunk(
  'shopping/updateList',
  async (list: ShoppingList, { rejectWithValue }) => {
    try {
      const updatedList = {
        ...list,
        updatedAt: new Date().toISOString(),
      };

      const response = await fetch(`http://localhost:3001/shoppingLists/${list.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedList),
      });

      if (!response.ok) {
        throw new Error('Failed to update list');
      }

      const result = await response.json();
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// Delete shopping list
export const deleteShoppingList = createAsyncThunk(
  'shopping/deleteList',
  async (listId: string, { rejectWithValue }) => {
    try {
      const response = await fetch(`http://localhost:3001/shoppingLists/${listId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete list');
      }

      return listId;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// Add item to list
export const addItemToList = createAsyncThunk(
  'shopping/addItem',
  async ({ listId, item }: { listId: string; item: Omit<ShoppingItem, 'id' | 'createdAt'> }, { rejectWithValue, getState }) => {
    try {
      const state = getState() as any;
      const list = state.shopping.lists.find((l: ShoppingList) => l.id === listId);
      
      if (!list) {
        throw new Error('List not found');
      }

      const newItem: ShoppingItem = {
        ...item,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
      };

      const updatedList = {
        ...list,
        items: [...list.items, newItem],
        updatedAt: new Date().toISOString(),
      };

      const response = await fetch(`http://localhost:3001/shoppingLists/${listId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedList),
      });

      if (!response.ok) {
        throw new Error('Failed to add item');
      }

      const result = await response.json();
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

// Share shopping list
export const shareShoppingList = createAsyncThunk(
  'shopping/shareList',
  async ({ listId, email }: { listId: string; email: string }, { rejectWithValue, getState }) => {
    try {
      const state = getState() as any;
      const list = state.shopping.lists.find((l: ShoppingList) => l.id === listId);
      
      if (!list) {
        throw new Error('List not found');
      }

      // Check if user exists
      const userResponse = await fetch(`http://localhost:3001/users?email=${email}`);
      const users = await userResponse.json();
      
      if (users.length === 0) {
        throw new Error('User not found');
      }

      const updatedList = {
        ...list,
        shared: true,
        sharedWith: [...list.sharedWith, email],
        updatedAt: new Date().toISOString(),
      };

      const response = await fetch(`http://localhost:3001/shoppingLists/${listId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedList),
      });

      if (!response.ok) {
        throw new Error('Failed to share list');
      }

      const result = await response.json();
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const shoppingSlice = createSlice({
  name: 'shopping',
  initialState,
  reducers: {
    setCurrentList: (state, action: PayloadAction<ShoppingList | null>) => {
      state.currentList = action.payload;
    },
    setSearchTerm: (state, action: PayloadAction<string>) => {
      state.searchTerm = action.payload;
    },
    setSortBy: (state, action: PayloadAction<SortOption>) => {
      state.sortBy = action.payload;
    },
    setSortOrder: (state, action: PayloadAction<SortOrder>) => {
      state.sortOrder = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    updateItemInList: (state, action: PayloadAction<{ listId: string; itemId: string; updates: Partial<ShoppingItem> }>) => {
      const { listId, itemId, updates } = action.payload;
      const list = state.lists.find(l => l.id === listId);
      if (list) {
        const item = list.items.find(i => i.id === itemId);
        if (item) {
          Object.assign(item, updates);
        }
      }
      if (state.currentList && state.currentList.id === listId) {
        const item = state.currentList.items.find(i => i.id === itemId);
        if (item) {
          Object.assign(item, updates);
        }
      }
    },
    deleteItemFromList: (state, action: PayloadAction<{ listId: string; itemId: string }>) => {
      const { listId, itemId } = action.payload;
      const list = state.lists.find(l => l.id === listId);
      if (list) {
        list.items = list.items.filter(i => i.id !== itemId);
      }
      if (state.currentList && state.currentList.id === listId) {
        state.currentList.items = state.currentList.items.filter(i => i.id !== itemId);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch lists
      .addCase(fetchShoppingLists.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchShoppingLists.fulfilled, (state, action) => {
        state.loading = false;
        state.lists = action.payload;
      })
      .addCase(fetchShoppingLists.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Create list
      .addCase(createShoppingList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createShoppingList.fulfilled, (state, action) => {
        state.loading = false;
        state.lists.push(action.payload);
      })
      .addCase(createShoppingList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Update list
      .addCase(updateShoppingList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateShoppingList.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.lists.findIndex(list => list.id === action.payload.id);
        if (index !== -1) {
          state.lists[index] = action.payload;
        }
        if (state.currentList && state.currentList.id === action.payload.id) {
          state.currentList = action.payload;
        }
      })
      .addCase(updateShoppingList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Delete list
      .addCase(deleteShoppingList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteShoppingList.fulfilled, (state, action) => {
        state.loading = false;
        state.lists = state.lists.filter(list => list.id !== action.payload);
        if (state.currentList && state.currentList.id === action.payload) {
          state.currentList = null;
        }
      })
      .addCase(deleteShoppingList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Add item
      .addCase(addItemToList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addItemToList.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.lists.findIndex(list => list.id === action.payload.id);
        if (index !== -1) {
          state.lists[index] = action.payload;
        }
        if (state.currentList && state.currentList.id === action.payload.id) {
          state.currentList = action.payload;
        }
      })
      .addCase(addItemToList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Share list
      .addCase(shareShoppingList.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(shareShoppingList.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.lists.findIndex(list => list.id === action.payload.id);
        if (index !== -1) {
          state.lists[index] = action.payload;
        }
        if (state.currentList && state.currentList.id === action.payload.id) {
          state.currentList = action.payload;
        }
      })
      .addCase(shareShoppingList.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { 
  setCurrentList, 
  setSearchTerm, 
  setSortBy, 
  setSortOrder, 
  clearError,
  updateItemInList,
  deleteItemFromList 
} = shoppingSlice.actions;

export default shoppingSlice.reducer;