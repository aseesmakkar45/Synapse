// src/screens/MetricsPanel.jsx
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import Plot from 'react-plotly.js';
import { fetchMetrics } from '../store/metricsSlice';

const PLOTLY_BASE = {
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'rgba(26, 31, 46, 0.7)',
    font: { color: '#e8eaed', family: 'Inter', size: 10 },
    margin: { l: 40, r: 20, t: 30, b: 40 },
    xaxis: { gridcolor: 'rgba(255,255,255,0.04)', linecolor: 'rgba(255,255,255,0.08)' },
    yaxis: { gridcolor: 'rgba(255,255,255,0.04)', linecolor: 'rgba(255,255,255,0.08)' },
};

function GaugeChart({ value, max, label, color }) {
    return (
        <Plot
            data={[{
                type: 'indicator',
                mode: 'gauge+number',
                value,
                gauge: {
                    axis: { range: [0, max], tickcolor: '#6b7280' },
                    bar: { color },
                    bgcolor: 'rgba(26,31,46,0.7)',
                    bordercolor: 'rgba(255,255,255,0.06)',
                    steps: [
                        { range: [0, max * 0.4], color: 'rgba(239,68,68,0.08)' },
                        { range: [max * 0.4, max * 0.7], color: 'rgba(245,158,11,0.08)' },
                        { range: [max * 0.7, max], color: 'rgba(34,197,94,0.08)' },
                    ],
                },
                title: { text: label, font: { color: '#9aa0ab', size: 10 } },
                number: { font: { color, size: 18 } },
            }]}
            layout={{ ...PLOTLY_BASE, height: 160, width: 200 }}
            config={{ displayModeBar: false }}
        />
    );
}

export default function MetricsPanel() {
    const dispatch = useDispatch();
    const { data, loading } = useSelector((s) => s.metrics);

    useEffect(() => { dispatch(fetchMetrics()); }, [dispatch]);

    if (loading || !data || !data.fielder_metrics) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 rounded-full border-3 border-t-transparent animate-spin"
                    style={{ borderColor: 'var(--accent-blue)', borderTopColor: 'transparent' }} />
            </div>
        );
    }

    const allPlayers = data.fielder_metrics;
    const avgReact = (allPlayers.reduce((a, p) => a + p.avg_reaction_time_ms, 0) / allPlayers.length).toFixed(0);
    const avgSpeed = (allPlayers.reduce((a, p) => a + p.avg_chase_speed_ms, 0) / allPlayers.length).toFixed(2);
    const avgThrow = (allPlayers.reduce((a, p) => a + (p.avg_throw_velocity_ms || 20), 0) / allPlayers.length).toFixed(1);
    const avgEFI = (allPlayers.reduce((a, p) => a + p.efficiency_pct, 0) / allPlayers.length).toFixed(1);

    const efiTrace = {
        type: 'bar',
        x: allPlayers.map((p) => p.fielder_name),
        y: allPlayers.map((p) => p.efficiency_pct),
        marker: {
            color: allPlayers.map((p) => p.efficiency_pct > 70 ? '#22c55e' : p.efficiency_pct > 50 ? '#f59e0b' : '#ef4444'),
        },
        text: allPlayers.map((p) => p.efficiency_pct.toFixed(0)),
        textposition: 'outside',
    };

    const radarTrace = {
        type: 'scatterpolar',
        r: [
            parseFloat(avgReact) / 8,
            parseFloat(avgSpeed) * 10,
            parseFloat(avgThrow),
            parseFloat(avgEFI),
            (allPlayers.reduce((a, p) => a + (p.efficiency_pct || 75), 0) / allPlayers.length),
        ],
        theta: ['Reaction', 'Speed', 'Throw Vel', 'FEI', 'Zone Ctrl'],
        fill: 'toself',
        fillcolor: 'rgba(59, 130, 246, 0.08)',
        line: { color: '#3b82f6' },
    };

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="heading-lg">Performance Metrics</h2>
                <p className="text-body mt-1">{allPlayers.length} fielders · {data.team_summary?.total_fielding_events || 0} events analyzed</p>
            </motion.div>

            {/* Gauges */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-1 overflow-x-auto">
                <GaugeChart value={parseFloat(avgReact)} max={800} label="Avg React (ms)" color="#ef4444" />
                <GaugeChart value={parseFloat(avgSpeed)} max={10} label="Avg Speed (m/s)" color="#3b82f6" />
                <GaugeChart value={parseFloat(avgThrow)} max={35} label="Avg Throw (m/s)" color="#f59e0b" />
                <GaugeChart value={parseFloat(avgEFI)} max={100} label="Avg FEI" color="#22c55e" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="card p-5">
                    <h3 className="heading-sm mb-3">Fielding Efficiency Index</h3>
                    <Plot data={[efiTrace]}
                        layout={{
                            ...PLOTLY_BASE, height: 280,
                            xaxis: { ...PLOTLY_BASE.xaxis, title: 'Player' },
                            yaxis: { ...PLOTLY_BASE.yaxis, title: 'FEI', range: [0, 110] }
                        }}
                        config={{ displayModeBar: false }} style={{ width: '100%' }} />
                </div>

                <div className="card p-5">
                    <h3 className="heading-sm mb-3">Team Radar — Avg Metrics</h3>
                    <Plot data={[radarTrace]}
                        layout={{
                            ...PLOTLY_BASE, height: 280,
                            polar: {
                                bgcolor: 'rgba(26,31,46,0.7)',
                                angularaxis: { linecolor: 'rgba(255,255,255,0.06)', tickfont: { color: '#9aa0ab' } },
                                radialaxis: { gridcolor: 'rgba(255,255,255,0.04)', tickfont: { color: '#9aa0ab' } }
                            }
                        }}
                        config={{ displayModeBar: false }} style={{ width: '100%' }} />
                </div>
            </div>

            {/* Data table */}
            <div className="card overflow-x-auto">
                <table className="w-full text-xs">
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--border-default)' }}>
                            {['Player', 'React (ms)', 'Speed (m/s)', 'Throw (m/s)', 'Zone %', 'Misfield', 'FEI', 'Grade'].map((h) => (
                                <th key={h} className="px-3 py-3 text-left font-medium" style={{ color: 'var(--text-muted)' }}>{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {allPlayers.map((p, i) => {
                            const grade = p.efficiency_pct >= 80
                                ? ['Elite', 'var(--accent-green)']
                                : p.efficiency_pct >= 65
                                    ? ['Above Avg', 'var(--accent-blue)']
                                    : p.efficiency_pct >= 50
                                        ? ['Average', 'var(--accent-amber)']
                                        : ['Below Avg', 'var(--accent-red)'];
                            return (
                                <tr key={`${i}-${p.fielder_name}`}
                                    style={{ borderBottom: '1px solid var(--border-subtle)' }}
                                    className="hover:bg-[var(--bg-hover)] transition">
                                    <td className="px-3 py-2 font-medium" style={{ color: 'var(--text-primary)' }}>{p.fielder_name}</td>
                                    <td className="px-3 py-2" style={{ color: 'var(--text-secondary)' }}>{p.avg_reaction_time_ms}</td>
                                    <td className="px-3 py-2" style={{ color: 'var(--text-secondary)' }}>{p.avg_chase_speed_ms}</td>
                                    <td className="px-3 py-2" style={{ color: 'var(--text-secondary)' }}>{p.avg_throw_velocity_ms || '--'}</td>
                                    <td className="px-3 py-2" style={{ color: 'var(--text-secondary)' }}>{p.efficiency_pct}%</td>
                                    <td className="px-3 py-2" style={{ color: 'var(--text-secondary)' }}>{(p.misfield_probability * 100).toFixed(1)}%</td>
                                    <td className="px-3 py-2 font-bold" style={{ color: 'var(--accent-green)' }}>{p.efficiency_pct}</td>
                                    <td className="px-3 py-2 font-semibold" style={{ color: grade[1] }}>{grade[0]}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
