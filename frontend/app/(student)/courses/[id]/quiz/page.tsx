'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Award, CheckCircle, ChevronLeft, Send, Timer, HelpCircle, Download, Shield, Loader2, XCircle } from 'lucide-react';

interface Question {
    id: string;
    text: string;
    options: string[];
}

interface Quiz {
    id: string;
    title: string;
    passingScore: number;
    questions: Question[];
}

interface Certificate {
    id: string;
    uniqueVerifyId: string;
    pdfUrl: string;
    issueDate: string;
}

export default function QuizPage() {
    const params = useParams();
    const router = useRouter();
    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [result, setResult] = useState<{ score: number; isPassed: boolean } | null>(null);
    const [certificate, setCertificate] = useState<Certificate | null>(null);
    const [certLoading, setCertLoading] = useState(false);
    const [certError, setCertError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchQuiz() {
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
                const courseRes = await fetch(`${apiUrl}/courses/${params.id}`);
                const courseData = await courseRes.json();
                if (courseData.quiz) {
                    setQuiz(courseData.quiz);
                }
            } catch (err) {
                console.error('Error fetching quiz:', err);
            }
        }
        if (params.id) fetchQuiz();
    }, [params.id]);

    const handleOptionSelect = (questionId: string, option: string) => {
        setAnswers(prev => ({ ...prev, [questionId]: option }));
    };

    const triggerCertificateGeneration = async (score: number) => {
        if (score < 100) return; // Only issue on 100%
        setCertLoading(true);
        setCertError(null);
        const token = localStorage.getItem('token');

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
            const res = await fetch(`${apiUrl}/certify/${params.id}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({ score, courseId: params.id }),
            });
            const data = await res.json();

            if (data.success && data.certificate) {
                setCertificate(data.certificate);
            } else if (data.reason === 'ENGAGEMENT_GUARD_FAILED') {
                setCertError('⚠️ Certificate requires 50% video watch-time. Complete more lessons first.');
            } else if (data.reason === 'SCORE_TOO_LOW') {
                setCertError('A score of 100% is required for the certificate.');
            } else {
                setCertError(data.message || 'Certificate generation failed. Please try again later.');
            }
        } catch (err) {
            console.error('Error triggering certificate:', err);
            setCertError('Failed to connect to the certification engine.');
        } finally {
            setCertLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!quiz) return;
        setIsSubmitting(true);
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('user');
        const userId = userStr ? JSON.parse(userStr).id : 'student-demo-id';

        try {
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
            const res = await fetch(`${apiUrl}/assessment/${params.id}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify({
                    userId,
                    answers: Object.entries(answers).map(([qId, val]) => {
                        const question = quiz.questions.find(q => q.id === qId);
                        const choiceIndex = question?.options.indexOf(val);
                        return { questionId: qId, choice: choiceIndex };
                    }),
                }),
            });
            const data = await res.json();
            const score = data.score ?? 0;
            const isPassed = data.passed ?? false;

            setResult({ score, isPassed });

            // Automatically trigger certificate generation for perfect score
            if (score === 100) {
                await triggerCertificateGeneration(score);
            }
        } catch (err) {
            console.error('Error submitting quiz:', err);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!quiz) return (
        <div className="min-h-screen bg-[#020617] text-white flex items-center justify-center">
            No assessment available for this course.
        </div>
    );

    if (result) {
        const isPerfect = result.score === 100;

        return (
            <div className="min-h-screen bg-[#020617] text-white flex items-center justify-center p-6">
                <div className="max-w-lg w-full space-y-6">
                    {/* Result Card */}
                    <div className={`p-10 rounded-3xl text-center border-2 backdrop-blur-xl ${isPerfect
                        ? 'bg-gradient-to-b from-[#052e16]/80 to-[#0a1628]/80 border-emerald-500/40 shadow-[0_0_60px_rgba(16,185,129,0.2)]'
                        : result.isPassed
                            ? 'bg-[#0a1628]/80 border-blue-500/30'
                            : 'bg-[#1a0a0a]/80 border-rose-500/30'
                        }`}>
                        {/* Score Icon */}
                        <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 ${isPerfect
                            ? 'bg-gradient-to-br from-emerald-500/20 to-emerald-700/20 border-2 border-emerald-400/50 shadow-[0_0_30px_rgba(16,185,129,0.4)]'
                            : result.isPassed
                                ? 'bg-blue-500/20 border border-blue-400/30'
                                : 'bg-rose-500/20 border border-rose-400/30'
                            }`}>
                            {isPerfect
                                ? <Award size={48} className="text-emerald-400" />
                                : result.isPassed
                                    ? <CheckCircle size={48} className="text-blue-400" />
                                    : <XCircle size={48} className="text-rose-400" />
                            }
                        </div>

                        <h2 className="text-4xl font-black mb-2">
                            Score: {result.score}%
                        </h2>
                        <p className="text-slate-400 text-sm mb-8">
                            {isPerfect
                                ? '🏆 Outstanding! Perfect score achieved.'
                                : result.isPassed
                                    ? '✅ Great job! You have passed the assessment.'
                                    : `The passing score is ${quiz.passingScore}%. Please review and try again.`}
                        </p>

                        {/* Certificate section (only on 100%) */}
                        {isPerfect && (
                            <div className="mb-6">
                                {certLoading ? (
                                    <div className="flex items-center justify-center gap-3 text-emerald-400 py-4">
                                        <Loader2 size={20} className="animate-spin" />
                                        <span className="text-sm font-medium">Generating your verified certificate...</span>
                                    </div>
                                ) : certificate ? (
                                    <div className="space-y-3">
                                        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex items-center gap-3 mb-4">
                                            <Shield size={20} className="text-emerald-400 shrink-0" />
                                            <div className="text-left">
                                                <p className="text-emerald-300 font-bold text-sm">Certificate Issued!</p>
                                                <p className="text-emerald-500 text-xs font-mono">ID: {certificate.uniqueVerifyId}</p>
                                            </div>
                                        </div>
                                        <a
                                            href={certificate.pdfUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full bg-gradient-to-r from-[#1B4332] to-emerald-700 hover:from-emerald-800 hover:to-emerald-600 text-white px-8 py-4 rounded-2xl font-bold text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-3 shadow-lg shadow-emerald-900/30 hover:scale-105 active:scale-95"
                                        >
                                            <Download size={20} />
                                            Download Verified Certificate
                                        </a>
                                        <p className="text-xs text-slate-500 italic">
                                            Verify at: localhost:3001/api/verify/{certificate.uniqueVerifyId}
                                        </p>
                                    </div>
                                ) : certError ? (
                                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-amber-300 text-sm text-left">
                                        {certError}
                                    </div>
                                ) : null}
                            </div>
                        )}

                        {/* Action buttons */}
                        <div className="space-y-3">
                            {result.isPassed ? (
                                <button
                                    onClick={() => router.push('/courses')}
                                    className="w-full bg-white/10 hover:bg-white/20 text-white px-8 py-4 rounded-2xl font-bold transition-all"
                                >
                                    Back to Dashboard
                                </button>
                            ) : (
                                <button
                                    onClick={() => {
                                        setResult(null);
                                        setAnswers({});
                                        setCertificate(null);
                                        setCertError(null);
                                    }}
                                    className="w-full bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-2xl font-bold transition-all"
                                >
                                    Try Again
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#020617] text-white p-6 md:p-12 lg:px-64">
            <header className="mb-12 flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button onClick={() => router.back()} className="text-slate-400 hover:text-white transition-colors">
                        <ChevronLeft size={24} />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold">{quiz.title}</h1>
                        <p className="text-slate-400 text-sm mt-1">Final Proficiency Assessment · Score 100% to earn your certificate</p>
                    </div>
                </div>
                <div className="bg-white/5 px-6 py-3 rounded-2xl border border-white/10 flex items-center gap-3">
                    <Timer className="text-blue-400" size={20} />
                    <span className="font-mono text-xl">Untimed</span>
                </div>
            </header>

            <div className="space-y-8">
                {quiz.questions.map((q, idx) => (
                    <div key={q.id} className="bg-[#0a1628]/70 backdrop-blur-sm p-8 rounded-3xl border border-white/10">
                        <span className="text-blue-400 font-bold text-sm uppercase tracking-widest mb-4 block">Question {idx + 1}</span>
                        <h3 className="text-xl font-medium mb-8 leading-relaxed">{q.text}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {q.options.map((opt) => (
                                <button
                                    key={opt}
                                    onClick={() => handleOptionSelect(q.id, opt)}
                                    className={`text-left p-5 rounded-2xl transition-all border ${answers[q.id] === opt
                                        ? 'bg-emerald-600/20 text-white border-emerald-400/50 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20'
                                        }`}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <footer className="mt-16 border-t border-white/10 pt-12 flex flex-col md:flex-row items-center justify-between gap-8 pb-24">
                <div className="text-slate-400">
                    <p className="flex items-center gap-2 mb-1">
                        <CheckCircle size={16} className="text-emerald-400" />
                        Answered {Object.keys(answers).length} of {quiz.questions.length} questions
                    </p>
                    <p className="text-xs italic">By submitting, you represent that this is your own independent work.</p>
                </div>
                <button
                    onClick={handleSubmit}
                    disabled={Object.keys(answers).length < quiz.questions.length || isSubmitting}
                    className="bg-gradient-to-r from-emerald-700 to-emerald-500 hover:from-emerald-600 hover:to-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-white px-12 py-5 rounded-2xl font-bold text-lg flex items-center gap-3 transition-all transform hover:scale-105 shadow-lg shadow-emerald-900/30"
                >
                    {isSubmitting ? (
                        <><Loader2 size={20} className="animate-spin" /> Submitting...</>
                    ) : (
                        <><Send size={20} /> Submit Assessment</>
                    )}
                </button>
            </footer>
        </div>
    );
}
