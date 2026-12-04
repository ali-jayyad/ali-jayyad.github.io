import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT_DIR = process.cwd();
const OUTPUT_ZIP = path.join(ROOT_DIR, 'public', 'muhammad-ali-jayyad-portfolio.zip');
const ROOT_PREFIX = 'muhammad-ali-jayyad-portfolio/';

const INCLUDE_ROOT_FILES = [
  'index.html',
  'package.json',
  'tsconfig.json',
  'vite.config.ts',
  'metadata.json',
  'README.md',
  '.env.example',
  '.gitignore',
];

const INCLUDE_DIRS = ['.github', 'src', 'public', 'scripts'];

function buildCrcTable() {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
}

const CRC_TABLE = buildCrcTable();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i++) {
    crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function collectFiles(dirPath, collected = []) {
  if (!fs.existsSync(dirPath)) return collected;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (fullPath === OUTPUT_ZIP) continue;
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue;
    if (
      entry.name === 'engineering_experience_project_portfolio_c07cfed5.md' ||
      (fullPath.includes(`${path.sep}assets${path.sep}aistudio${path.sep}`) && entry.name.endsWith('.md'))
    ) {
      continue;
    }
    if (entry.isDirectory()) {
      collectFiles(fullPath, collected);
    } else if (entry.isFile()) {
      collected.push(fullPath);
    }
  }
  return collected;
}

function createZip(files) {
  const localRecords = [];
  const centralRecords = [];
  let offset = 0;

  for (const fullPath of files) {
    const relPath = path.relative(ROOT_DIR, fullPath).split(path.sep).join('/');
    const zipName = `${ROOT_PREFIX}${relPath}`;
    const nameBuf = Buffer.from(zipName, 'utf8');
    const rawData = fs.readFileSync(fullPath);
    const compressedData = zlib.deflateRawSync(rawData, { level: 6 });
    const checksum = crc32(rawData);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(8, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(checksum, 14);
    localHeader.writeUInt32LE(compressedData.length, 18);
    localHeader.writeUInt32LE(rawData.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localRecords.push(localHeader, nameBuf, compressedData);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(checksum, 16);
    centralHeader.writeUInt32LE(compressedData.length, 20);
    centralHeader.writeUInt32LE(rawData.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralRecords.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressedData.length;
  }

  const centralSize = centralRecords.reduce((sum, buf) => sum + buf.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localRecords, ...centralRecords, eocd]);
}

const filesToZip = [];
for (const fileName of INCLUDE_ROOT_FILES) {
  const fullPath = path.join(ROOT_DIR, fileName);
  if (fs.existsSync(fullPath)) {
    filesToZip.push(fullPath);
  }
}
for (const dirName of INCLUDE_DIRS) {
  collectFiles(path.join(ROOT_DIR, dirName), filesToZip);
}

filesToZip.sort();
fs.mkdirSync(path.dirname(OUTPUT_ZIP), { recursive: true });
const zipBuffer = createZip(filesToZip);
fs.writeFileSync(OUTPUT_ZIP, zipBuffer);
console.log(`Packaged ${filesToZip.length} files into ${path.relative(ROOT_DIR, OUTPUT_ZIP)} (${(zipBuffer.length / 1024).toFixed(1)} KB)`);
