import { createSlice } from '@reduxjs/toolkit';

const explorerSearchSlice = createSlice({
  name: 'explorerSearch',
  initialState: { 
    searchString: ''
  },
  reducers: {
    updateExplorerSearchString(state, action) {
      state.searchString = action.payload;
    }
  },
});

export const { updateExplorerSearchString } = explorerSearchSlice.actions;
export default explorerSearchSlice.reducer;