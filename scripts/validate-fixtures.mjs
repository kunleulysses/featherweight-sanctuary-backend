import { readdirSync, readFileSync } from 'node:fs';
import { supportsPackage, validatePackage } from '../src/validation/validator.mjs';

const directory = new URL('../fixtures/', import.meta.url);
let checked = 0;
for (const name of readdirSync(directory).sort()) {
  const kind = name.split('.').at(-2);
  if (!name.endsWith('.json') || !supportsPackage(kind)) continue;
  const payload = JSON.parse(readFileSync(new URL(name, directory), 'utf8'));
  const result = validatePackage(kind, payload);
  checked++;
  if (!result.ok) {
    console.error(name, result.errors);
    process.exitCode = 1;
  } else {
    console.log(`${name} valid`);
  }
}
if (!checked) throw new Error('No content fixtures were found');
