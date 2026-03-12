async function waitForDeploy() {
  console.log("Waiting for Railway deployment to finish...");
  for (let i = 0; i < 30; i++) {
      try {
          const res = await fetch('https://mvp-project-backend-production.up.railway.app/api/force-enroll');
          if (res.ok) {
              const data = await res.json();
              console.log("✅ Success! Server responded:", data);
              return;
          } else {
              if (res.status !== 404) {
                  console.log(`⚠️ Deploying... (Status: ${res.status})`);
              } else {
                  console.log(`⏳ Not deployed yet (Status: 404)`);
              }
          }
      } catch (err) {
          console.log(`⏳ Network error, retrying...`);
      }
      await new Promise(r => setTimeout(r, 5000));
  }
}
waitForDeploy();
