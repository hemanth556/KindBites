import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import authService from "../../services/authService.js";
import { dashboardFor } from "./roles.js";

function readUser(response) {
  if (!response?.user?.id || !dashboardFor(response.user.role)) {
    throw new Error("Invalid account response");
  }
  return response.user;
}

function authenticate(name, send, fallback) {
  return createAsyncThunk("auth/" + name, async (credentials, { rejectWithValue }) => {
    try {
      const response = await send(credentials);
      return { user: readUser(response), message: response.message };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || fallback);
    }
  });
}

export const registerUser = authenticate("register", authService.register, "Registration failed. Please try again.");
export const loginUser = authenticate("login", authService.login, "Login failed. Please try again.");

export const getMe = createAsyncThunk("auth/getMe", async (_, { rejectWithValue }) => {
  try {
    return readUser(await authService.getMe());
  } catch (error) {
    if ([401, 403, 404].includes(error.response?.status)) return null;
    return rejectWithValue("Unable to check your session. Please try again.");
  }
}, {
  condition: (_, { getState }) => {
    const { sessionRequestId, loginLoading, registerLoading } = getState().auth;
    return !sessionRequestId && !loginLoading && !registerLoading;
  },
});

const initialState = {
  user: null,
  sessionStatus: "idle",
  sessionError: null,
  sessionRequestId: null,
  loginLoading: false,
  registerLoading: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuth: () => ({ ...initialState, sessionStatus: "ready" }),
    updateAuthUser: (state, { payload }) => {
      if (state.user?.id === payload.id) {
        state.user = { ...state.user, ...payload };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(getMe.pending, (state, action) => {
        state.sessionStatus = state.user ? "ready" : "checking";
        state.sessionError = null;
        state.sessionRequestId = action.meta.requestId;
      })
      .addCase(getMe.fulfilled, (state, action) => {
        if (state.sessionRequestId !== action.meta.requestId) return;
        state.sessionStatus = "ready";
        state.sessionRequestId = null;
        state.user = action.payload;
      })
      .addCase(getMe.rejected, (state, action) => {
        if (state.sessionRequestId !== action.meta.requestId) return;
        state.sessionStatus = state.user ? "ready" : "error";
        state.sessionRequestId = null;
        state.sessionError = action.payload;
      });

    for (const [thunk, loading] of [[loginUser, "loginLoading"], [registerUser, "registerLoading"]]) {
      builder
        .addCase(thunk.pending, (state) => {
          state[loading] = true;
        })
        .addCase(thunk.fulfilled, (state, action) => {
          state[loading] = false;
          state.user = action.payload.user;
          state.sessionStatus = "ready";
          state.sessionRequestId = null;
          state.sessionError = null;
        })
        .addCase(thunk.rejected, (state) => {
          state[loading] = false;
        });
    }
  },
});

export const { clearAuth, updateAuthUser } = authSlice.actions;
export default authSlice.reducer;
