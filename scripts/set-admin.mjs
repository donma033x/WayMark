// Consume a high-entropy manager-generated password over stdin. Print a salted verifier, never the password.
import {randomBytes,createHash} from 'node:crypto';
const chunks = [];
let length = 0;
for await (const chunk of process.stdin) {
  if ((length += chunk.length) > 304) throw new Error('Password too long');
  chunks.push(chunk);
}
const value = Buffer.concat(chunks).toString('utf8').replace(/\r?\n$/, '');
if (value.length < 24 || value.length > 300 || /[\r\n]/.test(value)) throw new Error('Use a randomly generated password of 24-300 characters');
const salt = randomBytes(16).toString('hex');
process.stdout.write(`${salt}.${createHash('sha256').update(`${salt}:${value}`).digest('hex')}\n`);
