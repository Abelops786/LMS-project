'use client';

import React from 'react';
import { Play, ShieldCheck, Award, BookOpen, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function LandingPage() {
  const router = useRouter();

  const handleStart = (e: React.MouseEvent) => {
    e.preventDefault();
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    if (token) {
      router.push('/courses');
    } else {
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white relative overflow-hidden">
      <div className="hero-glow" />

      {/* Navbar */}
      <nav className="flex justify-between items-center p-6 max-w-7xl mx-auto border-b border-white/10">
        <Link href="/" className="flex items-center gap-2 hover:scale-105 transition-transform">
          <Image src="/digitalminds.png" alt="Digitalminds Logo" width={140} height={35} className="bg-white rounded-lg p-2" priority />
        </Link>
        <div className="flex gap-8 items-center text-sm font-medium text-gray-400">
          <button onClick={handleStart} className="hover:text-white transition-colors">Courses</button>
          <Link href="/admin" className="hover:text-white transition-colors">Admin</Link>
          <button onClick={handleStart} className="hover:text-white transition-colors">Enterprise</button>
          <button
            onClick={handleStart}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-full transition-all"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 pt-24 pb-32 text-center lg:text-left lg:flex items-center gap-12">
        <div className="lg:w-1/2">
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-400 px-4 py-1.5 rounded-full text-xs font-semibold mb-6 border border-emerald-500/20">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Platform launch v1.0
          </div>
          <h1 className="text-5xl lg:text-7xl font-bold leading-tight mb-8">
            Master Skills with <br />
            <span className="bg-gradient-to-br from-emerald-400 to-emerald-600 bg-clip-text text-transparent">Verified Excellence.</span>
          </h1>
          <p className="text-xl text-gray-400 mb-10 max-w-xl">
            Unified training, MCQ-based assessment, and QR-verified certifications.
            The all-in-one platform for modern professional growth.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <button
              onClick={handleStart}
              className="flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 px-8 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 w-full"
            >
              Explore Courses <ArrowRight size={20} />
            </button>
            <button className="flex items-center justify-center gap-2 glass px-8 py-4 rounded-xl font-bold text-lg hover:bg-white/5 transition-all">
              <Play size={20} className="text-emerald-400" /> Watch Demo
            </button>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="lg:w-1/2 grid grid-cols-1 sm:grid-cols-2 gap-6 mt-16 lg:mt-0">
          <FeatureCard
            icon={<BookOpen className="text-emerald-400" />}
            title="Rich Course Engine"
            desc="Multi-modular video and document lessons with offline mobile access."
          />
          <FeatureCard
            icon={<ShieldCheck className="text-emerald-400" />}
            title="Timed Assessments"
            desc="Robust MCQ engine to test proficiency before certification."
          />
          <FeatureCard
            icon={<Award className="text-amber-400" />}
            title="Smart Certifications"
            desc="Auto-generated PDF certificates with unique QR verification IDs."
          />
          <FeatureCard
            icon={<Play className="text-purple-400" />}
            title="Native Streaming"
            desc="High-performance video delivery powered by Cloudflare Stream."
          />
        </div>
      </main>

      {/* Bottom Glow */}
      <div className="absolute bottom-0 right-0 w-[500px] height-[500px] bg-emerald-900/10 blur-[100px] -z-10" />
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="glass p-8 rounded-2xl group hover:border-emerald-500/50 transition-all">
      <div className="bg-slate-800/50 w-12 h-12 rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}
