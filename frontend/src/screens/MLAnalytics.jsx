// src/screens/MLAnalytics.jsx
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import Plot from 'react-plotly.js';
import { fetchMLInsights } from '../store/mlSlice';

const PLOTLY_LAYOUT = {
    paper_bgcolor: 'transparent',
    plot_bgcolor: 'rgba(26, 31, 46, 0.8)',
    font: { color: '#e8eaed', family: 'Inter, sans-serif', size: 11 },
    margin: { l: 50, r: 20, t: 40, b: 50 },
    xaxis: { gridcolor: 'rgba(255,255,255,0.04)', linecolor: 'rgba(255,255,255,0.08)' },
    yaxis: { gridcolor: 'rgba(255,255,255,0.04)', linecolor: 'rgba(255,255,255,0.08)' },
};

export default function MLAnalytics() {
    const dispatch = useDispatch();
    const { insights, loading } = useSelector((s) => s.ml);

    useEffect(() => { dispatch(fetchMLInsights()); }, [dispatch]);

    if (loading || !insights) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 rounded-full border-3 border-t-transparent animate-spin"
                    style={{ borderColor: 'var(--accent-blue)', borderTopColor: 'transparent' }} />
            </div>
        );
    }

    const { clustering: kmeans, zone_leakage: random_forest, field_placement: xgboost } = insights;

    const clusterTrace = {
        type: 'scatter', mode: 'markers',
        x: kmeans.clusters.map((c) => c.center_x),
        y: kmeans.clusters.map((c) => c.center_y),
        marker: {
            size: kmeans.clusters.map((c) => Math.max(12, c.size / 10)),
            color: kmeans.clusters.map((c) => c.leak_score || 0.5),
            colorscale: [[0, '#22c55e'], [0.5, '#f59e0b'], [1, '#ef4444']],
            showscale: true,
            colorbar: { title: 'Leak Score', tickfont: { color: '#9aa0ab' }, titlefont: { color: '#9aa0ab' } },
        },
        text: kmeans.clusters.map((c) => `Zone ${c.cluster_id}<br>Fielders: ${c.size}<br>Leak Risk: ${((c.leak_score || 0.5) * 100).toFixed(1)}%`),
        hoverinfo: 'text',
    };

    const zones = random_forest.zone_leakage_probabilities || { 'Fine Leg': 0.15, 'Mid-wicket': 0.45, 'Cover': 0.38, 'Point': 0.22, 'Third Man': 0.12 };
    const zoneTrace = {
        type: 'bar',
        x: Object.keys(zones), y: Object.values(zones),
        marker: {
            color: Object.values(zones).map((v) => v > 0.35 ? '#ef4444' : v > 0.25 ? '#f59e0b' : '#22c55e'),
        },
    };

    const rfTrace = {
        type: 'bar', orientation: 'h',
        x: Object.values(random_forest.feature_importances),
        y: Object.keys(random_forest.feature_importances),
        marker: { color: '#3b82f6', opacity: 0.8 },
    };

    const xgbTrace = {
        type: 'bar', orientation: 'h',
        x: Object.values(xgboost.feature_importances),
        y: Object.keys(xgboost.feature_importances),
        marker: { color: '#22c55e', opacity: 0.8 },
    };

    return (
        <div className="space-y-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="heading-lg">Insights & Predictions</h2>
                <p className="text-body mt-1">Zone leakage analysis, fielder clustering, and placement factor analysis</p>
            </motion.div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
                {[
                    { label: 'Zone Leak Prediction', value: `${(random_forest.accuracy * 100).toFixed(1)}%`, color: 'var(--accent-blue)' },
                    { label: 'Placement Accuracy', value: `${(xgboost.accuracy * 100).toFixed(1)}%`, color: 'var(--accent-green)' },
                    { label: 'Fielder Zones', value: kmeans.n_clusters, color: 'var(--accent-purple)' },
                ].map((s) => (
                    <div key={s.label} className="card p-4">
                        <p className="text-caption">{s.label}</p>
                        <p className="text-xl font-bold mt-1" style={{ color: s.color }}>{s.value}</p>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {[
                    {
                        title: 'Fielder Zone Clusters', data: [clusterTrace],
                        extra: { xaxis: { ...PLOTLY_LAYOUT.xaxis, title: 'Field X (m)' }, yaxis: { ...PLOTLY_LAYOUT.yaxis, title: 'Field Y (m)' } }
                    },
                    {
                        title: 'Zone Leakage Risk', data: [zoneTrace],
                        extra: { xaxis: { ...PLOTLY_LAYOUT.xaxis, title: 'Zone' }, yaxis: { ...PLOTLY_LAYOUT.yaxis, title: 'Leak Probability', range: [0, 0.5] } }
                    },
                    {
                        title: 'Key Factors — Zone Leakage', data: [rfTrace],
                        extra: { xaxis: { ...PLOTLY_LAYOUT.xaxis, title: 'Impact' } }
                    },
                    {
                        title: 'Key Factors — Field Placement', data: [xgbTrace],
                        extra: { xaxis: { ...PLOTLY_LAYOUT.xaxis, title: 'Impact' } }
                    },
                ].map((chart) => (
                    <div key={chart.title} className="card p-5">
                        <h3 className="heading-sm mb-4">{chart.title}</h3>
                        <Plot data={chart.data}
                            layout={{ ...PLOTLY_LAYOUT, ...chart.extra, height: 280 }}
                            config={{ displayModeBar: false }} style={{ width: '100%' }} />
                    </div>
                ))}
            </div>
        </div>
    );
}
