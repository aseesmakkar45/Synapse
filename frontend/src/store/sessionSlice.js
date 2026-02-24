// src/store/sessionSlice.js
import { createSlice } from '@reduxjs/toolkit';

// ── Session States ─────────────────────────────────────────────
export const SESSION_STATES = {
    NO_DATA: 'NO_DATA',
    UPLOADING: 'UPLOADING',
    PROCESSING: 'PROCESSING',
    ANALYZED: 'ANALYZED',
};

// ── LocalStorage persistence ───────────────────────────────────
const STORAGE_KEY = 'cricsense_session';
const HISTORY_KEY = 'cricsense_history';

function loadFromStorage() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

function loadHistory() {
    try {
        const raw = localStorage.getItem(HISTORY_KEY);
        if (!raw) return [];
        return JSON.parse(raw);
    } catch {
        return [];
    }
}

function saveToStorage(state) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            status: state.status,
            sessionId: state.sessionId,
            uploadedFile: state.uploadedFile,
            analysisProgress: state.analysisProgress,
            progressMessage: state.progressMessage,
            startedAt: state.startedAt,
            completedAt: state.completedAt,
        }));
        localStorage.setItem(HISTORY_KEY, JSON.stringify(state.pastAnalyses));
    } catch { /* silent */ }
}

// ── Initial state ──────────────────────────────────────────────
const persisted = loadFromStorage();

const defaultState = {
    status: SESSION_STATES.NO_DATA,
    sessionId: null,
    uploadedFile: null,       // { name, size, type, lastModified }
    analysisProgress: 0,      // 0–100
    progressMessage: '',
    startedAt: null,
    completedAt: null,
    pastAnalyses: [],         // [{ sessionId, fileName, fileSize, analyzedAt }]
};

const initialState = persisted
    ? { ...defaultState, ...persisted, pastAnalyses: loadHistory() }
    : defaultState;

// ── Slice ──────────────────────────────────────────────────────
const sessionSlice = createSlice({
    name: 'session',
    initialState,
    reducers: {
        startUpload(state, action) {
            state.status = SESSION_STATES.UPLOADING;
            state.sessionId = `session_${Date.now()}`;
            state.uploadedFile = action.payload; // { name, size, type }
            state.analysisProgress = 0;
            state.progressMessage = 'Uploading video...';
            state.startedAt = new Date().toISOString();
            state.completedAt = null;
            saveToStorage(state);
        },

        updateUploadProgress(state, action) {
            state.analysisProgress = action.payload;
            saveToStorage(state);
        },

        startProcessing(state) {
            state.status = SESSION_STATES.PROCESSING;
            state.analysisProgress = 0;
            state.progressMessage = 'Initializing analysis pipeline...';
            saveToStorage(state);
        },

        updateProcessingProgress(state, action) {
            state.analysisProgress = action.payload.progress;
            state.progressMessage = action.payload.message || state.progressMessage;
            saveToStorage(state);
        },

        analysisComplete(state) {
            state.status = SESSION_STATES.ANALYZED;
            state.analysisProgress = 100;
            state.progressMessage = 'Analysis complete';
            state.completedAt = new Date().toISOString();
            // Log this analysis to history
            if (state.uploadedFile) {
                state.pastAnalyses.unshift({
                    sessionId: state.sessionId,
                    fileName: state.uploadedFile.name,
                    fileSize: state.uploadedFile.size,
                    analyzedAt: state.completedAt,
                });
            }
            saveToStorage(state);
        },

        resetSession(state) {
            const history = state.pastAnalyses;
            Object.assign(state, defaultState);
            state.pastAnalyses = history; // preserve history
            saveToStorage(state);
        },

        // Load a past analysis session
        loadPastSession(state, action) {
            const sessionId = action.payload;
            const found = state.pastAnalyses.find((a) => a.sessionId === sessionId);
            if (found) {
                state.status = SESSION_STATES.ANALYZED;
                state.sessionId = found.sessionId;
                state.uploadedFile = { name: found.fileName, size: found.fileSize, type: 'video/mp4' };
                state.analysisProgress = 100;
                state.progressMessage = 'Analysis complete';
                state.completedAt = found.analyzedAt;
                saveToStorage(state);
            }
        },

        // Delete a past analysis entry
        deletePastAnalysis(state, action) {
            state.pastAnalyses = state.pastAnalyses.filter((a) => a.sessionId !== action.payload);
            saveToStorage(state);
        },

        // For dev/demo: jump straight to ANALYZED
        setAnalyzed(state) {
            state.status = SESSION_STATES.ANALYZED;
            state.sessionId = state.sessionId || `session_demo`;
            state.analysisProgress = 100;
            state.completedAt = new Date().toISOString();
            saveToStorage(state);
        },
    },
});

export const {
    startUpload,
    updateUploadProgress,
    startProcessing,
    updateProcessingProgress,
    analysisComplete,
    resetSession,
    loadPastSession,
    deletePastAnalysis,
    setAnalyzed,
} = sessionSlice.actions;

export default sessionSlice.reducer;
