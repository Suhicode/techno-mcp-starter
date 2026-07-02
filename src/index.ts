import { runCli } from './cli.js';

runCli().catch((err) => {
  console.error('Fatal error during installation:', err);
  process.exit(1);
});
