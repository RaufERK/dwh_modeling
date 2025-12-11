// slices/counterSlice.js
import { createSlice } from '@reduxjs/toolkit';

const totToolSlice = createSlice({
  name: 'totTool',
  initialState: { isOpen: false, type: 'streams' },
  reducers: {
    open(state, action) {
      state.isOpen = action.payload.isOpen;
      state.type = action.payload.type;
    }
  },
});

export const { open } = totToolSlice.actions;
export default totToolSlice.reducer;
