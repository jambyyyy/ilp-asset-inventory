import { configureStore } from "@reduxjs/toolkit";
import userReducer from "@/redux/slices/user";
import dialogsReducer from "@/redux/slices/dialogs";
import sheetsReducer from "@/redux/slices/sheets";
import { api } from "@/redux/api/api";

export const store = configureStore({
  reducer: {
    user: userReducer,
    dialogs: dialogsReducer,
    sheets: sheetsReducer,
    [api.reducerPath]: api.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(api.middleware),
});
