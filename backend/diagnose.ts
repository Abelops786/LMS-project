
import { PrismaClient } from '@prisma/client';

async function main() {
    const prisma = new PrismaClient();
    console.log('--- Database Diagnostics ---');

    const start = Date.now();
    const [users, courses, certs, enrollments] = await Promise.all([
        prisma.user.count(),
        prisma.course.count(),
        prisma.certificate.count(),
        prisma.enrollment.count(),
    ]);
    const countsEnd = Date.now();

    console.log(`Users: ${users}`);
    console.log(`Courses: ${courses}`);
    console.log(`Certificates: ${certs}`);
    console.log(`Enrollments: ${enrollments}`);
    console.log(`Count queries took: ${countsEnd - start}ms`);

    const enrollStart = Date.now();
    const allEnrollments = await prisma.enrollment.findMany({ select: { status: true } });
    const enrollEnd = Date.now();

    console.log(`Fetching all enrollment statuses took: ${enrollEnd - enrollStart}ms`);
    console.log(`Number of records fetched: ${allEnrollments.length}`);

    await prisma.$disconnect();
}

main();
