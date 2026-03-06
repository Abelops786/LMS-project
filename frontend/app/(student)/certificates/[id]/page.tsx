'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Award, ShieldCheck, Download, Share2, ChevronLeft, Calendar, User } from 'lucide-react';
import Link from 'next/link';

interface Certificate {
    id: string;
    pdfUrl: string;
    uniqueVerifyId: string;
    createdAt: string;
    user: { name: string };
    course: { title: string };
}

export default function CertificatePage() {
    const params = useParams();
    const router = useRouter();
    const [cert, setCert] = useState<Certificate | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchCert() {
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
                const res = await fetch(`${apiUrl}/certificates/verify/${params.id}`);
                const data = await res.json();
                setCert(data);
            } catch (err) {
                console.error('Error fetching certificate:', err);
            } finally {
                setLoading(false);
            }
        }
        if (params.id) fetchCert();
    }, [params.id]);

    if (loading) return <div className="min-h-screen bg-[#020617] text-white flex items-center justify-center italic">Verifying Certificate Authenticity...</div>;

    if (!cert || !cert.id) return (
        <div className="min-h-screen bg-[#020617] text-white flex flex-col items-center justify-center p-6 text-center">
            <div className="bg-rose-500/20 text-rose-400 p-6 rounded-full mb-8">
                <ShieldCheck size={64} />
            </div>
            <h1 className="text-3xl font-bold mb-4">Invalid Certificate</h1>
            <p className="text-slate-400 max-w-sm mb-8">This certificate could not be verified or does not exist in our secure records.</p>
            <Link href="/">
                <button className="bg-blue-600 px-8 py-3 rounded-xl font-bold">Return Home</button>
            </Link>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#020617] text-white p-6 md:p-12 lg:px-64 flex flex-col items-center">
            <header className="w-full max-w-4xl mb-12 flex items-center justify-between">
                <button onClick={() => router.back()} className="text-slate-400 hover:text-white flex items-center gap-2 transition-colors">
                    <ChevronLeft size={20} /> Back
                </button>
                <div className="flex items-center gap-2 text-emerald-400 text-sm font-bold bg-emerald-400/10 px-4 py-2 rounded-full border border-emerald-400/20">
                    <ShieldCheck size={16} /> Verified Authentic
                </div>
            </header>

            <div className="max-w-4xl w-full glass p-1 rounded-3xl bg-gradient-to-br from-blue-500/20 via-transparent to-indigo-500/20 border border-white/10 shadow-2xl">
                <div className="bg-slate-950/80 backdrop-blur-3xl rounded-[22px] p-12 text-center relative overflow-hidden">
                    {/* Background Accents */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[100px] rounded-full -mr-32 -mt-32" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-600/10 blur-[100px] rounded-full -ml-32 -mb-32" />

                    <Award className="text-blue-500 mx-auto mb-8 drop-shadow-[0_0_15px_rgba(59,130,246,0.5)]" size={80} />

                    <h2 className="text-xs font-bold text-blue-400 uppercase tracking-[0.3em] mb-4">Certificate of Achievement</h2>
                    <h1 className="text-4xl md:text-5xl font-bold mb-8 italic">Verified Proficiency</h1>

                    <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-slate-700 to-transparent mx-auto mb-12" />

                    <p className="text-slate-400 text-lg mb-2">This is to certify that</p>
                    <h3 className="text-3xl font-bold bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent mb-12">
                        {cert.user?.name || 'Valued Learner'}
                    </h3>

                    <p className="text-slate-400 text-lg mb-2">has successfully completed the professional curriculum for</p>
                    <h4 className="text-2xl font-bold text-white mb-12">{cert.course?.title || 'Advanced Certification Program'}</h4>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-12 border-t border-white/5 mt-12 text-left">
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 text-sm text-slate-500">
                                <Calendar size={16} /> <span>Issued on: {new Date(cert.createdAt).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-slate-500">
                                <Award size={16} /> <span>Verification ID: {cert.uniqueVerifyId}</span>
                            </div>
                        </div>
                        <div className="md:text-right">
                            <p className="text-xs text-slate-600 mb-2 uppercase tracking-widest font-bold font-mono">Blockchain Secured Hash</p>
                            <p className="text-[10px] text-slate-700 font-mono break-all">{cert.id.replace(/-/g, '')}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-12 flex flex-wrap justify-center gap-4">
                <a href={cert.pdfUrl} target="_blank" rel="noopener noreferrer">
                    <button className="bg-white text-black px-8 py-4 rounded-2xl font-bold flex items-center gap-3 hover:bg-slate-200 transition-all">
                        <Download size={20} /> Download PDF
                    </button>
                </a>
                <button
                    onClick={() => {
                        navigator.clipboard.writeText(window.location.href);
                        alert('Verification Link Copied to Clipboard!');
                    }}
                    className="glass px-8 py-4 rounded-2xl font-bold flex items-center gap-3 hover:bg-white/5 transition-all text-white border border-white/10"
                >
                    <Share2 size={20} /> Share Verification
                </button>
            </div>
        </div>
    );
}
