const { execFileSync } = require('child_process');
const fs = require('fs'); const path = require('path');
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.name === 'node_modules' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);
let bad = 0;
walk(path.join(__dirname, '..')).forEach((f) => { try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { bad++; console.error('FAIL', f); } });
console.log(bad ? `${bad} file(s) failed` : 'All backend files pass syntax check'); process.exit(bad ? 1 : 0);
