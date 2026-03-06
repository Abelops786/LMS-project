import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const lessons = await prisma.lesson.findMany({
        where: {
            contentUrl: {
                startsWith: 'http://localhost:3001/local-uploads/hls/'
            }
        }
    });

    console.log(`Found ${lessons.length} lessons to update.`);

    for (const lesson of lessons) {
        if (lesson.contentUrl) {
            const newUrl = lesson.contentUrl.replace('/local-uploads/hls/', '/api/video/hls/');
            await prisma.lesson.update({
                where: { id: lesson.id },
                data: { contentUrl: newUrl }
            });
            console.log(`Updated lesson ${lesson.id} -> ${newUrl}`);
        }
    }
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
