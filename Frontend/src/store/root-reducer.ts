import { combineReducers } from '@reduxjs/toolkit';
import { healthApi } from '@/features/health';
import { uiReducer } from '@/features/ui';

// Register every feature reducer here. API slices use their own reducerPath.
export const rootReducer = combineReducers({
  ui: uiReducer,
  [healthApi.reducerPath]: healthApi.reducer,
});
