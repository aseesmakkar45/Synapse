// src/screens/StrategyCards.jsx
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchStrategyCards } from '../store/strategySlice';

const CARD_STYLES = {
    team_strategy: { color: 'var(--accent-green)', bg: 'var(--accent-green-muted)', label: 'TEAM SUMMARY' },
    fielder: { color: 'var(--accent-blue)', bg: 'var(--accent-blue-muted)', label: 'PLAYER CARD' },
    bowler_setup: { color: 'var(--accent-purple)', bg: 'var(--accent-purple-muted)', label: 'BOWLER SETUP' },
    batter_matchup: { color: 'var(--accent-amber)', bg: 'var(--accent-amber-muted)', label: 'BATTER MATCHUP' },
    risk_zones: { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.15)', label: 'RISK ZONES' },
};

const CARD_TYPES = ['all', 'team_strategy', 'fielder', 'bowler_setup', 'batter_matchup', 'risk_zones'];
const TYPE_LABELS = { all: 'All', team_strategy: 'Team', fielder: 'Players', bowler_setup: 'Bowlers', batter_matchup: 'Batters', risk_zones: 'Risk Zones' };

function StrategyCard({ card }) {
    const style = CARD_STYLES[card.type] || CARD_STYLES.fielder;
    const [expanded, setExpanded] = useState(false);

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="card p-5 cursor-pointer hover:shadow-md transition-all"
            onClick={() => setExpanded((e) => !e)}
            style={{ borderColor: expanded ? style.color : 'var(--border-subtle)' }}
        >
            <div className="flex items-start justify-between mb-3">
                <span className="pill text-xs font-semibold"
                    style={{ background: style.bg, color: style.color }}>
                    {style.label}
                </span>
                <span className="text-caption">{expanded ? 'collapse' : 'expand'}</span>
            </div>

            <h3 className="text-sm font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                {card.title}
            </h3>

            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {card.subtitle}
            </p>

            <AnimatePresence>
                {expanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="mt-4 space-y-3 overflow-hidden"
                    >
                        {card.strengths?.length > 0 && (
                            <div>
                                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--accent-green)' }}>Strengths</p>
                                {card.strengths.map((s, i) => <p key={i} className="text-xs" style={{ color: 'var(--text-secondary)' }}>• {s}</p>)}
                            </div>
                        )}
                        {card.weaknesses?.length > 0 && (
                            <div>
                                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--accent-red)' }}>Weaknesses</p>
                                {card.weaknesses.map((w, i) => <p key={i} className="text-xs" style={{ color: 'var(--text-secondary)' }}>• {w}</p>)}
                            </div>
                        )}
                        {card.recommendation && (
                            <p className="text-xs italic pl-3"
                                style={{ color: 'var(--accent-amber)', borderLeft: '2px solid var(--accent-amber)' }}>
                                {card.recommendation}
                            </p>
                        )}
                        {card.aggressive_field && (
                            <div>
                                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--accent-red)' }}>Aggressive Field</p>
                                <div className="flex flex-wrap gap-1">
                                    {card.aggressive_field.map((p, i) => (
                                        <span key={i} className="px-2 py-0.5 text-xs rounded"
                                            style={{ background: 'var(--bg-hover)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}>{p}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                        {card.defensive_field && (
                            <div>
                                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--accent-blue)' }}>Defensive Field</p>
                                <div className="flex flex-wrap gap-1">
                                    {card.defensive_field.map((p, i) => (
                                        <span key={i} className="px-2 py-0.5 text-xs rounded"
                                            style={{ background: 'var(--bg-hover)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}>{p}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                        {card.recommended_field && (
                            <div>
                                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--accent-blue)' }}>Recommended Field</p>
                                <div className="flex flex-wrap gap-1">
                                    {card.recommended_field.map((p, i) => (
                                        <span key={i} className="px-2 py-0.5 text-xs rounded"
                                            style={{ background: 'var(--bg-hover)', color: 'var(--text-secondary)', border: '1px solid var(--border-subtle)' }}>{p}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                        {card.adjustments?.length > 0 && (
                            <div>
                                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--accent-amber)' }}>Adjustments</p>
                                {card.adjustments.map((s, i) => <p key={i} className="text-xs" style={{ color: 'var(--text-secondary)' }}>• {s}</p>)}
                            </div>
                        )}
                        {card.insights?.length > 0 && (
                            <div>
                                <p className="text-xs font-semibold mb-1" style={{ color: 'var(--accent-green)' }}>Insights</p>
                                {card.insights.map((s, i) => <p key={i} className="text-xs" style={{ color: 'var(--text-secondary)' }}>• {s}</p>)}
                            </div>
                        )}
                        {card.zones?.length > 0 && (
                            <div>
                                <p className="text-xs font-semibold mb-1" style={{ color: '#ef4444' }}>Risk Zones</p>
                                {card.zones.map((z, i) => <p key={i} className="text-xs" style={{ color: 'var(--text-secondary)' }}>• {z.name}: {z.leak_pct} ({z.action})</p>)}
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

export default function StrategyCards() {
    const dispatch = useDispatch();
    const { cards, loading } = useSelector((s) => s.strategy);
    const [filter, setFilter] = useState('all');

    useEffect(() => { dispatch(fetchStrategyCards()); }, [dispatch]);

    const filtered = filter === 'all' ? cards : cards.filter((c) => c.type === filter);

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="heading-lg">Strategy Cards</h2>
                <p className="text-body mt-1">Auto-generated analyst cards — player reports · bowler setups · batter matchups</p>
            </motion.div>

            <div className="flex gap-2 flex-wrap items-center">
                {CARD_TYPES.map((t) => (
                    <button key={t} onClick={() => setFilter(t)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                        style={{
                            background: filter === t ? 'var(--accent-blue)' : 'transparent',
                            color: filter === t ? 'white' : 'var(--text-secondary)',
                            border: `1px solid ${filter === t ? 'var(--accent-blue)' : 'var(--border-default)'}`,
                        }}>
                        {TYPE_LABELS[t]}
                    </button>
                ))}
                <span className="ml-auto text-caption">{filtered.length} cards</span>
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-48">
                    <div className="w-8 h-8 rounded-full border-3 border-t-transparent animate-spin"
                        style={{ borderColor: 'var(--accent-blue)', borderTopColor: 'transparent' }} />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <AnimatePresence>
                        {filtered.map((card, i) => <StrategyCard key={i} card={card} />)}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
