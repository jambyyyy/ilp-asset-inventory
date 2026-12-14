import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isShowChangePassword: false,
  isShowAreYouSure: false,
};

export const dialogsSlice = createSlice({
  name: "dialogs",
  initialState,
  reducers: {
    updateDialog: (state, action) => {
      switch (action.payload.key) {
        case "isShowChangePassword":
          state.isShowChangePassword = action.payload.value;
          break;
        case "isShowAreYouSure":
          state.isShowAreYouSure = action.payload.value;
          break;
      }
    },
  },
});

export const { updateDialog } = dialogsSlice.actions;
export default dialogsSlice.reducer;
