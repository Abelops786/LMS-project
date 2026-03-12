'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PlayCircle, FileText, ChevronLeft, ChevronRight, ChevronDown, CheckCircle, ExternalLink, ShieldAlert, Download, Sparkles, Maximize, MessageSquare, Award, AlertCircle, Shield, Loader2 } from 'lucide-react';
import Link from 'next/link';
import Hls from 'hls.js';
import { cn } from '@/lib/utils';

interface Lesson {
    id: string;
    title: string;
    contentType: string;
    contentUrl: string;
    downloadUrl?: string;
    duration: number;
}

interface Module {
    id: string;
    title: string;
    lessons: Lesson[];
}

interface Course {
    id: string;
    title: string;
    description: string;
    modules: Module[];
    quiz?: { questions: any[] };
}

interface LessonProgress {
    lessonId: string;
    isCompleted: boolean;
    engagementScore: number;
}

export default function CourseDetailPage() {
    const params = useParams();
    const router = useRouter();
    const [course, setCourse] = useState<Course | null>(null);
    const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
    const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
    const [progress, setProgress] = useState<Record<string, { completed: boolean; score: number }>>({});
    const [loading, setLoading] = useState(true);
    const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
    const [activeTab, setActiveTab] = useState('Transcript');
    const [lessonAnswers, setLessonAnswers] = useState<Record<string, number>>({});
    const [lessonQuizResult, setLessonQuizResult] = useState<{ score: number, passed: boolean } | null>(null);
    const [lessonCert, setLessonCert] = useState<{ pdfUrl: string; uniqueVerifyId: string } | null>(null);
    const [lessonCertLoading, setLessonCertLoading] = useState(false);
    const [lessonCertError, setLessonCertError] = useState<string | null>(null);
    const [shuffledQuestions, setShuffledQuestions] = useState<any[]>([]);
    const [timeLeft, setTimeLeft] = useState<number | null>(null); // In seconds

    // Engagement Tracking State
    const [watchTime, setWatchTime] = useState(0);
    const lastSyncTimeRef = useRef<number>(Date.now());
    const videoRef = useRef<HTMLVideoElement>(null);
    const hlsRef = useRef<Hls | null>(null);
    const hasStartedRef = useRef<boolean>(false);

    // Advanced engagement tracking refs
    // watchedSecondsRef  : integer seconds watched this session (unique within session)
    // syncedSecondsRef   : integer seconds already flushed to the server
    // lastRateRef        : live playback speed (updated by ratechange)
    // lastPositionRef    : current position used for resume + final sync
    // reWatchLoggedRef   : debounce flag so we only fire one REWATCH event per seek
    const watchedSecondsRef = useRef<Set<number>>(new Set());
    const syncedSecondsRef  = useRef<Set<number>>(new Set());
    const lastRateRef       = useRef<number>(1.0);
    const lastPositionRef   = useRef<number>(0);
    const reWatchLoggedRef  = useRef<boolean>(false);

    useEffect(() => {
        async function fetchCourseData() {
            const token = localStorage.getItem('token');
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
                const courseRes = await fetch(`${apiUrl}/courses/${params.id}`);
                const courseData = await courseRes.json();
                setCourse(courseData);

                if (courseData.modules?.length > 0) {
                    const initialModule = courseData.modules[0];
                    setActiveModuleId(initialModule.id);
                    setExpandedModules({ [initialModule.id]: true });
                    if (initialModule.lessons?.length > 0) {
                        setActiveLesson(initialModule.lessons[0]);
                    }
                }

                const progressRes = await fetch(`${apiUrl}/courses/progress/${params.id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const progressData: LessonProgress[] = await progressRes.json();
                const progressMap: Record<string, { completed: boolean; score: number }> = {};
                progressData.forEach(p => {
                    progressMap[p.lessonId] = { completed: p.isCompleted, score: p.engagementScore || 0 };
                });
                setProgress(progressMap);

            } catch (err) {
                console.error('Error fetching course data:', err);
            } finally {
                setLoading(false);
            }
        }
        if (params.id) fetchCourseData();
    }, [params.id]);

    useEffect(() => {
        if (activeLesson?.contentType === 'ASSESSMENT') {
            try {
                const questions = JSON.parse(activeLesson.contentUrl);
                const shuffled = [...questions].sort(() => Math.random() - 0.5);
                setShuffledQuestions(shuffled);
                setLessonAnswers({});
                setLessonQuizResult(null);
                setTimeLeft(600); // 10 minutes default
            } catch (e) {
                console.error("Failed to parse assessment questions", e);
            }
        } else {
            setShuffledQuestions([]);
            setTimeLeft(null);
        }
    }, [activeLesson?.id]);

    // Timer Logic
    useEffect(() => {
        if (timeLeft === null || timeLeft <= 0 || lessonQuizResult) return;

        const timer = setInterval(() => {
            setTimeLeft(prev => (prev !== null ? prev - 1 : null));
        }, 1000);

        if (timeLeft === 0) {
            handleQuizSubmit();
        }

        return () => clearInterval(timer);
    }, [timeLeft, lessonQuizResult]);

    // Proctoring Hooks: Tab Switching & Blur Detection
    useEffect(() => {
        if (!activeLesson) return;

        const handleVisibilityChange = () => {
            if (document.hidden) {
                logProctoringEvent('TAB_SWITCH', { timestamp: new Date().toISOString() });
                if (videoRef.current && !videoRef.current.paused) {
                    videoRef.current.pause();
                }
            }
        };

        const handleBlur = () => {
            logProctoringEvent('WINDOW_BLUR', { timestamp: new Date().toISOString() });
        };

        const handleFocus = () => {
            logProctoringEvent('WINDOW_FOCUS', { timestamp: new Date().toISOString() });
        };

        window.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('blur', handleBlur);
        window.addEventListener('focus', handleFocus);

        return () => {
            window.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('blur', handleBlur);
            window.removeEventListener('focus', handleFocus);
        };
    }, [activeLesson]);

    // ─── Video Player Initialization & Advanced Engagement Tracking ───────────
    useEffect(() => {
        if (!activeLesson || activeLesson.contentType !== 'VIDEO') return;

        // Reset all session tracking for the new lesson
        setWatchTime(0);
        lastSyncTimeRef.current  = Date.now();
        hasStartedRef.current    = false;
        watchedSecondsRef.current.clear();
        syncedSecondsRef.current.clear();
        lastRateRef.current      = 1.0;
        lastPositionRef.current  = 0;
        reWatchLoggedRef.current = false;

        const video = videoRef.current;
        if (!video) return;

        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
        let url = activeLesson.contentUrl || `${apiUrl}/video/hls/sample/playlist.m3u8`;

        // ── Native Logic: Prioritize Offline Cached Content ──────────────────
        if (typeof window !== 'undefined') {
            const localAsset = localStorage.getItem(`offline_asset_${activeLesson.id}`);
            if (localAsset) {
                console.log(`[OfflineMode] Playing local asset from: ${localAsset}`);
                url = localAsset;
            }
        }

        // ── HLS / MP4 source wiring ──────────────────────────────────────────
        if (url.includes('.m3u8')) {
            if (Hls.isSupported()) {
                if (hlsRef.current) hlsRef.current.destroy();
                const hls = new Hls({ maxBufferLength: 30, debug: false });
                hlsRef.current = hls;
                hls.loadSource(url);
                hls.attachMedia(video);
                hls.on(Hls.Events.MANIFEST_PARSED, () => { });
            } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = url;
            }
        } else {
            console.log(`[VideoPlayer] Initializing as MP4/Local source: ${url}`);
            video.src = url;
            if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null; }
        }

        // ── Helper: flush unsynced watched seconds to the server ─────────────
        const flushToServer = (lessonId: string) => {
            const watched = watchedSecondsRef.current;
            const synced  = syncedSecondsRef.current;

            // Compute the delta: seconds watched this session but not yet sent
            const newSeconds = [...watched].filter(s => !synced.has(s));
            if (newSeconds.length === 0) return;

            const increment  = newSeconds.length;
            const isUnique   = true; // every second in `watched` is unique within this session
            const position   = lastPositionRef.current;
            const speed      = lastRateRef.current;
            const user       = JSON.parse(localStorage.getItem('user') || '{}');
            const token      = localStorage.getItem('token');

            // Mark as synced before the async call so a quick re-flush doesn't double-count
            newSeconds.forEach(s => synced.add(s));

            fetch(`${apiUrl}/lessons/${lessonId}/engagement`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ userId: user.id, position, speed, increment, isUnique })
            })
                .then(res => res.ok ? res.json() : null)
                .then(data => {
                    if (data) {
                        setProgress(prev => ({
                            ...prev,
                            [lessonId]: { completed: data.isCompleted, score: data.engagementScore }
                        }));
                    }
                })
                .catch(() => { /* silent – offline or token expired */ });
        };

        // ── Helper: flush re-watched seconds (already synced segments) ───────
        const flushRewatch = (lessonId: string, rewatchSeconds: number[]) => {
            if (rewatchSeconds.length === 0) return;
            const user  = JSON.parse(localStorage.getItem('user') || '{}');
            const token = localStorage.getItem('token');

            fetch(`${apiUrl}/lessons/${lessonId}/engagement`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    userId:    user.id,
                    position:  lastPositionRef.current,
                    speed:     lastRateRef.current,
                    increment: rewatchSeconds.length,
                    isUnique:  false   // ← tells the backend NOT to add to uniqueSeconds
                })
            }).catch(() => { /* silent */ });
        };

        // ── timeupdate: core second-by-second tracking ───────────────────────
        const handleTimeUpdate = () => {
            const floor = Math.floor(video.currentTime);
            lastPositionRef.current = floor;
            setWatchTime(floor);

            if (video.paused) return;

            const watched = watchedSecondsRef.current;
            const synced  = syncedSecondsRef.current;

            // Re-watch detection: student seeked into already-synced territory
            if (synced.has(floor) && !watched.has(floor)) {
                if (!reWatchLoggedRef.current) {
                    reWatchLoggedRef.current = true;
                    logProctoringEvent('REWATCH_SEGMENT', {
                        position:  floor,
                        timestamp: new Date().toISOString()
                    });
                    // Flush the re-watch increment so totalSeconds grows (but uniqueSeconds doesn't)
                    flushRewatch(activeLesson.id, [floor]);
                }
            } else {
                // New unique second — record it and reset re-watch debounce
                watched.add(floor);
                reWatchLoggedRef.current = false;
            }

            // Periodic server sync every 5 real-time seconds
            const now = Date.now();
            if (now - lastSyncTimeRef.current >= 5000) {
                flushToServer(activeLesson.id);
                lastSyncTimeRef.current = now;
            }
        };

        // ── ratechange: capture live playback speed ──────────────────────────
        const handleRateChange = () => {
            lastRateRef.current = video.playbackRate;
        };

        // ── play: restore resume position on first play of this lesson ───────
        const handlePlay = () => {
            if (!hasStartedRef.current) {
                hasStartedRef.current = true;
                const saved = localStorage.getItem(`resume_${activeLesson.id}`);
                if (saved) {
                    const t = parseFloat(saved);
                    if (!isNaN(t) && t > 2 && t < (video.duration || Infinity)) {
                        video.currentTime = t;
                    }
                }
            }
        };

        // ── pause / ended: persist exact position + flush unsynced seconds ───
        const handlePauseOrEnd = () => {
            const pos = Math.floor(video.currentTime);
            localStorage.setItem(`resume_${activeLesson.id}`, String(pos));
            lastPositionRef.current = pos;
            flushToServer(activeLesson.id);
        };

        video.addEventListener('timeupdate',   handleTimeUpdate);
        video.addEventListener('ratechange',   handleRateChange);
        video.addEventListener('play',         handlePlay);
        video.addEventListener('pause',        handlePauseOrEnd);
        video.addEventListener('ended',        handlePauseOrEnd);

        return () => {
            video.removeEventListener('timeupdate',   handleTimeUpdate);
            video.removeEventListener('ratechange',   handleRateChange);
            video.removeEventListener('play',         handlePlay);
            video.removeEventListener('pause',        handlePauseOrEnd);
            video.removeEventListener('ended',        handlePauseOrEnd);

            // Flush any remaining unsynced seconds when switching lessons
            if (hasStartedRef.current) flushToServer(activeLesson.id);

            if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null; }
        };
    }, [activeLesson?.id]);

    // ── beforeunload: fire-and-forget sync so tab-close doesn't lose seconds ─
    useEffect(() => {
        if (!activeLesson || activeLesson.contentType !== 'VIDEO') return;

        const handleBeforeUnload = () => {
            const watched   = watchedSecondsRef.current;
            const synced    = syncedSecondsRef.current;
            const newSecs   = [...watched].filter(s => !synced.has(s));
            if (newSecs.length === 0) return;

            const user  = JSON.parse(localStorage.getItem('user') || '{}');
            const token = localStorage.getItem('token');
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

            // sendBeacon is fire-and-forget; works even as the page unloads
            const payload = JSON.stringify({
                userId:    user.id,
                position:  lastPositionRef.current,
                speed:     lastRateRef.current,
                increment: newSecs.length,
                isUnique:  true
            });
            navigator.sendBeacon(
                `${apiUrl}/lessons/${activeLesson.id}/engagement`,
                new Blob([payload], { type: 'application/json' })
            );

            // Also persist the resume position
            localStorage.setItem(`resume_${activeLesson.id}`, String(lastPositionRef.current));
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [activeLesson?.id]);

    // ── syncEngagement: kept as a thin wrapper used by the rest of the page ──
    const syncEngagement = async (increment: number, position: number) => {
        // This wrapper is still called by the Quiz submit path to mark completion.
        // For VIDEO lessons the real sync is done by flushToServer() inside the useEffect above.
        if (!activeLesson) return;
        const user  = JSON.parse(localStorage.getItem('user') || '{}');
        const token = localStorage.getItem('token');
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
            const res = await fetch(`${apiUrl}/lessons/${activeLesson.id}/engagement`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    userId:   user.id,
                    position,
                    speed:    lastRateRef.current,
                    increment,
                    isUnique: true
                })
            });
            if (res.ok) {
                const data = await res.json();
                setProgress(prev => ({
                    ...prev,
                    [activeLesson.id]: { completed: data.isCompleted, score: data.engagementScore }
                }));
            }
        } catch (error) {
            console.error('Failed to sync engagement:', error);
        }
    };

    const logProctoringEvent = async (eventType: string, details: any) => {
        if (!activeLesson) return;
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const token = localStorage.getItem('token');
        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
            await fetch(`${apiUrl}/courses/proctoring`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    userId: user.id,
                    eventType,
                    metadata: {
                        lessonId: activeLesson.id,
                        ...details
                    }
                })
            });
        } catch (err) {
            console.error('Failed to log proctoring event', err);
        }
    };

    const handleQuizSubmit = async () => {
        if (!shuffledQuestions.length) return;

        let correct = 0;
        shuffledQuestions.forEach((q: any, i: number) => {
            if (lessonAnswers[i] === q.correctAnswer) correct++;
        });

        const score = Math.round((correct / shuffledQuestions.length) * 100);
        const passed = score >= 80;
        setLessonQuizResult({ score, passed });

        // Reset timer
        setTimeLeft(null);

        // ── Trigger Certificate on 100% ──────────────────────
        if (score === 100) {
            setLessonCertLoading(true);
            setLessonCertError(null);
            const token = localStorage.getItem('token');
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
                const certRes = await fetch(`${apiUrl}/certify/${params.id}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                    },
                    body: JSON.stringify({ score, courseId: params.id }),
                });
                const certData = await certRes.json();
                if (certData.success && certData.certificate) {
                    setLessonCert(certData.certificate);
                } else if (certData.reason === 'ENGAGEMENT_GUARD_FAILED') {
                    setLessonCertError('⚠️ Certificate requires 50% video watch-time. Complete more lessons first.');
                } else {
                    setLessonCertError(certData.message || 'Certificate generation failed.');
                }
            } catch (e) {
                setLessonCertError('Failed to reach the certification engine.');
            } finally {
                setLessonCertLoading(false);
            }
        }

        if (passed) {
            const token = localStorage.getItem('token');
            try {
                if (!activeLesson) return;
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
                await fetch(`${apiUrl}/courses/lessons/${activeLesson.id}/complete`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ isCompleted: true })
                });

                // Refresh progress
                const res = await fetch(`${apiUrl}/courses/${params.id}`);
                const courseData = await res.json();
                if (courseData.enrollment) {
                    const progressMap: Record<string, { completed: boolean, score: number }> = {};
                    courseData.enrollment.progress.forEach((p: any) => {
                        progressMap[p.lessonId] = {
                            completed: p.isCompleted,
                            score: p.engagementScore
                        };
                    });
                    setProgress(progressMap);
                }
            } catch (e) {
                console.error("Failed to mark assessment complete:", e);
            }
        }
    };

    const toggleModule = (moduleId: string) => {
        setExpandedModules(prev => ({ ...prev, [moduleId]: !prev[moduleId] }));
    };

    if (loading) return <div className="min-h-[80vh] flex items-center justify-center italic tracking-widest text-slate-500 uppercase text-sm animate-pulse">Initializing Secured Environment...</div>;
    if (!course) return <div className="p-8 text-rose-500">Failed to load protocol data.</div>;

    const currentModule = course.modules?.find(m => m.id === activeModuleId);

    return (
        <div className="flex flex-col h-[calc(100vh)] absolute inset-0 bg-[#050B1A] z-50 animate-in fade-in duration-500">
            {/* Header Area */}
            <div className="flex items-center justify-between px-6 py-4 bg-[#020617] border-b border-white/5 shadow-md flex-shrink-0 z-10">
                <div className="flex items-center gap-6">
                    <Link href="/courses" className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center hover:bg-black/20 hover:text-white transition-colors text-slate-400 border border-white/10 group">
                        <ChevronLeft size={20} className="group-hover:-translate-x-0.5 transition-transform" />
                    </Link>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">{course.title}</span>
                            <span className="text-slate-600 text-[10px]">&gt;</span>
                            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.2em]">{currentModule?.title || 'No Module'}</span>
                        </div>
                        <h1 className="text-xl font-bold tracking-tight text-white">{activeLesson?.title || 'Select a Learning Item'}</h1>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    {activeLesson?.contentType === 'VIDEO' && activeLesson.downloadUrl && (
                        <button
                            onClick={() => {
                                // Capacitor Native Download Logic Placeholder
                                if (window.confirm(`Download "${activeLesson.title}" for offline viewing?`)) {
                                    // In a real Capacitor build: 
                                    // Filesystem.downloadFile({ url: activeLesson.downloadUrl, path: ... })
                                    
                                    // Simulation for demo:
                                    localStorage.setItem(`offline_asset_${activeLesson.id}`, activeLesson.downloadUrl!);
                                    alert("Download complete! This lesson will now play from your device even without internet.");
                                    
                                    // Trigger re-init of player
                                    setActiveLesson({...activeLesson});
                                }
                            }}
                            className="bg-white/5 hover:bg-white/10 text-slate-300 px-5 py-2 rounded-full font-bold uppercase text-[10px] tracking-widest transition-all border border-white/10 flex items-center gap-2"
                        >
                            <Download size={14} /> Download Offline
                        </button>
                    )}
                    {(() => {
                        // Search ALL modules for an assessment lesson
                        const allModules = course?.modules || [];
                        let moduleAssessment: Lesson | undefined;
                        for (const mod of allModules) {
                            const found = mod.lessons?.find((l: any) => l.contentType === 'ASSESSMENT');
                            if (found) { moduleAssessment = found; break; }
                        }
                        if (moduleAssessment && activeLesson?.id !== moduleAssessment.id) {
                            return (
                                <button
                                    onClick={() => {
                                        setActiveLesson(moduleAssessment!);
                                        if (videoRef.current) videoRef.current.pause();
                                    }}
                                    className="bg-rose-600 hover:bg-rose-500 text-white px-5 py-2 rounded-full font-bold uppercase text-[10px] tracking-widest transition-all shadow-lg shadow-rose-600/20 flex items-center gap-2 border border-rose-500/50 hover:scale-105 active:scale-95"
                                >
                                    <ExternalLink size={14} /> Begin Assessment
                                </button>
                            );
                        }
                        return null;
                    })()}
                    <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-slate-900 rounded-full border border-white/5">
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Progress</span>
                        <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500 w-1/3" />
                        </div>
                        <span className="text-[10px] font-black text-white pl-2">33%</span>
                    </div>
                    <div className="px-3 py-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                        <ShieldAlert size={14} className="text-emerald-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 hidden sm:inline">Proctoring Active</span>
                    </div>
                </div>
            </div>

            <div className="flex flex-1 overflow-hidden">
                {/* Left Sidebar: Syllabus styled like Coursera */}
                <div className="w-80 border-r border-white/5 bg-[#020617] flex flex-col h-full overflow-y-auto custom-scrollbar flex-shrink-0">
                    <div className="px-6 py-5 border-b border-white/5 sticky top-0 bg-[#020617] z-10 backdrop-blur-md">
                        <h2 className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">{course.title}</h2>
                    </div>
                    <div className="py-2">
                        {course.modules?.map((mod, idx) => (
                            <div key={mod.id} className="border-b border-white/5 last:border-0">
                                <button
                                    onClick={() => toggleModule(mod.id)}
                                    className="w-full flex items-center justify-between p-5 hover:bg-white/[0.02] transition-colors"
                                >
                                    <div className="text-left pr-4">
                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1 flex items-center gap-2">
                                            Module {idx + 1}
                                            <span className="bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded-[4px] text-[8px] leading-none">LOCKED</span>
                                        </p>
                                        <p className="text-sm font-bold text-slate-200 leading-snug">{mod.title}</p>
                                    </div>
                                    <ChevronDown size={18} className={cn("text-slate-500 shrink-0 transition-transform duration-300", expandedModules[mod.id] && "rotate-180")} />
                                </button>

                                <div className={cn(
                                    "overflow-hidden transition-all duration-300",
                                    expandedModules[mod.id] ? "max-h-[1000px] opacity-100 mb-2" : "max-h-0 opacity-0"
                                )}>
                                    <div className="px-2 space-y-0.5 pb-3">
                                        {mod.lessons?.filter((l: any) => l.contentType !== 'ASSESSMENT').map((lesson: any, lIdx: number) => {
                                            const isActive = activeLesson?.id === lesson.id;
                                            const isDone = progress[lesson.id]?.completed;
                                            return (
                                                <button
                                                    key={lesson.id}
                                                    onClick={() => {
                                                        setActiveLesson(lesson);
                                                        setActiveModuleId(mod.id);
                                                        if (videoRef.current) {
                                                            videoRef.current.pause();
                                                        }
                                                    }}
                                                    className={cn(
                                                        "w-full flex items-start p-3 rounded-xl transition-colors group text-left relative overflow-hidden",
                                                        isActive ? "bg-emerald-600/10" : "hover:bg-white/5"
                                                    )}
                                                >
                                                    {isActive && <div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500" />}
                                                    <div className="mt-0.5 ml-1 mr-3 shrink-0 relative flex items-center justify-center w-5 h-5">
                                                        {isDone ? (
                                                            <CheckCircle size={16} className="text-emerald-500" />
                                                        ) : (
                                                            <div className={cn("w-3.5 h-3.5 rounded-full border-2", isActive ? "border-emerald-500 border-[3px]" : "border-slate-600 group-hover:border-slate-400")} />
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0 pr-2">
                                                        <p className={cn("text-xs font-medium mb-1 line-clamp-2 leading-relaxed", isActive ? "text-emerald-400 font-bold" : "text-slate-300")}>{lesson.title}</p>
                                                        <div className="flex items-center gap-2 text-[10px] text-slate-500 font-medium">
                                                            {lesson.contentType === 'VIDEO' ? 'Video' : 'Reading'} • 11 min
                                                        </div>
                                                    </div>
                                                </button>
                                            )
                                        })}
                                        {(!mod.lessons || mod.lessons.length === 0) && (
                                            <div className="p-4 text-xs text-slate-500 italic text-center">No learning items in this module.</div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Final Assessment Section */}
                    {course.quiz && (
                        <div className="p-4 mt-auto border-t border-white/5 space-y-3">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1 px-2">Certification Requirement</h3>
                            <button
                                onClick={() => router.push(`/courses/${course.id}/quiz`)}
                                className="w-full flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-emerald-900/40 to-emerald-800/20 border border-emerald-500/30 hover:border-emerald-400/60 hover:from-emerald-800/50 transition-all group shadow-[0_0_20px_rgba(16,185,129,0.1)]"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center border border-emerald-500/50 group-hover:scale-110 transition-transform">
                                        <Award size={16} className="text-emerald-400" />
                                    </div>
                                    <div className="text-left">
                                        <span className="block text-sm font-bold text-emerald-100 mb-0.5">Final Assessment</span>
                                        <span className="block text-[10px] text-emerald-400/80 uppercase tracking-wider">{course.quiz.questions.length} Questions</span>
                                    </div>
                                </div>
                                <ChevronRight size={18} className="text-emerald-500/50 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
                            </button>
                        </div>
                    )}
                </div>

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col bg-[#0F172A] overflow-y-auto custom-scrollbar relative">
                    {/* Video Player or Assessment Content Section */}
                    <div className="w-full bg-[#0B1120] border-b border-white/5 pt-8 pb-4">
                        <div className="max-w-[1000px] mx-auto w-full px-8">
                            <div className={cn(
                                "relative w-full rounded-2xl overflow-hidden shadow-2xl border border-white/10 group",
                                activeLesson?.contentType === 'VIDEO' ? "bg-black aspect-video" : "bg-slate-900/50 min-h-[400px] p-8"
                            )}>
                                {activeLesson?.contentType === 'VIDEO' ? (
                                    <video
                                        ref={videoRef}
                                        className="w-full h-full object-contain"
                                        controls
                                        playsInline
                                        crossOrigin="anonymous"
                                        controlsList="nodownload"
                                        onContextMenu={(e) => e.preventDefault()}
                                    />
                                ) : activeLesson?.contentType === 'ASSESSMENT' ? (
                                    <div className="w-full h-full flex flex-col">
                                        <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                                                    <Award size={24} className="text-emerald-400" />
                                                </div>
                                                <div>
                                                    <h2 className="text-xl font-bold text-white">{activeLesson?.title}</h2>
                                                    <p className="text-sm font-medium text-slate-400">Knowledge Check</p>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex-1 space-y-6">
                                            {(() => {
                                                if (!shuffledQuestions.length) return null;

                                                if (lessonQuizResult) {
                                                    const isPerfect = lessonQuizResult.score === 100;
                                                    return (
                                                        <div className="flex flex-col items-center justify-center p-10 text-center bg-slate-900/50 rounded-2xl border border-white/5">
                                                            <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-6 border ${isPerfect
                                                                ? 'bg-gradient-to-br from-emerald-500/20 to-emerald-700/20 border-emerald-400/50 shadow-[0_0_30px_rgba(16,185,129,0.3)]'
                                                                : lessonQuizResult.passed
                                                                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                                                    : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                                                                }`}>
                                                                {isPerfect
                                                                    ? <Award size={40} className="text-emerald-400" />
                                                                    : lessonQuizResult.passed
                                                                        ? <CheckCircle size={40} className="text-emerald-400" />
                                                                        : <AlertCircle size={40} className="text-rose-400" />}
                                                            </div>
                                                            <h2 className="text-2xl font-bold mb-3 text-white">Score: {lessonQuizResult.score}%</h2>
                                                            <p className="text-slate-400 mb-7 text-sm">
                                                                {isPerfect
                                                                    ? '🏆 Outstanding! Perfect score achieved.'
                                                                    : lessonQuizResult.passed
                                                                        ? 'Great job! You have passed the knowledge check.'
                                                                        : 'Please review the material and try again.'}
                                                            </p>

                                                            {/* Certificate section — only on 100% */}
                                                            {isPerfect && (
                                                                <div className="w-full mb-6">
                                                                    {lessonCertLoading ? (
                                                                        <div className="flex items-center justify-center gap-2 text-emerald-400 py-3">
                                                                            <Loader2 size={16} className="animate-spin" />
                                                                            <span className="text-xs font-medium">Generating verified certificate...</span>
                                                                        </div>
                                                                    ) : lessonCert ? (
                                                                        <div className="space-y-3">
                                                                            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 flex items-center gap-3">
                                                                                <Shield size={18} className="text-emerald-400 shrink-0" />
                                                                                <div className="text-left">
                                                                                    <p className="text-emerald-300 font-bold text-xs">Certificate Issued</p>
                                                                                    <p className="text-emerald-500 text-[10px] font-mono">ID: {lessonCert.uniqueVerifyId}</p>
                                                                                </div>
                                                                            </div>
                                                                            <a
                                                                                href={lessonCert.pdfUrl}
                                                                                target="_blank"
                                                                                rel="noopener noreferrer"
                                                                                className="w-full bg-gradient-to-r from-[#1B4332] to-emerald-700 hover:from-emerald-800 hover:to-emerald-600 text-white px-7 py-3 rounded-full font-bold uppercase text-[10px] tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30 hover:scale-105 active:scale-95"
                                                                            >
                                                                                <Download size={14} /> Download Verified Certificate
                                                                            </a>
                                                                        </div>
                                                                    ) : lessonCertError ? (
                                                                        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3 text-amber-300 text-xs text-left">
                                                                            {lessonCertError}
                                                                        </div>
                                                                    ) : null}
                                                                </div>
                                                            )}

                                                            {!lessonQuizResult.passed && (
                                                                <button
                                                                    onClick={() => {
                                                                        setLessonQuizResult(null);
                                                                        setLessonAnswers({});
                                                                        setLessonCert(null);
                                                                        setLessonCertError(null);
                                                                        setTimeLeft(600);
                                                                    }}
                                                                    className="bg-white/10 hover:bg-white/20 text-white px-8 py-3 rounded-full font-bold transition-all"
                                                                >
                                                                    Try Again
                                                                </button>
                                                            )}
                                                        </div>
                                                    );
                                                }

                                                return (
                                                    <>
                                                        {/* Timer Strip */}
                                                        {timeLeft !== null && (
                                                            <div className="flex items-center justify-between bg-rose-500/10 border border-rose-500/20 p-4 rounded-xl mb-6">
                                                                <div className="flex items-center gap-3">
                                                                    <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse shadow-[0_0_10px_rgba(244,63,94,0.5)]" />
                                                                    <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest">Time Remaining:</span>
                                                                </div>
                                                                <span className="font-mono font-bold text-rose-500">
                                                                    {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
                                                                </span>
                                                            </div>
                                                        )}

                                                        {shuffledQuestions.map((q: any, i: number) => (
                                                            <div key={i} className="bg-[#020617]/50 rounded-xl p-6 border border-white/5">
                                                                <h3 className="text-white font-medium mb-4"><span className="text-rose-400 font-bold mr-2">Q{i + 1}.</span>{q.question}</h3>
                                                                <div className="space-y-2">
                                                                    {q.options?.map((opt: string, j: number) => {
                                                                        const isSelected = lessonAnswers[i] === j;
                                                                        return (
                                                                            <button
                                                                                key={j}
                                                                                onClick={() => setLessonAnswers(prev => ({ ...prev, [i]: j }))}
                                                                                className={cn(
                                                                                    "w-full flex items-center gap-3 p-3 rounded-lg border text-sm transition-all text-left",
                                                                                    isSelected
                                                                                        ? "bg-emerald-600/20 border-emerald-500/50 text-emerald-100 shadow-[0_0_15px_rgba(59,130,246,0.15)]"
                                                                                        : "bg-white/5 border-white/5 text-slate-300 hover:bg-white/10"
                                                                                )}
                                                                            >
                                                                                <div className={cn(
                                                                                    "w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold shrink-0",
                                                                                    isSelected ? "border-emerald-400 text-emerald-300" : "border-slate-500 text-slate-400"
                                                                                )}>
                                                                                    {String.fromCharCode(65 + j)}
                                                                                </div>
                                                                                {opt}
                                                                            </button>
                                                                        );
                                                                    })}
                                                                </div>
                                                            </div>
                                                        ))}
                                                        <div className="pt-6 flex justify-end">
                                                            <button
                                                                className="bg-rose-600 hover:bg-rose-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-full font-bold uppercase text-xs tracking-widest transition-all shadow-lg"
                                                                disabled={Object.keys(lessonAnswers).length < shuffledQuestions.length}
                                                                onClick={handleQuizSubmit}
                                                            >
                                                                Submit Answers
                                                            </button>
                                                        </div>
                                                    </>
                                                );
                                            })()}
                                        </div>

                                    </div>
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center p-12 text-center bg-slate-900/80 backdrop-blur-md">
                                        <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6 border border-emerald-500/20">
                                            <FileText size={40} className="text-emerald-400" />
                                        </div>
                                        <h2 className="text-2xl font-bold mb-4 text-white">{activeLesson?.title}</h2>
                                        <p className="text-slate-400 max-w-md mb-8">Review the interactive assignment or document to progress. Your engagement is actively tracked.</p>
                                        <button className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3.5 rounded-full font-bold uppercase text-xs tracking-widest transition-all shadow-lg shadow-emerald-600/30 flex items-center gap-2 hover:scale-105 active:scale-95">
                                            <ExternalLink size={16} /> Open Work Area
                                        </button>
                                    </div>
                                )}

                                {/* Overlay Controls (Mocked Theater Mode style like Coursera) */}
                                {activeLesson?.contentType === 'VIDEO' && (
                                    <div className="absolute bottom-20 right-6 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                        <div className="bg-[#020617]/90 backdrop-blur-md border border-white/10 text-white p-4 rounded-xl shadow-2xl w-64 translate-y-2">
                                            <div className="flex justify-between items-start mb-2">
                                                <h4 className="font-bold text-sm text-emerald-400">Theater Mode Available</h4>
                                                <button className="text-slate-400 hover:text-white"><ExternalLink size={14} /></button>
                                            </div>
                                            <p className="text-xs text-slate-400 leading-relaxed">Enjoy an immersive video experience equipped with AI auto-scrolling transcript overlays.</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Lesson Content & AI Coach */}
                    <div className="max-w-[1000px] mx-auto w-full px-8 py-10">
                        {/* Nova AI Coach Strip - Similar to "Coach" in Coursera */}
                        <div className="bg-[#0A101D] border border-emerald-900/30 rounded-2xl p-6 mb-10">
                            <div className="flex items-center gap-3 mb-4">
                                <h3 className="font-black text-xl text-slate-200 lowercase italic">coach</h3>
                                <span className="bg-emerald-600/20 text-emerald-400 px-2 py-0.5 rounded-[4px] text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">Beta</span>
                            </div>
                            <p className="text-slate-400 text-sm mb-5 font-medium">Let me know if you have any questions about this material. I'm here to help!</p>

                            <div className="flex flex-wrap gap-3">
                                <button className="border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-900/20">
                                    <Sparkles size={14} className="text-emerald-400" /> Give me practice questions
                                </button>
                                <button className="border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-900/20">
                                    <Sparkles size={14} className="text-emerald-400" /> Explain this in simple terms
                                </button>
                                <button className="border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-900/20">
                                    <Sparkles size={14} className="text-emerald-400" /> Give me a summary
                                </button>
                                <button className="border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 px-5 py-2.5 rounded-full text-xs font-bold transition-all flex items-center gap-2 shadow-lg shadow-emerald-900/20">
                                    <Sparkles size={14} className="text-emerald-400" /> Real-life examples
                                </button>
                            </div>
                        </div>

                        {/* Content Tabs */}
                        <div className="border-b border-white/10 mb-8 flex gap-8">
                            {['Transcript', 'Notes', 'Downloads'].map(tab => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={cn(
                                        "pb-4 font-bold text-sm transition-all relative",
                                        activeTab === tab ? "text-white" : "text-slate-500 hover:text-slate-300"
                                    )}
                                >
                                    {tab}
                                    {activeTab === tab && (
                                        <div className="absolute bottom-0 left-0 w-full h-1 bg-white rounded-t-full shadow-[0_0_10px_rgba(255,255,255,0.3)]" />
                                    )}
                                </button>
                            ))}
                        </div>

                        {/* Tab Content */}
                        <div className="min-h-[300px] pb-24">
                            {activeTab === 'Transcript' && (
                                <div className="space-y-6 text-slate-300 text-sm leading-relaxed max-w-3xl">
                                    <div className="flex gap-6 group hover:bg-white/5 p-4 rounded-xl transition-colors cursor-pointer border border-transparent hover:border-white/5">
                                        <span className="text-emerald-400 font-mono text-xs pt-1 w-12 shrink-0">0:06</span>
                                        <p>The learning experience in this course is designed to give you a comprehensive understanding of key concepts through various learning methods. You'll be guided through interactive engaging materials that help you build practical and theoretical knowledge.</p>
                                    </div>
                                    <div className="flex gap-6 group hover:bg-white/5 p-4 rounded-xl transition-colors cursor-pointer border border-transparent hover:border-white/5">
                                        <span className="text-slate-500 group-hover:text-emerald-400 font-mono text-xs pt-1 w-12 shrink-0">0:51</span>
                                        <p>Whether you're interested in front-end, back-end, or full-stack development, this program has the tools to support your growth every step of the way. Throughout the course, you'll be introduced to core concepts and key ideas and videos. These videos are designed to help you understand definitions, processes, and essential steps clearly and concisely.</p>
                                    </div>
                                </div>
                            )}

                            {activeTab === 'Notes' && (
                                <div className="p-12 border border-white/5 rounded-2xl bg-white/[0.02] text-center text-slate-500 max-w-3xl">
                                    <FileText size={48} className="mx-auto mb-6 opacity-40 text-emerald-400" />
                                    <h3 className="text-lg font-bold text-slate-300 mb-2">Encrypted Vault</h3>
                                    <p className="max-w-sm mx-auto">Your personal, immutable study notes are securely locked to your verified identity.</p>
                                </div>
                            )}

                            {activeTab === 'Downloads' && (
                                <div className="space-y-4 max-w-3xl">
                                    <button className="w-full flex items-center justify-between p-5 rounded-2xl border border-white/5 bg-[#020617] hover:bg-white/5 transition-all group shadow-lg">
                                        <div className="flex items-center gap-5">
                                            <div className="w-10 h-10 rounded-lg bg-emerald-900/30 text-emerald-400 flex items-center justify-center font-black text-[10px] uppercase border border-emerald-500/20">mp4</div>
                                            <div className="text-left">
                                                <span className="block text-sm font-bold text-slate-200">Lecture Video (1080p)</span>
                                                <span className="block text-xs text-slate-500 mt-1">24.5 MB</span>
                                            </div>
                                        </div>
                                        <Download size={20} className="text-slate-600 group-hover:text-emerald-400 transition-colors" />
                                    </button>
                                    <button className="w-full flex items-center justify-between p-5 rounded-2xl border border-white/5 bg-[#020617] hover:bg-white/5 transition-all group shadow-lg">
                                        <div className="flex items-center gap-5">
                                            <div className="w-10 h-10 rounded-lg bg-emerald-900/30 text-emerald-400 flex items-center justify-center font-black text-[10px] uppercase border border-emerald-500/20">txt</div>
                                            <div className="text-left">
                                                <span className="block text-sm font-bold text-slate-200">Transcript (English)</span>
                                                <span className="block text-xs text-slate-500 mt-1">12 KB</span>
                                            </div>
                                        </div>
                                        <Download size={20} className="text-slate-600 group-hover:text-emerald-400 transition-colors" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
            {/* "Go to next item" - navigates to the next lesson */}
            <div className="absolute bottom-6 right-8 z-20">
                <button
                    onClick={() => {
                        if (!course || !activeLesson) return;
                        // Build a flat ordered list of all non-assessment lessons across all modules
                        const allLessons: { lesson: Lesson; moduleId: string }[] = [];
                        course.modules.forEach(mod => {
                            mod.lessons?.filter((l: any) => l.contentType !== 'ASSESSMENT').forEach((lesson: any) => {
                                allLessons.push({ lesson, moduleId: mod.id });
                            });
                        });
                        const currentIndex = allLessons.findIndex(item => item.lesson.id === activeLesson.id);
                        if (currentIndex >= 0 && currentIndex < allLessons.length - 1) {
                            const next = allLessons[currentIndex + 1];
                            setActiveLesson(next.lesson);
                            setActiveModuleId(next.moduleId);
                            setExpandedModules(prev => ({ ...prev, [next.moduleId]: true }));
                            if (videoRef.current) videoRef.current.pause();
                        } else if (currentIndex === allLessons.length - 1) {
                            // Last lesson — navigate to the quiz if available
                            router.push(`/courses/${params.id}/quiz`);
                        }
                    }}
                    className="bg-white text-[#020617] px-6 py-3 rounded-full font-bold text-sm tracking-wide shadow-[0_0_30px_rgba(255,255,255,0.2)] hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                >
                    Go to next item &rarr;
                </button>
            </div>
        </div>
    );
}
