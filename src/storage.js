const fs = require('fs/promises');
const path = require('path');

const DATA_FILE = path.join(__dirname, '..', 'data', 'products.json');

async function ensureFile() {
  try {
    await fs.access(DATA_FILE);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      throw err;
    }
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, '[]', 'utf-8');
  }
}

async function readAll() {
  await ensureFile();
  const raw = await fs.readFile(DATA_FILE, 'utf-8');
  return JSON.parse(raw);
}

// Write to a temporary file and rename it, so a reader never sees a half-written file.
async function writeAll(records) {
  await ensureFile();
  const tmpFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(records, null, 2), 'utf-8');
  await fs.rename(tmpFile, DATA_FILE);
}

// Runs read-modify-write tasks one after another, so parallel requests do not lose each other's changes.
let queue = Promise.resolve();

function withLock(task) {
  const result = queue.then(task);
  queue = result.catch(() => {});
  return result;
}

module.exports = { readAll, writeAll, withLock };
