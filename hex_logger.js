
const fs = require('fs');
const content = fs.readFileSync('c:\\Users\\DMP\\Desktop\\MVP\\backend\\src\\auth\\roles.guard.ts.sanitized', 'utf8');
const lines = content.split('\n');
lines.forEach((line, i) => {
    let escaped = '';
    for (let j = 0; j < line.length; j++) {
        const char = line[j];
        if (char === '\r') escaped += '[CR]';
        else if (char === '\n') escaped += '[LF]';
        else if (char.charCodeAt(0) < 32 || char.charCodeAt(0) > 126) escaped += '\\x' + char.charCodeAt(0).toString(16).padStart(2, '0');
        else escaped += char;
    }
    console.log(`${i}: ${escaped}`);
});
