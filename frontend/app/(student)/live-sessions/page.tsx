'use client';

import { useEffect, useState } from 'react';
import { Video, Calendar, Clock, ExternalLink, Users } from 'lucide-react';

interface LiveSession {
    id: string;
    title: string;
    startTime: string;
    endTime: string;
    meetingUrl: string | null;
    status: string;
    batch: {
        title: string;
        course: { title: string };
    };
}

export default function StudentLiveSessionsPage() {
    const [sessions, setSessions] = useState<LiveSession[]>([]);
    const [loading, setLoading] = useState(true);
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

    useEffect(() => {
        const token = localStorage.getItem('token');
        fetch(`${apiUrl}/live-sessions/my-sessions`, {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(r => r.json())
            .then(data => {
                setSessions(Array.isArray(data) ? data : []);
            })
            .catch(() => setSessions([]))
            .finally(() => setLoading(false));
    }, []);

    const now = new Date();

    const upcoming = sessions.filter(s => new Date(s.startTime) > now);
    const past = sessions.filter(s => new Date(s.startTime) <= now);

    const SessionCard = ({ session }: { session: LiveSession }) => {
        const start = new Date(session.startTime);
        const end = new Date(session.endTime);
        const isLive = start <= now && end >= now;
        const isPast = end < now;

        return (
            <div className={`relative bg-slate-900 border rounded-3xl p-6 transition-all hover:scale-[1.02] ${isLive ? 'border-emerald-500/50 shadow-[0_0_30px_rgba(16,185,129,0.15)]' : 'border-white/10 hover:border-indigo-500/30'}`}>
                {isLive && (
                    <div className="absolute top-4 right-4 flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/30 px-3 py-1 rounded-full">
                        <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                        <span className="text-emerald-400 text-[10px] font-black uppercase tracking-widest">Live Now</span>
                    </div>
                )}

                <div className="flex items-start gap-4 mb-5">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${isLive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-indigo-500/10 text-indigo-400'}`}>
                        <Video size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="font-black text-white text-sm leading-tight mb-1 truncate">{session.title}</h3>
                        <p className="text-slate-500 text-xs">{session.batch?.course?.title}</p>
                        <p className="text-slate-600 text-xs">{session.batch?.title}</p>
                    </div>
                </div>

                <div className="space-y-2 mb-5">
                    <div className="flex items-center gap-2 text-slate-500 text-xs">
                        <Calendar size={13} />
                        <span>{start.toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500 text-xs">
                        <Clock size={13} />
                        <span>{start.toLocaleTimeString('en-US', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' })} (UTC) – {end.toLocaleTimeString('en-US', { timeZone: 'UTC', hour: '2-digit', minute: '2-digit' })} (UTC)</span>
                    </div>
                </div>

                {session.meetingUrl ? (
                    <a
                        href={session.meetingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center justify-center gap-2 w-full py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all cursor-pointer ${
                            isPast
                                ? 'bg-white/5 text-slate-500 border border-white/10 cursor-not-allowed pointer-events-none'
                                : isLive
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20'
                                : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        }`}
                    >
                        <ExternalLink size={14} />
                        {isPast ? 'Session Ended' : isLive ? 'Join Live Session' : 'Join Meeting'}
                    </a>
                ) : (
                    <div className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl font-black text-xs uppercase tracking-widest bg-white/5 text-slate-600 border border-white/10">
                        Link Pending
                    </div>
                )}
            </div>
        );
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-10">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-black uppercase tracking-tighter mb-1">Live Sessions</h1>
                <p className="text-slate-500 text-sm">Join your scheduled instructor-led sessions</p>
            </div>

            {sessions.length === 0 ? (
                <div className="text-center py-24 text-slate-600">
                    <Users size={40} className="mx-auto mb-4 opacity-30" />
                    <p className="font-bold text-sm">No live sessions scheduled yet.</p>
                    <p className="text-xs mt-1">Your instructor will schedule sessions here soon.</p>
                </div>
            ) : (
                <>
                    {upcoming.length > 0 && (
                        <div>
                            <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Upcoming Sessions ({upcoming.length})</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                {upcoming.map(s => <SessionCard key={s.id} session={s} />)}
                            </div>
                        </div>
                    )}
                    {past.length > 0 && (
                        <div>
                            <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4">Past Sessions ({past.length})</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 opacity-60">
                                {past.map(s => <SessionCard key={s.id} session={s} />)}
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
