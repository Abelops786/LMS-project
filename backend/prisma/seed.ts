import { PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    const password = await bcrypt.hash('password123', 10);

    // 1. Create Users
    const admin = await prisma.user.upsert({
        where: { email: 'admin@demo.com' },
        update: { password },
        create: {
            email: 'admin@demo.com',
            password,
            name: 'Admin User',
            role: Role.ADMIN,
        },
    });

    const student = await prisma.user.upsert({
        where: { email: 'student@demo.com' },
        update: { password },
        create: {
            email: 'student@demo.com',
            password,
            name: 'Demo Student',
            role: Role.STUDENT,
        },
    });

    // 2. Course A: Corporate Compliance 101
    const courseA = await prisma.course.create({
        data: {
            title: 'Corporate Compliance 101',
            description: 'Essential guidelines for corporate integrity and regulatory standards.',
            instructorId: admin.id,
            modules: {
                create: [
                    {
                        title: 'Ethics & Integrity',
                        order: 1,
                        lessons: {
                            create: [
                                { title: 'Code of Conduct', contentType: 'VIDEO', contentUrl: 'https://demo.stream/code-of-conduct', order: 1 },
                                { title: 'Reporting Mechanisms', contentType: 'PDF', contentUrl: 'https://demo.docs/reporting', order: 2 },
                            ],
                        },
                    },
                    {
                        title: 'Anti-Bribery Standards',
                        order: 2,
                        lessons: {
                            create: [
                                { title: 'Global Regulations', contentType: 'VIDEO', contentUrl: 'https://demo.stream/bribery', order: 1 },
                                { title: 'Gift Policies', contentType: 'PDF', contentUrl: 'https://demo.docs/gifts', order: 2 },
                            ],
                        },
                    },
                    {
                        title: 'Data Privacy (GDPR)',
                        order: 3,
                        lessons: {
                            create: [
                                { title: 'PII Handling', contentType: 'VIDEO', contentUrl: 'https://demo.stream/privacy', order: 1 },
                                { title: 'Subject Access Requests', contentType: 'PDF', contentUrl: 'https://demo.docs/sar', order: 2 },
                            ],
                        },
                    },
                ],
            },
            quiz: {
                create: {
                    timeLimit: 15,
                    passingScore: 80,
                    questions: {
                        create: [
                            { text: 'What is the primary goal of corporate compliance?', options: ['Maximize profit', 'Ensure legal & ethical behavior', 'Reduce employee count', 'Marketing'], correctAnswer: 1 },
                            { text: 'Which regulation governs data privacy in the EU?', options: ['HIPAA', 'CCPA', 'GDPR', 'FERPA'], correctAnswer: 2 },
                            { text: 'What should an employee do when witnessing a bribe?', options: ['Ignore it', 'Join in', 'Report via official channels', 'Tell a friend'], correctAnswer: 2 },
                            { text: 'Is "Conflict of Interest" a compliance concern?', options: ['True', 'False'], correctAnswer: 0 },
                            { text: 'How often should compliance training be refreshed?', options: ['Never', 'Once every 10 years', 'Annually/Regularly', 'Only on hire'], correctAnswer: 2 },
                        ],
                    },
                },
            },
        },
    });

    // 3. Course B: Digital Transformation Leadership
    await prisma.course.create({
        data: {
            title: 'Digital Transformation Leadership',
            description: 'Leading organizational change in the digital age.',
            instructorId: admin.id,
            modules: {
                create: [
                    {
                        title: 'Digital Strategy',
                        order: 1,
                        lessons: {
                            create: [
                                { title: 'Agile Mindsets', contentType: 'VIDEO', contentUrl: 'https://demo.stream/agile', order: 1 },
                                { title: 'Transformation Framework PDF', contentType: 'PDF', contentUrl: 'https://demo.docs/framework', order: 2 },
                            ],
                        },
                    },
                    {
                        title: 'Innovation Culture',
                        order: 2,
                        lessons: {
                            create: [
                                { title: 'Failing Fast', contentType: 'VIDEO', contentUrl: 'https://demo.stream/fail-fast', order: 1 },
                            ],
                        },
                    },
                ],
            },
        },
    });

    console.log('Final Demo Seeding Complete! 🚀');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
