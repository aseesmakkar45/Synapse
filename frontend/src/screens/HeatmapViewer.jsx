// src/screens/HeatmapViewer.jsx
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';

const BASE = 'http://localhost:8000';
const TYPES = [
    { id: 'movement', label: 'Movement' },
    { id: 'boundary_leak', label: 'Boundary Leak' },
    { id: 'coverage_gap', label: 'Coverage Gap' },
    { id: 'zone_risk', label: 'Zone Risk' },
];

export default function HeatmapViewer() {
    const [activeType, setActiveType] = useState('movement');
    const [imageUrl, setImageUrl] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);

    useEffect(() => {
        setLoading(true);
        setError(false);
        axios.get(`${BASE}/api/heatmap/data`)
            .then((r) => {
                let imgKey = activeType;
                if (activeType === 'boundary_leak') imgKey = 'boundary_leaks';
                else if (activeType === 'coverage_gap') imgKey = 'activity_density';
                else if (activeType === 'zone_risk') imgKey = 'risk_zones';
                
                const imgPath = r.data.images[imgKey] || r.data.images.movement;
                setImageUrl(`${BASE}${imgPath}`);
                setLoading(false);
            })
            .catch(() => {
                setImageUrl(null);
                setError(true);
                setLoading(false);
            });
    }, [activeType]);

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="heading-lg">Fielding Heatmap</h2>
                <p className="text-body mt-1">Fielder movement density overlaid on the cricket ground</p>
            </motion.div>

            {/* Type selector */}
            <div className="flex gap-2">
                {TYPES.map((t) => (
                    <button key={t.id}
                        onClick={() => setActiveType(t.id)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${activeType === t.id
                            ? 'text-white'
                            : 'hover:bg-[var(--bg-hover)]'
                            }`}
                        style={{
                            background: activeType === t.id ? 'var(--accent-blue)' : 'transparent',
                            color: activeType === t.id ? 'white' : 'var(--text-secondary)',
                            border: `1px solid ${activeType === t.id ? 'var(--accent-blue)' : 'var(--border-default)'}`,
                        }}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Heatmap display */}
            <motion.div className="card overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {loading ? (
                    <div className="h-96 flex items-center justify-center">
                        <div className="w-8 h-8 rounded-full border-3 border-t-transparent animate-spin"
                            style={{ borderColor: 'var(--accent-blue)', borderTopColor: 'transparent' }} />
                    </div>
                ) : imageUrl ? (
                    <img src={imageUrl} alt={`${activeType} heatmap`} className="w-full rounded-xl" />
                ) : (
                    <div className="h-96 flex items-center justify-center text-center p-8">
                        <div>
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)"
                                strokeWidth="1.5" className="mx-auto mb-3 opacity-40">
                                <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
                            </svg>
                            <p className="text-body">Unable to load heatmap</p>
                            <p className="text-caption mt-1">Please check that the backend server is running</p>
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    );
}
