'use strict';

const fs = require('node:fs');
const path = require('node:path');

const target = path.join(
  __dirname,
  'node_modules',
  'expo',
  'node_modules',
  '@expo',
  'cli',
  'build',
  'src',
  'utils',
  'npm.js'
);

if (!fs.existsSync(target)) {
  throw new Error('Expected Expo CLI npm.js was not found; refusing an unverified patch.');
}

const source = fs.readFileSync(target, 'utf8');
const oldBlock = `await pipeline(stream, transformStream, (0, _tar().extract)({
        cwd,
        filter,
        onentry: (0, _createFileTransform.createEntryResolver)(name),
        strip: strip ?? 1
    }, fileList));`;
const newBlock = `const tarExtractPromise = (0, _tar().extract)({
        cwd,
        filter,
        onentry: (0, _createFileTransform.createEntryResolver)(name),
        strip: strip ?? 1,
        input: transformStream
    }, fileList);
    await Promise.all([pipeline(stream, transformStream), tarExtractPromise]);`;

if (source.includes(newBlock)) {
  process.stdout.write('Expo CLI tar 8 compatibility patch already applied.\\n');
  process.exit(0);
}

const matches = source.split(oldBlock).length - 1;
if (matches !== 1) {
  throw new Error(`Expected exactly one legacy tar extraction call; found ${matches}. Refusing to patch an unknown Expo CLI build.`);
}

fs.writeFileSync(target, source.replace(oldBlock, newBlock), 'utf8');
process.stdout.write('Patched Expo CLI tar extraction to use tar 8 input-stream API.\\n');
