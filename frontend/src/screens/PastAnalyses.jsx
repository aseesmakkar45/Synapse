// src/screens/PastAnalyses.jsx
import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { loadPastSession, deletePastAnalysis } from '../store/sessionSlice';

export default function PastAnalyses() {
    const dispatch = useDispatch();
    const pastAnalyses = useSelector((s) => s.session.pastAnalyses);

    const handleLoad = useCallback((sessionId) => {
        dispatch(loadPastSession(sessionId));
    }, [dispatch]);

    return (
        <div className="space-y-6 max-w-3xl mx-auto">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="heading-lg">Past Analyses</h2>
                <p className="text-body mt-1">History of all videos you've analyzed — click any to resume.</p>
            </motion.div>

            {pastAnalyses.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="card p-10 text-center">
                    <div className="mx-auto mb-4 w-14 h-14 rounded-full flex items-center justify-center"
                        style={{ background: 'var(--bg-elevated)' }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)"
                            strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                        </svg>
                    </div>
                    <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>No analyses yet</p>
                    <p className="text-caption mt-1">Upload a match video to get started</p>
                </motion.div>
            ) : (
                <div className="space-y-2">
                    <div className="flex items-center justify-end mb-1">
                        <span className="text-caption">{pastAnalyses.length} session{pastAnalyses.length !== 1 ? 's' : ''}</span>
                    </div>
                    <AnimatePresence>
                        {pastAnalyses.map((analysis, i) => (
                            <motion.div key={analysis.sessionId}
                                initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 8, height: 0 }}
                                transition={{ delay: 0.04 * i }}
                                onClick={() => handleLoad(analysis.sessionId)}
                                className="card p-4 flex items-center gap-3 cursor-pointer transition-all hover:shadow-md"
                                style={{ borderColor: 'var(--border-subtle)' }}
                                onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent-blue)'}
                                onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-subtle)'}
                            >
                                <div className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold"
                                    style={{ background: 'var(--accent-green-muted)', color: 'var(--accent-green)' }}>
                                    {i + 1}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                                        {analysis.fileName}
                                    </p>
                                    <p className="text-caption">
                                        {(analysis.fileSize / (1024 * 1024)).toFixed(1)} MB · {new Date(analysis.analyzedAt).toLocaleDateString()}
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); dispatch(deletePastAnalysis(analysis.sessionId)); }}
                                        className="p-1.5 rounded-md transition-colors hover:bg-[var(--accent-red-muted)]"
                                        title="Delete analysis"
                                    >
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-red)"
                                            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <polyline points="3 6 5 6 21 6" />
                                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                        </svg>
                                    </button>
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)"
                                        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="9 18 15 12 9 6" />
                                    </svg>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
