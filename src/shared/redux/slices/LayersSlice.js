// slices/counterSlice.js
import { createSlice } from '@reduxjs/toolkit';

const layersSlice = createSlice({
  name: 'layers',
  initialState: { layers: [
    {
        id: 'erd',
        name: 'ERD',
        status: true
    },
    {
        id: 'overflows',
        name: 'Перетоки',
        status: true
    }
  ] },
  reducers: {
    layerStatus(state, action) {
      state.isOpen = action.payload.isOpen;
      state.type = action.payload.type;

        const newLayers = state.layers.map( layer => {
          if(layer.id == action.payload){
              layer.status = !layer.status
          }
          return layer
        })

        state.layers = newLayers
    }
  },
});

export const { layerStatus } = layersSlice.actions;
export default layersSlice.reducer;