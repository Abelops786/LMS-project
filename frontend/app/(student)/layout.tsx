'use client';

import StudentSidebar from '@/components/StudentSidebar';
import NotificationBell from '@/components/NotificationBell';

export default function StudentLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-[#020617] text-white flex">
            <StudentSidebar />
            <main className="flex-1 ml-64 p-8">
                <div className="flex justify-end mb-6">
                    <NotificationBell />
                </div>
                {children}
            </main>
        </div>
    );
}
