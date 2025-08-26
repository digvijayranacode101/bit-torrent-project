// torrent-parser.js
import fs from 'fs';
import bencode from 'bencode';
import crypto from 'crypto';

function toUInt64Buffer(n) {
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(n));
  return buf;
}

export function open(filepath) {
  return bencode.decode(fs.readFileSync(filepath));
}

export function size(torrent) {
  const size = torrent.info.files
    ? torrent.info.files.map(file => file.length).reduce((a, b) => a + b, 0)
    : torrent.info.length;

  return toUInt64Buffer(size);
}

export function infoHash(torrent) {
  const info = bencode.encode(torrent.info);
  return crypto.createHash('sha1').update(info).digest();
}
