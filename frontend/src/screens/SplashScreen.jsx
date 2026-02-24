// src/screens/SplashScreen.jsx — Fullscreen intro video with SKIP
import { useState, useRef, useCallback } from 'react';

export default function SplashScreen({ onFinish }) {
    const [fading, setFading] = useState(false);
    const videoRef = useRef(null);

    const handleSkip = useCallback(() => {
        setFading(true);
        setTimeout(() => onFinish(), 600);
    }, [onFinish]);

    const handleVideoEnd = useCallback(() => {
        handleSkip();
    }, [handleSkip]);

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 9999,
            background: '#000',
            opacity: fading ? 0 : 1,
            transition: 'opacity 0.6s ease',
        }}>
            {/* Fullscreen video */}
            <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                onEnded={handleVideoEnd}
                style={{
                    position: 'absolute', inset: 0,
                    width: '100%', height: '100%',
                    objectFit: 'cover',
                }}
            >
                {/* Replace this src with your actual CricSenseAI intro video */}
                <source src="/intro.mp4" type="video/mp4" />
            </video>

            {/* Fallback if no video — animated brand reveal */}
            <div style={{
                position: 'absolute', inset: 0,
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center',
                background: 'radial-gradient(ellipse at center, #0a1628 0%, #000 70%)',
                zIndex: 1,
            }}>
                {/* Animated cricket ball icon */}
                <div style={{
                    width: 100, height: 100, borderRadius: '50%',
                    background: 'linear-gradient(135deg, #1e3a5f, #3b82f6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 0 60px rgba(59, 130, 246, 0.4), 0 0 120px rgba(59, 130, 246, 0.15)',
                    animation: 'pulseGlow 2s ease-in-out infinite',
                    marginBottom: 32,
                }}>
                    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="white"
                        strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                </div>

                <h1 style={{
                    fontSize: '3rem', fontWeight: 800, letterSpacing: '-0.02em',
                    color: 'white', marginBottom: 8,
                    animation: 'fadeInUp 1s ease 0.3s both',
                }}>
                    Cric<span style={{ color: '#3b82f6' }}>Sense</span>AI
                </h1>
                <p style={{
                    fontSize: '0.85rem', letterSpacing: '0.3em', textTransform: 'uppercase',
                    color: 'rgba(255,255,255,0.5)',
                    animation: 'fadeInUp 1s ease 0.6s both',
                }}>
                    AI-Powered Cricket Fielding Intelligence
                </p>

                {/* Animated data lines */}
                <div style={{
                    marginTop: 48, display: 'flex', gap: 8,
                    animation: 'fadeInUp 1s ease 0.9s both',
                }}>
                    {[60, 100, 45, 80, 55, 90, 35, 70, 95, 50].map((h, i) => (
                        <div key={i} style={{
                            width: 3, borderRadius: 2,
                            background: `rgba(59, 130, 246, ${0.3 + Math.random() * 0.5})`,
                            animation: `barPulse 1.5s ease-in-out ${i * 0.1}s infinite alternate`,
                            height: h * 0.4,
                        }} />
                    ))}
                </div>
            </div>

            {/* SKIP >> button — top right */}
            <button
                onClick={handleSkip}
                style={{
                    position: 'absolute', top: 28, right: 36, zIndex: 10,
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: 'rgba(255,255,255,0.7)',
                    fontSize: '0.85rem', fontWeight: 700,
                    letterSpacing: '0.25em', textTransform: 'uppercase',
                    padding: '8px 16px',
                    transition: 'all 0.3s ease',
                }}
                onMouseEnter={(e) => {
                    e.target.style.color = '#fbbf24';
                    e.target.style.transform = 'scale(1.08)';
                }}
                onMouseLeave={(e) => {
                    e.target.style.color = 'rgba(255,255,255,0.7)';
                    e.target.style.transform = 'scale(1)';
                }}
            >
                SKIP &gt;&gt;
            </button>

            {/* Animations */}
            <style>{`
                @keyframes pulseGlow {
                    0%, 100% { transform: scale(1); box-shadow: 0 0 60px rgba(59,130,246,0.4), 0 0 120px rgba(59,130,246,0.15); }
                    50% { transform: scale(1.05); box-shadow: 0 0 80px rgba(59,130,246,0.6), 0 0 160px rgba(59,130,246,0.25); }
                }
                @keyframes fadeInUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes barPulse {
                    from { transform: scaleY(0.6); }
                    to { transform: scaleY(1.4); }
                }
            `}</style>
        </div>
    );
}
