// Offline helper. OpenSSH Ed25519 is a signing format; use the library's
// standard Ed25519-to-X25519 conversion before doing any key agreement.
import {createPrivateKey,createPublicKey} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {ed25519,x25519} from '@noble/curves/ed25519.js';
import sshpk from 'sshpk';
const b64url=bytes=>Buffer.from(bytes).toString('base64url');
function publicPart(key){
  if(key.type!=='ed25519'||key.part.A?.data.length!==32)throw Error('OpenSSH Ed25519 key required');
  const raw=key.part.A.data;
  if(ed25519.Point.fromBytes(raw).isSmallOrder())throw Error('Invalid Ed25519 public key');
  return ed25519.utils.toMontgomery(raw);
}
export function x25519PublicFromOpenSSH(text){
  const raw=publicPart(sshpk.parseKey(text,'ssh'));
  return createPublicKey({key:{kty:'OKP',crv:'X25519',x:b64url(raw)},format:'jwk'});
}
export function x25519PrivateFromOpenSSH(pem){
  const key=sshpk.parsePrivateKey(pem,'ssh');
  const pub=publicPart(key), seed=key.part.k?.data;
  if(seed?.length!==32)throw Error('OpenSSH Ed25519 private key required');
  const raw=ed25519.utils.toMontgomerySecret(seed);
  try{
    if(!Buffer.from(x25519.getPublicKey(raw)).equals(Buffer.from(pub)))throw Error('OpenSSH private key and public half do not match');
    return createPrivateKey({key:{kty:'OKP',crv:'X25519',x:b64url(pub),d:b64url(raw)},format:'jwk'});
  }finally{raw.fill(0);seed.fill(0);}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(!process.argv[2])throw Error('Usage: node scripts/backup-ssh-key.mjs ID_ED25519.pub');
  const key=x25519PublicFromOpenSSH(await readFile(process.argv[2],'utf8'));
  console.log(key.export({type:'spki',format:'der'}).toString('base64'));
}
