// PM2 süreç yöneticisi ayarı:  pm2 start deploy/ecosystem.config.cjs  &&  pm2 save  &&  pm2 startup
const path = require('path');
const root = path.join(__dirname, '..');
module.exports = {
  apps: [{
    name: 'sublueizmir',
    script: path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next'),
    args: 'start -p 3000 -H 127.0.0.1',   // yalnızca yerelde dinler; dışarıya Caddy/nginx açar
    cwd: root,
    instances: 1,            // fiyat önbelleği ve form hız sınırı tek süreçte tutulur
    max_memory_restart: '400M',
    env: { NODE_ENV: 'production' },
    out_file: path.join(root, 'data', 'sunucu.log'),
    error_file: path.join(root, 'data', 'sunucu-hata.log'),
    time: true,
  }],
};
