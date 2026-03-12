async function checkStudentSessions() {
  try {
    console.log('1. Logging in as student...');
    // We'll use student@demo.com and password123 as a guess, but if it fails we'll see
    const loginRes = await fetch('https://mvp-project-backend-production.up.railway.app/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'student@demo.com', // Change this to the exact student email if different
        password: 'password123'
      })
    });
    
    if (!loginRes.ok) {
        console.error('Login failed:', loginRes.status, await loginRes.text());
        return;
    }
    
    const loginData = await loginRes.json();
    const token = loginData.access_token;
    console.log('✅ Logged in successfully. Token:', token.substring(0, 15) + '...');

    console.log('\n2. Fetching student sessions...');
    const res = await fetch('https://mvp-project-backend-production.up.railway.app/api/live-sessions/my-sessions', {
        headers: { 
            'Authorization': `Bearer ${token}` 
        }
    });
    
    if (res.ok) {
        const data = await res.json();
        console.log('✅ API Success! Returns:', JSON.stringify(data, null, 2));
    } else {
        const errorText = await res.text();
        console.log('❌ API Error Status:', res.status);
        console.log('❌ API Error Body:', errorText);
    }
  } catch (err) {
    console.error('Network Error:', err);
  }
}

checkStudentSessions();
