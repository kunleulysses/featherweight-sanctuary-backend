import Ajv from "ajv";
import addFormats from "ajv-formats";
import { readFileSync } from 'node:fs';

function loadSchema(kind) {
  const file = new URL(`../../schemas/${kind}.schema.json`, import.meta.url);
  return JSON.parse(readFileSync(file, 'utf8'));
}

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const validators = {
  quest: ajv.compile(loadSchema('quest')),
  scene: ajv.compile(loadSchema('scene')),
  persona: ajv.compile(loadSchema('persona'))
};

export function supportsPackage(kind) {
  return typeof kind === "string" && Object.hasOwn(validators, kind);
}

export function validatePackage(kind, payload) {
  if (!supportsPackage(kind)) throw new Error(`unknown kind: ${kind}`);
  const v = validators[kind];
  const ok = v(payload);
  return { ok, errors: ok ? [] : v.errors };
}
