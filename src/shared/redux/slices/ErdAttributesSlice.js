import { createSlice } from '@reduxjs/toolkit';

const ErdAttributesSlice = createSlice({
  name: 'erdAttributes',
  initialState: {
    erdAttributes: [],
  },
  reducers: {
    setErdAttributes(state, action) {
        state.erdAttributes = action.payload;
        console.log(action.payload)
    }
  },
});

export const { setErdAttributes } = ErdAttributesSlice.actions;

export default ErdAttributesSlice.reducer;



