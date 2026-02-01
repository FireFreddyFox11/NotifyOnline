import { readFile, writeFile, access } from 'node:fs/promises';
import { appendFile, constants, createReadStream, rmSync, existsSync } from 'node:fs';
import { createInterface } from 'node:readline';

let fName = 'data.txt';

const pattern = /(.+)\-(.+)\-([0-1][0-9]|2[0-3]):([0-5][0-9])UTC\-Pops\sat:\s<t:(\d+):R>\-Timed\sby:\s(.+)/;

async function initializeFile() {
  try {
    // The 'wx' flag prevents overwriting
    await writeFile(fName, '', { flag: 'wx' });
    console.log('New file initialized.');
  } catch (err) {
    if (err.code === 'EEXIST') {
      console.log('File already exists, skipping initialization.');
    }
  }
}

async function fileExists(file) {
  try {
    await access(file, constants.F_OK);
  }
  catch (e) {
    return false;
  }
  return true;
}

export function writeToFile(data) {
  if (pattern.test(data)) {
    appendFile(fName, `${data}\n`, 'utf-8', (err) => {
      if (err) {
        console.error('Failed to append to file:', err);
      }
    });
  }

}

export function sortRecords() {
  const data = readFile(fName, 'utf-8');

  
}

async function readFromFile() {
  if (!fileExists(fName)) {
    console.log('The file does not exist');
    return "";
  }

  try {
    const data = await readFile(fName, 'utf-8');

    const outputData = data.split(/\r?\n/)
      .filter(line => line.trim() !== "")
      .map((line, index) => `${index + 1}. ${line}`)
      .join('\n');

    

    return outputData;

  } catch (error) {
    console.log(error);
    return;
  }
}

function doesExist() {
  if (!fileExists(fName)) {
    console.log('The file does not exist');
    return;
  }
  return true;
}

async function getALog(index) {
  if (!fileExists(fName)) {
    console.log('The file does not exist');
    return;
  }
  const lines = [];
  const fileStream = createReadStream(fName);

  const data = createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  for await (const d of data) {
    if (d.trim()) {
      lines.push(d);
    }
  }
  if (index > lines.length || index <= 0) {
    console.log('Cannot exceed length of the index');
    return;
  }
  return lines.at(index - 1);
}

export function deleteFile() {
  if (!doesExist()) return;
  const date = new Date();
  if (date.getUTCHours() >= 10) {
    if (existsSync(fName)) {
      rmSync(fName);
      return true;
    }
  }
  try {
    rmSync(fName);
    return true;
  }
  catch (e) {
    console.error(`Error deleting file: ${e.message}`);
    return false;
  }
}

export { readFromFile, initializeFile, getALog, sortRecords };