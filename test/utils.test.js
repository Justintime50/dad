import { assert, describe, expect, it } from 'vitest';
import { existsSync, unlinkSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import { createSlimJson } from '../utils/createSlimJson.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe('Create Slim JSON Util', function () {
  it('creates a slim JSON file from a larger dataset', async function () {
    const testFileName = __dirname + '/files/test-data-set-slim';
    if (existsSync(testFileName)) {
      unlinkSync(testFileName);
    }
    process.env.DATA_SET = __dirname + '/files/test-data-set.json';
    process.env.NUM_ADDRESSES = 5;
    const jsonData = await createSlimJson();
    assert.equal(jsonData, true);
  });

  it('returns an error when DATA_SET is undefined', async function () {
    delete process.env.DATA_SET;
    await expect(createSlimJson()).rejects.toThrow('DATA_SET env variable must be set.');
  });
});
