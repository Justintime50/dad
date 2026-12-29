import { promises } from 'fs';

// A helper utility to build slim lists from a larger data set. Data source: https://batch.openaddresses.io/data
// You may be required to wrap the JSON in an addresses wrapper on the dataSet you want to use. eg: {"addresses":[{ ... }
// Additionally, you may be required to add commas after each JSON address object
// Usage: DATA_SET="path/to/dataset.json" STATE="UT" COUNTRY="US" node utils/createSlimJson.js

export async function createSlimJson() {
  const numberOfAddresses = Number(process.env.NUM_ADDRESSES || 100); // How many items should be pulled from the larger data set for this slim list
  const dataSetFilePath = process.env.DATA_SET; // The path to a JSON data set you want to build a slim list from
  const outputPath = `${dataSetFilePath}-slim.json`;
  const state = process.env.STATE || '';
  const country = process.env.COUNTRY || '';
  const finalList = [];

  if (!dataSetFilePath) {
    throw new Error('DATA_SET env variable must be set. Please correct and try again.');
  }

  const fileContent = await promises.readFile(dataSetFilePath, 'utf-8');
  const dataSetFile = JSON.parse(fileContent).addresses.filter(({ properties: p }) =>
    `${p.number ?? ''} ${p.street ?? ''}`.trim()
  );

  for (let i = 0; i < numberOfAddresses; i++) {
    const p = dataSetFile[Math.floor(Math.random() * dataSetFile.length)].properties;
    finalList.push({
      street1: `${p.number ?? ''} ${p.street ?? ''}`.trim(),
      street2: String(p.unit ?? ''),
      city: String(p.city ?? ''),
      state,
      zip: String(p.postcode ?? ''),
      country,
    });
  }

  await promises.writeFile(outputPath, JSON.stringify(finalList) + '\n');
  console.log(
    `Addresses slimmed and saved to ${outputPath}. Place the new list in its corresponding country folder and rename as needed.`
  );
  return true;
}

createSlimJson().catch(console.log);
