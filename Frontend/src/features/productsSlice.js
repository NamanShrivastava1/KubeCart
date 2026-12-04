import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api, { getErrorMessage } from "../lib/api";
export const fetchProducts = createAsyncThunk(
  "products/fetch",
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/product/get-all", {
        params: { limit: 50, ...params },
      });
      return data;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  },
);
export const fetchMyProducts = createAsyncThunk(
  "products/mine",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/product/my-products");
      return data.products;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  },
);
export const createProduct = createAsyncThunk(
  "products/create",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/product/create", payload);
      return data.product;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  },
);
export const updateProduct = createAsyncThunk(
  "products/update",
  async ({ id, ...payload }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/product/update/${id}`, payload);
      return data.product;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  },
);
export const deleteProduct = createAsyncThunk(
  "products/delete",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/product/delete/${id}`);
      return id;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  },
);

const slice = createSlice({
  name: "products",
  initialState: {
    items: [],
    mine: [],
    loading: false,
    error: null,
    pagination: null,
  },
  reducers: {
    clearProductError(s) {
      s.error = null;
    },
  },
  extraReducers: (b) => {
    b.addCase(fetchProducts.pending, (s) => {
      s.loading = true;
      s.error = null;
    })
      .addCase(fetchProducts.fulfilled, (s, a) => {
        s.loading = false;
        s.items = a.payload.products || [];
        s.pagination = a.payload.pagination;
      })
      .addCase(fetchProducts.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      });
    b.addCase(fetchMyProducts.fulfilled, (s, a) => {
      s.mine = a.payload || [];
    })
      .addCase(createProduct.fulfilled, (s, a) => {
        s.mine.unshift(a.payload);
        s.items.unshift(a.payload);
      })
      .addCase(updateProduct.fulfilled, (s, a) => {
        s.mine = s.mine.map((p) => (p._id === a.payload._id ? a.payload : p));
        s.items = s.items.map((p) => (p._id === a.payload._id ? a.payload : p));
      })
      .addCase(deleteProduct.fulfilled, (s, a) => {
        s.mine = s.mine.filter((p) => p._id !== a.payload);
        s.items = s.items.filter((p) => p._id !== a.payload);
      });
  },
});
export const { clearProductError } = slice.actions;
export default slice.reducer;
