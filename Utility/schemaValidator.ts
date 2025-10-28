import fs from 'fs';
import path from 'path';
import Ajv, { ValidateFunction } from 'ajv';

const ajv = new Ajv({ allErrors: true, strict: false });
const validators: Record<string, ValidateFunction> = {};

function loadSchema(schemaName: string) {
  const schemaPath = path.resolve(__dirname, 'Schemas', `${schemaName}.schema.json`);
  if (!fs.existsSync(schemaPath)) throw new Error(`Schema not found: ${schemaPath}`);
  const raw = fs.readFileSync(schemaPath, 'utf8');
  return JSON.parse(raw);
}

export function getValidator(schemaName: string) {
  if (validators[schemaName]) return validators[schemaName];
  const schema = loadSchema(schemaName);
  const v = ajv.compile(schema);
  validators[schemaName] = v;
  return v;
}

export function validateSchema(schemaName: string, data: any) {
  const v = getValidator(schemaName);
  const valid = v(data);
  return { valid: Boolean(valid), errors: v.errors };
}
