'use client';

import { useEffect, useState } from 'react';
import { User, Mail, Shield, Award } from 'lucide-react';

export default function ProfilePage() {
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('token');
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
                const res = await fetch(`${apiUrl}/auth/me`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setUser(data);
                }
            } catch (err) {
                console.error('Failed to fetch profile', err);
            }
        };
        fetchProfile();
    }, []);

    if (!user) {
        return <div className="flex items-center justify-center p-20"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>;
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-4xl font-black italic uppercase tracking-tighter">My Profile</h1>
            
            <div className="glass p-10 rounded-[3rem] border border-white/10 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-600/10 blur-[100px] -mr-32 -mt-32" />
                
                <div className="flex flex-col md:flex-row items-center md:items-start gap-10 relative z-10">
                    <div className="w-32 h-32 rounded-full bg-slate-900 border-4 border-emerald-500/20 flex items-center justify-center text-4xl font-black text-emerald-400 capitalize">
                        {user.name ? user.name.charAt(0) : user.email.charAt(0)}
                    </div>
                    
                    <div className="space-y-4 text-center md:text-left">
                        <div>
                            <h2 className="text-3xl font-black">{user.name || 'User'}</h2>
                            <p className="text-emerald-400 text-sm font-bold uppercase tracking-widest">{user.role}</p>
                        </div>
                        
                        <div className="flex items-center justify-center md:justify-start gap-4 text-slate-400">
                            <div className="flex items-center gap-2">
                                <Mail size={16} />
                                <span>{user.email}</span>
                            </div>
                        </div>
                        
                        <div className="pt-6 flex gap-4">
                            <div className="bg-white/5 border border-white/10 px-6 py-4 rounded-2xl flex flex-col items-center">
                                <Award className="text-emerald-400 mb-2" size={24} />
                                <span className="text-2xl font-black">{user.enrollments?.length || 0}</span>
                                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Programs</span>
                            </div>
                            <div className="bg-white/5 border border-white/10 px-6 py-4 rounded-2xl flex flex-col items-center">
                                <Shield className="text-indigo-400 mb-2" size={24} />
                                <span className="text-2xl font-black">{user.certificates?.length || 0}</span>
                                <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Certificates</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="glass p-10 rounded-[3rem] border border-white/10">
                <h3 className="text-xl font-black italic uppercase mb-6">Account Settings</h3>
                <p className="text-slate-500 mb-4">You are currently logged in with your digital workspace identity.</p>
                <button
                    onClick={() => {
                        localStorage.clear();
                        window.location.href = '/login';
                    }}
                    className="bg-rose-600/10 text-rose-400 hover:bg-rose-600/20 px-6 py-3 rounded-xl border border-rose-500/20 text-sm font-black uppercase tracking-widest transition-all"
                >
                    Sign Out
                </button>
            </div>
        </div>
    );
}
