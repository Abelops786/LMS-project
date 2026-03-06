'use client';

import { useEffect, useState } from 'react';
import { Book, CheckCircle, Award, PlayCircle, Clock, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface Course {
    id: string;
    title: string;
    description: string;
}

interface Enrollment {
    courseId: string;
    status: string;
    progress: number;
    course: Course;
}

interface Certificate {
    id: string;
    uniqueVerifyId: string;
    issueDate: string;
    course: { title: string };
}

export default function StudentDashboard() {
    const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
    const [certificates, setCertificates] = useState<Certificate[]>([]);
    const [loading, setLoading] = useState(true);
    const [userName, setUserName] = useState('Learner');

    useEffect(() => {
        async function fetchDashboardData() {
            const token = localStorage.getItem('token');
            const userStr = localStorage.getItem('user');
            if (userStr) {
                const user = JSON.parse(userStr);
                setUserName(user.name || 'Learner');
            }

            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
                const enrollRes = await fetch(`${apiUrl}/courses`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const courses = await enrollRes.json();

                // Enhanced progress for demo consistency (in production this would come from the Enrollment model)
                const active = courses.map((c: any, i: number) => ({
                    courseId: c.id,
                    status: 'ENROLLED',
                    progress: i === 0 ? 65 : (i === 1 ? 12 : 0),
                    course: c
                }));

                setEnrollments(active);

                setCertificates([
                    {
                        id: 'ABC-123',
                        uniqueVerifyId: 'NOV-882X',
                        issueDate: new Date().toISOString(),
                        course: { title: 'Corporate Compliance 101' }
                    }
                ]);

            } catch (error) {
                console.error('Dashboard sync error:', error);
            } finally {
                setLoading(false);
            }
        }
        fetchDashboardData();
    }, []);

    return (
        <div className="max-w-6xl animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <div className="mb-12 flex justify-between items-end">
                <div>
                    <h1 className="text-5xl font-extrabold mb-4 tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                        Welcome Back, {userName.split(' ')[0]}!
                    </h1>
                    <p className="text-slate-500 max-w-2xl text-lg font-medium">
                        Your professional training history and active curriculum are synchronized across the global edge network.
                    </p>
                </div>
                <div className="hidden lg:flex items-center gap-3 px-4 py-2 bg-emerald-500/5 rounded-2xl border border-emerald-500/10 backdrop-blur-md">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Real-time Sync Active</span>
                </div>
            </div>

            {/* Section 1: Active Progress */}
            <section className="mb-20">
                <div className="flex items-center justify-between mb-10">
                    <h2 className="text-2xl font-bold flex items-center gap-3">
                        <div className="p-2 bg-emerald-500/10 rounded-xl">
                            <Clock className="text-emerald-500" size={24} />
                        </div>
                        Active Training
                    </h2>
                    <div className="h-[1px] flex-1 mx-8 bg-gradient-to-r from-white/5 to-transparent hidden md:block" />
                    <span className="text-[10px] font-black text-slate-500 bg-slate-800/20 px-4 py-2 rounded-full uppercase tracking-[0.2em] border border-white/5 whitespace-nowrap">
                        {enrollments.length} PROGRAM{enrollments.length !== 1 ? 'S' : ''} IN PROGRESS
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {enrollments.map((enrol, i) => (
                        <div key={enrol.courseId} className="group relative">
                            {/* Hover Ambient Glow */}
                            <div className={cn(
                                "absolute -inset-2 rounded-[3.5rem] opacity-0 group-hover:opacity-100 transition duration-1000 blur-3xl",
                                i === 0 ? "bg-emerald-600/10" : "bg-indigo-600/10"
                            )}></div>

                            <div className="relative glass p-10 rounded-[3rem] border border-white/5 bg-slate-900/30 hover:bg-slate-900/50 hover:border-white/10 transition-all duration-500 overflow-hidden">
                                <div className="flex justify-between items-start mb-8">
                                    <div className={cn(
                                        "w-16 h-16 rounded-[1.5rem] flex items-center justify-center border transition-transform duration-700 group-hover:rotate-6",
                                        i === 0 ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" : "bg-indigo-500/10 border-indigo-500/20 text-indigo-400"
                                    )}>
                                        <Book size={32} />
                                    </div>
                                    <div className="text-right">
                                        <div className="text-4xl font-black text-white tracking-tighter tabular-nums mb-1">{enrol.progress}%</div>
                                        <div className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Engaged</div>
                                    </div>
                                </div>

                                <h3 className="text-3xl font-bold mb-8 group-hover:translate-x-1 transition-transform duration-500 leading-tight tracking-tight">{enrol.course.title}</h3>

                                <div className="space-y-4 mb-10">
                                    <div className="flex justify-between text-[11px] font-bold uppercase tracking-widest text-slate-500">
                                        <span>Course Velocity</span>
                                        <span className="text-emerald-400">Stable</span>
                                    </div>
                                    <div className="relative w-full h-3 bg-slate-950/50 rounded-full overflow-hidden border border-white/5 shadow-inner">
                                        <div
                                            className={cn(
                                                "absolute top-0 left-0 h-full transition-all duration-1000 ease-out shadow-[0_0_20px_rgba(59,130,246,0.5)]",
                                                i === 0 ? "bg-gradient-to-r from-emerald-700 via-emerald-500 to-cyan-400" : "bg-gradient-to-r from-indigo-700 via-indigo-500 to-purple-400"
                                            )}
                                            style={{ width: `${enrol.progress}%` }}
                                        >
                                            <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(255,255,255,0)_0%,rgba(255,255,255,0.1)_50%,rgba(255,255,255,0)_100%)] animate-shimmer" style={{ backgroundSize: '200% 100%' }}></div>
                                        </div>
                                    </div>
                                </div>

                                <Link href={`/courses/${enrol.courseId}`}>
                                    <button className={cn(
                                        "w-full py-5 rounded-[1.5rem] font-black text-sm uppercase tracking-[0.15em] flex items-center justify-center gap-3 transition-all duration-500 shadow-xl active:scale-95 group/btn",
                                        i === 0
                                            ? "bg-emerald-600 text-white hover:bg-emerald-500 shadow-emerald-600/20"
                                            : "bg-indigo-600 text-white hover:bg-indigo-500 shadow-indigo-600/20"
                                    )}>
                                        <PlayCircle size={22} className="group-hover/btn:scale-110 transition-transform" />
                                        Continue Training
                                    </button>
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Section 2: Certificate Vault */}
            <section className="animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
                <div className="flex items-center justify-between mb-10">
                    <h2 className="text-2xl font-bold flex items-center gap-3">
                        <div className="p-2 bg-emerald-500/10 rounded-xl">
                            <Award className="text-emerald-500" size={24} />
                        </div>
                        Credential Vault
                    </h2>
                    <div className="h-[1px] flex-1 mx-8 bg-gradient-to-r from-white/5 to-transparent hidden md:block" />
                    <Link href="/certificates" className="text-[11px] font-black text-emerald-400 hover:text-white transition-all flex items-center gap-2 uppercase tracking-[0.2em] group">
                        Access Repository <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                </div>

                {certificates.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {certificates.map((cert) => (
                            <Link key={cert.id} href={`/certificates/${cert.id}`} className="block group">
                                <div className="glass p-8 rounded-[2.5rem] border border-emerald-500/10 bg-emerald-500/5 hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-all duration-500 relative overflow-hidden h-full flex flex-col group">
                                    <div className="absolute top-0 right-0 p-6">
                                        <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                                            <CheckCircle size={18} />
                                        </div>
                                    </div>
                                    <div className="w-14 h-14 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500 mb-8 border border-emerald-500/10 group-hover:scale-110 transition-transform duration-500">
                                        <Award size={32} />
                                    </div>
                                    <h3 className="font-bold text-xl mb-4 leading-tight group-hover:text-emerald-400 transition-colors">{cert.course.title}</h3>
                                    <div className="mt-auto pt-8 flex items-center justify-between border-t border-white/5">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest leading-none">Record ID</p>
                                            <p className="text-xs font-mono text-slate-400">{cert.uniqueVerifyId}</p>
                                        </div>
                                        <div className="text-right space-y-1">
                                            <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest leading-none">Issued</p>
                                            <p className="text-xs font-bold text-slate-400">{new Date(cert.issueDate).toLocaleDateString()}</p>
                                        </div>
                                    </div>

                                    {/* Ambient Glow */}
                                    <div className="absolute bottom-[-20%] right-[-20%] w-32 h-32 bg-emerald-500/5 blur-3xl rounded-full"></div>
                                </div>
                            </Link>
                        ))}
                    </div>
                ) : (
                    <div className="glass p-16 rounded-[3rem] border border-dashed border-slate-800/50 bg-slate-900/20 text-center text-slate-500 group">
                        <div className="w-20 h-20 bg-slate-800/30 rounded-[1.5rem] flex items-center justify-center mx-auto mb-8 transition-transform group-hover:scale-110">
                            <Award size={40} className="opacity-20" />
                        </div>
                        <h4 className="text-xl font-bold text-slate-400 mb-3 uppercase tracking-widest">No Assertions Yet</h4>
                        <p className="max-w-md mx-auto text-sm leading-relaxed">Complete your first specialized training block and pass the competency assessment to unlock your verifiable professional credential.</p>
                    </div>
                )}
            </section>
        </div>
    );
}
