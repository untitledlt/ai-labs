import { spawnSync } from 'node:child_process';

const target = process.env.DEPLOY_TARGET;
if (!target?.trim()) {
  console.error('Set DEPLOY_TARGET in .env or your environment to your static host destination.');
  process.exit(1);
}

const result = spawnSync('rsync', ['-avz', '--delete', '--', 'dist/', target], {
  stdio: 'inherit',
});
if (result.error) console.error(result.error.message);
process.exit(result.status ?? 1);
