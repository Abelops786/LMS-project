'use client';

import { useEffect, useState } from 'react';
import { Award, ShieldCheck, Download, ExternalLink, Search, Filter, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface Certificate {
    id: string;
    uniqueVerifyId: string;
    issueDate: string;
    pdfUrl: string;
    course: {
        title: string;
        description: string;
    };
}

export default function CertificateVault() {
    const [certificates, setCertificates] = useState<Certificate[]>([]);
    const [externalCerts, setExternalCerts] = useState<any[]>([]);
    const [activeTab, setActiveTab] = useState<'PLATFORM' | 'EXTERNAL'>('PLATFORM');
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [newExternalCert, setNewExternalCert] = useState({ title: '', issuer: '', dateIssued: '', credentialUrl: '' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchCertificates() {
            const token = localStorage.getItem('token');
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
                const [internalRes, externalRes] = await Promise.all([
                    fetch(`${apiUrl}/admin/activity`, { headers: { 'Authorization': `Bearer ${token}` } }),
                    fetch(`${apiUrl}/external-certs/my-certs`, { headers: { 'Authorization': `Bearer ${token}` } })
                ]);

                // Demo internal certs for now or parse real ones
                setCertificates([
                    {
                        id: 'ABC-123',
                        uniqueVerifyId: 'NOV-882X',
                        issueDate: new Date().toISOString(),
                        pdfUrl: `${apiUrl.replace('/api', '')}/local-uploads/ABC-123.pdf`,
                        course: {
                            title: 'Corporate Compliance 101',
                            description: 'Advanced regulatory framework and ethical standards for enterprise environments.'
                        }
                    }
                ]);

                if (externalRes.ok) {
                    const extData = await externalRes.json();
                    setExternalCerts(extData);
                }
            } catch (err) {
                console.error('Vault sync error:', err);
            } finally {
                setLoading(false);
            }
        }
        fetchCertificates();
    }, []);

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin shadow-[0_0_20px_rgba(16,185,129,0.3)]" />
            <p className="text-slate-500 font-medium animate-pulse">Accessing Secure Credential Records...</p>
        </div>
    );

    const handleUploadExternalCert = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
        const res = await fetch(`${apiUrl}/external-certs`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(newExternalCert)
        });
        if (res.ok) {
            setShowUploadModal(false);
            setNewExternalCert({ title: '', issuer: '', dateIssued: '', credentialUrl: '' });
            // re-fetch
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
            const listRes = await fetch(`${apiUrl}/external-certs/my-certs`, { headers: { 'Authorization': `Bearer ${token}` } });
            if (listRes.ok) setExternalCerts(await listRes.json());
        } else {
            alert('Failed to submit certificate.');
        }
    };

    return (
        <div className="max-w-6xl animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
                <div className="flex-1">
                    <h1 className="text-5xl font-extrabold tracking-tight mb-4 bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent italic">
                        Credential Vault
                    </h1>
                    <p className="text-slate-500 text-lg font-medium max-w-xl">
                        Your permanent professional achievements, cryptographically secured and ready for global verification.
                    </p>
                </div>
                <div className="bg-emerald-500/5 border border-emerald-500/10 p-8 rounded-[2.5rem] flex items-center gap-8 backdrop-blur-md relative overflow-hidden group">
                    <div className="relative z-10">
                        <p className="text-4xl font-black text-emerald-400 leading-none mb-1 tabular-nums">{certificates.length + externalCerts.length}</p>
                        <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em]">Verified Assets</p>
                    </div>
                    <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500 relative z-10 border border-emerald-500/20 group-hover:rotate-12 transition-transform duration-500">
                        <ShieldCheck size={36} />
                    </div>
                    <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 blur-3xl -mr-12 -mt-12 group-hover:bg-emerald-500/10 transition-colors"></div>
                </div>
            </header>

            <div className="flex gap-4 mb-8 p-1.5 bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-white/5 inline-flex">
                <button
                    onClick={() => setActiveTab('PLATFORM')}
                    className={cn("px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all", activeTab === 'PLATFORM' ? "bg-emerald-600 shadow-lg text-white" : "text-slate-500 hover:text-white")}
                >
                    Platform Certs
                </button>
                <button
                    onClick={() => setActiveTab('EXTERNAL')}
                    className={cn("px-8 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all", activeTab === 'EXTERNAL' ? "bg-blue-600 shadow-lg text-white" : "text-slate-500 hover:text-white")}
                >
                    External Credentials
                </button>
            </div>

            <div className="flex flex-col md:flex-row gap-4 mb-12">
                <div className="flex-1 relative group">
                    <div className="absolute inset-0 bg-blue-500/5 rounded-2xl blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity"></div>
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-blue-500 transition-colors" size={20} />
                    <input
                        type="text"
                        placeholder="Filter by certificate ID or course title..."
                        className="w-full bg-slate-900/40 border border-white/5 rounded-2xl py-5 pl-14 pr-6 text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-blue-500/30 transition-all relative z-10"
                    />
                </div>
                <button className="glass px-8 py-5 rounded-2xl flex items-center gap-3 text-slate-500 font-bold border border-white/5 hover:bg-white/5 hover:text-slate-300 transition-all">
                    <Filter size={20} /> <span className="text-sm uppercase tracking-widest">Sort: Recent</span>
                </button>
            </div>

            {activeTab === 'PLATFORM' && (
                certificates.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                        {certificates.map((cert: Certificate) => (
                            <div key={cert.id} className="group relative">
                                <div className="absolute -inset-1 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-[3rem] opacity-0 group-hover:opacity-100 transition duration-700 blur-2xl"></div>

                                <div className="relative glass rounded-[2.75rem] border border-white/5 bg-slate-900/30 hover:bg-slate-900/50 transition-all duration-500 overflow-hidden">
                                    <div className="p-10 flex flex-col h-full relative z-10">
                                        <div className="flex justify-between items-start mb-10">
                                            <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/10 group-hover:rotate-12 transition-transform duration-700">
                                                <Award size={32} className="text-white" />
                                            </div>
                                            <div className="flex items-center gap-2 bg-emerald-500/5 px-4 py-2 rounded-full border border-emerald-500/10">
                                                <ShieldCheck size={14} className="text-emerald-500" />
                                                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em]">{cert.uniqueVerifyId}</span>
                                            </div>
                                        </div>

                                        <h3 className="text-3xl font-extrabold mb-6 group-hover:translate-x-1 transition-transform duration-500 leading-tight tracking-tight">{cert.course.title}</h3>
                                        <p className="text-slate-500 text-base font-medium line-clamp-2 mb-10 leading-relaxed group-hover:text-slate-400 transition-colors">
                                            {cert.course.description}
                                        </p>

                                        <div className="flex items-center gap-4 pt-10 border-t border-white/5">
                                            <Link href={`/certificates/${cert.id}`} className="flex-1">
                                                <button className="w-full bg-white text-black py-5 rounded-[1.25rem] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-slate-200 transition-all shadow-xl active:scale-95 group/btn">
                                                    <ExternalLink size={20} className="group-hover/btn:scale-110 transition-transform" />
                                                    Verify Record
                                                </button>
                                            </Link>
                                            <a href={cert.pdfUrl} target="_blank" rel="noopener noreferrer" className="flex-1">
                                                <button className="w-full glass py-5 rounded-[1.25rem] font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-white/5 transition-all text-white border border-white/10 active:scale-95 group/btn">
                                                    <Download size={20} className="group-hover/btn:scale-110 transition-transform" />
                                                    Export PDF
                                                </button>
                                            </a>
                                        </div>

                                        <div className="mt-8 flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Permanent Ledger Entry</span>
                                            </div>
                                            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                                                {new Date(cert.issueDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Geometric Accent */}
                                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] -mr-32 -mt-32 rounded-full overflow-hidden transition-all duration-1000 group-hover:bg-emerald-500/10"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="glass p-24 rounded-[4rem] border border-dashed border-slate-800/50 bg-slate-900/10 text-center flex flex-col items-center group">
                        <div className="w-24 h-24 bg-slate-800/30 rounded-[2rem] flex items-center justify-center mb-10 transition-transform group-hover:scale-110 duration-500">
                            <Award size={48} className="text-slate-600 opacity-20" />
                        </div>
                        <h2 className="text-3xl font-black mb-4 text-slate-400 tracking-tight uppercase tracking-[0.1em]">Repository Inactive</h2>
                        <p className="text-slate-600 max-w-sm mx-auto leading-relaxed text-lg font-medium">
                            Your professional credential vault is currently awaiting baseline certifications. Complete your active modules to unlock.
                        </p>
                        <Link href="/courses">
                            <button className="mt-16 bg-blue-600 hover:bg-blue-500 text-white px-12 py-5 rounded-[1.5rem] font-black text-sm uppercase tracking-[0.2em] transition-all shadow-2xl shadow-blue-600/20 active:scale-95">
                                Resume Training Cycle
                            </button>
                        </Link>
                    </div>
                )
            )}

            {activeTab === 'EXTERNAL' && (
                <div className="space-y-6">
                    <div className="flex justify-between items-center bg-white/5 border border-white/10 p-8 rounded-[2.5rem]">
                        <div>
                            <h2 className="text-2xl font-black italic uppercase tracking-wider mb-2">External Assets</h2>
                            <p className="text-slate-500 text-sm font-medium">Manage credentials earned outside the primary platform architecture.</p>
                        </div>
                        <button
                            onClick={() => setShowUploadModal(true)}
                            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-4 rounded-3xl font-black text-xs uppercase tracking-[0.1em] transition-all shadow-xl shadow-blue-600/20"
                        >
                            Upload Credential
                        </button>
                    </div>

                    {externalCerts.length > 0 ? (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {externalCerts.map((cert) => (
                                <div key={cert.id} className="glass p-8 rounded-3xl border border-white/5 hover:border-blue-500/30 transition-all flex flex-col group relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl rounded-full -mr-16 -mt-16"></div>
                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                            <h3 className="text-xl font-bold uppercase italic tracking-tighter mb-1 relative z-10">{cert.title}</h3>
                                            <p className="text-blue-400 text-xs font-black uppercase tracking-widest relative z-10">{cert.issuer}</p>
                                        </div>
                                        <span className={cn(
                                            "px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full relative z-10",
                                            cert.status === 'APPROVED' ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" :
                                                cert.status === 'REJECTED' ? "bg-rose-500/10 text-rose-400 border border-rose-500/20" :
                                                    "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                        )}>
                                            {cert.status}
                                        </span>
                                    </div>
                                    <div className="flex justify-between items-end mt-auto space-x-4 pt-6 border-t border-white/5">
                                        <div className="space-y-1">
                                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Issued On</p>
                                            <p className="text-sm font-mono text-slate-300">{new Date(cert.dateIssued).toLocaleDateString()}</p>
                                        </div>
                                        {cert.credentialUrl && (
                                            <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer" className="bg-white/5 hover:bg-white/10 border border-white/10 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-2 relative z-10">
                                                <ExternalLink size={14} /> View Source
                                            </a>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20 italic text-slate-500 bg-slate-900/20 rounded-[3rem] border border-white/5">
                            No external credentials uploaded yet.
                        </div>
                    )}
                </div>
            )}

            {/* External Cert Modal */}
            {showUploadModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xl bg-black/60 animate-in fade-in duration-300">
                    <div className="glass w-full max-w-lg rounded-[3rem] border border-white/10 p-10 shadow-2xl relative">
                        <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-6">Upload Credential</h2>
                        <form onSubmit={handleUploadExternalCert} className="space-y-5">
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Credential Name</label>
                                <input required type="text" value={newExternalCert.title} onChange={e => setNewExternalCert({ ...newExternalCert, title: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-5 text-sm focus:outline-none focus:border-blue-500 transition-all text-white font-bold" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Issuing Organization</label>
                                <input required type="text" value={newExternalCert.issuer} onChange={e => setNewExternalCert({ ...newExternalCert, issuer: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-5 text-sm focus:outline-none focus:border-blue-500 transition-all text-white font-bold" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Date Issued</label>
                                <input required type="date" value={newExternalCert.dateIssued} onChange={e => setNewExternalCert({ ...newExternalCert, dateIssued: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-5 text-sm focus:outline-none focus:border-blue-500 transition-all text-white font-bold [color-scheme:dark]" />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Public Verification URL (Optional)</label>
                                <input type="url" value={newExternalCert.credentialUrl} onChange={e => setNewExternalCert({ ...newExternalCert, credentialUrl: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 px-5 text-sm focus:outline-none focus:border-blue-500 transition-all text-white font-bold" placeholder="https://" />
                            </div>
                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setShowUploadModal(false)} className="flex-1 bg-white/5 hover:bg-white/10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all text-white">Cancel</button>
                                <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-500 py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-600/20 transition-all text-white">Submit for Verification</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
