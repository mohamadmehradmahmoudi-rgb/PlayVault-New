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

function main() {
  let fd;
  try {
    const noFollow = fs.constants.O_NOFOLLOW || 0;
    fd = fs.openSync(target, fs.constants.O_RDWR | noFollow);
    if (!fs.fstatSync(fd).isFile()) {
      throw new Error('Expected Expo CLI npm.js to be a regular file.');
    }

    const source = fs.readFileSync(fd, 'utf8');
    if (source.includes(newBlock)) {
      process.stdout.write('Expo CLI tar 8 compatibility patch already applied.\\n');
      return;
    }

    const matches = source.split(oldBlock).length - 1;
    if (matches !== 1) {
      throw new Error(`Expected exactly one legacy tar extraction call; found ${matches}. Refusing to patch an unknown Expo CLI build.`);
    }

    const output = Buffer.from(source.replace(oldBlock, newBlock), 'utf8');
    fs.ftruncateSync(fd, 0);
    let offset = 0;
    while (offset < output.length) {
      const written = fs.writeSync(fd, output, offset, output.length - offset, offset);
      if (written <= 0) throw new Error('Could not complete the Expo CLI compatibility patch write.');
      offset += written;
    }
    fs.fsyncSync(fd);
    process.stdout.write('Patched Expo CLI tar extraction using a single verified file descriptor.\\n');
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
}

main();
