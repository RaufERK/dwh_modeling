import { configureStore } from '@reduxjs/toolkit';
import totToolReducer from '../slices/TotToolReducer';
import UndoRedoReducer from '../slices/UndoRendoSlice';
import PopupReducer from '../slices/PopupSlice';
import MarkupReducer from '../slices/MarkupSlice';
import TabProjectReducer from '../slices/TabProjectSlice';
import LayersReducer from '../slices/LayersSlice';
import ProjectSearchReducer from '../slices/ProjectSearchSlice';
import ExplorerSearchReducer from '../slices/ExplorerSearchSlice';
import CreateProjectPreviewReducer from '../slices/CreateProjectPreviewSlice';
import CloseTriggerReducer from '../slices/CloseTriggerSlice';
import ErdAttributesReducer from '../slices/ErdAttributesSlice';

const store = configureStore({
  reducer: {
    totTool: totToolReducer,
    undoRedo: UndoRedoReducer,
    popup: PopupReducer,
    markup: MarkupReducer,
    tabproject: TabProjectReducer,
    layers: LayersReducer,
    explorerSearch: ExplorerSearchReducer,
    projectSearch: ProjectSearchReducer,
    projectPreview: CreateProjectPreviewReducer,
    сloseTrigger: CloseTriggerReducer,
    erdAttributes: ErdAttributesReducer,

  },
});

export default store;
