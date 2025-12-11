import { createSlice, current } from '@reduxjs/toolkit';

// Структура табов проектов
// {
//   name: '',
//   projectId: '','
// }

// currentProjectId может содержать также значения 'home' (для вкладки экрана проектов) и 'new' (для вкладки нового проекта)

const TabProjectSlice = createSlice({
  name: 'tabproject',
  initialState: {
    files: [],
    currentProjectId: null
  },
  reducers: {
    addFile(state, action) {
      let foundIndex = null;
      state.files.forEach((file, index) => {
        if (file.projectId === action.payload.file.projectId) {
          foundIndex = index;
        }
      });
      if (foundIndex == null) {
        state.files.push(action.payload.file);
        state.currentFileIndex = state.files.length-1;
      }else{
        state.currentFileIndex = foundIndex;
      }
    },
    deleteFile(state, action) {
      const fileNameToDelete = action.payload.file.name;
      const fileIndex = state.files.findIndex(file => file.name == fileNameToDelete);

      if (state.currentFileIndex == fileIndex) {
          state.currentFileIndex = state.currentFileIndex - 1;
      }else if (state.currentFileIndex > fileIndex){
        state.currentFileIndex = state.currentFileIndex - 1;
      }
      state.files.splice(fileIndex, 1);
    },
    setCurrentProject(state, action) {
      state.currentProjectId = action.payload.projectId;
    }
  },
});

export const { addFile, deleteFile, setCurrentProject } = TabProjectSlice.actions;

export default TabProjectSlice.reducer;




