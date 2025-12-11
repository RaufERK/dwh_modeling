import { createSlice } from '@reduxjs/toolkit';

const ProjectSearchSlice = createSlice({
  name: 'projectSearch',
  initialState: { 
    searchString: ''
  },
  reducers: {
    updateProjectSearchString(state, action) {
      state.searchString = action.payload;
      console.log(action.payload)
    }
  },
});

export const { updateProjectSearchString } = ProjectSearchSlice.actions;
export default ProjectSearchSlice.reducer;