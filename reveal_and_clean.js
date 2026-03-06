
const fs = require('fs');
const files = [
    'c:\\Users\\DMP\\Desktop\\MVP\\backend\\src\\admin\\admin.service.ts',
    'c:\\Users\\DMP\\Desktop\\MVP\\backend\\src\\auth\\auth.service.ts',
    'c:\\Users\\DMP\\Desktop\\MVP\\backend\\src\\auth\\roles.guard.ts'
];

files.forEach(file => {
    if (!fs.existsSync(file)) return;
    const bytes = fs.readFileSync(file);
    // Replace all \r (0x0D) with \n (0x0A)
    const sanitizedBytes = Buffer.from(bytes.map(b => b === 0x0D ? 0x0A : b));
    const content = sanitizedBytes.toString('utf8');

    // Now look for the delay strings
    if (content.includes('300000') || content.includes('setTimeout')) {
        console.log(`FOUND DELAY IN ${file}`);
        // Let's create a versions without the delays
        const lines = content.split('\n');
        const cleanLines = lines.filter(line => {
            const isDelay = line.includes('300000') || line.includes('setTimeout') || line.includes('Promise') && line.includes('resolve');
            if (isDelay) console.log(`Removing delay line: ${line.trim()}`);
            return !isDelay;
        });
        fs.writeFileSync(file, cleanLines.join('\n'));
        console.log(`Cleaned ${file}`);
    } else {
        // Just sanitize the \r for future readability
        fs.writeFileSync(file, content);
        console.log(`Sanitized ${file} (no delay found)`);
    }
});
