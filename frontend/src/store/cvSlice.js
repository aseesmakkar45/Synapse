// src/store/cvSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const BASE = 'http://localhost:8000';

export const fetchVideos = createAsyncThunk('cv/fetchVideos', async () => {
    return [{ video_id: 'demo1', label: 'Match Highlights (Demo)' }];
});

export const fetchTracks = createAsyncThunk('cv/fetchTracks', async (videoId) => {
    const r = await axios.get(`${BASE}/api/cv/tracking`, { params: { video_id: videoId } });
    return { tracks: r.data.sample_tracks || [] };
});

const cvSlice = createSlice({
    name: 'cv',
    initialState: { videos: [], tracks: null, selectedVideo: null, loading: false, error: null },
    reducers: {
        setSelectedVideo: (s, a) => { s.selectedVideo = a.payload; },
    },
    extraReducers: (b) => {
        b.addCase(fetchVideos.fulfilled, (s, a) => { s.videos = a.payload; if (a.payload.length) s.selectedVideo = a.payload[0].video_id; });
        b.addCase(fetchTracks.pending, (s) => { s.loading = true; });
        b.addCase(fetchTracks.fulfilled, (s, a) => { s.loading = false; s.tracks = a.payload; });
        b.addCase(fetchTracks.rejected, (s, a) => { s.loading = false; s.error = a.error.message; });
    },
});

export const { setSelectedVideo } = cvSlice.actions;
export default cvSlice.reducer;
