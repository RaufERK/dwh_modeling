import { createSlice } from '@reduxjs/toolkit';

// При изменении gjkz trigger вызывается код из UseEffect элементов всплывающих окон
// Если окно 

const CloseTriggerSlice = createSlice({
  name: 'сloseTrigger',
  initialState: {
    trigger: 0,
  },
  reducers: {
    closeTrigger(state, action) {
        state.trigger = action.payload;
        console.log(action.payload)
    }
  },
});

export const { closeTrigger } = CloseTriggerSlice.actions;

export default CloseTriggerSlice.reducer;



