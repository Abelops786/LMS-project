async function test() {
  try {
    const loginRes = await fetch('https://mvp-project-backend-production.up.railway.app/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'jawad@digitalmindsdemo.com',
        password: 'password123'
      })
    });
    
    if (!loginRes.ok) {
        console.error('Login failed:', loginRes.status);
        const err = await loginRes.json();
        return console.error(err);
    }
    
    const loginData = await loginRes.json();
    const token = loginData.access_token;
    console.log('Got token:', token.substring(0, 15) + '...');

    const res = await fetch('https://mvp-project-backend-production.up.railway.app/api/live-sessions/schedule', {
        method: 'POST',
        headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
            title: 'Test Meeting CLI',
            batchId: 'db16029d-473d-42ac-bf6f-b2586716fd9d',
            startTime: new Date().toISOString(),
            endTime: new Date(Date.now() + 3600000).toISOString(),
            meetingUrl: 'https://meet.google.com/test'
        })
    });
    
    if (res.ok) {
        const data = await res.json();
        console.log('Success:', data);
    } else {
        const errorText = await res.text();
        console.log('Error Status:', res.status);
        console.log('Error Body:', errorText);
    }
  } catch (err) {
    console.error('Network Error:', err);
  }
}

test();
