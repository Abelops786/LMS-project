'use client';

import { useEffect, useState } from 'react';
import {
    Users,
    BookOpen,
    Award,
    TrendingUp,
    ShieldCheck,
    MoreVertical,
    Search,
    Plus,
    LayoutDashboard,
    Settings,
    Bell,
    ShieldAlert,
    Cpu
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function AdminDashboard() {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
    const [stats, setStats] = useState<any>(null);
    const [activity, setActivity] = useState<any[]>([]);
    const [health, setHealth] = useState<any>(null);
    const [users, setUsers] = useState<any[]>([]);
    const [courses, setCourses] = useState<any[]>([]);
    const [batches, setBatches] = useState<any[]>([]);
    const [externalCerts, setExternalCerts] = useState<any[]>([]);
    const [liveSessions, setLiveSessions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('Overview');
    const [showCourseModal, setShowCourseModal] = useState(false);
    const [showBatchModal, setShowBatchModal] = useState(false);
    const [newBatch, setNewBatch] = useState({ title: '', courseId: '', startDate: '', trainerId: '', capacity: 0 });
    const [newCourse, setNewCourse] = useState({ title: '', description: '' });
    const [searchQuery, setSearchQuery] = useState('');
    const [showNotifications, setShowNotifications] = useState(false);
    const [editingCourse, setEditingCourse] = useState<any>(null);
    const [uploadingVideoModuleId, setUploadingVideoModuleId] = useState<string | null>(null);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [showLiveSessionModal, setShowLiveSessionModal] = useState(false);
    const [newLiveSession, setNewLiveSession] = useState({ title: '', batchId: '', startTime: '', endTime: '', meetingUrl: '' });
    const [showEnrollmentModal, setShowEnrollmentModal] = useState(false);
    const [enrollUserId, setEnrollUserId] = useState('');
    const [enrollBatchId, setEnrollBatchId] = useState('');

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const headers = { 'Authorization': `Bearer ${token}` };
            const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
            const [statsRes, activityRes, healthRes, usersRes, coursesRes, batchesRes, extCertsRes, sessionsRes] = await Promise.all([
                fetch(`${apiUrl}/admin/stats`, { headers }),
                fetch(`${apiUrl}/admin/activity`, { headers }),
                fetch(`${apiUrl}/admin/health`, { headers }),
                fetch(`${apiUrl}/admin/users`, { headers }),
                fetch(`${apiUrl}/courses`, { headers }),
                fetch(`${apiUrl}/batches`, { headers }),
                fetch(`${apiUrl}/external-certs/all`, { headers }),
                fetch(`${apiUrl}/live-sessions`, { headers }),
            ]);

            if (statsRes.status === 401 || usersRes.status === 401) {
                window.location.href = '/login';
                return;
            }

            setStats(await statsRes.json());

            const activityData = await activityRes.json();
            setActivity(Array.isArray(activityData) ? activityData : []);

            setHealth(await healthRes.json());

            const usersData = await usersRes.json();
            setUsers(Array.isArray(usersData) ? usersData : []);

            const coursesData = await coursesRes.json();
            setCourses(Array.isArray(coursesData) ? coursesData : []);

            const batchesData = await batchesRes.json();
            setBatches(Array.isArray(batchesData) ? batchesData : []);

            if (extCertsRes.ok) {
                const extData = await extCertsRes.json();
                setExternalCerts(extData);
            }

            if (sessionsRes && sessionsRes.ok) {
                const sessionsData = await sessionsRes.json();
                setLiveSessions(sessionsData);
            }
        } catch (err) {
            console.error('Error fetching admin data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(() => {
            if (activeTab === 'Overview' || activeTab === 'Engine Config') {
                fetchData();
            }
        }, 30000);
        return () => clearInterval(interval);
    }, [activeTab]);

    const handleToggleUser = async (id: string) => {
        const token = localStorage.getItem('token');
        await fetch(`${apiUrl}/admin/users/${id}/status`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        fetchData();
    };

    const handleReissue = async (userId: string, courseId: string) => {
        const token = localStorage.getItem('token');
        await fetch(`${apiUrl}/admin/certificates/reissue`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ userId, courseId })
        });
        alert('Re-issue job dispatched to BullMQ engine.');
    };

    const handleBulkReset = async () => {
        if (!confirm('WARNING: THIS WILL WIPE ALL STUDENT PROGRESS AND INTEGRITY LOGS. Proceed?')) return;

        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/admin/users/bulk-reset`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.ok) {
            alert('Global Reset Complete. All student metrics zeroed.');
            fetchData();
        }
    };

    const handleFlushRedis = async () => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/admin/engine/flush-redis`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            const data = await res.json();
            alert(data.message);
        } else {
            alert('Failed to flush Redis cache');
        }
    };

    const handleRestartWorkers = async () => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/admin/engine/restart-workers`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            const data = await res.json();
            alert(data.message);
        } else {
            alert('Failed to restart workers');
        }
    };

    const handleRevoke = async (id: string) => {
        if (!confirm('Are you sure you want to revoke this certificate? This action is permanent.')) return;
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/admin/certificates/${id}/revoke`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            alert('Certificate successfully revoked.');
            fetchData();
        } else {
            alert('Failed to revoke certificate.');
        }
    };

    const handleUpdateCourseStatus = async (id: string, status: string) => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/admin/courses/${id}/status`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });
        if (res.ok) {
            fetchData();
        }
    };

    const handleApproveCourse = async (id: string) => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/admin/courses/${id}/approve`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            alert('Course approved and published live.');
            fetchData();
        }
    };

    const handleRejectCourse = async (id: string) => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/admin/courses/${id}/reject`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            alert('Course rejected and returned to draft.');
            fetchData();
        }
    };

    const handleSubmitForReview = async (id: string) => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/courses/${id}/submit`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            alert('Course submitted for formal review.');
            fetchData();
        }
    };

    const handleUpdateExternalCertStatus = async (id: string, status: 'APPROVED' | 'REJECTED') => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/external-certs/${id}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ status })
        });
        if (res.ok) {
            fetchData();
        } else {
            alert('Failed to update certificate status.');
        }
    };

    const handleSyncAttendance = async (sessionId: string) => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/live-sessions/${sessionId}/sync`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            const data = await res.json();
            alert(`✅ ${data.message}: ${data.syncedCount}/${data.totalEnrolled} students synced.`);
            fetchData();
        } else {
            alert('❌ Failed to sync attendance from MS Teams.');
        }
    };

    const handleCreateLiveSession = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/live-sessions/schedule`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(newLiveSession)
        });

        if (res.ok) {
            setShowLiveSessionModal(false);
            setNewLiveSession({ title: '', batchId: '', startTime: '', endTime: '', meetingUrl: '' });
            fetchData();
        } else {
            const err = await res.json();
            alert(`Failed to schedule meeting: ${err.message || 'Unknown error'}`);
        }
    };

    const handleCreateBatch = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/batches`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(newBatch)
        });

        if (res.ok) {
            setShowBatchModal(false);
            setNewBatch({ title: '', courseId: '', startDate: '', trainerId: '', capacity: 0 });
            fetchData();
        }
    };

    const handleDeleteBatch = async (id: string) => {
        if (!confirm('Are you sure you want to delete this batch?')) return;
        const token = localStorage.getItem('token');
        await fetch(`${apiUrl}/batches/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        fetchData();
    };

    const handleEnrollStudent = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/admin/enrollments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ userId: enrollUserId, batchId: enrollBatchId })
        });

        if (res.ok) {
            setShowEnrollmentModal(false);
            setEnrollUserId('');
            setEnrollBatchId('');
            fetchData();
            alert('Student successfully enrolled and dashboard updated.');
        } else {
            const err = await res.json();
            alert(`Enrollment Failed: ${err.message || 'The batch might be full or the user is already enrolled.'}`);
        }
    };

    const handleDeleteSession = async (id: string) => {
        if (!confirm('Are you sure you want to delete this live session?')) return;
        const token = localStorage.getItem('token');
        await fetch(`${apiUrl}/live-sessions/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        fetchData();
    };

    const handleExportBatchReport = async (batchId: string) => {
        const format = confirm('Export as Excel? (Cancel for PDF)') ? 'excel' : 'pdf';
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/admin/reports/batch/${batchId}?format=${format}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            const { url } = await res.json();
            window.open(url, '_blank');
        } else {
            alert('Failed to generate report.');
        }
    };

    const handleExportPowerBI = async () => {
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/admin/reports/analytics`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            const data = await res.json();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `powerbi_analytics_${new Date().toISOString().split('T')[0]}.json`;
            a.click();
        } else {
            alert('Failed to fetch analytics data.');
        }
    };

    const handleCreateCourse = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/courses`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(newCourse)
        });

        if (res.ok) {
            setShowCourseModal(false);
            setNewCourse({ title: '', description: '' });
            fetchData();
        }
    };

    const handleUpdateCourse = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/courses/${editingCourse.id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                title: editingCourse.title,
                description: editingCourse.description
            })
        });

        if (res.ok) {
            setEditingCourse(null);
            fetchData();
        }
    };

    const handleDeleteCourse = async (id: string) => {
        if (!confirm('WARNING: THIS WILL PERMANENTLY WIPE THIS COURSE AND ALL STUDENT DATA. Proceed?')) return;
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/courses/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            setEditingCourse(null);
            fetchData();
        } else {
            alert('Failed to delete course.');
        }
    };

    const handleUpdateLesson = async (lesson: any, moduleId: string) => {
        const token = localStorage.getItem('token');
        let newTitle = prompt("Update Lesson Title:", lesson.title);
        if (!newTitle) return;

        let updateData: any = { title: newTitle };

        if (lesson.contentType === 'ASSESSMENT') {
            const questionsJson = prompt(`Update Assessment JSON Questions:`, lesson.contentUrl);
            if (questionsJson) {
                try {
                    JSON.parse(questionsJson);
                    updateData.contentUrl = questionsJson;
                } catch (e) {
                    alert("Invalid JSON format. Assessment content not updated.");
                }
            }
        }

        const res = await fetch(`${apiUrl}/courses/lessons/${lesson.id}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(updateData)
        });

        if (res.ok) {
            const updatedLesson = await res.json();
            if (editingCourse) {
                const updatedModules = editingCourse.modules.map((m: any) => {
                    if (m.id === moduleId) return { ...m, lessons: m.lessons.map((l: any) => l.id === lesson.id ? updatedLesson : l) };
                    return m;
                });
                setEditingCourse({ ...editingCourse, modules: updatedModules });
            }
            fetchData();
        }
    };

    const handleAddModule = async () => {
        const title = prompt("Enter the name of the new module:");
        if (!title) return;
        const token = localStorage.getItem('token');
        const res = await fetch(`${apiUrl}/courses/${editingCourse.id}/modules`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ title, order: (editingCourse.modules?.length || 0) + 1 })
        });
        if (res.ok) {
            const newModule = await res.json();
            setEditingCourse({
                ...editingCourse,
                modules: [...(editingCourse.modules || []), { ...newModule, lessons: [] }]
            });
            fetchData();
        }
    };

    const handleAddVideo = async (moduleId: string, e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files?.[0]) return;
        const file = e.target.files[0];
        const title = prompt(`Enter a title for the video lesson "${file.name}":`) || file.name;

        const token = localStorage.getItem('token');
        setUploadingVideoModuleId(moduleId);
        setUploadProgress(10);

        try {
            // 1. Create a placeholder lesson first to get the ID
            const lessonRes = await fetch(`${apiUrl}/courses/modules/${moduleId}/lessons`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title,
                    contentType: 'VIDEO',
                    contentUrl: 'PROCESSING', // Placeholder until worker finishes
                    duration: 0
                })
            });

            if (!lessonRes.ok) throw new Error("Failed to create lesson profile");
            const newLesson = await lessonRes.json();
            
            // Add to UI immediately
            const updatedModules = editingCourse.modules.map((m: any) => {
                if (m.id === moduleId) {
                    return { ...m, lessons: [...(m.lessons || []), newLesson] };
                }
                return m;
            });
            setEditingCourse({ ...editingCourse, modules: updatedModules });

            setUploadProgress(30);

            // 2. Upload video with lessonId so worker can update it
            const formData = new FormData();
            formData.append('file', file);

            const uploadRes = await fetch(`${apiUrl}/video/upload?lessonId=${newLesson.id}`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });

            if (!uploadRes.ok) throw new Error("Video upload failed");
            setUploadProgress(100);
            
            fetchData(); // Refresh to show "Processing" status if UI supports it

        } catch (err) {
            console.error(err);
            alert("Failed to process video lesson.");
        } finally {
            setUploadingVideoModuleId(null);
            setUploadProgress(0);
        }
    };

    const filteredUsers = users.filter((u: any) =>
        (u.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.email || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredCourses = courses.filter((c: any) =>
        (c.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (c.description || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) return <div className="min-h-screen bg-[#020617] text-white flex items-center justify-center italic tracking-widest uppercase text-sm">Synchronizing Admin Command Center...</div>;

    const renderContent = () => {
        switch (activeTab) {
            case 'Overview':
                return (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                            <StatCard icon={<Users className="text-emerald-400" />} label="Total Active Students" value={stats?.studentCount?.toString() || '0'} trend="+12% this month" />
                            <StatCard icon={<BookOpen className="text-indigo-400" />} label="Published Courses" value={stats?.courseCount?.toString() || '0'} trend="Live across regions" />
                            <StatCard icon={<Award className="text-emerald-400" />} label="Certificates Issued" value={stats?.certCount?.toString() || '0'} trend="Verifiable via QR" />
                            <StatCard icon={<TrendingUp className="text-amber-400" />} label="Avg. Completion Rate" value={stats?.completionRate || '0%'} trend="Based on enrollments" />
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-2 glass rounded-3xl border border-white/10 p-8 shadow-2xl">
                                <h2 className="text-xl font-bold mb-8 italic uppercase tracking-wider">Recent Activity</h2>
                                <div className="space-y-4">
                                    {activity.map((act: any) => (
                                        <ActivityRow
                                            key={act.id}
                                            name={act.user.name}
                                            email={act.user.email}
                                            course={act.course.title}
                                            status={act.status}
                                            time={new Date(act.issueDate).toLocaleTimeString()}
                                            onReissue={() => handleReissue(act.userId, act.courseId)}
                                            onRevoke={() => handleRevoke(act.id)}
                                        />
                                    ))}
                                </div>
                            </div>
                            <div className="glass rounded-3xl border border-white/10 p-8">
                                <h2 className="text-xl font-bold mb-8 italic uppercase tracking-wider">Quick Launch</h2>
                                <div className="space-y-4">
                                    <button
                                        onClick={() => setShowCourseModal(true)}
                                        className="w-full bg-emerald-600 hover:bg-emerald-500 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
                                    >
                                        Create New Course
                                    </button>
                                    <button
                                        onClick={handleExportPowerBI}
                                        className="w-full bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/20 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all mb-2"
                                    >
                                        Export for Power BI
                                    </button>
                                    <button
                                        onClick={handleBulkReset}
                                        className="w-full bg-white/5 hover:bg-white/10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest border border-white/10 transition-all"
                                    >
                                        Bulk Reset Users
                                    </button>
                                </div>
                            </div>
                        </div>
                    </>
                );
            case 'Students':
                return (
                    <div className="glass rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-white/5 text-slate-500 text-[10px] uppercase tracking-[0.2em] font-black">
                                    <th className="p-6">Identity</th>
                                    <th className="p-6">Access Level</th>
                                    <th className="p-6">Status</th>
                                    <th className="p-6 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {filteredUsers.map((u: any) => (
                                    <tr key={u.id} className="hover:bg-white/5 transition-colors">
                                        <td className="p-6">
                                            <div className="font-bold">{u.name || 'Anonymous User'}</div>
                                            <div className="text-xs text-slate-500 font-mono lowercase">{u.email}</div>
                                        </td>
                                        <td className="p-6">
                                            <span className="bg-emerald-600/10 text-emerald-400 px-3 py-1 rounded-full text-[10px] font-black border border-emerald-500/20">{u.role}</span>
                                        </td>
                                        <td className="p-6">
                                            <span className={`w-2 h-2 rounded-full inline-block mr-2 ${u.status === 'ACTIVE' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-rose-500'}`} />
                                            <span className="text-xs font-bold uppercase tracking-wider">{u.status === 'ACTIVE' ? 'Authorized' : 'Deactivated'}</span>
                                        </td>
                                        <td className="p-6 text-right">
                                            <button
                                                onClick={() => handleToggleUser(u.id)}
                                                className={`text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl transition-all border ${u.status === 'ACTIVE' ? 'text-rose-400 border-rose-500/20 hover:bg-rose-500/10' : 'text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/10'}`}
                                            >
                                                {u.status === 'ACTIVE' ? 'Deactivate' : 'Permit Access'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                );
            case 'Courses':
                return (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredCourses.map((c: any) => (
                            <div key={c.id} className="glass rounded-3xl border border-white/10 p-6 hover:border-emerald-500/30 transition-all group">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="w-12 h-12 rounded-2xl bg-emerald-600/10 text-emerald-400 flex items-center justify-center font-black italic">
                                        CL
                                    </div>
                                    <div className="flex gap-2">
                                        <span className={`px-3 py-1 rounded-full text-[9px] font-black border uppercase tracking-widest ${c.status === 'PUBLISHED' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                                            c.status === 'REVIEW' ? 'bg-amber-500/10 border-amber-500/20 text-amber-400' :
                                                'bg-slate-500/10 border-slate-500/20 text-slate-400'
                                            }`}>
                                            {c.status}
                                        </span>
                                        <button
                                            className="text-slate-600 hover:text-white transition-colors"
                                            onClick={() => setEditingCourse(c)}
                                        >
                                            <MoreVertical size={18} />
                                        </button>
                                    </div>
                                </div>
                                <h3 className="font-black italic text-lg mb-2 uppercase group-hover:text-emerald-400 transition-colors">{c.title}</h3>
                                <p className="text-xs text-slate-500 font-medium line-clamp-2 mb-6">{c.description || 'No description provided for this protocol module.'}</p>

                                <div className="flex flex-wrap gap-2 mb-6">
                                    {c.status === 'DRAFT' && (
                                        <button
                                            onClick={() => handleSubmitForReview(c.id)}
                                            className="bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                        >
                                            Submit for Review
                                        </button>
                                    )}
                                    {c.status === 'REVIEW' && (
                                        <>
                                            <button
                                                onClick={() => handleUpdateCourseStatus(c.id, 'PUBLISHED')}
                                                className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                            >
                                                Publish Live
                                            </button>
                                            <button
                                                onClick={() => handleUpdateCourseStatus(c.id, 'DRAFT')}
                                                className="bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 border border-rose-500/20 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                            >
                                                Reject
                                            </button>
                                        </>
                                    )}
                                    {c.status === 'PUBLISHED' && (
                                        <button
                                            onClick={() => handleUpdateCourseStatus(c.id, 'DRAFT')}
                                            className="bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 border border-rose-500/20 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                        >
                                            Unpublish
                                        </button>
                                    )}
                                </div>

                                <div className="flex items-center justify-between pt-6 border-t border-white/5">
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{c.modules?.length || 0} Modules</span>
                                    <button
                                        onClick={() => setEditingCourse(c)}
                                        className="bg-white/5 hover:bg-white/10 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/10 transition-all"
                                    >
                                        Configure
                                    </button>
                                </div>
                            </div>
                        ))}
                        <button
                            onClick={() => setShowCourseModal(true)}
                            className="border-2 border-dashed border-white/10 hover:border-emerald-500/50 rounded-3xl p-6 flex flex-col items-center justify-center text-slate-500 hover:text-emerald-400 transition-all group"
                        >
                            <Plus size={32} className="mb-4 group-hover:scale-110 transition-transform" />
                            <span className="text-xs font-black uppercase tracking-widest">Initiate New Course</span>
                        </button>
                    </div>
                );
            case 'Review Center':
                const pendingCourses = courses.filter(c => c.status === 'REVIEW');
                return (
                    <div className="space-y-8">
                        <div className="glass rounded-[3rem] border border-white/10 p-10 bg-amber-500/5">
                            <div className="flex justify-between items-center mb-10">
                                <div>
                                    <h3 className="text-xl font-black italic uppercase tracking-wider">Quality Assurance Queue</h3>
                                    <p className="text-xs text-slate-500 font-medium">Courses awaiting formal review and approval before live deployment.</p>
                                </div>
                                <div className="bg-amber-600/10 text-amber-400 px-4 py-2 rounded-xl text-[10px] font-black border border-amber-500/20 uppercase tracking-widest">
                                    {pendingCourses.length} Pending Approval
                                </div>
                            </div>
                            <div className="space-y-6">
                                {pendingCourses.length === 0 ? (
                                    <div className="text-center py-20 italic text-slate-500 bg-black/20 rounded-[2rem] border border-dashed border-white/5">
                                        No courses in the review queue. All clear.
                                    </div>
                                ) : (
                                    pendingCourses.map((c: any) => (
                                        <div key={c.id} className="glass rounded-3xl border border-white/10 p-8 flex flex-col md:flex-row justify-between items-center gap-6">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <span className="px-2 py-0.5 rounded-full text-[8px] font-black bg-amber-500/10 border border-amber-500/20 text-amber-400 uppercase tracking-widest">Pending Review</span>
                                                    <h4 className="font-black italic uppercase tracking-wider text-white">{c.title}</h4>
                                                </div>
                                                <p className="text-xs text-slate-500 line-clamp-2 mb-2 font-medium">Instructor: {c.instructor?.name || c.instructor?.email}</p>
                                                <p className="text-[10px] text-slate-400 font-mono italic">Submitted on: {new Date(c.updatedAt).toLocaleDateString()}</p>
                                            </div>
                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() => setEditingCourse(c)}
                                                    className="bg-white/5 hover:bg-white/10 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest border border-white/10 transition-all font-bold"
                                                >
                                                    Audit Material
                                                </button>
                                                <button
                                                    onClick={() => handleRejectCourse(c.id)}
                                                    className="bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 border border-rose-500/20 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all font-bold"
                                                >
                                                    Reject
                                                </button>
                                                <button
                                                    onClick={() => handleApproveCourse(c.id)}
                                                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-emerald-600/20 font-bold"
                                                >
                                                    Approve & Publish
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                );
            case 'Engine Config':
                return (
                    <div className="max-w-2xl mx-auto space-y-8">
                        <div className="glass rounded-3xl border border-white/10 p-8 shadow-2xl">
                            <h2 className="text-xl font-bold mb-8 flex items-center gap-3">
                                <ShieldCheck className="text-emerald-400" size={24} />
                                <span className="italic uppercase tracking-widest">Infrastructure Pulse</span>
                            </h2>
                            <div className="space-y-6">
                                <StatusItem label="Redis Connection" status={health?.redis || 'DOWN'} />
                                <StatusItem label="BullMQ Workers" status={health?.workers || 'OFFLINE'} />
                                <StatusItem label="PostgreSQL Instance" status={health?.db || 'DOWN'} />
                                <StatusItem label="S3 Mock Storage" status={health?.storage || 'DOWN'} />
                            </div>
                        </div>
                        <div className="glass rounded-3xl border border-white/10 p-8">
                            <h3 className="font-bold mb-4 uppercase text-xs tracking-widest text-slate-500">Engine Overrides</h3>
                            <div className="flex gap-4">
                                <button onClick={handleFlushRedis} className="flex-1 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 border border-rose-500/20 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all">Flush Redis Cache</button>
                                <button onClick={handleRestartWorkers} className="flex-1 bg-amber-600/10 hover:bg-amber-600/20 text-amber-400 border border-amber-500/20 py-3 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all">Restart Workers</button>
                            </div>
                        </div>
                    </div>
                );
            case 'Certifications':
                return (
                    <div className="glass rounded-[3rem] border border-white/10 p-10 bg-emerald-500/5">
                        <div className="flex justify-between items-center mb-10">
                            <div>
                                <h3 className="text-xl font-black italic uppercase tracking-wider">All Issued Certificates</h3>
                                <p className="text-xs text-slate-500 font-medium">Verified credentials issued to students across all modules</p>
                            </div>
                            <div className="flex gap-2">
                                <span className="bg-emerald-600/10 text-emerald-400 px-4 py-2 rounded-xl text-[10px] font-black border border-emerald-500/20 uppercase tracking-widest">
                                    {stats?.certCount || 0} Total Records
                                </span>
                            </div>
                        </div>
                        <div className="space-y-4">
                            {activity.length === 0 ? (
                                <div className="text-center py-20 italic text-slate-500 bg-black/20 rounded-[2rem] border border-dashed border-white/5">
                                    No certifications found in the ledger.
                                </div>
                            ) : (
                                activity.map((act: any) => (
                                    <ActivityRow
                                        key={act.id}
                                        name={act.user.name}
                                        email={act.user.email}
                                        course={act.course.title}
                                        status={act.status}
                                        time={new Date(act.issueDate).toLocaleTimeString()}
                                        onReissue={() => handleReissue(act.userId, act.courseId)}
                                        onRevoke={() => handleRevoke(act.id)}
                                    />
                                ))
                            )}
                        </div>
                    </div>
                );
            case 'Batches':
                return (
                    <div className="space-y-8">
                        <div className="flex justify-between items-center bg-white/5 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-xl">
                            <div>
                                <h2 className="text-xl font-black italic uppercase tracking-wider">Active Batches</h2>
                                <p className="text-xs text-slate-500 font-medium">Manage scheduled course deliveries and student cohorts.</p>
                            </div>
                            <div className="flex gap-4">
                                <button
                                    onClick={() => setShowEnrollmentModal(true)}
                                    className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-blue-600/20 cursor-pointer"
                                >
                                    Enroll Student
                                </button>
                                <button
                                    onClick={() => setShowBatchModal(true)}
                                    className="bg-emerald-600 hover:bg-emerald-500 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-emerald-600/20 cursor-pointer"
                                >
                                    Create New Batch
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {batches.map((b: any) => (
                                <div key={b.id} className="glass rounded-3xl border border-white/10 p-8 hover:border-emerald-500/30 transition-all">
                                    <div className="flex justify-between items-start mb-6">
                                        <div>
                                            <h3 className="font-black italic text-lg uppercase mb-1">{b.title}</h3>
                                            <p className="text-[10px] text-emerald-400 font-black uppercase tracking-widest">{b.course.title}</p>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] text-slate-500 uppercase font-black mb-1">Schedule</div>
                                            <div className="text-xs font-mono">{new Date(b.startDate).toLocaleDateString()} - {b.endDate ? new Date(b.endDate).toLocaleDateString() : 'Ongoing'}</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-between pt-6 border-t border-white/5">
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{b._count.enrollments} Enrolled Students</span>
                                            {b.capacity > 0 && (
                                                <span className={`text-[10px] font-black uppercase tracking-widest ${b._count.enrollments >= b.capacity ? 'text-rose-400' : 'text-slate-400'}`}>
                                                    {b._count.enrollments} / {b.capacity} Seats Filled {b._count.enrollments >= b.capacity ? '(FULL)' : ''}
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex gap-3">
                                            <button
                                                onClick={() => handleExportBatchReport(b.id)}
                                                className="bg-white/5 hover:bg-white/10 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/10 transition-all"
                                            >
                                                Export Report
                                            </button>
                                            <button
                                                onClick={() => handleDeleteBatch(b.id)}
                                                className="bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 border border-rose-500/20 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            case 'Live Sessions':
                return (
                    <div className="space-y-8">
                        <div className="flex justify-between items-center bg-indigo-500/5 border border-white/10 p-8 rounded-[2.5rem] shadow-2xl">
                            <div>
                                <h2 className="text-xl font-black italic uppercase tracking-wider">MS Teams Live Instructor Sessions</h2>
                                <p className="text-xs text-slate-500 font-medium">Schedule online meetings and automate attendance tracking via Microsoft Graph API.</p>
                            </div>
                            <button
                                onClick={() => setShowLiveSessionModal(true)}
                                className="bg-indigo-600 hover:bg-indigo-500 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/20 cursor-pointer"
                            >
                                Schedule MS Teams Meeting
                            </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {liveSessions.map((session: any) => (
                                <div key={session.id} className="bg-slate-900 border border-white/10 rounded-3xl p-6 hover:border-indigo-500/30 transition-all">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center font-black italic">
                                            TS
                                        </div>
                                        <span className="bg-white/5 border border-white/10 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest text-slate-400">
                                            {session.status}
                                        </span>
                                    </div>
                                    <h3 className="font-black italic text-lg mb-1 truncate">{session.meetingUrl ? <a href={session.meetingUrl} target="_blank" className="hover:text-indigo-400 transition-colors">Join Meeting</a> : 'No Link Provided'}</h3>
                                    <p className="text-xs text-slate-500 font-medium mb-4">Batch: <span className="text-indigo-400">{session.batch?.title || 'Unknown'}</span></p>

                                    <div className="space-y-2 mb-6 text-[10px] font-black uppercase tracking-widest text-slate-500">
                                        <div className="flex justify-between border-b border-white/5 pb-2">
                                            <span>Starts at</span>
                                            <span className="text-white font-mono">{new Date(session.startTime).toLocaleString('en-US', { timeZone: 'UTC', dateStyle: 'short', timeStyle: 'medium' })} (UTC)</span>
                                        </div>
                                        <div className="flex justify-between border-b border-white/5 pb-2">
                                            <span>Sync Status</span>
                                            <span className="text-emerald-400 font-mono">{session._count?.attendance || 0} Attended</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => handleSyncAttendance(session.id)}
                                            className="flex-1 bg-indigo-600/10 hover:bg-indigo-600/20 border border-indigo-500/20 text-indigo-400 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                        >
                                            Sync Attendance
                                        </button>
                                        <button
                                            onClick={() => handleDeleteSession(session.id)}
                                            className="bg-rose-600/10 hover:bg-rose-600/20 border border-rose-500/20 text-rose-400 py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                            title="Delete Session"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                            {liveSessions.length === 0 && (
                                <div className="col-span-full text-center py-20 italic text-slate-500 bg-black/20 rounded-[2rem] border border-dashed border-white/5">
                                    No live sessions currently scheduled.
                                </div>
                            )}
                        </div>
                    </div>
                );
            case 'External Certs':
                return (
                    <div className="glass rounded-[3rem] border border-white/10 shadow-2xl overflow-hidden bg-blue-500/5">
                        <div className="p-10 border-b border-white/10 bg-white/5">
                            <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-2">Outside Credentials Verifier</h2>
                            <p className="text-slate-500 text-sm font-medium">Review, approve, or reject third-party certifications submitted by students.</p>
                        </div>
                        <div className="p-10">
                            {externalCerts.length === 0 ? (
                                <div className="text-center py-20 italic text-slate-500 bg-black/20 rounded-[2rem] border border-dashed border-white/5">
                                    No external certifications awaiting review.
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {externalCerts.map((cert) => (
                                        <div key={cert.id} className="bg-slate-900/80 border border-white/10 rounded-[2rem] p-8 flex flex-col group relative overflow-hidden transition-all hover:border-blue-500/30">
                                            <div className="flex justify-between items-start mb-4">
                                                <div>
                                                    <h3 className="font-black italic text-lg uppercase leading-tight mb-1">{cert.title}</h3>
                                                    <p className="text-blue-400 text-[10px] font-black uppercase tracking-widest">{cert.issuer}</p>
                                                </div>
                                                <span className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full border ${cert.status === 'APPROVED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                                    cert.status === 'REJECTED' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                                                        'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                                    }`}>
                                                    {cert.status}
                                                </span>
                                            </div>

                                            <div className="space-y-2 mb-6 text-sm">
                                                <div className="flex justify-between border-b mx-2 pb-2 border-white/5">
                                                    <span className="text-slate-500 font-medium">Student</span>
                                                    <span className="text-white font-bold">{cert.user?.name || cert.user?.email || 'Unknown User'}</span>
                                                </div>
                                                <div className="flex justify-between border-b mx-2 pb-2 border-white/5">
                                                    <span className="text-slate-500 font-medium">Issue Date</span>
                                                    <span className="text-white font-mono">{new Date(cert.dateIssued).toLocaleDateString()}</span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 mt-auto pt-4 border-t border-white/5">
                                                {cert.credentialUrl && (
                                                    <a href={cert.credentialUrl} target="_blank" rel="noopener noreferrer" className="flex-1 text-center bg-white/5 hover:bg-white/10 border border-white/10 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
                                                        View Proof
                                                    </a>
                                                )}
                                                {cert.status === 'PENDING' && (
                                                    <>
                                                        <button
                                                            onClick={() => handleUpdateExternalCertStatus(cert.id, 'APPROVED')}
                                                            className="flex-1 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button
                                                            onClick={() => handleUpdateExternalCertStatus(cert.id, 'REJECTED')}
                                                            className="flex-1 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 border border-rose-500/20 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                                                        >
                                                            Reject
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                );
            case 'Compliance':
                return (
                    <div className="glass rounded-[3rem] border border-white/10 shadow-2xl overflow-hidden">
                        <div className="p-10 border-b border-white/10 bg-white/5">
                            <h2 className="text-2xl font-black italic uppercase tracking-tighter mb-2">Audit & Compliance Dashboard</h2>
                            <p className="text-slate-500 text-sm font-medium">Generate verifiable audit reports for regulatory compliance.</p>
                        </div>
                        <div className="p-10 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {batches.map((b: any) => (
                                    <div key={b.id} className="bg-slate-900/50 border border-white/5 rounded-[2rem] p-8 flex items-center justify-between hover:bg-white/5 transition-all">
                                        <div>
                                            <h4 className="font-black italic uppercase text-sm mb-1">{b.title}</h4>
                                            <p className="text-xs text-slate-500">Last updated: {new Date(b.updatedAt).toLocaleDateString()}</p>
                                        </div>
                                        <button
                                            onClick={() => handleExportBatchReport(b.id)}
                                            className="bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all"
                                        >
                                            Generate Audit Report
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                );
            default:
                return <div className="text-center py-20 italic text-slate-500">Sector under construction. Access restricted.</div>;
        }
    };

    return (
        <div className="min-h-screen bg-[#020617] text-white flex select-none">
            {/* Sidebar */}
            <aside className="w-72 border-r border-white/10 flex flex-col p-8 bg-slate-950/80 backdrop-blur-2xl sticky top-0 h-screen">
                <div className="flex items-center gap-2 mb-16 px-2 mt-4">
                    <Image src="/digitalminds.png" alt="Digitalminds Logo" width={140} height={35} className="bg-white rounded-lg p-2" priority />
                    <span className="text-emerald-500 font-black tracking-[0.2em] text-[10px] uppercase ml-2 px-2 py-0.5 border border-emerald-500/30 rounded-full bg-emerald-500/10 shadow-[0_0_10px_rgba(16,185,129,0.2)]">Admin</span>
                </div>

                <nav className="space-y-2">
                    <NavItem icon={<LayoutDashboard size={20} />} label="Overview" active={activeTab === 'Overview'} onClick={() => setActiveTab('Overview')} />
                    <NavItem icon={<ShieldAlert size={20} className="text-amber-400" />} label="Review Center" active={activeTab === 'Review Center'} onClick={() => setActiveTab('Review Center')} />
                    <NavItem icon={<BookOpen size={20} />} label="Courses" active={activeTab === 'Courses'} onClick={() => setActiveTab('Courses')} />
                    <NavItem icon={<Cpu size={20} />} label="Batches" active={activeTab === 'Batches'} onClick={() => setActiveTab('Batches')} />
                    <NavItem icon={<Users size={20} />} label="Students" active={activeTab === 'Students'} onClick={() => setActiveTab('Students')} />
                    <NavItem icon={<Award size={20} />} label="Certifications" active={activeTab === 'Certifications'} onClick={() => setActiveTab('Certifications')} />
                    <NavItem icon={<Users size={20} className="text-indigo-400" />} label="Live Sessions" active={activeTab === 'Live Sessions'} onClick={() => setActiveTab('Live Sessions')} />
                    <NavItem icon={<Award size={20} className="text-blue-400" />} label="External Certs" active={activeTab === 'External Certs'} onClick={() => setActiveTab('External Certs')} />
                    <NavItem icon={<ShieldCheck size={20} />} label="Compliance" active={activeTab === 'Compliance'} onClick={() => setActiveTab('Compliance')} />
                    <NavItem icon={<Settings size={20} />} label="Engine Config" active={activeTab === 'Engine Config'} onClick={() => setActiveTab('Engine Config')} />
                </nav>

                <div className="mt-auto pt-8 border-t border-white/10">
                    <button
                        onClick={() => {
                            localStorage.removeItem('token');
                            window.location.href = '/login';
                        }}
                        className="w-full flex items-center gap-4 px-2 py-3 hover:bg-white/5 rounded-2xl transition-all group text-left"
                        title="Logout"
                    >
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-600 to-indigo-600 flex items-center justify-center font-black shadow-lg">AD</div>
                        <div>
                            <p className="text-sm font-black italic uppercase group-hover:text-rose-400 transition-colors">Root Admin</p>
                            <p className="text-[10px] text-slate-500 font-mono tracking-tighter group-hover:text-rose-500/70">CLICK TO TERMINATE SESSION</p>
                        </div>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto p-12 bg-[radial-gradient(circle_at_top_right,_rgba(37,99,235,0.05)_0%,_transparent_50%)]">
                <header className="flex justify-between items-center mb-16 px-4">
                    <div>
                        <h1 className="text-4xl font-black italic mb-2 uppercase tracking-tight">{activeTab}</h1>
                        <p className="text-slate-500 font-medium tracking-wide">Administrator Oversight Protocol & Control</p>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="relative group hidden xl:block">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors" size={18} />
                            <input
                                type="text"
                                placeholder="Global Search..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="bg-slate-900/50 border border-white/10 rounded-2xl py-3 pl-12 pr-6 text-sm focus:outline-none focus:border-emerald-500 transition-all w-80 backdrop-blur-md"
                            />
                        </div>
                        <div className="relative z-50">
                            <button
                                onClick={() => setShowNotifications(!showNotifications)}
                                className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 text-slate-400 hover:text-white transition-all flex items-center justify-center relative"
                            >
                                <Bell size={22} />
                                {activity.length > 0 && <span className="absolute top-3 right-3 w-2 h-2 bg-emerald-500 rounded-full border-2 border-[#020617]" />}
                            </button>
                            {showNotifications && (
                                <div className="absolute right-0 mt-4 w-96 bg-slate-950/90 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-2xl animate-in fade-in slide-in-from-top-4">
                                    <h3 className="font-bold mb-4 uppercase text-xs tracking-widest text-slate-500">Recent Activity</h3>
                                    <div className="space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                                        {activity.length === 0 ? <p className="text-sm text-slate-500 italic">No recent activity.</p> : activity.slice(0, 5).map((act: any, i: number) => (
                                            <div key={i} className="flex gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                                                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                                                    {act.user.name?.charAt(0) || 'U'}
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold">{act.user.name || 'User'}</p>
                                                    <p className="text-xs text-slate-400">Certified in <span className="text-white font-medium">{act.course.title}</span></p>
                                                    <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest">{new Date(act.issueDate).toLocaleTimeString()}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <div className="px-4 pb-20">
                    {renderContent()}
                </div>
            </main>

            {/* Course Creation Modal */}
            {showCourseModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-xl bg-black/60 animate-in fade-in duration-300">
                    <div className="glass w-full max-w-lg rounded-[3rem] border border-white/10 p-12 shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-500">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-600/10 blur-[100px] -mr-32 -mt-32" />

                        <h2 className="text-3xl font-black italic uppercase tracking-tighter mb-8">Initiate Protocol</h2>

                        <form onSubmit={handleCreateCourse} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Manifest Title</label>
                                <input
                                    required
                                    type="text"
                                    value={newCourse.title}
                                    onChange={(e) => setNewCourse({ ...newCourse, title: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-emerald-500 transition-all font-bold"
                                    placeholder="e.g. Advanced Bio-Security 404"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Manifest Summary</label>
                                <textarea
                                    required
                                    value={newCourse.description}
                                    onChange={(e) => setNewCourse({ ...newCourse, description: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-emerald-500 transition-all font-bold min-h-[120px]"
                                    placeholder="Describe the operational parameters of this course module..."
                                />
                            </div>

                            <div className="flex gap-4 pt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowCourseModal(false)}
                                    className="flex-1 bg-white/5 hover:bg-white/10 py-5 rounded-3xl font-black text-xs uppercase tracking-widest border border-white/10 transition-all"
                                >
                                    Abort
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-5 rounded-3xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-600/20 transition-all"
                                >
                                    Commit Course
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Course Edit Modal */}
            {editingCourse && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-xl bg-black/60 animate-in fade-in duration-300">
                    <div className="glass w-full max-w-lg rounded-[3rem] border border-white/10 p-12 shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-500">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-600/10 blur-[100px] -mr-32 -mt-32" />

                        <h2 className="text-3xl font-black italic uppercase tracking-tighter mb-8">Configure Protocol</h2>

                        <form onSubmit={handleUpdateCourse} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Manifest Title</label>
                                <input
                                    required
                                    type="text"
                                    value={editingCourse.title}
                                    onChange={(e) => setEditingCourse({ ...editingCourse, title: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-amber-500 transition-all font-bold"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Manifest Summary</label>
                                <textarea
                                    required
                                    value={editingCourse.description}
                                    onChange={(e) => setEditingCourse({ ...editingCourse, description: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-amber-500 transition-all font-bold min-h-[120px]"
                                />
                            </div>

                            <div className="space-y-4 pt-4 border-t border-white/10 max-h-60 overflow-y-auto custom-scrollbar pr-2">
                                <div className="flex justify-between items-center sticky top-0 bg-slate-950/80 backdrop-blur-md py-2 z-10">
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Syllabus Modules</h3>
                                    <button
                                        type="button"
                                        onClick={handleAddModule}
                                        className="text-[10px] font-black uppercase tracking-widest bg-emerald-600/10 text-emerald-400 hover:bg-emerald-600/20 border border-emerald-500/20 px-3 py-1.5 rounded-lg transition-all"
                                    >
                                        + Add Module
                                    </button>
                                </div>
                                <div className="space-y-3">
                                    {editingCourse.modules?.map((mod: any, idx: number) => (
                                        <div key={mod.id || idx} className="bg-white/5 border border-white/10 rounded-2xl p-4">
                                            <div className="flex justify-between items-center mb-4">
                                                <h4 className="font-bold text-sm tracking-wide">{mod.title}</h4>
                                                {uploadingVideoModuleId === mod.id ? (
                                                    <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest animate-pulse">
                                                        Uploading... {uploadProgress}%
                                                    </span>
                                                ) : (
                                                    <div className="flex gap-2">
                                                        <label className="text-[10px] cursor-pointer font-bold text-emerald-400 hover:text-emerald-300 uppercase tracking-widest transition-colors flex items-center gap-1 bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg border border-white/5">
                                                            <span>+ Add Video</span>
                                                            <input
                                                                type="file"
                                                                accept="video/*"
                                                                className="hidden"
                                                                onChange={(e) => handleAddVideo(mod.id, e)}
                                                            />
                                                        </label>
                                                        <button
                                                            type="button"
                                                            onClick={async () => {
                                                                const title = prompt("Enter a title for the new assessment:");
                                                                if (!title) return;

                                                                const defaultJson = JSON.stringify([
                                                                    {
                                                                        "question": "Sample Question: What is 2 + 2?",
                                                                        "options": ["3", "4", "5"],
                                                                        "correctAnswer": 1
                                                                    }
                                                                ], null, 2);

                                                                const questionsJson = prompt(`Enter the quiz questions in JSON format:\n\nFormat:\n[{"question": "...", "options": ["A", "B"], "correctAnswer": 0}]`, defaultJson);
                                                                if (!questionsJson) return;

                                                                try {
                                                                    // Validate JSON
                                                                    JSON.parse(questionsJson);

                                                                    const token = localStorage.getItem('token');
                                                                    const lessonRes = await fetch(`${apiUrl}/courses/modules/${mod.id}/lessons`, {
                                                                        method: 'POST',
                                                                        headers: {
                                                                            'Content-Type': 'application/json',
                                                                            'Authorization': `Bearer ${token}`
                                                                        },
                                                                        body: JSON.stringify({
                                                                            title,
                                                                            contentType: 'ASSESSMENT',
                                                                            contentUrl: questionsJson,
                                                                            duration: 300
                                                                        })
                                                                    });
                                                                    if (lessonRes.ok) {
                                                                        const newLesson = await lessonRes.json();
                                                                        const updatedModules = editingCourse.modules.map((m: any) => {
                                                                            if (m.id === mod.id) return { ...m, lessons: [...(m.lessons || []), newLesson] };
                                                                            return m;
                                                                        });
                                                                        setEditingCourse({ ...editingCourse, modules: updatedModules });
                                                                        fetchData();
                                                                    }
                                                                } catch (e) {
                                                                    alert("Invalid JSON format provided. Please ensure it is a valid JSON array.");
                                                                }
                                                            }}
                                                            className="text-[10px] cursor-pointer font-bold text-rose-400 hover:text-rose-300 uppercase tracking-widest transition-colors flex items-center gap-1 bg-rose-500/10 hover:bg-rose-500/20 px-3 py-1.5 rounded-lg border border-rose-500/20"
                                                        >
                                                            + Add Assessment
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                            <div className="space-y-2">
                                                {mod.lessons?.sort((a: any, b: any) => a.order - b.order).map((lesson: any, lIdx: number) => (
                                                    <div key={lesson.id || lIdx} className="bg-black/20 p-3 rounded-xl flex justify-between items-center border border-white/5">
                                                        <span className="text-xs font-medium text-slate-300 truncate mr-4">{lesson.title}</span>
                                                        <div className="flex items-center gap-2 shrink-0">
                                                            <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest bg-white/5 px-2 py-1 rounded-md">
                                                                {lesson.contentType}
                                                            </span>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleUpdateLesson(lesson, mod.id)}
                                                                className="text-slate-500 hover:text-emerald-400 transition-colors p-1 flex items-center justify-center font-bold text-xs"
                                                                title="Edit Content"
                                                            >
                                                                ✎
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={async () => {
                                                                    if (confirm(`Delete lesson "${lesson.title}"?`)) {
                                                                        const token = localStorage.getItem('token');
                                                                        await fetch(`${apiUrl}/courses/lessons/${lesson.id}`, {
                                                                            method: 'DELETE',
                                                                            headers: { 'Authorization': `Bearer ${token}` }
                                                                        });
                                                                        const updatedModules = editingCourse.modules.map((m: any) => {
                                                                            if (m.id === mod.id) return { ...m, lessons: m.lessons.filter((l: any) => l.id !== lesson.id) };
                                                                            return m;
                                                                        });
                                                                        setEditingCourse({ ...editingCourse, modules: updatedModules });
                                                                        fetchData();
                                                                    }
                                                                }}
                                                                className="text-slate-500 hover:text-rose-500 transition-colors p-1 flex items-center justify-center font-bold text-xs"
                                                                title="Delete Lesson"
                                                            >
                                                                ✕
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                                {(!mod.lessons || mod.lessons.length === 0) && (
                                                    <p className="text-xs text-slate-600 italic">No videos or assessments mapped to this module.</p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                    {(!editingCourse.modules || editingCourse.modules.length === 0) && (
                                        <p className="text-xs text-slate-500 italic text-center py-6">No modules allocated. Add a module to begin.</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex gap-4 pt-6">
                                <button
                                    type="button"
                                    onClick={() => setEditingCourse(null)}
                                    className="flex-1 bg-white/5 hover:bg-white/10 py-5 rounded-3xl font-black text-xs uppercase tracking-widest border border-white/10 transition-all"
                                >
                                    Abort
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-amber-600 hover:bg-amber-500 py-5 rounded-3xl font-black text-xs uppercase tracking-widest shadow-lg shadow-amber-600/20 transition-all text-white"
                                >
                                    Commit Changes
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleDeleteCourse(editingCourse.id)}
                                    className="flex-1 bg-rose-600 hover:bg-rose-500 py-5 rounded-3xl font-black text-xs uppercase tracking-widest shadow-lg shadow-rose-600/20 transition-all text-white"
                                >
                                    Delete Protocol
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Batch Creation Modal */}
            {showBatchModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-xl bg-black/60 animate-in fade-in duration-300">
                    <div className="glass w-full max-w-lg rounded-[3rem] border border-white/10 p-12 shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-500">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-600/10 blur-[100px] -mr-32 -mt-32" />

                        <h2 className="text-3xl font-black italic uppercase tracking-tighter mb-8">Schedule Batch</h2>

                        <form onSubmit={handleCreateBatch} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Batch Designation</label>
                                <input
                                    required
                                    type="text"
                                    value={newBatch.title}
                                    onChange={(e) => setNewBatch({ ...newBatch, title: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-emerald-500 transition-all font-bold"
                                    placeholder="e.g. Q1 North Region"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Protocol Assignment (Course)</label>
                                <select
                                    required
                                    value={newBatch.courseId}
                                    onChange={(e) => setNewBatch({ ...newBatch, courseId: e.target.value })}
                                    className="w-full bg-slate-900 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-emerald-500 transition-all font-bold text-white appearance-none cursor-pointer"
                                >
                                    <option value="" className="bg-slate-900 text-white">Select Course...</option>
                                    {courses.map(c => <option key={c.id} value={c.id} className="bg-slate-900 text-white">{c.title}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Commencement</label>
                                    <input
                                        required
                                        type="date"
                                        value={newBatch.startDate}
                                        onChange={(e) => setNewBatch({ ...newBatch, startDate: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-emerald-500 transition-all font-bold"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Capacity</label>
                                    <input
                                        required
                                        type="number"
                                        value={newBatch.capacity}
                                        onChange={(e) => setNewBatch({ ...newBatch, capacity: parseInt(e.target.value) || 0 })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-emerald-500 transition-all font-bold"
                                        placeholder="0=∞"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Lead Trainer</label>
                                    <select
                                        value={newBatch.trainerId}
                                        onChange={(e) => setNewBatch({ ...newBatch, trainerId: e.target.value })}
                                        className="w-full bg-slate-900 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-emerald-500 transition-all font-bold text-white appearance-none cursor-pointer"
                                    >
                                        <option value="" className="bg-slate-900 text-white">Auto...</option>
                                        {users.filter(u => u.role === 'INSTRUCTOR' || u.role === 'ADMIN').map(u => (
                                            <option key={u.id} value={u.id} className="bg-slate-900 text-white">{u.name || u.email}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-4 pt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowBatchModal(false)}
                                    className="flex-1 bg-white/5 hover:bg-white/10 py-5 rounded-3xl font-black text-xs uppercase tracking-widest border border-white/10 transition-all"
                                >
                                    Abort
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-5 rounded-3xl font-black text-xs uppercase tracking-widest shadow-lg shadow-emerald-600/20 transition-all"
                                >
                                    Activate Batch
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* Live Session Scheduling Modal */}
            {showLiveSessionModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-xl bg-black/60 animate-in fade-in duration-300">
                    <div className="glass w-full max-w-lg rounded-[3rem] border border-white/10 p-12 shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-500">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 blur-[100px] -mr-32 -mt-32" />

                        <h2 className="text-3xl font-black italic uppercase tracking-tighter mb-8">Schedule Teams Meeting</h2>

                        <form onSubmit={handleCreateLiveSession} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Meeting Title</label>
                                <input
                                    required
                                    type="text"
                                    value={newLiveSession.title}
                                    onChange={(e) => setNewLiveSession({ ...newLiveSession, title: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-indigo-500 transition-all font-bold"
                                    placeholder="e.g. Q&A Session - Week 1"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Select Batch</label>
                                <select
                                    required
                                    value={newLiveSession.batchId}
                                    onChange={(e) => setNewLiveSession({ ...newLiveSession, batchId: e.target.value })}
                                    className="w-full bg-slate-900 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-indigo-500 transition-all font-bold text-white appearance-none cursor-pointer"
                                >
                                    <option value="" className="bg-slate-900 text-white">Select Batch...</option>
                                    {batches.map(b => (
                                        <option key={b.id} value={b.id} className="bg-slate-900 text-white">{b.title} ({b.course.title})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Start Time</label>
                                    <input
                                        required
                                        type="datetime-local"
                                        value={newLiveSession.startTime}
                                        onChange={(e) => setNewLiveSession({ ...newLiveSession, startTime: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-indigo-500 transition-all font-bold"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">End Time</label>
                                    <input
                                        required
                                        type="datetime-local"
                                        value={newLiveSession.endTime}
                                        onChange={(e) => setNewLiveSession({ ...newLiveSession, endTime: e.target.value })}
                                        className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-indigo-500 transition-all font-bold"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Meeting URL</label>
                                <input
                                    required
                                    type="url"
                                    value={newLiveSession.meetingUrl}
                                    onChange={(e) => setNewLiveSession({ ...newLiveSession, meetingUrl: e.target.value })}
                                    className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-indigo-500 transition-all font-bold"
                                    placeholder="https://teams.microsoft.com/l/meetup-join/..."
                                />
                                <p className="text-[10px] text-slate-600">Paste any meeting link — Teams, Zoom, Google Meet, etc.</p>
                            </div>

                            <div className="flex gap-4 pt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowLiveSessionModal(false)}
                                    className="flex-1 bg-white/5 hover:bg-white/10 py-5 rounded-3xl font-black text-xs uppercase tracking-widest border border-white/10 transition-all cursor-pointer"
                                >
                                    Abort
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 py-5 rounded-3xl font-black text-xs uppercase tracking-widest shadow-lg shadow-indigo-600/20 transition-all cursor-pointer"
                                >
                                    Schedule
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* Enrollment Modal */}
            {showEnrollmentModal && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-xl bg-black/60 animate-in fade-in duration-300">
                    <div className="glass w-full max-w-lg rounded-[3rem] border border-white/10 p-12 shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-500">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[100px] -mr-32 -mt-32" />

                        <h2 className="text-3xl font-black italic uppercase tracking-tighter mb-8">Enroll Student</h2>

                        <form onSubmit={handleEnrollStudent} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Select Student</label>
                                <select
                                    required
                                    value={enrollUserId}
                                    onChange={(e) => setEnrollUserId(e.target.value)}
                                    className="w-full bg-slate-900 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-blue-500 transition-all font-bold text-white appearance-none cursor-pointer"
                                >
                                    <option value="" className="bg-slate-900 text-white">Select User...</option>
                                    {users.filter(u => u.role === 'STUDENT').map(u => (
                                        <option key={u.id} value={u.id} className="bg-slate-900 text-white">{u.name || u.email}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Select Batch</label>
                                <select
                                    required
                                    value={enrollBatchId}
                                    onChange={(e) => setEnrollBatchId(e.target.value)}
                                    className="w-full bg-slate-900 border border-white/10 rounded-2xl py-4 px-6 text-sm focus:outline-none focus:border-blue-500 transition-all font-bold text-white appearance-none cursor-pointer"
                                >
                                    <option value="" className="bg-slate-900 text-white">Select Batch...</option>
                                    {batches.map(b => (
                                        <option key={b.id} value={b.id} className="bg-slate-900 text-white">{b.title} ({b.course.title})</option>
                                    ))}
                                </select>
                            </div>

                            <div className="flex gap-4 pt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowEnrollmentModal(false)}
                                    className="flex-1 bg-white/5 hover:bg-white/10 py-5 rounded-3xl font-black text-xs uppercase tracking-widest border border-white/10 transition-all cursor-pointer"
                                >
                                    Abort
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-blue-600 hover:bg-blue-500 py-5 rounded-3xl font-black text-xs uppercase tracking-widest shadow-lg shadow-blue-600/20 transition-all cursor-pointer"
                                >
                                    Enroll
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function NavItem({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
    return (
        <button
            onClick={onClick}
            className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all duration-300 group cursor-pointer ${active ? 'bg-emerald-600 text-white shadow-[0_10px_25px_rgba(37,99,235,0.3)]' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
        >
            <div className={`${active ? 'text-white' : 'text-slate-500 group-hover:text-emerald-400'} transition-colors`}>{icon}</div>
            <span className="font-bold text-sm uppercase tracking-widest">{label}</span>
            {active && <div className="ml-auto w-1.5 h-1.5 bg-white rounded-full animate-pulse" />}
        </button>
    );
}

function StatCard({ icon, label, value, trend }: { icon: React.ReactNode, label: string, value: string, trend: string }) {
    return (
        <div className="glass p-8 rounded-[2.5rem] border border-white/10 relative overflow-hidden group hover:border-emerald-500/30 transition-all">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-600/5 rounded-bl-[100px] -mr-8 -mt-8 group-hover:bg-emerald-600/10 transition-colors" />
            <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center mb-6 shadow-inner tracking-widest">
                {icon}
            </div>
            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-2">{label}</p>
            <h3 className="text-4xl font-black mb-3">{value}</h3>
            <p className="text-emerald-400 text-[10px] font-black uppercase tracking-widest bg-emerald-400/10 px-3 py-1 rounded-full inline-block">{trend}</p>
        </div>
    );
}

function ActivityRow({ name, email, course, status, time, onReissue, onRevoke }: { name: string, email: string, course: string, status: string, time: string, onReissue: () => void, onRevoke: () => void }) {
    const isRevoked = status === 'REVOKED';
    return (
        <div className="flex items-center justify-between p-5 rounded-[2rem] hover:bg-white/5 border border-transparent hover:border-white/10 transition-all group">
            <div className="flex items-center gap-5">
                <div className={`w-12 h-12 rounded-2xl bg-slate-900 border border-white/10 flex items-center justify-center font-black ${isRevoked ? 'text-rose-500' : 'text-emerald-400'} text-xl italic`}>
                    {name.charAt(0)}
                </div>
                <div>
                    <h4 className={`font-black text-sm uppercase italic ${isRevoked ? 'text-slate-500' : ''}`}>{name}</h4>
                    <p className="text-[10px] text-slate-500 font-mono tracking-tighter">{email}</p>
                </div>
            </div>
            <div className="flex items-center gap-8">
                <div className="text-right hidden md:block">
                    <p className={`text-xs font-black uppercase italic tracking-tighter ${isRevoked ? 'text-slate-600 line-through' : ''}`}>{course}</p>
                    <p className="text-[10px] text-slate-600 font-mono uppercase tracking-[0.2em]">{time}</p>
                </div>
                <div className="flex items-center gap-3">
                    <span className={`px-4 py-1.5 rounded-full text-[10px] font-black border uppercase tracking-widest ${isRevoked ? 'bg-rose-500/10 border-rose-500/20 text-rose-500' : 'bg-emerald-400/10 border-emerald-400/20 text-emerald-400'}`}>
                        {status}
                    </span>
                    {!isRevoked && (
                        <>
                            <button
                                onClick={onReissue}
                                title="Re-issue Certificate"
                                className="opacity-0 group-hover:opacity-100 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                            >
                                Re-issue
                            </button>
                            <button
                                onClick={onRevoke}
                                title="Revoke Certificate"
                                className="opacity-0 group-hover:opacity-100 bg-rose-600/10 hover:bg-rose-600/20 text-rose-400 border border-rose-500/20 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                            >
                                Revoke
                            </button>
                        </>
                    )}
                    <button className="text-slate-600 hover:text-white transition-colors">
                        <MoreVertical size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
}

function StatusItem({ label, status }: { label: string, status: string }) {
    const isUp = status === 'UP' || status === 'ACTIVE';
    return (
        <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{label}</span>
            <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${isUp ? 'bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(52,211,153,0.5)]' : 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]'}`} />
                <span className={`text-[10px] font-mono font-black tracking-widest ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>{status}</span>
            </div>
        </div>
    );
}
