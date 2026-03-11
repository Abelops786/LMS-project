'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, BookOpen, Award, User, LogOut, LayoutDashboard, Video } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import Image from 'next/image';

function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

const navItems = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'My Dashboard', href: '/courses', icon: LayoutDashboard },
    { name: 'Live Sessions', href: '/live-sessions', icon: Video },
    { name: 'Achievements', href: '/certificates', icon: Award },
    { name: 'Profile', href: '/profile', icon: User },
];

export default function StudentSidebar() {
    const pathname = usePathname();

    return (
        <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-950/50 backdrop-blur-xl border-r border-white/5 p-6 flex flex-col z-50">
            <div className="mb-12">
                <Link href="/" className="flex items-center group">
                    <Image src="/digitalminds.png" alt="Digitalminds Logo" width={160} height={40} className="bg-white rounded-lg p-2 group-hover:scale-105 transition-transform drop-shadow-[0_0_15px_rgba(16,185,129,0.2)]" priority />
                </Link>
            </div>

            <nav className="flex-1 space-y-2">
                {navItems.map((item) => {
                    const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                "flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all group",
                                isActive
                                    ? "bg-emerald-600/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(37,99,235,0.1)]"
                                    : "text-slate-500 hover:text-slate-300 hover:bg-white/5 border border-transparent"
                            )}
                        >
                            <item.icon size={20} className={cn("transition-transform group-hover:scale-110", isActive ? "text-emerald-400" : "text-slate-500")} />
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="pt-6 border-t border-white/5">
                <button
                    onClick={() => {
                        localStorage.clear();
                        window.location.href = '/login';
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium text-slate-500 hover:text-rose-400 hover:bg-rose-500/5 transition-all group"
                >
                    <LogOut size={20} className="group-hover:-translate-x-1 transition-transform" />
                    End Session
                </button>
            </div>
        </aside>
    );
}
