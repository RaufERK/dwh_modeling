import { createSlice } from '@reduxjs/toolkit';

const UndoRedoSlice = createSlice({
  name: 'undoRedo',
  initialState: {
    past: [],
    present: { nodes: [], edges: [] },
    future: [],
  },
  reducers: {
    setCurrentState(state, action) {
      state.past.push(state.present);
      state.present = action.payload;
      state.future = [];
    },
    undo(state) {
      if (state.past.length > 0) {
        const previous = state.past.pop();
        state.future = [...state.future, state.present]
        state.present = previous;
      }
    },
    redo(state) {
      if (state.future.length > 0) {
        const next = state.future.pop();
        state.past.push(state.present);
        state.present = next;
      }
    },
  },
});

export const { setCurrentState, undo, redo } = UndoRedoSlice.actions;
export const selectNodes = (state) => state.undoRedo.present.nodes;


export default UndoRedoSlice.reducer;



