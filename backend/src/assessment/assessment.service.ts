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

    async startAttempt(userId: string, courseId: string) {
        const quiz = await this.prisma.quiz.findUnique({ where: { courseId } });
        if (!quiz) throw new BadRequestException('Quiz not found');

        const pastAttempts = await this.prisma.assessmentAttempt.count({
            where: { userId, quizId: quiz.id }
        });

        if (pastAttempts >= 3) {
            throw new BadRequestException('Maximum attempt limit reached');
        }

        return this.prisma.assessmentAttempt.create({
            data: {
                userId,
                quizId: quiz.id,
                score: 0
            }
        });
    }

    async logProctoringEvent(userId: string, attemptId: string, eventType: string, metadata?: any) {
        return this.prisma.proctoringEvent.create({
            data: {
                userId,
                attemptId,
                eventType,
                metadata: metadata || {}
            }
        });
    }

    async submitQuiz(userId: string, courseId: string, attemptId: string, answers: { questionId: string, choice: number }[]) {
        const quiz = await this.prisma.quiz.findUnique({
            where: { courseId },
            include: { questions: true },
        });

        if (!quiz) throw new BadRequestException('Quiz not found');

        let rawScore = 0;
        quiz.questions.forEach(q => {
            const userAnswer = answers.find(a => a.questionId === q.id);
            if (userAnswer && userAnswer.choice === q.correctAnswer) {
                rawScore += 1;
            } else if (userAnswer && userAnswer.choice !== undefined && userAnswer.choice !== null && userAnswer.choice !== -1) {
                rawScore -= 0.25; // Negative marking
            }
        });

        const finalPercentage = Math.max(0, (rawScore / quiz.questions.length) * 100);

        // Finalize Attempt
        await this.prisma.assessmentAttempt.update({
            where: { id: attemptId },
            data: {
                score: finalPercentage,
                endTime: new Date(),
                isPassed: finalPercentage >= quiz.passingScore
            }
        });

        // Save score to enrollment
        await this.prisma.enrollment.updateMany({
            where: { userId, courseId },
            data: { quizScore: finalPercentage, status: finalPercentage >= quiz.passingScore ? 'COMPLETED' : 'ENROLLED' },
        });

        // Trigger certification background job if score >= passingScore
        if (finalPercentage >= quiz.passingScore) {
            console.log(`[BullMQ] Adding certification job for user: ${userId}`);
            await this.certQueue.add('generate', {
                userId,
                courseId,
                score: finalPercentage,
            });
        }

        return { score: finalPercentage, passed: finalPercentage >= quiz.passingScore };
    }
}
