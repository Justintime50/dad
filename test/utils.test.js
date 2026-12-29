import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

import { afterEach, assert, beforeEach, describe, expect, it, vi } from 'vitest';

import { createSlimJson } from '../utils/createSlimJson.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let tempDir;

beforeEach(function () {
  tempDir = mkdtempSync(path.join(tmpdir(), 'dad-'));
  for (const key of ['DATA_SET', 'NUM_ADDRESSES', 'STATE', 'COUNTRY', 'INPUT_FILE', 'OUTPUT_FILE']) {
    vi.stubEnv(key, undefined);
  }
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

afterEach(function () {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  rmSync(tempDir, { recursive: true, force: true });
});

describe('Create Slim JSON Util', function () {
  it('creates a slim JSON file from a larger dataset', async function () {
    const input = path.join(tempDir, 'input.json');
    const data = JSON.parse(readFileSync(path.join(__dirname, 'files', 'test-data-set.json'), 'utf-8'));
    writeFileSync(input, JSON.stringify(data));
    vi.stubEnv('DATA_SET', input);
    vi.stubEnv('NUM_ADDRESSES', '5');
    vi.stubEnv('STATE', 'ID');
    vi.stubEnv('COUNTRY', 'US');

    assert.equal(await createSlimJson(), true);

    const output = JSON.parse(readFileSync(`${input}-slim.json`, 'utf-8'));
    assert.equal(output.length, 5);
    const expected = data.addresses.map(({ properties: p }) => ({
      street1: `${p.number} ${p.street}`,
      street2: p.unit,
      city: p.city,
      state: 'ID',
      zip: p.postcode,
      country: 'US',
    }));
    for (const address of output) {
      expect(expected).toContainEqual(address);
    }
  });

  it('writes 100 string-only addresses by default and skips entries without a street', async function () {
    const input = path.join(tempDir, 'input.json');
    writeFileSync(
      input,
      JSON.stringify({
        addresses: [
          { properties: { number: null, street: null, city: 'Gilbert' } },
          { properties: { number: null, street: 'E FLORENCE DR', unit: null, city: null, postcode: 83642 } },
        ],
      })
    );
    vi.stubEnv('DATA_SET', input);

    await createSlimJson();

    const output = JSON.parse(readFileSync(`${input}-slim.json`, 'utf-8'));
    assert.equal(output.length, 100);
    for (const address of output) {
      assert.deepEqual(address, {
        street1: 'E FLORENCE DR',
        street2: '',
        city: '',
        state: '',
        zip: '83642',
        country: '',
      });
    }
  });

  it('returns an error when DATA_SET is undefined', async function () {
    await expect(createSlimJson()).rejects.toThrow('DATA_SET env variable must be set.');
  });
});

describe.each([
  {
    name: 'Beautify',
    load: () => import('../utils/beautifyJson.js'),
    fallback: 'outputBeautifiedData.json',
    indent: 2,
  },
  {
    name: 'Minify',
    load: () => import('../utils/minifyJson.js'),
    fallback: 'outputMinifiedData.json',
    indent: undefined,
  },
])('$name JSON Util', function ({ load, fallback, indent }) {
  it('writes the converted JSON to the requested or default output file', async function () {
    const data = [{ street1: 'Rue de Rivoli', city: 'Paris' }];
    const input = path.join(tempDir, 'input.json');
    const output = path.join(tempDir, 'output.json');
    writeFileSync(input, JSON.stringify(data));
    vi.stubEnv('INPUT_FILE', input);
    vi.stubEnv('OUTPUT_FILE', output);

    vi.resetModules();
    await load();
    assert.equal(readFileSync(output, 'utf-8'), JSON.stringify(data, null, indent));

    const cwd = process.cwd();
    process.chdir(tempDir);
    try {
      vi.stubEnv('OUTPUT_FILE', undefined);
      vi.resetModules();
      await load();
      assert.equal(readFileSync(path.join(tempDir, fallback), 'utf-8'), JSON.stringify(data, null, indent));
    } finally {
      process.chdir(cwd);
    }
  });
});
