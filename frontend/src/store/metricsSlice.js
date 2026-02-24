// src/store/metricsSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const BASE = 'http://localhost:8000';

export const fetchMetrics = createAsyncThunk('metrics/fetchAll', async () => {
    const r = await axios.get(`${BASE}/api/performance/metrics`);
    return r.data;
});

const metricsSlice = createSlice({
    name: 'metrics',
    initialState: { data: [], loading: false },
    extraReducers: (b) => {
        b.addCase(fetchMetrics.pending, (s) => { s.loading = true; });
        b.addCase(fetchMetrics.fulfilled, (s, a) => { s.loading = false; s.data = a.payload; });
    },
});
export default metricsSlice.reducer;
