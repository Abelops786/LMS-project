const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkData() {
  try {
    // 1. Get the student user
    const student = await prisma.user.findFirst({
      where: { email: 'student@demo.com' } // from the JWT payload
    });
    
    if (!student) {
      return console.log('❌ Student not found!');
    }
    
    console.log(`✅ Found Student: ${student.email} (${student.id})`);

    // 2. Get enrollments
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: student.id },
      include: { course: true }
    });
    
    console.log(`\n📚 Enrollments found: ${enrollments.length}`);
    enrollments.forEach(e => console.log(`   - Enrolled in Course: "${e.course.title}" (${e.courseId})`));

    if (enrollments.length === 0) return;

    // 3. Get batches for these courses
    const courseIds = enrollments.map(e => e.courseId);
    const batches = await prisma.batch.findMany({
      where: { courseId: { in: courseIds } }
    });
    
    console.log(`\n👥 Batches found for these courses: ${batches.length}`);
    batches.forEach(b => console.log(`   - Batch: "${b.title}" (${b.id}) [CourseID: ${b.courseId}]`));

    if (batches.length === 0) return;

    // 4. Get live sessions for these batches
    const batchIds = batches.map(b => b.id);
    const sessions = await prisma.liveSession.findMany({
      where: { batchId: { in: batchIds } }
    });
    
    console.log(`\n🎥 Live Sessions found for these batches: ${sessions.length}`);
    sessions.forEach(s => console.log(`   - Session: "${s.title}" [BatchID: ${s.batchId}]`));
    
  } catch (e) {
    console.error('Error:', e);
  } finally {
    await prisma.$disconnect();
  }
}

checkData();
