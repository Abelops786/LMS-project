const { PrismaClient } = require('@prisma/client');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();
const secret = process.env.JWT_SECRET || 'secret';

async function generateTokenAndTest() {
  try {
    // 1. Get an existing admin user
    const admin = await prisma.user.findFirst({
      where: { role: 'ADMIN' },
      select: { id: true, email: true, role: true }
    });
    
    if (!admin) throw new Error('No admin user found in DB');
    
    console.log('Using admin:', admin.email);
    
    // 2. Generate a valid token signing payload
    const payload = { sub: admin.id, email: admin.email, role: admin.role };
    const token = jwt.sign(payload, secret, { expiresIn: '1d' });
    console.log('Token generated successfully.');

    // 3. Try to schedule a meeting directly with the production URL
    const res = await fetch('https://mvp-project-backend-production.up.railway.app/api/live-sessions/schedule', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
            title: 'Test Meeting CLI via JWT',
            batchId: 'c1d1d8cd-ab09-40ad-a979-d2bade3e7e39', 
            startTime: new Date().toISOString(),
            endTime: new Date(Date.now() + 3600000).toISOString(),
            meetingUrl: 'https://meet.google.com/test'
        })
    });
    
    if (res.ok) {
        const data = await res.json();
        console.log('API Success:', data);
    } else {
        const errorText = await res.text();
        console.log('API Error Status:', res.status);
        console.log('API Error Body:', errorText);
    }
    
  } catch (e) {
    console.error('Error:', e.message);
  } finally {
    await prisma.$disconnect();
  }
}

generateTokenAndTest();
