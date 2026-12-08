import { configureStore, createListenerMiddleware } from "@reduxjs/toolkit";
import authReducer, { clearAuth } from "../features/auth/authSlice.js";
import { donationsApi } from "../features/donations/donationsApi.js";
import api from "../api/axios.js";

const listener = createListenerMiddleware();

listener.startListening({
  predicate: (_, current, previous) => current.auth.user?.id !== previous.auth.user?.id,
  effect: (_, { dispatch }) => {
    for (const query of dispatch(donationsApi.util.getRunningQueriesThunk())) query.abort();
    dispatch(donationsApi.util.resetApiState());
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [donationsApi.reducerPath]: donationsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(listener.middleware).concat(donationsApi.middleware),
});

api.interceptors.request.use((config) => {
  config.sessionUserId = store.getState().auth.user?.id;
  return config;
});

api.interceptors.response.use((response) => {
  const { config } = response;
  const path = config.url?.split("?")[0];
  if (config.method !== "get" && !path?.endsWith("/assignment") && /^\/?(?:donations|pickup-requests|distributions)(?:\/|$)/.test(path || "")) {
    store.dispatch(donationsApi.util.invalidateTags(["Donations", "Requests", "Distributions"]));
  }
  return response;
}, (error) => {
  const path = error.config?.url?.split("?")[0];
  const requestUserId = error.config?.sessionUserId;
  if (
    error.response?.status === 401 &&
    requestUserId &&
    requestUserId === store.getState().auth.user?.id &&
    path !== "/user/me" &&
    !path?.startsWith("/auth/") &&
    !error.config?.signal?.aborted
  ) {
    store.dispatch(clearAuth());
  }
  return Promise.reject(error);
});
