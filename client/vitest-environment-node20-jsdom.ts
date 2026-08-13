import { createRequire } from 'node:module';
import type { Environment } from 'vitest/environments';
import { builtinEnvironments } from 'vitest/environments';

const require = createRequire(import.meta.url);
const workerThreads = require('node:worker_threads') as typeof import('node:worker_threads') & {
  markAsUncloneable?: (value: object) => void;
};

workerThreads.markAsUncloneable ??= () => undefined;

const environment: Environment = {
  ...builtinEnvironments.jsdom,
  name: 'node20-jsdom',
};

export default environment;
