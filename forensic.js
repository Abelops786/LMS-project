
const fs = require('fs');
const files = [
    'c:\\Users\\DMP\\Desktop\\MVP\\backend\\src\\admin\\admin.service.ts',
    'c:\\Users\\DMP\\Desktop\\MVP\\backend\\src\\auth\\auth.service.ts',
    'c:\\Users\\DMP\\Desktop\\MVP\\backend\\src\\auth\\roles.guard.ts'
];

files.forEach(file => {
    if (!fs.existsSync(file)) return;
    const content = fs.readFileSync(file, 'utf8');
    const bytes = fs.readFileSync(file);
    console.log(`Analyzing ${file}: ${bytes.length} bytes`);

    for (let i = 0; i < bytes.length; i++) {
        if (bytes[i] === 0x0D && bytes[i + 1] !== 0x0A) {
            console.log(`Found raw CR at byte ${i}`);
            // Let's see the context
            const start = Math.max(0, i - 20);
            const end = Math.min(bytes.length, i + 100);
            console.log(`Context: ${bytes.slice(start, end).toString('utf8').replace(/\r/g, '[CR]')}`);
        }
    }
});
