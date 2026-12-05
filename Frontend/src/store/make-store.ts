import { configureStore } from '@reduxjs/toolkit';
import { healthApi } from '@/features/health';
import { rootReducer } from './root-reducer';

// A new store per request on the server and per provider on the client.
// A module-level singleton would leak state between users on the server.
export const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: getDefaultMiddleware => getDefaultMiddleware().concat(healthApi.middleware),
    devTools: process.env.NODE_ENV !== 'production',
  });
