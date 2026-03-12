const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkData() {
  try {
    const users = await prisma.user.findMany({
        where: { name: { contains: 'Anas' } },
        include: { enrollments: true }
    });
    console.log(JSON.stringify(users, null, 2));

    const student = await prisma.user.findFirst({
      where: { email: 'student@demo.com' } 
    });
    console.log("student@demo.com:", student);
    
    // Check all enrollments in the DB
    const allEnrolls = await prisma.enrollment.findMany();
    console.log("Total Enrollments in DB:", allEnrolls.length);
    if (allEnrolls.length > 0) {
        console.log("Sample Enrollment:", allEnrolls[0]);
    }

  } catch (e) {
    console.error('Error:', e);
  } finally {
    await prisma.$disconnect();
  }
}

checkData();
