import { createSlice } from '@reduxjs/toolkit';

// Slice представляет из себя переключатель глобального состояния
// Как только меняется состояние (Не важно на true или false) производиться сохранение Preview текущего проекта

const CreateProjectPreviewSlice = createSlice({
  name: 'projectPreview',
  initialState: {
    createProjectEvent: true,
  },
  reducers: {
    createProjectPreview(state) {
        state.createProjectEvent = !state.createProjectEvent
    }
  },
});

export const { createProjectPreview } = CreateProjectPreviewSlice.actions;

export default CreateProjectPreviewSlice.reducer;



