// src/screens/CVTracker.jsx
import React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { Stage, Layer, Rect, Circle, Line, Text as KText } from 'react-konva';
import { fetchVideos, fetchTracks, setSelectedVideo } from '../store/cvSlice';

const FIELD_W = 680;
const FIELD_H = 500;
const FX = 135, FY = 100;

const CLASS_COLORS = {
    fielder: '#22c55e',
    batter: '#ef4444',
    umpire: '#f59e0b',
    bowler: '#3b82f6',
};

function toCanvas(fx, fy) {
    return [(fx / FX) * FIELD_W, (fy / FY) * FIELD_H];
}

function CricketFieldBg() {
    const cx = FIELD_W / 2, cy = FIELD_H / 2;
    const rx = FIELD_W * 0.46, ry = FIELD_H * 0.46;
    const pts = [];
    for (let a = 0; a <= 360; a += 5) {
        const rad = (a * Math.PI) / 180;
        pts.push(cx + rx * Math.cos(rad), cy + ry * Math.sin(rad));
    }
    return (
        <>
            <Rect x={0} y={0} width={FIELD_W} height={FIELD_H} fill="#0d1f14" cornerRadius={12} />
            <Line points={pts} stroke="#22c55e" strokeWidth={2} closed opacity={0.4} />
            <Line
                points={Array.from({ length: 73 }, (_, i) => {
                    const r2 = (i * 5 * Math.PI) / 180;
                    return [cx + rx * 0.45 * Math.cos(r2), cy + ry * 0.45 * Math.sin(r2)];
                }).flat()}
                stroke="#3b82f6"
                strokeWidth={1}
                dash={[6, 4]}
                closed
                opacity={0.3}
            />
            <Rect x={cx - 15} y={cy - 80} width={30} height={160} fill="#b8925a" opacity={0.5} cornerRadius={2} />
        </>
    );
}

export default function CVTracker() {
    const dispatch = useDispatch();
    const { videos, tracks, selectedVideo, loading } = useSelector((s) => s.cv);
    const [frame, setFrame] = useState(0);
    const intervalRef = useRef(null);
    const [playing, setPlaying] = useState(false);

    useEffect(() => { dispatch(fetchVideos()); }, [dispatch]);
    useEffect(() => {
        if (selectedVideo) dispatch(fetchTracks(selectedVideo));
    }, [selectedVideo, dispatch]);

    const maxFrame = tracks ? Math.max(...tracks.tracks.map((t) => t.frame)) : 0;
    const frameData = tracks ? tracks.tracks.filter((t) => t.frame === frame) : [];

    const trails = {};
    if (tracks) {
        const sorted = [...tracks.tracks].sort((a, b) => a.frame - b.frame);
        for (const t of sorted) {
            if (t.frame > frame || t.frame < frame - 10) continue;
            if (!trails[t.player_id]) trails[t.player_id] = [];
            const [cx, cy] = toCanvas(t.field_x, t.field_y);
            trails[t.player_id].push(cx, cy);
        }
    }

    useEffect(() => {
        if (playing) {
            intervalRef.current = setInterval(() => {
                setFrame((f) => { if (f >= maxFrame) { setPlaying(false); return 0; } return f + 4; });
            }, 60);
        } else clearInterval(intervalRef.current);
        return () => clearInterval(intervalRef.current);
    }, [playing, maxFrame]);

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="heading-lg">Player Tracker</h2>
                <p className="text-body mt-1">Real-time player positions on the field — frame-by-frame playback</p>
            </motion.div>

            {/* Controls */}
            <div className="flex flex-wrap items-center gap-3">
                <select
                    className="text-sm rounded-lg px-3 py-2 outline-none"
                    style={{
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-default)',
                        color: 'var(--text-primary)',
                    }}
                    value={selectedVideo || ''}
                    onChange={(e) => dispatch(setSelectedVideo(e.target.value))}
                >
                    {videos.map((v) => (
                        <option key={v.video_id} value={v.video_id}>{v.label}</option>
                    ))}
                </select>
                <button onClick={() => setPlaying((p) => !p)} className="btn btn-primary text-sm px-4 py-2">
                    {playing ? 'Pause' : 'Play'}
                </button>
                <div className="flex-1 flex items-center gap-3">
                    <span className="text-caption">Frame</span>
                    <input type="range" min={0} max={maxFrame} value={frame}
                        onChange={(e) => setFrame(Number(e.target.value))}
                        className="flex-1" style={{ accentColor: 'var(--accent-blue)' }} />
                    <span className="text-sm font-medium w-12 text-right" style={{ color: 'var(--accent-blue)' }}>{frame}</span>
                </div>
            </div>

            {/* Legend */}
            <div className="flex gap-4 flex-wrap">
                {Object.entries(CLASS_COLORS).map(([cls, col]) => (
                    <div key={cls} className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: col }} />
                        <span className="text-caption capitalize">{cls}</span>
                    </div>
                ))}
            </div>

            {/* Konva Stage */}
            <motion.div className="card p-3 overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {loading ? (
                    <div className="flex items-center justify-center" style={{ height: FIELD_H }}>
                        <div className="w-8 h-8 rounded-full border-3 border-t-transparent animate-spin"
                            style={{ borderColor: 'var(--accent-blue)', borderTopColor: 'transparent' }} />
                    </div>
                ) : (
                    <Stage width={FIELD_W} height={FIELD_H} style={{ borderRadius: 12, overflow: 'hidden' }}>
                        <Layer>
                            <CricketFieldBg />
                            {Object.entries(trails).map(([pid, pts]) =>
                                pts.length >= 4 ? (
                                    <Line key={`trail-${pid}`} points={pts} stroke={CLASS_COLORS.fielder}
                                        strokeWidth={1.5} opacity={0.3} tension={0.5} />
                                ) : null
                            )}
                            {frameData.map((t) => {
                                const [cx, cy] = toCanvas(t.field_x, t.field_y);
                                const col = CLASS_COLORS[t.class] || '#9aa0ab';
                                return (
                                    <React.Fragment key={`${t.player_id}-${t.frame}`}>
                                        <Circle x={cx} y={cy} radius={10} fill={col} opacity={0.8} />
                                        <KText x={cx + 12} y={cy - 8} text={`#${t.player_id}`}
                                            fontSize={10} fill={col} />
                                    </React.Fragment>
                                );
                            })}
                        </Layer>
                    </Stage>
                )}
            </motion.div>

            {/* Frame stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                    { label: 'Detections', value: frameData.length },
                    { label: 'Fielders', value: frameData.filter((t) => t.class === 'fielder').length },
                    { label: 'Avg Speed', value: frameData.length ? (frameData.reduce((a, t) => a + t.speed_mps, 0) / frameData.length).toFixed(2) + ' m/s' : '--' },
                    { label: 'Max Speed', value: frameData.length ? Math.max(...frameData.map((t) => t.speed_mps)).toFixed(2) + ' m/s' : '--' },
                ].map((s) => (
                    <div key={s.label} className="card p-3">
                        <p className="text-caption">{s.label}</p>
                        <p className="text-lg font-bold mt-1" style={{ color: 'var(--accent-blue)' }}>{s.value}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
