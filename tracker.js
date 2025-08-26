'use strict';
import dgram from 'dgram';
import { parse as urlParse } from 'url';
import {Buffer} from 'buffer';
import crypto from 'crypto';
import {genId} from './util.js';
import {open,size, infoHash} from './torrent-parser.js';

 export function getPeers (torrent, callback)  {
  const socket = dgram.createSocket('udp4');
//   const url = new URL(torrent.announce.toString('utf8'));
const url = new URL("udp://tracker.opentrackr.org:1337");
    console.log(url);
  // 1. send connect request
  udpSend(socket, buildConnReq(), url);

  socket.on('message', (response , rinfo) => {
    console.log('📡 Got UDP response from', rinfo.address, ':', rinfo.port);
  console.log('Raw hex:', response.toString('hex'));
  console.log('Buffer:', response);
    if (respType(response) === 'connect') {
      // 2. receive and parse connect response
      const connResp = parseConnResp(response);
        console.log('connection response: ', connResp);
      // 3. send announce request
      const announceReq = buildAnnounceReq(connResp.connectionId, torrent);
      udpSend(socket, announceReq, url);
    } else if (respType(response) === 'announce') {
      // 4. parse announce response
      const announceResp = parseAnnounceResp(response);
        console.log('announce response: ', announceResp);
      // 5. pass peers to callback
      callback(announceResp.peers);
    }
  });
};

function udpSend(socket, message, rawUrl, callback=()=>{}) {
//   const url = urlParse(rawUrl);
  socket.send(message, 0, message.length, rawUrl.port, rawUrl.hostname,  () => {
  console.log('UDP packet sent')});
}

function respType(resp) {
//   const action = resp.readUInt32BE(0);
//   if (action === 0) return 'connect';
//   if (action === 1) return 'announce';
//   if (action === 3) return 'error';
//   return 'unknown';
    const action = resp.readUInt32BE(0);
    if (action === 0) return 'connect';
    if (action === 1) return 'announce';
    if (action === 3) return 'error';
}

function buildConnReq() {
    const buf = Buffer.alloc(16); // 2

  // connection id
  buf.writeUInt32BE(0x417, 0); // 3
  buf.writeUInt32BE(0x27101980, 4);
  // action
  buf.writeUInt32BE(0, 8); // 4
  // transaction id
  crypto.randomBytes(4).copy(buf, 12); // 5

  return buf;
}

function parseConnResp(resp) {
  return {
    action: resp.readUInt32BE(0),
    transactionId: resp.readUInt32BE(4),
    connectionId: resp.slice(8)
  };
}

function buildAnnounceReq(connId, torrent, port=6881) {
  const buf = Buffer.allocUnsafe(98);

  // connection id
  connId.copy(buf, 0);
  // action
  buf.writeUInt32BE(1, 8);
  // transaction id
  crypto.randomBytes(4).copy(buf, 12);
  // info hash
  infoHash(torrent).copy(buf, 16);
  // peerId
  genId().copy(buf, 36);
  // downloaded
  Buffer.alloc(8).copy(buf, 56);
  // left
  size(torrent).copy(buf, 64);
  // uploaded
  Buffer.alloc(8).copy(buf, 72);
  // event
  buf.writeUInt32BE(0, 80);
  // ip address
  buf.writeUInt32BE(0, 84);
  // key
  crypto.randomBytes(4).copy(buf, 88);
  // num want
  buf.writeInt32BE(-1, 92);
  // port
  buf.writeUInt16BE(port, 96);

  return buf;
}

function parseAnnounceResp(resp) {
  function group(iterable, groupSize) {
    let groups = [];
    for (let i = 0; i < iterable.length; i += groupSize) {
      groups.push(iterable.slice(i, i + groupSize));
    }
    return groups;
  }

  return {
    action: resp.readUInt32BE(0),
    transactionId: resp.readUInt32BE(4),
    interval: resp.readUInt32BE(8),
    leechers: resp.readUInt32BE(12),
    seeders: resp.readUInt32BE(16),
    peers: group(resp.slice(20), 6).map(address => {
      const ip = `${address[0]}.${address[1]}.${address[2]}.${address[3]}`;
      const port = address.readUInt16BE(4);
      return { ip, port };
    })
  };
}