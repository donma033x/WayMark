import {encryptBackup} from '../../src/encrypted-backup.mjs';
export default {async fetch(request){
  const {snapshot,publicKey}=await request.json();return Response.json(await encryptBackup(snapshot,publicKey));
}};
