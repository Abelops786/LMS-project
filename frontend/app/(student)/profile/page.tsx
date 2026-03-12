'use client';

import { useEffect, useState } from 'react';
import { User, Mail, Shield, Award, X, Check } from 'lucide-react';

export default function ProfilePage() {
    const [user, setUser] = useState<any>(null);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [isVisibilityModalOpen, setIsVisibilityModalOpen] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    const [isPublicVisible, setIsPublicVisible] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) {
                    window.location.href = '/login';
                    return;
                }
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
                const res = await fetch(`${apiUrl}/auth/me`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.ok) {
                    const data = await res.json();
                    setUser(data);
                } else {
                    console.error('Failed to fetch profile', await res.text());
                }
            } catch (err) {
                console.error('Failed to parse user from local storage or API', err);
            }
        };
        fetchProfile();
    }, []);

    if (!user) {
        return <div className="flex items-center justify-center p-20"><div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div></div>;
    }

    return (
        <div className="max-w-6xl mx-auto pb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mt-8">
                {/* Left Column - Sidebar */}
                <div className="md:col-span-4 space-y-6">
                    {/* Profile Card */}
                    <div className="bg-slate-900 border border-white/10 rounded-xl p-8 text-center flex flex-col items-center">
                        <div className="w-32 h-32 rounded-full bg-emerald-600/20 border-4 border-emerald-500/30 flex items-center justify-center text-5xl font-black text-emerald-400 capitalize mb-4">
                            {user.name ? user.name.charAt(0) : user.email.charAt(0)}
                        </div>
                        <h2 className="text-2xl font-bold mb-6">{user.name || 'Student Name'}</h2>
                        
                        <button 
                            onClick={() => setIsShareModalOpen(true)}
                            className="w-full flex items-center justify-center gap-2 border border-slate-600 hover:border-emerald-500 hover:text-emerald-400 text-slate-300 py-2.5 rounded-lg mb-4 transition-colors font-medium"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
                            <span>Share profile link</span>
                        </button>
                        <button 
                            onClick={() => setIsVisibilityModalOpen(true)}
                            className="text-emerald-400 text-sm font-medium hover:underline"
                        >
                            Update profile visibility
                        </button>

                        <div className="w-full mt-6 pt-6 border-t border-white/10 flex flex-col gap-3">
                            <button
                                onClick={() => {
                                    localStorage.clear();
                                    window.location.href = '/login';
                                }}
                                className="w-full bg-rose-600/10 text-rose-400 hover:bg-rose-600/20 py-2 rounded-lg border border-rose-500/20 text-sm font-bold uppercase tracking-widest transition-all"
                            >
                                Sign Out
                            </button>
                        </div>
                    </div>

                    {/* Work Preferences */}
                    <div className="bg-slate-900 border border-white/10 rounded-xl p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-lg">Work preferences</h3>
                            <button className="text-slate-400 hover:text-emerald-400 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm font-medium text-slate-400 mb-2">Desired roles</p>
                                <ul className="space-y-2 text-sm text-slate-300">
                                    <li className="flex items-center gap-2">
                                        <User size={16} className="text-slate-500" /> Application Developer / Engineer
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <User size={16} className="text-slate-500" /> Full Stack Developer
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Additional Info */}
                    <div className="bg-slate-900 border border-white/10 rounded-xl p-6">
                        <h3 className="font-bold text-lg mb-2">Additional info</h3>
                        <p className="text-sm text-slate-400 mb-4 leading-relaxed">
                            Help recruiters get to know you better by describing what makes you a great candidate and sharing other links.
                        </p>
                        <button className="w-full flex items-center justify-center gap-2 border border-slate-600 hover:border-emerald-500 hover:text-emerald-400 text-slate-300 py-2 rounded-lg transition-colors text-sm font-medium">
                            <span className="text-lg leading-none">+</span> Add additional info
                        </button>
                    </div>
                </div>

                {/* Right Column - Main Content */}
                <div className="md:col-span-8 space-y-6">
                    
                    {/* Projects */}
                    <div className="bg-slate-900 border border-white/10 rounded-xl p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <h3 className="font-bold text-xl">Projects</h3>
                            <span className="w-4 h-4 rounded-full border border-slate-500 flex items-center justify-center text-[10px] text-slate-400 font-serif italic">i</span>
                        </div>
                        <div className="bg-slate-800/30 border border-white/5 rounded-lg p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                            <div>
                                <p className="font-medium text-slate-200 mb-1">Showcase your skills to recruiters with job-relevant projects</p>
                                <p className="text-sm text-slate-400">Add projects here to demonstrate your technical expertise and ability to solve real-world problems.</p>
                            </div>
                            <button className="text-emerald-400 font-medium text-sm hover:underline whitespace-nowrap">Browse Projects</button>
                        </div>
                    </div>

                    {/* Work History */}
                    <div className="bg-slate-900 border border-white/10 rounded-xl p-6">
                        <h3 className="font-bold text-xl mb-4">Work history</h3>
                        <div className="bg-slate-800/30 border border-white/5 rounded-lg p-6 flex flex-col md:flex-row items-center justify-between gap-6">
                            <p className="text-sm text-slate-400">Add your past work experience here. If you're just starting out, you can add internships or volunteer experience instead.</p>
                            <button className="flex items-center justify-center gap-2 border border-emerald-500 text-emerald-400 px-4 py-2 rounded-lg hover:bg-emerald-500/10 transition-colors text-sm font-medium whitespace-nowrap">
                                <span className="text-lg leading-none">+</span> Add work experience
                            </button>
                        </div>
                    </div>

                    {/* Education */}
                    <div className="mb-2 pt-2">
                        <h3 className="font-bold text-2xl">Education</h3>
                    </div>

                    {/* Credentials */}
                    <div className="bg-slate-900 border border-white/10 rounded-xl p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <h3 className="font-bold text-xl">Credentials</h3>
                                <span className="w-4 h-4 rounded-full border border-slate-500 flex items-center justify-center text-[10px] text-slate-400 font-serif italic">i</span>
                            </div>
                            <button className="flex items-center gap-1 border border-emerald-500 text-emerald-400 px-3 py-1.5 rounded-lg hover:bg-emerald-500/10 transition-colors text-sm font-medium">
                                <span className="text-lg leading-none">+</span> Add
                            </button>
                        </div>
                        
                        <div className="border-b border-white/5 pb-8 mb-8">
                            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
                                <p className="text-sm text-slate-300">Get job-ready with role-based training from industry-leading companies like Google, Meta, and IBM.</p>
                                <button className="text-emerald-400 font-medium text-sm hover:underline whitespace-nowrap">Browse Professional Certificates</button>
                            </div>

                            <div className="flex items-start justify-between bg-slate-800/30 p-5 rounded-lg border border-white/5">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-slate-900 rounded flex items-center justify-center text-slate-400 border border-white/5">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-base text-slate-200">High school diploma</h4>
                                    </div>
                                </div>
                                <button className="text-emerald-400 hover:bg-emerald-400/10 p-2 rounded transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"></path></svg>
                                </button>
                            </div>
                        </div>

                        {/* Display User Certificates */}
                        {user.certificates && user.certificates.length > 0 && (
                        <div>
                            <h4 className="font-bold text-lg mb-4">Platform Verified Credentials</h4>
                            <div className="space-y-4">
                                {user.certificates.map((cert: any) => (
                                    <div key={cert.id} className="flex items-start justify-between bg-emerald-900/10 border border-emerald-500/20 p-5 rounded-lg">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-emerald-900/30 rounded flex items-center justify-center text-emerald-400">
                                                <Award size={24} />
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-base text-emerald-50">{cert.course?.title || 'Certification'}</h4>
                                                <p className="text-sm text-emerald-400/70 mt-0.5">Issued: {new Date(cert.issuedAt).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        {cert.credentialUrl && (
                                            <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer" className="bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-emerald-500/30">
                                                View PDF
                                            </a>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                        )}
                    </div>

                </div>
            </div>

            {/* Share Profile Modal */}
            {isShareModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-slate-900 border border-white/10 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-white">Your profile link has been copied</h2>
                            <button 
                                onClick={() => { setIsShareModalOpen(false); setIsCopied(false); }}
                                className="text-slate-400 hover:text-white transition-colors p-1"
                            >
                                <X size={24} />
                            </button>
                        </div>
                        
                        <div className="p-6 space-y-6 text-slate-300">
                            <p className="text-[15px]">
                                Sharing your profile is a great way to stand out by showcasing your skills and accomplishments on the platform.
                            </p>
                            
                            <div className="space-y-2">
                                <label className="text-sm font-bold text-white">Profile link</label>
                                <p className="text-sm text-slate-400">
                                    Only someone with a link to your profile can view it (it won't appear as a result on search engines).
                                </p>
                                
                                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                                    <div className="flex-1 bg-slate-950 border border-slate-700 rounded-lg flex items-center px-4 py-3 overflow-hidden group hover:border-slate-500 transition-colors">
                                        <svg className="text-slate-500 mr-3 flex-shrink-0" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
                                        <input 
                                            readOnly 
                                            value={`https://digitalmindsdemo.com/user/${user?.id || 'profile'}`}
                                            className="bg-transparent border-none outline-none text-sm text-slate-300 w-full font-medium" 
                                        />
                                    </div>
                                    <button 
                                        onClick={() => {
                                            navigator.clipboard.writeText(`https://digitalmindsdemo.com/user/${user?.id || 'profile'}`);
                                            setIsCopied(true);
                                            setTimeout(() => setIsCopied(false), 2000);
                                        }}
                                        className={`px-6 py-3 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2 whitespace-nowrap overflow-hidden border
                                            ${isCopied ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-transparent' : 'bg-transparent border-blue-500 text-blue-400 hover:bg-blue-500/10'}`}
                                    >
                                        {isCopied ? <><Check size={18} /> Copied</> : 'Copy link'}
                                    </button>
                                </div>
                                
                                <button className="text-blue-400 hover:underline text-sm font-medium mt-2 block">
                                    Customize your link
                                </button>
                            </div>

                            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex gap-3 text-sm text-blue-200 leading-relaxed">
                                <div className="text-blue-400 flex-shrink-0 mt-0.5">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                                </div>
                                <div>
                                    Please note that by sharing your profile link, you consent to sharing your profile information with anyone who has access to your link. You can change your visibility settings anytime.
                                </div>
                            </div>
                            
                            <div className="pt-2">
                                <button 
                                    onClick={() => setIsShareModalOpen(false)}
                                    className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-6 rounded-lg transition-colors text-sm"
                                >
                                    Got it
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Profile Visibility Modal */}
            {isVisibilityModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-slate-900 border border-white/10 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 pt-2">
                        <div className="px-6 py-4 flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-white">Profile visibility and privacy settings</h2>
                            <button 
                                onClick={() => setIsVisibilityModalOpen(false)}
                                className="text-slate-400 hover:text-white transition-colors p-1"
                            >
                                <X size={24} />
                            </button>
                        </div>
                        
                        <div className="p-6 pt-2 space-y-6 text-slate-300">
                            <p className="text-[15px]">
                                Sharing your profile is a great way to stand out by showcasing your skills and accomplishments on the platform.
                            </p>
                            
                            <div className="space-y-4">
                                <label className="text-base font-bold text-white">Who do you want to see your profile?</label>
                                
                                <label className="flex items-start gap-3 cursor-pointer group">
                                    <div className={`mt-0.5 flex-shrink-0 w-5 h-5 rounded border flex items-center justify-center transition-colors ${isPublicVisible ? 'bg-blue-600 border-blue-600' : 'border-slate-500 group-hover:border-blue-500'}`}>
                                        {isPublicVisible && <Check size={14} className="text-white" />}
                                    </div>
                                    <input 
                                        type="checkbox" 
                                        className="hidden" 
                                        checked={isPublicVisible}
                                        onChange={(e) => setIsPublicVisible(e.target.checked)}
                                    />
                                    <div className="space-y-1">
                                        <div className="text-blue-400 font-bold text-[15px] group-hover:text-blue-300 transition-colors">Anyone with my link</div>
                                        <p className="text-sm text-slate-400 leading-relaxed">
                                            Anyone who has the link to your profile can view it (but it won't appear as a result on search engines).
                                        </p>
                                    </div>
                                </label>
                            </div>

                            <div className="pt-4">
                                <button 
                                    onClick={() => setIsVisibilityModalOpen(false)}
                                    className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-6 rounded-lg transition-colors text-[15px]"
                                >
                                    Done
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
