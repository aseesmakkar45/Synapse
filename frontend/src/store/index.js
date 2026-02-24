// src/store/index.js
import { configureStore } from '@reduxjs/toolkit';
import cvSlice from './cvSlice';
import mlSlice from './mlSlice';
import metricsSlice from './metricsSlice';
import strategySlice from './strategySlice';
import sessionSlice from './sessionSlice';

export const store = configureStore({
    reducer: {
        session: sessionSlice,
        cv: cvSlice,
        ml: mlSlice,
        metrics: metricsSlice,
        strategy: strategySlice,
    },
});
