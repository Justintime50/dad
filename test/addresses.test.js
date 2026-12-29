import { existsSync, readdirSync, readFileSync } from 'fs';
import { join } from 'path';

import { assert, describe, it } from 'vitest';

function getJsonFiles(directory) {
  return readdirSync(directory, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name !== '.DS_Store')
    .map((entry) => join(entry.parentPath, entry.name));
}

describe('Data Structure of Address Lists', function () {
  getJsonFiles('src/addresses').forEach(function (file) {
    const fileData = JSON.parse(readFileSync(file));
    it(`"${file}" returns a list of addresses with a length of at least 5 and no more than 100`, function () {
      assert.isArray(fileData);
      assert.isAtLeast(fileData.length, 5);
      assert.isAtMost(fileData.length, 100);
    });

    fileData.forEach(function (singleAddress) {
      it(`ensures the data structure of "${singleAddress.street1}" matches that of an address record`, function () {
        for (const key of ['street1', 'street2', 'city', 'state', 'zip', 'country']) {
          assert.property(singleAddress, key);
          assert.typeOf(singleAddress[key], 'string');
        }
      });
    });
  });
});

describe('Minified Data', function () {
  getJsonFiles('src')
    .filter((file) => file.endsWith('.json') && !file.endsWith('.min.json'))
    .forEach(function (file) {
      it(`"${file}" has a matching minified copy`, function () {
        const minified = file.replace(/\.json$/, '.min.json');
        assert.isTrue(existsSync(minified));
        assert.deepEqual(JSON.parse(readFileSync(minified)), JSON.parse(readFileSync(file)));
      });
    });
});
