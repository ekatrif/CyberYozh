import { cp } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const root = process.cwd();
const buildDir = join(root, '.next-prod-smoke');
const standaloneDir = join(buildDir, 'standalone');

await cp(join(buildDir, 'static'), join(standaloneDir, '.next-prod-smoke', 'static'), { recursive: true });
await cp(join(root, 'public'), join(standaloneDir, 'public'), { recursive: true });

process.env.HOSTNAME = '127.0.0.1';
process.env.PORT = '4320';

const require = createRequire(import.meta.url);
require(join(standaloneDir, 'server.js'));
