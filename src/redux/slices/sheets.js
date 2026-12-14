import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  isShowEditProfile: false,
};

export const sheetsSlice = createSlice({
  name: "sheets",
  initialState,
  reducers: {
    updateSheet: (state, action) => {
      switch (action.payload.key) {
        case "isShowEditProfile":
          state.isShowEditProfile = action.payload.value;
          break;
      }
    },
  },
});

export const { updateSheet } = sheetsSlice.actions;
export default sheetsSlice.reducer;
