// Loaded by config.test.ts in a child process. Prints the values the tests assert on.
import config from '../../src/config';

console.log(`port=${config.port}`);
console.log(`cors=${config.cors_origins.join(',')}`);
