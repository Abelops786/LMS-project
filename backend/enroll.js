const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function enrollStudent() {
  try {
    const student = await prisma.user.findFirst({
      where: { email: 'student@demo.com' } 
    });
    
    if (!student) return console.log('❌ Student not found!');

    const courses = await prisma.course.findMany();
    if (courses.length === 0) return console.log('❌ No courses found!');

    console.log(`Enrolling student in ${courses.length} courses...`);

    for (const course of courses) {
        // Find existing enrollment
        const existing = await prisma.enrollment.findUnique({
            where: {
                userId_courseId: {
                    userId: student.id,
                    courseId: course.id
                }
            }
        });

        if (!existing) {
            await prisma.enrollment.create({
                data: {
                    userId: student.id,
                    courseId: course.id,
                    status: 'ENROLLED',
                    progress: 0
                }
            });
            console.log(`✅ Enrolled in: ${course.title}`);
        } else {
            console.log(`⏭️ Already enrolled in: ${course.title}`);
        }
    }

    console.log('✅ Enrollments created successfully!');
  } catch (e) {
    console.error('Error:', e);
  } finally {
    await prisma.$disconnect();
  }
}

enrollStudent();
