// src/screens/FieldPlacement.jsx
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { fetchPlacement } from '../store/mlSlice';

const SVG_W = 680, SVG_H = 520;
const FX = 135, FY = 100;
const CX = SVG_W / 2, CY = SVG_H / 2;
const RX = SVG_W * 0.46, RY = SVG_H * 0.46;

function toSVG(fx, fy) {
    return [(fx / FX) * SVG_W, ((FY - fy) / FY) * SVG_H + 10];
}

const RISK_COLORS = { low: '#22c55e', mid: '#f59e0b', high: '#ef4444' };
function riskColor(r) { return r < 0.15 ? RISK_COLORS.low : r < 0.25 ? RISK_COLORS.mid : RISK_COLORS.high; }

function CricketGroundSVG({ placements, hovered, onHover }) {
    const ellipsePath = () => {
        const pts = [];
        for (let a = 0; a <= 360; a += 5) {
            const rad = (a * Math.PI) / 180;
            pts.push(`${CX + RX * Math.cos(rad)},${CY + RY * Math.sin(rad)}`);
        }
        return `M${pts.join('L')}Z`;
    };
    const innerPath = () => {
        const pts = [];
        for (let a = 0; a <= 360; a += 5) {
            const rad = (a * Math.PI) / 180;
            pts.push(`${CX + RX * 0.44 * Math.cos(rad)},${CY + RY * 0.44 * Math.sin(rad)}`);
        }
        return `M${pts.join('L')}Z`;
    };

    return (
        <svg width={SVG_W} height={SVG_H} className="rounded-xl w-full" viewBox={`0 0 ${SVG_W} ${SVG_H}`} preserveAspectRatio="xMidYMid meet">
            <rect width={SVG_W} height={SVG_H} fill="#0d1f14" rx={12} />
            <path d={ellipsePath()} fill="#0f2a1a" stroke="#22c55e" strokeWidth={2} opacity={0.5} />
            <path d={innerPath()} fill="none" stroke="#3b82f6" strokeWidth={1.5} strokeDasharray="8 5" opacity={0.3} />
            <rect x={CX - 16} y={CY - 90} width={32} height={180} fill="#b8925a" opacity={0.5} rx={3} />
            <line x1={CX - 18} y1={CY - 90} x2={CX + 18} y2={CY - 90} stroke="white" strokeWidth={1.5} />
            <line x1={CX - 18} y1={CY + 90} x2={CX + 18} y2={CY + 90} stroke="white" strokeWidth={1.5} />
            <text x={CX + 10} y={CY - RY * 0.44 - 8} fill="#3b82f6" fontSize={10} opacity={0.5}>30-yard</text>

            {placements.map((p, i) => {
                const fx = p.field_x || 0;
                const fy = p.field_y || 0;
                const [sx, sy] = toSVG(fx, fy);
                const isHov = hovered === i;
                const col = riskColor(p.boundary_risk || 0);
                return (
                    <g key={i} onMouseEnter={() => onHover(i)} onMouseLeave={() => onHover(null)} style={{ cursor: 'pointer' }}>
                        <circle cx={sx} cy={sy} r={isHov ? 16 : 11} fill={col} opacity={0.2} />
                        <circle cx={sx} cy={sy} r={isHov ? 9 : 7} fill={col} opacity={0.85} />
                        <text x={sx + 12} y={sy + 4} fill={col} fontSize={9} fontFamily="Inter">
                            #{p.recommendation_rank || i + 1}
                        </text>
                        {isHov && (
                            <g>
                                <rect x={sx + 15} y={sy - 22} width={110} height={42} fill="rgba(15,20,25,0.95)"
                                    stroke={col} strokeWidth={1} rx={6} />
                                <text x={sx + 20} y={sy - 8} fill="#e8eaed" fontSize={9} fontFamily="Inter">
                                    Rank #{p.recommendation_rank || i + 1}
                                </text>
                                <text x={sx + 20} y={sy + 4} fill="#9aa0ab" fontSize={8} fontFamily="Inter">
                                    Risk: {((p.boundary_risk || 0) * 100).toFixed(1)}%  Zone {p.zone_id || 'N/A'}
                                </text>
                                <text x={sx + 20} y={sy + 16} fill="#9aa0ab" fontSize={8} fontFamily="Inter">
                                    ({(p.field_x || 0).toFixed(0)}m, {(p.field_y || 0).toFixed(0)}m)
                                </text>
                            </g>
                        )}
                    </g>
                );
            })}
        </svg>
    );
}

export default function FieldPlacement() {
    const dispatch = useDispatch();
    const { placement, loading } = useSelector((s) => s.ml);
    const [hovered, setHovered] = useState(null);

    useEffect(() => { dispatch(fetchPlacement()); }, [dispatch]);

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="heading-lg">Field Placement</h2>
                <p className="text-body mt-1">Recommended fielder positions based on boundary risk analysis</p>
            </motion.div>

            <div className="flex gap-5 flex-wrap text-xs">
                {[
                    [RISK_COLORS.low, 'Low Risk (< 15%)'],
                    [RISK_COLORS.mid, 'Medium Risk (15-25%)'],
                    [RISK_COLORS.high, 'High Risk (> 25%)'],
                ].map(([c, l]) => (
                    <div key={l} className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
                        <span className="text-caption">{l}</span>
                    </div>
                ))}
            </div>

            {loading || !placement || !placement.recommendations ? (
                <div className="flex items-center justify-center h-64">
                    <div className="w-8 h-8 rounded-full border-3 border-t-transparent animate-spin"
                        style={{ borderColor: 'var(--accent-blue)', borderTopColor: 'transparent' }} />
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    <div className="lg:col-span-2 card p-4">
                        <CricketGroundSVG placements={placement.recommendations} hovered={hovered} onHover={setHovered} />
                    </div>

                    <div className="card p-5 space-y-4">
                        <h3 className="heading-sm">Top Recommendations</h3>
                        <div className="space-y-2">
                            {placement.recommendations.map((p, i) => {
                                const col = riskColor(p.boundary_risk);
                                return (
                                    <motion.div
                                        key={i}
                                        className="card p-3 cursor-pointer transition-all"
                                        style={{
                                            borderColor: hovered === i ? col : 'var(--border-subtle)',
                                            transform: hovered === i ? 'scale(1.02)' : 'scale(1)',
                                        }}
                                        onMouseEnter={() => setHovered(i)}
                                        onMouseLeave={() => setHovered(null)}
                                        initial={{ opacity: 0, x: 10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.03 }}
                                    >
                                        <div className="flex justify-between items-center">
                                            <span className="text-xs font-medium" style={{ color: 'var(--text-primary)' }}>
                                                #{p.recommendation_rank || i + 1}
                                            </span>
                                            <span className="text-xs font-bold" style={{ color: col }}>
                                                {((p.boundary_risk || 0) * 100).toFixed(1)}%
                                            </span>
                                        </div>
                                        <div className="text-caption mt-0.5">
                                            ({(p.field_x || 0).toFixed(0)}m, {(p.field_y || 0).toFixed(0)}m) · Zone {p.zone_id || 'N/A'}
                                        </div>
                                        <div className="mt-1.5 h-1 rounded" style={{ background: 'var(--bg-hover)' }}>
                                            <div className="h-1 rounded transition-all"
                                                style={{ width: `${p.boundary_risk * 100}%`, background: col }} />
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
