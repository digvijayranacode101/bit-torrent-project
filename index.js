'use strict';

import fs from 'fs';
// const bencode = require('bencode');
import bencode from 'bencode';
import {getPeers} from './tracker.js';

const torrent = bencode.decode(fs.readFileSync('big-buck-bunny.torrent'));
// console.log(torrent);
getPeers(torrent, peers => {
  console.log('list of peers: ', peers);
});