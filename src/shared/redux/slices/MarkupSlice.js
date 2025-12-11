import { createSlice } from '@reduxjs/toolkit';

const MarkupSlice = createSlice({
  name: 'markup',
  initialState: {
    exploprerWidth: 32,
    aiChatWidth: 0,
  },
  reducers: {
    setWidth(state, action) {
        state.exploprerWidth = action.payload.width;
    },
    setAIChatWidth: (state, action) => {
      state.aiChatWidth = action.payload.width;
    }
  },
});

export const { setWidth, setAIChatWidth } = MarkupSlice.actions;

export default MarkupSlice.reducer;



