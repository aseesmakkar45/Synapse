// src/screens/DashboardOverview.jsx
import { useEffect, useRef, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { fetchMLInsights } from '../store/mlSlice';
import { fetchMetrics } from '../store/metricsSlice';
import {
    SESSION_STATES,
    startUpload,
    startProcessing,
    updateProcessingProgress,
    analysisComplete,
} from '../store/sessionSlice';

// ── Processing step messages ───────────────────────────────────
const PROCESSING_STEPS = [
    { at: 5, msg: 'Detecting players in frames...' },
    { at: 15, msg: 'Tracking fielder movements...' },
    { at: 30, msg: 'Computing field coordinates...' },
    { at: 45, msg: 'Generating movement heatmaps...' },
    { at: 60, msg: 'Analyzing zone coverage...' },
    { at: 75, msg: 'Building placement recommendations...' },
    { at: 85, msg: 'Generating strategy cards...' },
    { at: 95, msg: 'Finalizing analysis...' },
];

// ════════════════════════════════════════════════════════════════
// NO DATA — Upload Match Video
// ════════════════════════════════════════════════════════════════
function UploadView() {
    const dispatch = useDispatch();
    const fileRef = useRef(null);
    const [dragActive, setDragActive] = useState(false);

    const handleFile = useCallback((file) => {
        if (!file) return;
        if (!file.type.startsWith('video/')) {
            alert('Please upload a video file (.mp4, .mov, etc.)');
            return;
        }
        dispatch(startUpload({
            name: file.name,
            size: file.size,
            type: file.type,
            lastModified: file.lastModified,
        }));
        simulateAnalysis(dispatch);
    }, [dispatch]);

    const onDrop = useCallback((e) => {
        e.preventDefault();
        setDragActive(false);
        if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
    }, [handleFile]);

    const onDragOver = useCallback((e) => { e.preventDefault(); setDragActive(true); }, []);
    const onDragLeave = useCallback(() => setDragActive(false), []);

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="heading-lg">Upload Match Video</h2>
                <p className="text-body mt-1">Upload a cricket match video to begin AI-powered fielding analysis.</p>
            </motion.div>

            {/* Drag & drop zone */}
            <motion.div
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onClick={() => fileRef.current?.click()}
                className="rounded-2xl cursor-pointer transition-all duration-200 flex flex-col items-center justify-center text-center"
                style={{
                    height: '60vh',
                    border: `2px dashed ${dragActive ? 'var(--accent-blue)' : 'var(--border-strong)'}`,
                    background: dragActive
                        ? 'var(--accent-blue-muted)'
                        : 'linear-gradient(145deg, var(--bg-elevated), var(--bg-surface))',
                }}
            >
                <div className="w-16 h-16 rounded-full flex items-center justify-center mb-4"
                    style={{ background: 'var(--accent-blue-muted)' }}>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent-blue)"
                        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                </div>
                <p className="text-sm font-semibold mb-1" style={{ color: dragActive ? 'var(--accent-blue)' : 'var(--text-primary)' }}>
                    {dragActive ? 'Drop your video here' : 'Click to upload or drag & drop'}
                </p>
                <p className="text-caption">Supported formats: MP4, MOV, AVI</p>
            </motion.div>

            <input ref={fileRef} type="file" accept="video/*" className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])} />
        </div>
    );
}

// ════════════════════════════════════════════════════════════════
// UPLOADING / PROCESSING — Progress Screen
// ════════════════════════════════════════════════════════════════
function ProcessingView() {
    const { status, analysisProgress, progressMessage, uploadedFile } = useSelector((s) => s.session);

    return (
        <div className="flex items-center justify-center min-h-[70vh]">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="w-full max-w-md text-center">
                {/* Spinner */}
                <div className="mx-auto mb-6 relative" style={{ width: 80, height: 80 }}>
                    <svg width="80" height="80" viewBox="0 0 80 80" className="animate-spin" style={{ animationDuration: '2s' }}>
                        <circle cx="40" cy="40" r="34" fill="none" stroke="var(--border-default)" strokeWidth="4" />
                        <circle cx="40" cy="40" r="34" fill="none" stroke="var(--accent-blue)" strokeWidth="4"
                            strokeDasharray={`${analysisProgress * 2.14} 214`}
                            strokeLinecap="round" transform="rotate(-90 40 40)"
                            style={{ transition: 'stroke-dasharray 0.5s ease' }} />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-sm font-bold"
                        style={{ color: 'var(--accent-blue)' }}>
                        {Math.round(analysisProgress)}%
                    </span>
                </div>

                <h2 className="heading-lg mb-2">
                    {status === SESSION_STATES.UPLOADING ? 'Uploading Video' : 'Analyzing Match'}
                </h2>
                <p className="text-body mb-6">{progressMessage}</p>

                {uploadedFile && (
                    <div className="card p-4 text-left">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                                style={{ background: 'var(--accent-blue-muted)' }}>
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-blue)"
                                    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polygon points="23 7 16 12 23 17 23 7" />
                                    <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                                </svg>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                                    {uploadedFile.name}
                                </p>
                                <p className="text-caption">
                                    {(uploadedFile.size / (1024 * 1024)).toFixed(1)} MB · {uploadedFile.type}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="mt-4 rounded-full overflow-hidden h-1.5" style={{ background: 'var(--bg-elevated)' }}>
                    <div className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${analysisProgress}%`, background: 'var(--accent-blue)' }} />
                </div>
            </motion.div>
        </div>
    );
}

// ════════════════════════════════════════════════════════════════
// ANALYZED — Dashboard Content
// ════════════════════════════════════════════════════════════════
function AnalyzedView() {
    const dispatch = useDispatch();
    const { insights } = useSelector((s) => s.ml);
    const { data: metricsData } = useSelector((s) => s.metrics);

    useEffect(() => {
        dispatch(fetchMLInsights());
        dispatch(fetchMetrics());
    }, [dispatch]);

    const avgEff = metricsData?.team_summary?.team_efficiency_pct
        ? metricsData.team_summary.team_efficiency_pct.toFixed(1)
        : '--';
    const totalFielders = metricsData?.fielder_metrics?.length || '--';
    const zoneLeakAcc = insights?.zone_leakage?.accuracy ? `${(insights.zone_leakage.accuracy * 100).toFixed(1)}%` : '--';

    const kpis = [
        { label: 'Avg Fielding Efficiency', value: avgEff, unit: '/ 100', color: 'green' },
        { label: 'Fielders Tracked', value: totalFielders, unit: 'total', color: 'purple' },
        { label: 'Zone Leak Prediction', value: zoneLeakAcc, color: 'amber' },
    ];

    const colorMap = {
        green: { text: 'var(--accent-green)' },
        purple: { text: 'var(--accent-purple)' },
        amber: { text: 'var(--accent-amber)' },
    };

    return (
        <div className="space-y-8">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="heading-lg">Dashboard Overview</h2>
                <p className="text-body mt-1">Fielding analytics summary across all analyzed sessions</p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {kpis.map((k, i) => (
                    <motion.div key={k.label} initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                        className="card p-5">
                        <p className="text-caption mb-2">{k.label}</p>
                        <p className="text-2xl font-bold" style={{ color: colorMap[k.color].text }}>
                            {k.value}
                            {k.unit && <span className="text-xs font-normal ml-1" style={{ color: 'var(--text-muted)' }}>{k.unit}</span>}
                        </p>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}

// ── Simulated analysis pipeline ────────────────────────────────
function simulateAnalysis(dispatch) {
    let uploadProg = 0;
    const uploadInterval = setInterval(() => {
        uploadProg += Math.random() * 20 + 5;
        if (uploadProg >= 100) {
            uploadProg = 100;
            clearInterval(uploadInterval);
            dispatch(startProcessing());
            simulateProcessing(dispatch);
        }
        dispatch(updateProcessingProgress({ progress: Math.min(uploadProg, 100), message: 'Uploading video...' }));
    }, 200);
}

function simulateProcessing(dispatch) {
    let prog = 0;
    const interval = setInterval(() => {
        prog += Math.random() * 4 + 1;
        if (prog >= 100) {
            prog = 100;
            clearInterval(interval);
            dispatch(analysisComplete());
        }
        const step = PROCESSING_STEPS.filter((s) => s.at <= prog).pop();
        dispatch(updateProcessingProgress({
            progress: Math.min(prog, 100),
            message: step?.msg || 'Processing...',
        }));
    }, 300);
}

// ── Main export ────────────────────────────────────────────────
export default function DashboardOverview() {
    const status = useSelector((s) => s.session.status);

    switch (status) {
        case SESSION_STATES.NO_DATA:
            return <UploadView />;
        case SESSION_STATES.UPLOADING:
        case SESSION_STATES.PROCESSING:
            return <ProcessingView />;
        case SESSION_STATES.ANALYZED:
            return <AnalyzedView />;
        default:
            return <UploadView />;
    }
}
