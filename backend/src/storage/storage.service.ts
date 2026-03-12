import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class StorageService {
    async uploadFile(file: Buffer, fileName: string): Promise<string> {
        const uploadDir = path.join(process.cwd(), 'local-uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir);
        }

        const filePath = path.join(uploadDir, fileName);
        fs.writeFileSync(filePath, file);

        console.log(`[Storage] File mocked to: ${filePath}`);
        const backendUrl = process.env.BACKEND_URL || 'http://localhost:3001';
        return `${backendUrl}/local-uploads/${fileName}`;
    }
}
