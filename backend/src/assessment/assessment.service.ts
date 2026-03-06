import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class AssessmentService {
    constructor(
        private prisma: PrismaService,
        @InjectQueue('certification') private certQueue: Queue,
    ) { }

    async submitQuiz(userId: string, courseId: string, answers: { questionId: string, choice: number }[]) {
        const quiz = await this.prisma.quiz.findUnique({
            where: { courseId },
            include: { questions: true },
        });

        if (!quiz) throw new BadRequestException('Quiz not found');

        let correctCount = 0;
        quiz.questions.forEach(q => {
            const userAnswer = answers.find(a => a.questionId === q.id);
            if (userAnswer && userAnswer.choice === q.correctAnswer) {
                correctCount++;
            }
        });

        const score = (correctCount / quiz.questions.length) * 100;

        // Save score to enrollment
        await this.prisma.enrollment.updateMany({
            where: { userId, courseId },
            data: { quizScore: score, status: score >= quiz.passingScore ? 'COMPLETED' : 'ENROLLED' },
        });

        // Trigger certification background job if score >= passingScore
        if (score >= quiz.passingScore) {
            console.log(`[BullMQ] Adding certification job for user: ${userId}`);
            await this.certQueue.add('generate', {
                userId,
                courseId,
                score,
            });
        }

        return { score, passed: score >= quiz.passingScore };
    }
}
