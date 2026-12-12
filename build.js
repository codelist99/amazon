const fs = require('fs');
const path = require('path');

const output = path.join(__dirname, 'dist');
fs.rmSync(output, { recursive: true, force: true });
fs.mkdirSync(output, { recursive: true });

for (const file of ['index.html', 'privacy-policy/index.html', 'terms-of-service/index.html', 'questionnaire.html', 'admin.html', 'admin-login.html', 'assets/tracker.js', 'assets/questionnaire.js', 'assets/questionnaire.css', 'assets/admin.js', 'assets/admin.css', 'assets/admin-login.js']) {
  const destination = path.join(output, file);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(path.join(__dirname, file), destination);
}
