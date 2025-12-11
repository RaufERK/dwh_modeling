import { createSlice } from '@reduxjs/toolkit';

const PopupSlice = createSlice({
  name: 'popup',
  initialState: {
    popupType: null,
    data: {}
  },
  reducers: {
    openPopup(state, action) {
        state.popupType = action.payload.popupType;
        state.data = action.payload.data;
    },
    closePopup(state) {
      state.popupType = null;
    },
  },
});

export const { openPopup, closePopup } = PopupSlice.actions;

export default PopupSlice.reducer;



