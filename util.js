import crypto from 'crypto';


let id = null
export  function genId() {
  if (id) return id;
  id = crypto.randomBytes(20);
  Buffer.from('-AT0001-').copy(id, 0);
//   id[0] = 'D'.charCodeAt(0);
//   id[1] = 'E'.charCodeAt(0);
//   id[2] = 'A'.charCodeAt(0);
//   id[3] = 'D'.charCodeAt(0);
//   id[4] = 'B'.charCodeAt(0);
//   id[5] = 'E'.charCodeAt(0);
//   id[6] = 'E'.charCodeAt(0);
//   id[7] = 'F'.charCodeAt(0);
  return id;
}   