'use strict';

/**
 * osu! stable collection.db reader/writer.
 *
 * int32 version, int32 count, then for each collection: osuString name,
 * int32 beatmap count, and one osuString MD5 per beatmap. An osuString is
 * 0x00 for null/empty, otherwise 0x0B + ULEB128 UTF-8 byte length + bytes.
 * Never write while osu! is running: it keeps collections in memory and will
 * overwrite the file on exit.
 */

const fs = require('node:fs');
const path = require('node:path');

function uleb(value) {
  const out = [];
  let n = value;
  do {
    let byte = n & 0x7f;
    n >>>= 7;
    if (n) byte |= 0x80;
    out.push(byte);
  } while (n);
  return Buffer.from(out);
}

function readUleb(buffer, offset) {
  let value = 0;
  let shift = 0;
  let at = offset;
  for (;;) {
    if (at >= buffer.length || shift > 28) throw new Error('bad ULEB128');
    const byte = buffer[at++];
    value += (byte & 0x7f) * 2 ** shift;
    if (!(byte & 0x80)) return { value, next: at };
    shift += 7;
  }
}

function osuString(value) {
  if (!value) return Buffer.from([0]);
  const bytes = Buffer.from(String(value), 'utf8');
  return Buffer.concat([Buffer.from([0x0b]), uleb(bytes.length), bytes]);
}

function readOsuString(buffer, offset) {
  const marker = buffer[offset];
  if (marker === 0) return { value: '', next: offset + 1 };
  if (marker !== 0x0b) throw new Error('bad osu string');
  const len = readUleb(buffer, offset + 1);
  const end = len.next + len.value;
  if (end > buffer.length) throw new Error('truncated osu string');
  return { value: buffer.toString('utf8', len.next, end), next: end };
}

function parse(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 8) throw new Error('short collection.db');
  let at = 0;
  const version = buffer.readInt32LE(at);
  at += 4;
  const count = buffer.readInt32LE(at);
  at += 4;
  if (count < 0 || count > 100000) throw new Error('bad collection count');
  const collections = [];
  for (let i = 0; i < count; i += 1) {
    const name = readOsuString(buffer, at);
    at = name.next;
    if (at + 4 > buffer.length) throw new Error('truncated collection');
    const n = buffer.readInt32LE(at);
    at += 4;
    if (n < 0 || n > 1000000) throw new Error('bad beatmap count');
    const md5s = [];
    for (let j = 0; j < n; j += 1) {
      const hash = readOsuString(buffer, at);
      at = hash.next;
      md5s.push(hash.value);
    }
    collections.push({ name: name.value, md5s });
  }
  return { version, collections };
}

function serialize(collections, version = 20250122) {
  const parts = [Buffer.alloc(4), Buffer.alloc(4)];
  parts[0].writeInt32LE(version);
  parts[1].writeInt32LE(collections.length);
  for (const entry of collections) {
    parts.push(osuString(entry.name));
    const count = Buffer.alloc(4);
    count.writeInt32LE(entry.md5s.length);
    parts.push(count);
    for (const hash of entry.md5s) parts.push(osuString(hash));
  }
  return Buffer.concat(parts);
}

/** Replace one collection by name, keeping every other one byte-for-byte meaningful. */
function upsertCollection(file, name, md5s) {
  const hashes = [...new Set((md5s || []).filter((item) => /^[0-9a-f]{32}$/i.test(String(item))).map(String))];
  if (!hashes.length) return { ok: false, error: 'no-md5' };

  let version = 20250122;
  let collections = [];
  if (fs.existsSync(file)) {
    try {
      const parsed = parse(fs.readFileSync(file));
      version = parsed.version;
      collections = parsed.collections;
    } catch (err) {
      return { ok: false, error: `cannot-read: ${err.message}` };
    }
  }

  collections = collections.filter((entry) => entry.name !== name);
  collections.unshift({ name, md5s: hashes });
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    if (fs.existsSync(file)) fs.copyFileSync(file, `${file}.bak`);
    const tmp = `${file}.tmp`;
    fs.writeFileSync(tmp, serialize(collections, version));
    fs.renameSync(tmp, file);
  } catch (err) {
    return { ok: false, error: String(err.message || err) };
  }
  return { ok: true, version, count: collections.length, maps: hashes.length };
}

module.exports = { parse, serialize, upsertCollection };
