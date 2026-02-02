import { readFile, writeFile, access } from 'node:fs/promises';
import { appendFile, constants, createReadStream, rmSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';

import express from 'express';
const app = express();
const port = 3000;

app.get('/',(req, res) => {
  res.send('Bot is running');
});

app.listen(port, () => {
  console.log(`Keeping bot alive on port: ${port}`)
});


let fName = 'data.txt';

const pattern = /(.+)\-(.+)\-([0-1][0-9]|2[0-3]):([0-5][0-9])UTC\-<t:(\d+):R>\-Timed\sby:\s(.+)/;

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

async function sortRecords(filePath) {
  const rawContent = readFileSync(filePath, 'utf-8');
  const lines = rawContent.split(/\r?\n/).filter(l => l.trim());

  const parsed = lines.map(line => {
    const match = line.match(/in (\d+) minutes/);
    const minutes = match ? parseInt(match[1]) : 0;
    const unix = Math.floor(Date.now() / 1000) + (minutes * 60);
    return { line, unix };
  });

  // Sort by time
  parsed.sort((a, b) => a.unix - b.unix);

  // Return just the strings in order
  return parsed.map(p => p.line);
}

async function sortAndSaveFile(filePath) {
  const rawContent = readFileSync(filePath, 'utf-8');
  const lines = rawContent.split(/\r?\n/).filter(l => l.trim());

  const parsed = lines.map(line => {
    const match = line.match(/in (\d+) minutes/);
    const minutes = match ? parseInt(match[1]) : 0; // Note: added [1] to get the capture group
    const unix = Math.floor(Date.now() / 1000) + (minutes * 60);
    return { line, unix };
  });

  parsed.sort((a, b) => a.unix - b.unix);

  const sortedString = parsed.map(p => p.line).join('\n');

  // WRITE back to the file so it changes on your disk
  writeFileSync(filePath, sortedString, 'utf-8');

  // RETURN the string so readFromFile can use it
  return sortedString;
}



async function readFromFile() {
  if (!fileExists(fName)) {
    console.log('The file does not exist');
    return "";
  }

  try {
    const fData = await readFile(fName, 'utf-8');

    if (!fData) return "File is empty or could not be sorted.";

    const outputData = fData
      .split(/\r?\n/)
      .filter(line => line.trim() !== "")
      .map((line, index) => {return `${index + 1}. ${line}`;})
      .join('\n');

    return outputData;

  } catch (error) {
    console.error("Error in readFromFile:", error);
    return "An error occurred.";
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

export function deleteRecord(index) {
  if (!doesExist()) return;
  const lines = data.split(/\r?\n/).filter(line => line.trim() !== "");

  // Arrays are 0-indexed, so we subtract 1 from the user's number
  const filteredLines = lines.filter((_, index) => index !== (indexToRemove - 1));

  writeFileSync(fName, filteredLines.join('\n'), 'utf-8');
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

export { readFromFile, initializeFile, getALog};