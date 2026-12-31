module.exports = {
  apps: [
    {
      name: 'truedivinity-api',
      script: 'server/index.js',
      cwd: '/opt/truedivinity',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env_production: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
    },
  ],
};
