import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Mic, MicOff, Video as VideoIcon, VideoOff, PhoneOff, Loader2, User } from "lucide-react";
import { Button } from "../../components/ui/Button";

interface Dialogue {
    sender: 'user' | 'ai';
    text: string;
}

export default function InterviewRoom() {
    const { roomId } = useParams();
    const navigate = useNavigate();

    // UI State
    const [hasJoined, setHasJoined] = useState(false);
    const [permissionError, setPermissionError] = useState<string | null>(null);

    // Media State
    const [hasPermission, setHasPermission] = useState(false);
    const [isMicOn, setIsMicOn] = useState(true);
    const [isVideoOn, setIsVideoOn] = useState(true);
    const videoRef = useRef<HTMLVideoElement>(null);
    const setupVideoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    // Recording State
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    // AI State
    const [dialogue, setDialogue] = useState<Dialogue[]>([]);
    const [currentAiAudio, setCurrentAiAudio] = useState<HTMLAudioElement | null>(null);
    const [aiStatus, setAiStatus] = useState<'idle' | 'speaking' | 'processing'>('idle');

    useEffect(() => {
        // Cleaning up stream on unmount
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    // Effect to attach stream to video element whenever it changes or refs change
    useEffect(() => {
        if (streamRef.current) {
            // If in setup mode
            if (setupVideoRef.current && !hasJoined) {
                setupVideoRef.current.srcObject = streamRef.current;
            }
            // If in room mode
            if (videoRef.current && hasJoined) {
                videoRef.current.srcObject = streamRef.current;
            }
        }
    }, [hasJoined, streamRef.current]);

    const requestMedia = async () => {
        setPermissionError(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            streamRef.current = stream;
            setHasPermission(true);

            // Auto-attach to setup video
            if (setupVideoRef.current) {
                setupVideoRef.current.srcObject = stream;
            }
        } catch (err: any) {
            console.error("Failed to get media permissions", err);
            let errorMessage = "Camera/Microphone access failed.";

            if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
                errorMessage = "Access denied. Please check: 1. Browser address bar permissions. 2. Windows/Mac System Settings > Privacy > Camera/Microphone.";
            } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
                errorMessage = "No camera or microphone found. Please connect a device.";
            } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
                errorMessage = "Camera/Microphone is in use by another application. Please close other apps (Zoom, Teams) and try again.";
            } else {
                errorMessage = `Error: ${err.message || "Unknown error occurred"}`;
            }

            setPermissionError(errorMessage);
            setHasPermission(false);
        }
    };

    const joinInterview = () => {
        if (hasPermission) {
            // Unlock audio context with a silent sound to prevent autoplay blocks
            const silentAudio = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAGZGF0YQAAAAA=');
            silentAudio.play().catch(() => { });

            setHasJoined(true);
            fetchWelcomeMessage();
        } else {
            requestMedia();
        }
    };

    const fetchWelcomeMessage = async () => {
        try {
            setAiStatus('processing');
            const res = await fetch('http://localhost:5000/api/ai-interview/welcome');
            const data = await res.json();

            setDialogue(prev => [...prev, { sender: 'ai', text: data.text }]);
            if (data.text) {
                speakText(data.text);
            }
        } catch (err) {
            console.error("Welcome message failed", err);
            setAiStatus('idle');
        }
    };

    const speakText = (text: string) => {
        if (!text) return;

        // Cancel existing speech
        window.speechSynthesis.cancel();

        setAiStatus('speaking');

        const utterance = new SpeechSynthesisUtterance(text);

        // Optional: Select a voice (e.g., Google US English)
        const voices = window.speechSynthesis.getVoices();
        const preferredVoice = voices.find(v => v.name.includes("Google US English") || v.name.includes("Samantha")) || voices[0];
        if (preferredVoice) utterance.voice = preferredVoice;

        utterance.onend = () => {
            console.log("Speech ended");
            setAiStatus('idle');
        };

        utterance.onerror = (err) => {
            console.error("Speech error:", err);
            setAiStatus('idle');
        };

        window.speechSynthesis.speak(utterance);
    };

    // Initialize voices
    useEffect(() => {
        window.speechSynthesis.getVoices();
    }, []);



    const startRecording = () => {
        if (!streamRef.current) return;

        const mediaRecorder = new MediaRecorder(streamRef.current);
        mediaRecorderRef.current = mediaRecorder;
        const chunks: Blob[] = [];

        mediaRecorder.ondataavailable = (e) => chunks.push(e.data);

        mediaRecorder.onstop = async () => {
            const blob = new Blob(chunks, { type: 'audio/webm' });
            processAudio(blob);
        };

        mediaRecorder.start();
        setIsRecording(true);
        window.speechSynthesis.cancel();
        setAiStatus('idle');
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const processAudio = async (audioBlob: Blob) => {
        setIsProcessing(true);
        setAiStatus('processing');

        const formData = new FormData();
        formData.append('audio', audioBlob);
        if (roomId) {
            formData.append('interviewId', roomId);
        }

        try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

            const res = await fetch('http://localhost:5000/api/ai-interview/process', {
                method: 'POST',
                body: formData,
                signal: controller.signal
            });
            clearTimeout(timeoutId);

            const data = await res.json();

            if (data.transcript) {
                setDialogue(prev => [...prev, { sender: 'user', text: data.transcript }]);
            }
            if (data.botText) {
                setDialogue(prev => [...prev, { sender: 'ai', text: data.botText }]);
                speakText(data.botText);
            }

        } catch (err) {
            console.error("Processing failed", err);
            setDialogue(prev => [...prev, { sender: 'ai', text: "Sorry, I couldn't understand that." }]);
            setAiStatus('idle');
        } finally {
            setIsProcessing(false);
        }
    };

    const toggleMic = () => {
        if (streamRef.current) {
            const newMicState = !isMicOn;

            // Toggle Hardware Mic
            streamRef.current.getAudioTracks().forEach(track => track.enabled = newMicState);
            setIsMicOn(newMicState);

            // Toggle Recording Logic
            if (newMicState) {
                // Mic ON -> Start Recording
                startRecording();
            } else {
                // Mic OFF -> Stop Recording (and Process)
                stopRecording();
            }
        }
    };

    const toggleVideo = () => {
        if (streamRef.current) {
            streamRef.current.getVideoTracks().forEach(track => track.enabled = !isVideoOn);
            setIsVideoOn(!isVideoOn);
        }
    };

    const endCall = async () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }

        // If user is logged in (HR/Admin), go to dashboard
        // If user is anonymous (Candidate), go to landing page
        const userStr = localStorage.getItem('user');
        if (userStr) {
            navigate('/dashboard/interviews');
        } else {
            navigate('/');
        }
    };

    // --------------------------------------------------------------------------------
    // Render: Pre-Join Screen
    // --------------------------------------------------------------------------------
    if (!hasJoined) {
        return (
            <div className="h-screen bg-black text-white flex items-center justify-center p-4">
                <div className="bg-gray-900 border border-white/10 rounded-2xl p-8 max-w-2xl w-full flex flex-col items-center">
                    <h1 className="text-2xl font-bold mb-6">Ready to join?</h1>

                    {/* Preview Box */}
                    <div className="relative w-full aspect-video bg-gray-800 rounded-xl overflow-hidden mb-6 border border-white/10 flex items-center justify-center">
                        {hasPermission && isVideoOn ? (
                            <video ref={setupVideoRef} autoPlay muted playsInline className="w-full h-full object-cover transform scale-x-[-1]" />
                        ) : (
                            <div className="flex flex-col items-center text-white/50">
                                <VideoOff size={48} className="mb-2" />
                                <p>Camera is off</p>
                            </div>
                        )}
                        {!hasPermission && !permissionError && (
                            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-center p-4">
                                <p className="mb-4">We need permission to use your camera and microphone for the interview.</p>
                                <Button onClick={requestMedia}>Allow Access</Button>
                            </div>
                        )}
                        {permissionError && (
                            <div className="absolute inset-0 bg-red-900/95 flex flex-col items-center justify-center text-center p-6">
                                <p className="text-white font-bold text-xl mb-2">Access Denied</p>
                                <p className="text-white/80 mb-6 max-w-md">{permissionError}</p>

                                <div className="bg-black/40 p-4 rounded text-xs font-mono text-left text-white/60 mb-6 max-w-md w-full overflow-auto max-h-32">
                                    <p className="font-bold text-white/80 mb-1">Debug Info:</p>
                                    <p>Secure Context: {window.isSecureContext ? 'Yes' : 'No (Camera might be blocked)'}</p>
                                    <p>Protocol: {window.location.protocol}</p>
                                    <p>Hostname: {window.location.hostname}</p>
                                    <p>User Agent: {navigator.userAgent.substring(0, 50)}...</p>
                                </div>

                                <div className="flex gap-4">
                                    <Button onClick={requestMedia} variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/20">
                                        Try Again
                                    </Button>
                                    <Button onClick={() => window.open(window.location.href, '_blank')} variant="secondary">
                                        Open in New Tab
                                    </Button>
                                </div>
                            </div>
                        )}

                        {hasPermission && (
                            <div className="absolute bottom-4 flex gap-4">
                                <Button variant="secondary" className={`rounded-full w-12 h-12 p-0 ${!isMicOn ? 'bg-red-500/20 text-red-500' : ''}`} onClick={toggleMic}>
                                    {isMicOn ? <Mic size={20} /> : <MicOff size={20} />}
                                </Button>
                                <Button variant="secondary" className={`rounded-full w-12 h-12 p-0 ${!isVideoOn ? 'bg-red-500/20 text-red-500' : ''}`} onClick={toggleVideo}>
                                    {isVideoOn ? <VideoIcon size={20} /> : <VideoOff size={20} />}
                                </Button>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-4">
                        <div className="flex-1">
                            <h2 className="font-semibold mb-1">Interview Room</h2>
                            <p className="text-sm text-white/50">{roomId}</p>
                        </div>
                        <Button
                            size="lg"
                            className="bg-primary hover:bg-primary/90 min-w-32"
                            onClick={joinInterview}
                            disabled={!hasPermission}
                        >
                            Join Now
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    // --------------------------------------------------------------------------------
    // Render: Active Meeting Room
    // --------------------------------------------------------------------------------
    return (
        <div className="h-screen bg-black text-white p-4 flex flex-col gap-4">
            {/* Header */}
            <div className="flex justify-between items-center px-4">
                <h1 className="text-xl font-bold">Interview Room</h1>
                <div className="flex items-center gap-2 text-sm text-white/50">
                    <User size={14} />
                    <span>Candidate</span>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 flex gap-4 overflow-hidden">
                {/* AI Avatar */}
                <div className="flex-1 bg-gray-900 rounded-2xl relative flex items-center justify-center border border-white/10">
                    <div className="text-center">
                        <div className={`w-32 h-32 rounded-full mx-auto mb-4 border-4 transition-all duration-300 ${aiStatus === 'speaking' ? 'border-primary shadow-neon scale-105' : 'border-white/10'}`}>
                            <img src="https://api.dicebear.com/7.x/bottts/svg?seed=ai-interviewer" alt="AI" className="w-full h-full rounded-full" />
                        </div>
                        <h2 className="text-xl font-bold">AI Interviewer</h2>
                        <p className="text-primary h-6 mt-2">{aiStatus === 'speaking' ? 'Speaking...' : (aiStatus === 'processing' ? 'Thinking...' : 'Listening...')}</p>
                    </div>

                    {/* Captions */}
                    <div className="absolute bottom-8 left-0 right-0 px-8 text-center">
                        {dialogue.length > 0 && (
                            <div className="bg-black/60 backdrop-blur-md px-6 py-3 rounded-xl inline-block text-lg">
                                {dialogue[dialogue.length - 1].text}
                            </div>
                        )}
                    </div>
                </div>

                {/* User Camera */}
                <div className="w-1/4 flex flex-col gap-4">
                    <div className="rounded-2xl overflow-hidden aspect-video bg-gray-800 relative border border-white/10">
                        {hasPermission ? (
                            <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover transform scale-x-[-1]" />
                        ) : (
                            <div className="flex items-center justify-center h-full text-white/50">Camera Off</div>
                        )}
                        <div className="absolute bottom-2 left-2 bg-black/50 px-2 py-1 rounded text-xs">You</div>
                    </div>

                    {/* Transcript History */}
                    <div className="flex-1 bg-white/5 rounded-2xl p-4 overflow-y-auto border border-white/10">
                        <h3 className="text-sm font-medium text-white/60 mb-3">Transcript</h3>
                        <div className="space-y-3 text-sm">
                            {dialogue.map((msg, i) => (
                                <div key={i} className={`${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                                    <div className={`inline-block px-3 py-2 rounded-lg ${msg.sender === 'user' ? 'bg-primary text-white' : 'bg-white/10 text-white/80'}`}>
                                        {msg.text}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Controls */}
            <div className="h-20 flex items-center justify-center gap-4 bg-gray-900/50 rounded-2xl backdrop-blur-sm">
                <Button
                    variant="outline"
                    className={`rounded-full w-16 h-16 p-0 transition-all ${!isMicOn
                        ? 'bg-red-500/20 text-red-500 border-red-500/50 hover:bg-red-500/30'
                        : 'bg-primary/20 text-primary border-primary/50 hover:bg-primary/30'
                        } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
                    onClick={toggleMic}
                    disabled={isProcessing}
                >
                    {isProcessing ? <Loader2 className="animate-spin" size={24} /> : (isMicOn ? <Mic size={24} /> : <MicOff size={24} />)}
                </Button>

                <Button variant="outline" className={`rounded-full w-12 h-12 p-0 ${!isVideoOn ? 'bg-red-500/20 text-red-500 border-red-500/50' : ''}`} onClick={toggleVideo}>
                    {isVideoOn ? <VideoIcon size={20} /> : <VideoOff size={20} />}
                </Button>

                <Button variant="danger" className="rounded-full w-12 h-12 p-0 bg-red-600 hover:bg-red-700" onClick={endCall}>
                    <PhoneOff size={20} />
                </Button>
            </div>
        </div>
    );
}
