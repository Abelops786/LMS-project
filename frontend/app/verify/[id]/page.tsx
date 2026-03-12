'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { CheckCircle2, XCircle, Download, ShieldCheck, Calendar, User, BookOpen, Award } from 'lucide-react';

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export default function VerifyPage() {
    const { id } = useParams();
    const [cert, setCert] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const fetchCert = async () => {
            try {
                const res = await fetch(`${apiUrl}/certificates/verify/${id}`);
                if (res.ok) {
                    const data = await res.json();
                    setCert(data);
                } else {
                    setError(true);
                }
            } catch (err) {
                setError(true);
            } finally {
                setLoading(false);
            }
        };
        fetchCert();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0F172A] flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    if (error || !cert) {
        return (
            <div className="min-h-screen bg-[#0F172A] flex flex-col items-center justify-center p-6 text-center">
                <XCircle className="w-20 h-20 text-rose-500 mb-6 animate-pulse" />
                <h1 className="text-3xl font-black text-white uppercase tracking-tighter mb-4">Verification Failed</h1>
                <p className="text-slate-400 max-w-md mx-auto mb-8 font-medium">
                    The certificate ID you are looking for is invalid or has been revoked. Please ensure you have the correct URL or contact SIEHS support.
                </p>
                <a href="/" className="bg-white/5 hover:bg-white/10 px-8 py-3 rounded-2xl text-white font-bold text-sm uppercase tracking-widest border border-white/10 transition-all">
                    Return to Home
                </a>
            </div>
        );
    }

    const issueDate = new Date(cert.issueDate).toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric',
    });

    return (
        <div className="min-h-screen bg-[#0A0F1E] text-slate-200 selection:bg-emerald-500 selection:text-white font-sans flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-3xl">
                {/* Header Badge */}
                <div className="flex justify-center mb-12">
                    <div className="glass px-8 py-4 rounded-[2rem] border border-emerald-500/30 shadow-[0_0_50px_-12px_rgba(16,185,129,0.3)] flex items-center space-x-4 animate-in fade-in slide-in-from-bottom-8 duration-700">
                        <ShieldCheck className="w-8 h-8 text-emerald-400" />
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-500/80 leading-tight">Authenticity Confirmed</p>
                            <h2 className="text-lg font-black italic uppercase tracking-wider text-white">Verified by SIEHS</h2>
                        </div>
                    </div>
                </div>

                {/* Main Content Card */}
                <div className="glass rounded-[3rem] border border-white/10 shadow-2xl p-8 md:p-12 relative overflow-hidden animate-in fade-in slide-in-from-bottom-12 duration-1000">
                    {/* Background Flairs */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[120px] -z-10" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-500/5 blur-[120px] -z-10" />

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
                        <div className="flex items-center space-x-6">
                            <div className="w-20 h-20 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shadow-inner">
                                <Award className="w-10 h-10 text-emerald-400" />
                            </div>
                            <div>
                                <h1 className="text-3xl md:text-5xl font-black italic uppercase tracking-tighter text-white mb-2 leading-none">
                                    Certificate of <span className="text-amber-400 block md:inline">Completion</span>
                                </h1>
                                <p className="text-slate-500 font-medium tracking-wide uppercase text-xs">Credential ID: {cert.uniqueVerifyId}</p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-8 mb-12">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 flex items-center">
                                    <User className="w-3 h-3 mr-2" /> Recipient Name
                                </label>
                                <p className="text-2xl font-bold text-white">{cert.user.name || cert.user.email}</p>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 flex items-center">
                                    <BookOpen className="w-3 h-3 mr-2" /> Course Accomplished
                                </label>
                                <p className="text-xl font-bold text-emerald-400">{cert.course.title}</p>
                            </div>
                        </div>

                        <div className="pt-8 border-t border-white/5 grid grid-cols-1 md:grid-cols-3 gap-8">
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 flex items-center mb-1">
                                    <Calendar className="w-3 h-3 mr-2" /> Date Issued
                                </label>
                                <p className="text-sm font-bold text-slate-300">{issueDate}</p>
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 flex items-center mb-1">
                                    <ShieldCheck className="w-3 h-3 mr-2" /> Status
                                </label>
                                <div className="flex items-center">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 mr-2 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                    <p className="text-sm font-black uppercase tracking-widest text-emerald-500">Active & Valid</p>
                                </div>
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 flex items-center mb-1">
                                    Authority
                                </label>
                                <p className="text-sm font-bold text-slate-300">SIEHS Certification Authority</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        <a
                            href={cert.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white p-5 rounded-2xl flex items-center justify-center space-x-3 font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-emerald-900/20 group"
                        >
                            <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
                            <span>Download Original PDF</span>
                        </a>
                        <button
                            onClick={() => window.print()}
                            className="flex-1 bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 p-5 rounded-2xl flex items-center justify-center space-x-3 font-black text-xs uppercase tracking-widest transition-all"
                        >
                            <BookOpen className="w-4 h-4" />
                            <span>Share Credential</span>
                        </button>
                    </div>
                </div>

                {/* Footer Section */}
                <p className="mt-12 text-center text-slate-500 text-[10px] font-medium tracking-widest uppercase italic">
                    Certified and encrypted by NovaLearn SIEHS Infrastructure
                </p>
            </div>

            <style jsx>{`
                .glass {
                    background: rgba(255, 255, 255, 0.03);
                    backdrop-filter: blur(12px);
                    -webkit-backdrop-filter: blur(12px);
                }
            `}</style>
        </div>
    );
}
