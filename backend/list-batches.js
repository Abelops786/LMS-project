const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
    const batches = await prisma.batch.findMany({ include: { course: true, liveSessions: true } });
    console.log("Batches:");
    batches.forEach(b => console.log(`- ${b.title} (Course: ${b.course.title}) [Sessions: ${b.liveSessions.length}]`));

    const courses = await prisma.course.findMany();
    console.log("\nCourses:");
    courses.forEach(c => console.log(`- ${c.title}`));
}
run().finally(() => prisma.$disconnect());
