const { spawnSync } = require('node:child_process');

let failed = false;
for (const TZ of ['UTC', 'Pacific/Kiritimati', 'Pacific/Pago_Pago']) {
  console.log(`\nTZ=${TZ}`);
  const result = spawnSync(process.execPath, [require.resolve('jest/bin/jest'), '--runInBand', ...process.argv.slice(2)], {
    env: { ...process.env, TZ },
    stdio: 'inherit',
  });
  if (result.error) console.error(result.error);
  failed ||= result.status !== 0;
}
process.exitCode = failed ? 1 : 0;
