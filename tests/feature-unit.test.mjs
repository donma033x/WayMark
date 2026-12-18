import {test} from 'node:test';
import assert from 'node:assert/strict';
import {suggestedNetwork,chooseAddress} from '../public/address-choice.js';

test('address mode is selected locally and manual primary wins',()=>{
  for(const host of ['172.31.20.1','10.0.0.1','printer.home.arpa','[fd00::1]'])assert.equal(suggestedNetwork(host),'home');
  for(const host of ['laptop.tail.ts.net','100.127.255.255'])assert.equal(suggestedNetwork(host),'vpn');
  for(const host of ['172.32.0.1','100.128.1.1','example.com'])assert.equal(suggestedNetwork(host),'primary');
  const item={url:'https://example.com/',alternates:[{mode:'vpn',url:'https://dashboard.tail.ts.net/'},{mode:'other',url:'https://alias.example.com/'}]};
  assert.equal(chooseAddress(item,'auto','alias.example.com'),item.alternates[1].url);
  assert.equal(chooseAddress(item,'auto','laptop.tail.ts.net'),item.alternates[0].url);
  for(const mode of ['home','primary'])assert.equal(chooseAddress(item,mode,'alias.example.com'),item.url);
});
