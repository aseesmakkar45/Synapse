// src/store/mlSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const BASE = 'http://localhost:8000';

export const fetchMLInsights = createAsyncThunk('ml/fetchInsights', async () => {
    const r = await axios.get(`${BASE}/api/ml/results`);
    return r.data;
});

export const fetchPlacement = createAsyncThunk('ml/fetchPlacement', async () => {
    const r = await axios.get(`${BASE}/api/ml/placement`);
    return r.data;
});

const mlSlice = createSlice({
    name: 'ml',
    initialState: { insights: null, placement: [], loading: false },
    extraReducers: (b) => {
        b.addCase(fetchMLInsights.pending, (s) => { s.loading = true; });
        b.addCase(fetchMLInsights.fulfilled, (s, a) => { s.loading = false; s.insights = a.payload; });
        b.addCase(fetchPlacement.fulfilled, (s, a) => { s.placement = a.payload; });
    },
});
export default mlSlice.reducer;
