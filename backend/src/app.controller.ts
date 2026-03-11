import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get('force-enroll')
  async forceEnroll() {
      const { PrismaClient } = require('@prisma/client');
      const p = new PrismaClient();
      try {
          const student = await p.user.findFirst({ where: { email: 'student@demo.com' } });
          if (!student) return { error: 'Student not found' };

          const courses = await p.course.findMany();
          let added = 0;
          for (const course of courses) {
              const existing = await p.enrollment.findUnique({
                  where: { userId_courseId: { userId: student.id, courseId: course.id } }
              });
              if (!existing) {
                  await p.enrollment.create({
                      data: { userId: student.id, courseId: course.id, status: 'ENROLLED', progress: 0 }
                  });
                  added++;
              }
          }
          return { message: `Enrolled student@demo.com in ${added} new courses.` };
      } finally {
          await p.$disconnect();
      }
  }
}
