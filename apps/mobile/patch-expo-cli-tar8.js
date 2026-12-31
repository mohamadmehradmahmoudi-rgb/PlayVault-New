'use strict';

const fs = require('node:fs');
const path = require('node:path');

const target = path.join(__dirname,'node_modules','expo','node_modules','@expo','cli','build','src','utils','npm.js');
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

function patchExpoCliTar() {
  let fd;
  try {
    const noFollow = fs.constants.O_NOFOLLOW || 0;
    fd = fs.openSync(target, fs.constants.O_RDWR | noFollow);
    if (!fs.fstatSync(fd).isFile()) throw new Error('Expected Expo CLI npm.js to be a regular file.');
    const source = fs.readFileSync(fd, 'utf8');
    if (source.includes(newBlock)) {
      process.stdout.write('Expo CLI tar 8 compatibility patch already applied.\\n');
      return;
    }
    const matches = source.split(oldBlock).length - 1;
    if (matches !== 1) throw new Error(`Expected exactly one legacy tar extraction call; found ${matches}. Refusing to patch an unknown Expo CLI build.`);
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

function patchReactNativeExports() {
  const packagePath = path.join(__dirname, 'node_modules', 'react-native', 'package.json');
  if (!fs.existsSync(packagePath)) throw new Error('React Native package.json is missing after dependency installation.');
  const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
  if (!pkg.exports || typeof pkg.exports !== 'object') throw new Error('React Native package exports map is missing; refusing an unsafe Metro workaround.');
  const entries = [
    { key: './setup-env', candidates: ['./src/setup-env.js', './setup-env.js'] },
    { key: './unstable-internals-do-not-use', candidates: ['./src/unstable-internals-do-not-use.js', './unstable-internals-do-not-use.js'] }
  ];
  let changed = false;
  for (const entry of entries) {
    const resolved = entry.candidates.find(candidate => fs.existsSync(path.join(path.dirname(packagePath), candidate)));
    if (!resolved) throw new Error(`React Native ${entry.key} entry point is missing from the installed package; refusing to create a fake shim.`);
    const current = pkg.exports[entry.key];
    if (typeof current === 'string') {
      if (current !== resolved) { pkg.exports[entry.key] = resolved; changed = true; }
    } else if (current && typeof current === 'object') {
      if (current.default !== resolved) { current.default = resolved; changed = true; }
    } else {
      pkg.exports[entry.key] = resolved;
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(packagePath, JSON.stringify(pkg, null, 2) + '\\n', { encoding: 'utf8', flag: 'w' });
    process.stdout.write('Corrected React Native package export paths to verified published source entry points.\\n');
  } else {
    process.stdout.write('React Native package export paths already resolve to verified source entry points.\\n');
  }
}

patchExpoCliTar();
patchReactNativeExports();
