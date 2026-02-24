// src/screens/VideoPlayer.jsx
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function VideoPlayer() {
    const { videoId } = useParams();
    const navigate = useNavigate();
    const videos = useSelector((s) => s.cv.videos);
    const video = videos.find((v) => v.video_id === videoId);

    const videoUrl = video?.video_url || null;
    const title = video?.label || video?.title || `Video ${videoId}`;

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            {/* Back button */}
            <button onClick={() => navigate('/')}
                className="btn-ghost text-sm flex items-center gap-2"
                style={{ border: '1px solid var(--border-default)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 18 9 12 15 6" />
                </svg>
                Back to Dashboard
            </button>

            {/* Header */}
            <div>
                <h2 className="heading-lg">{title}</h2>
                <div className="flex items-center gap-4 mt-2">
                    {video?.fps && <span className="pill pill-blue">{video.fps} FPS</span>}
                    {(video?.frames || video?.frame_count) && (
                        <span className="pill pill-purple">{video.frames || video.frame_count} frames</span>
                    )}
                    {video?.created_at && (
                        <span className="text-caption">{new Date(video.created_at).toLocaleDateString()}</span>
                    )}
                </div>
            </div>

            {/* Video player */}
            <div className="card overflow-hidden">
                {videoUrl ? (
                    <video controls className="w-full" style={{ maxHeight: '500px', background: '#000' }}>
                        <source src={videoUrl} type="video/mp4" />
                        Your browser does not support the video tag.
                    </video>
                ) : (
                    <div className="flex items-center justify-center text-center p-16"
                        style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)' }}>
                        <div>
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4 opacity-40">
                                <polygon points="23 7 16 12 23 17 23 7" />
                                <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
                            </svg>
                            <p className="heading-md mb-1">Video Not Available</p>
                            <p className="text-caption">Video URL has not been configured for this session.<br />
                                Connect a backend video source to enable playback.</p>
                        </div>
                    </div>
                )}
            </div>

            {/* Actions */}
            <div className="flex gap-3">
                {videoUrl && (
                    <>
                        <a href={videoUrl} target="_blank" rel="noopener noreferrer"
                            className="btn btn-ghost text-sm">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                                <polyline points="15 3 21 3 21 9" />
                                <line x1="10" y1="14" x2="21" y2="3" />
                            </svg>
                            Open in New Tab
                        </a>
                        <a href={videoUrl} download className="btn btn-ghost text-sm">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                <polyline points="7 10 12 15 17 10" />
                                <line x1="12" y1="15" x2="12" y2="3" />
                            </svg>
                            Download Video
                        </a>
                    </>
                )}
            </div>

            {/* Metadata table */}
            {video && (
                <div className="card p-5">
                    <h3 className="heading-sm mb-3">Video Details</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        {[
                            { label: 'Video ID', value: video.video_id },
                            { label: 'Frame Rate', value: video.fps ? `${video.fps} fps` : '--' },
                            { label: 'Total Frames', value: video.frames || video.frame_count || '--' },
                            { label: 'Date', value: video.created_at ? new Date(video.created_at).toLocaleString() : '--' },
                        ].map((item) => (
                            <div key={item.label}>
                                <p className="text-caption mb-1">{item.label}</p>
                                <p style={{ color: 'var(--text-primary)' }} className="font-medium">{item.value}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
