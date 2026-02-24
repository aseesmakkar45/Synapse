// src/store/strategySlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const BASE = 'http://localhost:8000';

export const fetchStrategyCards = createAsyncThunk('strategy/fetch', async () => {
    const r = await axios.get(`${BASE}/api/strategy/cards`);
    return r.data;
});

const strategySlice = createSlice({
    name: 'strategy',
    initialState: { cards: [], loading: false },
    extraReducers: (b) => {
        b.addCase(fetchStrategyCards.pending, (s) => { s.loading = true; });
        b.addCase(fetchStrategyCards.fulfilled, (s, a) => { s.loading = false; s.cards = a.payload; });
    },
});
export default strategySlice.reducer;
