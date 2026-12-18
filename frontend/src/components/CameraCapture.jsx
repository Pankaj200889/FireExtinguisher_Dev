import React, { useRef, useState, useEffect } from 'react';
import { X, RefreshCw, MapPin } from 'lucide-react';
import { formatDateTimeDDMMYYYY } from '../lib/dateUtils';

const CameraCapture = ({ onCapture, onClose, assetSerial }) => {
    const videoRef = useRef(null);
    const [stream, setStream] = useState(null);
    const [error, setError] = useState(null);
    const [facingMode, setFacingMode] = useState('environment'); // Default to back camera
    const [geo, setGeo] = useState({ status: 'locating', lat: null, lng: null, accuracy: null });

    useEffect(() => {
        startCamera();
        return () => stopCamera();
    }, [facingMode]);

    // Acquire live GPS coordinates while camera is open
    useEffect(() => {
        if (!navigator.geolocation) {
            setGeo({ status: 'unsupported', lat: null, lng: null, accuracy: null });
            return;
        }

        let watchId = null;
        const onSuccess = (pos) => {
            setGeo({
                status: 'ready',
                lat: pos.coords.latitude,
                lng: pos.coords.longitude,
                accuracy: pos.coords.accuracy
            });
        };
        const onError = () => {
            setGeo(prev => prev.status === 'ready' ? prev : { status: 'denied', lat: null, lng: null, accuracy: null });
        };

        navigator.geolocation.getCurrentPosition(onSuccess, onError, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        });
        watchId = navigator.geolocation.watchPosition(onSuccess, onError, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 5000
        });

        return () => {
            if (watchId !== null) navigator.geolocation.clearWatch(watchId);
        };
    }, []);

    const startCamera = async () => {
        stopCamera();
        try {
            const constraints = {
                video: {
                    facingMode: facingMode,
                    width: { ideal: 1920 },
                    height: { ideal: 1080 }
                }
            };
            const mediaStream = await navigator.mediaDevices.getUserMedia(constraints);
            setStream(mediaStream);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            console.error("Camera error:", err);
            setError("Could not access camera. Please allow permissions.");
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
    };

    const takePhoto = () => {
        if (!videoRef.current) return;

        const video = videoRef.current;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 1280;
        canvas.height = video.videoHeight || 720;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Burn anti-tamper Geo & Timestamp watermark onto photo
        const capturedAt = new Date().toISOString();
        const timestampLabel = formatDateTimeDDMMYYYY(capturedAt);
        const gpsLabel = geo.status === 'ready' && geo.lat !== null
            ? `GPS: ${geo.lat.toFixed(6)}, ${geo.lng.toFixed(6)} (±${Math.round(geo.accuracy || 0)}m)`
            : 'GPS: Unavailable / Permission Denied';

        const lines = [
            assetSerial ? `Asset: ${assetSerial}` : 'IgnisGuard Evidence',
            `Date: ${timestampLabel}`,
            gpsLabel
        ];

        const fontSize = Math.max(18, Math.round(canvas.width * 0.022));
        const lineHeight = Math.round(fontSize * 1.35);
        const padding = Math.round(fontSize * 0.8);
        const boxHeight = lines.length * lineHeight + padding * 1.4;

        ctx.font = `bold ${fontSize}px monospace`;
        const maxWidth = Math.max(...lines.map(l => ctx.measureText(l).width));
        const boxWidth = maxWidth + padding * 2;

        // Semi-transparent dark backdrop at bottom-left
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.fillRect(16, canvas.height - boxHeight - 16, boxWidth, boxHeight);

        ctx.fillStyle = '#ffffff';
        lines.forEach((line, i) => {
            ctx.fillText(line, 16 + padding, canvas.height - boxHeight - 16 + padding + (i + 0.8) * lineHeight);
        });

        const geoPayload = geo.status === 'ready' && geo.lat !== null
            ? { lat: geo.lat, lng: geo.lng, accuracy: geo.accuracy, captured_at: capturedAt }
            : { lat: null, lng: null, accuracy: null, captured_at: capturedAt };

        canvas.toBlob((blob) => {
            if (blob) {
                const file = new File([blob], `photo_${Date.now()}.jpg`, { type: 'image/jpeg' });
                onCapture(file, geoPayload);
                stopCamera();
            }
        }, 'image/jpeg', 0.9);
    };

    const switchCamera = () => {
        setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
    };

    return (
        <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center">
            {/* Header / Close */}
            <div className="absolute top-4 right-4 z-10">
                <button onClick={() => { stopCamera(); onClose(); }} className="p-3 bg-black/50 rounded-full text-white hover:bg-black/70">
                    <X className="w-8 h-8" />
                </button>
            </div>

            {/* Live GPS Status Pill */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-sm border border-white/15 flex items-center gap-2 text-xs text-white">
                <MapPin className={`w-3.5 h-3.5 ${geo.status === 'ready' ? 'text-green-400' : geo.status === 'locating' ? 'text-amber-400 animate-pulse' : 'text-red-400'}`} />
                <span className="font-mono">
                    {geo.status === 'ready'
                        ? `${geo.lat.toFixed(5)}, ${geo.lng.toFixed(5)} (±${Math.round(geo.accuracy || 0)}m)`
                        : geo.status === 'locating'
                            ? 'Acquiring GPS...'
                            : 'GPS Unavailable'}
                </span>
            </div>

            {/* Error Message */}
            {error && (
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-white px-4">
                    <p className="text-red-500 font-bold text-xl mb-4">{error}</p>
                    <button onClick={onClose} className="px-6 py-2 bg-slate-800 rounded-lg">Close</button>
                </div>
            )}

            {/* Viewfinder */}
            <div className="relative w-full h-full flex items-center justify-center bg-black">
                <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                    onLoadedMetadata={() => videoRef.current.play()}
                />

                {/* Switch Camera Button */}
                <button
                    onClick={switchCamera}
                    className="absolute top-4 left-4 p-3 bg-black/40 rounded-full text-white backdrop-blur-sm"
                >
                    <RefreshCw className="w-6 h-6" />
                </button>
            </div>

            {/* Controls Bar */}
            <div className="absolute bottom-10 left-0 right-0 flex justify-center items-center">
                <button
                    onClick={takePhoto}
                    className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center bg-white/20 active:scale-95 transition-transform shadow-lg shadow-black/50"
                >
                    <div className="w-16 h-16 bg-white rounded-full"></div>
                </button>
            </div>
        </div>
    );
};

export default CameraCapture;
