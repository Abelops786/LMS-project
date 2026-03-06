
const fs = require('fs');
const path = require('path');

const files = [
    'c:\\Users\\DMP\\Desktop\\MVP\\backend\\src\\admin\\admin.service.ts',
    'c:\\Users\\DMP\\Desktop\\MVP\\backend\\src\\auth\\auth.service.ts',
    'c:\\Users\\DMP\\Desktop\\MVP\\backend\\src\\auth\\roles.guard.ts'
];

files.forEach(file => {
    if (fs.existsSync(file)) {
        let content = fs.readFileSync(file, 'utf8');
        // Replace standalone \r (not part of \r\n) with \n
        // Actually, let's just replace all \r with \n first, then fix double \n if needed
        // But the issue is \r is used to overwrite.
        // So \r followed by code should become \n followed by code.
        const sanitized = content.replace(/\r(?!\n)/g, '\n');
        fs.writeFileSync(file + '.sanitized', sanitized);
        console.log(`Sanitized ${file} -> ${file}.sanitized`);
    } else {
        console.log(`File not found: ${file}`);
    }
});
