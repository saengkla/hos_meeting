module.exports = {
  apps: [{
    name: 'hospital-meeting-api',
    script: 'server.js',
    cwd: '/var/www/hospital-meeting/backend',
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '512M',
    env: {
      NODE_ENV: 'production',
      PORT: 5000
    },
    error_file: '/var/log/hospital-meeting/error.log',
    out_file:   '/var/log/hospital-meeting/out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss',
  }]
};
