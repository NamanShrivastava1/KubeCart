import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api, { getErrorMessage } from "../lib/api";
export const fetchCart = createAsyncThunk(
  "cart/fetch",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/product/cart");
      return data.cart;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  },
);
export const addToCart = createAsyncThunk(
  "cart/add",
  async ({ productId, quantity = 1 }, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/product/cart/add", {
        productId,
        quantity,
      });
      return data.cart;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  },
);
export const updateCartItem = createAsyncThunk(
  "cart/update",
  async ({ productId, quantity }, { rejectWithValue }) => {
    try {
      await api.put(`/product/cart/update/${productId}`, { quantity });
      const { data } = await api.get("/product/cart");
      return data.cart;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  },
);
export const removeFromCart = createAsyncThunk(
  "cart/remove",
  async (productId, { rejectWithValue }) => {
    try {
      await api.delete(`/product/cart/remove/${productId}`);
      const { data } = await api.get("/product/cart");
      return data.cart;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  },
);
export const clearCart = createAsyncThunk(
  "cart/clear",
  async (_, { rejectWithValue }) => {
    try {
      await api.delete("/product/cart/clear");
      return { items: [] };
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  },
);

const slice = createSlice({
  name: "cart",
  initialState: { items: [], loading: false, error: null },
  reducers: {
    resetCart(s) {
      s.items = [];
    },
  },
  extraReducers: (b) => {
    for (const thunk of [
      fetchCart,
      addToCart,
      updateCartItem,
      removeFromCart,
      clearCart,
    ]) {
      b.addCase(thunk.pending, (s) => {
        s.loading = true;
        s.error = null;
      }).addCase(thunk.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      });
    }
    for (const thunk of [
      fetchCart,
      addToCart,
      updateCartItem,
      removeFromCart,
      clearCart,
    ])
      b.addCase(thunk.fulfilled, (s, a) => {
        s.loading = false;
        s.items = a.payload?.items || [];
      });
  },
});
export const { resetCart } = slice.actions;
export default slice.reducer;
