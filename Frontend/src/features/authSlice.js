import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api, { getErrorMessage } from "../lib/api";

const savedUser = (() => {
  try {
    return JSON.parse(localStorage.getItem("kubecart_user") || "null");
  } catch {
    return null;
  }
})();
const token = localStorage.getItem("kubecart_token");
export const login = createAsyncThunk(
  "auth/login",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/user/login", payload);
      return data;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  },
);
export const register = createAsyncThunk(
  "auth/register",
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/user/register", payload);
      return data;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  },
);
export const fetchProfile = createAsyncThunk(
  "auth/profile",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get("/user/profile");
      return data.user;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  },
);
export const logout = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      await api.get("/user/logout");
      return true;
    } catch (e) {
      return rejectWithValue(getErrorMessage(e));
    }
  },
);

const authSlice = createSlice({
  name: "auth",
  initialState: { user: savedUser, token, loading: false, error: null },
  reducers: {
    clearAuthError(s) {
      s.error = null;
    },
    setCredentials(s, a) {
      s.user = a.payload.user;
      s.token = a.payload.token;
      localStorage.setItem("kubecart_user", JSON.stringify(a.payload.user));
      if (a.payload.token)
        localStorage.setItem("kubecart_token", a.payload.token);
    },
  },
  extraReducers: (b) => {
    b.addCase(login.pending, (s) => {
      s.loading = true;
      s.error = null;
    })
      .addCase(login.fulfilled, (s, a) => {
        s.loading = false;
        s.user = a.payload.user;
        s.token = a.payload.token;
        localStorage.setItem("kubecart_user", JSON.stringify(a.payload.user));
        if (a.payload.token)
          localStorage.setItem("kubecart_token", a.payload.token);
      })
      .addCase(login.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      });
    b.addCase(register.pending, (s) => {
      s.loading = true;
      s.error = null;
    })
      .addCase(register.fulfilled, (s, a) => {
        s.loading = false;
        s.user = a.payload.newUser;
        s.token = a.payload.token;
        localStorage.setItem(
          "kubecart_user",
          JSON.stringify(a.payload.newUser),
        );
        if (a.payload.token)
          localStorage.setItem("kubecart_token", a.payload.token);
      })
      .addCase(register.rejected, (s, a) => {
        s.loading = false;
        s.error = a.payload;
      });
    b.addCase(fetchProfile.fulfilled, (s, a) => {
      s.user = a.payload;
      localStorage.setItem("kubecart_user", JSON.stringify(a.payload));
    }).addCase(fetchProfile.rejected, (s) => {
      s.user = null;
      s.token = null;
      localStorage.removeItem("kubecart_token");
      localStorage.removeItem("kubecart_user");
    });
    b.addCase(logout.fulfilled, (s) => {
      s.user = null;
      s.token = null;
      s.error = null;
      localStorage.removeItem("kubecart_token");
      localStorage.removeItem("kubecart_user");
    }).addCase(logout.rejected, (s) => {
      s.user = null;
      s.token = null;
      localStorage.removeItem("kubecart_token");
      localStorage.removeItem("kubecart_user");
    });
  },
});
export const { clearAuthError, setCredentials } = authSlice.actions;
export default authSlice.reducer;
