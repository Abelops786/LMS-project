'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Award, Lock, Mail, ChevronRight, User, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function LoginPage() {
    const router = useRouter();
    const [isRegister, setIsRegister] = useState(false);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const endpoint = isRegister ? 'register' : 'login';
        const body = isRegister ? { name, email, password, role: 'STUDENT' } : { email, password };

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
            const res = await fetch(`${apiUrl}/auth/${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.message || 'Action failed');
            }

            const data = await res.json();

            if (isRegister) {
                // If registered, auto-login or switch to login
                setIsRegister(false);
                setError('Identity Established. Please sign in.');
                return;
            }

            localStorage.setItem('token', data.access_token);
            localStorage.setItem('user', JSON.stringify(data.user));

            if (data.user.role === 'ADMIN') {
                router.push('/admin');
            } else {
                router.push('/courses');
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#020617] text-white flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background Aesthetics */}
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_30%,_rgba(37,99,235,0.1)_0%,_transparent_50%)]" />
            <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(circle_at_80%_70%,_rgba(79,70,229,0.1)_0%,_transparent_50%)]" />

            <div className="w-full max-w-md relative z-10">
                <div className="text-center mb-10">
                    <div className="flex justify-center mb-6 drop-shadow-[0_0_30px_rgba(37,99,235,0.3)] hover:scale-105 transition-transform duration-500">
                        <Image src="/digitalminds.png" alt="Digitalminds Logo" width={240} height={60} priority className="bg-white rounded-xl py-2 px-4 shadow-[0_0_20px_rgba(16,185,129,0.2)]" />
                    </div>
                    <p className="text-slate-400 font-medium tracking-wide uppercase text-[10px] tracking-[0.3em]">Platform Access Protocol</p>
                </div>

                <div className="glass rounded-[2rem] border border-white/10 p-10 shadow-2xl backdrop-blur-xl bg-slate-900/40">
                    <div className="flex gap-4 mb-10 p-1 bg-black/20 rounded-2xl border border-white/5">
                        <button
                            onClick={() => setIsRegister(false)}
                            className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${!isRegister ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                            Establish Session
                        </button>
                        <button
                            onClick={() => setIsRegister(true)}
                            className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${isRegister ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                            Establish Identity
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {isRegister && (
                            <div className="animate-in fade-in slide-in-from-top-4 duration-500">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block ml-1">Full Entity Name</label>
                                <div className="relative group">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors" size={20} />
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Full Name"
                                        className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm focus:outline-none focus:border-emerald-500 transition-all focus:ring-4 focus:ring-emerald-500/10 placeholder:text-slate-700 font-medium"
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block ml-1">Identity (Email)</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors" size={20} />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="your@email.com"
                                    className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm focus:outline-none focus:border-emerald-500 transition-all focus:ring-4 focus:ring-emerald-500/10 placeholder:text-slate-700 font-medium"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 block ml-1">Access Key (Password)</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors" size={20} />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full bg-slate-950 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm focus:outline-none focus:border-emerald-500 transition-all focus:ring-4 focus:ring-emerald-500/10 placeholder:text-slate-700 font-medium"
                                    required
                                />
                            </div>
                        </div>

                        {error && (
                            <div className={`text-[10px] font-black px-4 py-3 rounded-xl uppercase tracking-widest flex items-center gap-3 ${error.includes('Identity Established') ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'bg-rose-500/10 border border-rose-500/20 text-rose-400'}`}>
                                <ShieldCheck size={16} /> {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all shadow-[0_10px_30px_rgba(16,185,129,0.3)] active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 group"
                        >
                            {loading ? 'Processing Protocol...' : (
                                <>
                                    {isRegister ? 'Establish Identity' : 'Establish Session'} <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 pt-8 border-t border-white/10">
                        <button className="w-full text-[10px] text-slate-500 text-center font-black hover:text-white transition-colors tracking-[0.2em] uppercase">
                            Forgot Access Protocol?
                        </button>
                    </div>
                </div>

                <div className="mt-10 text-center space-y-4">
                    <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.3em]">Demo Node Credentials:</p>
                    <div className="flex justify-center gap-3">
                        <div className="bg-slate-900/40 px-4 py-2 rounded-xl border border-white/5 text-[9px] text-slate-500 font-mono">
                            Admin: admin@demo.com
                        </div>
                        <div className="bg-slate-900/40 px-4 py-2 rounded-xl border border-white/5 text-[9px] text-slate-500 font-mono">
                            Student: student@demo.com
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
