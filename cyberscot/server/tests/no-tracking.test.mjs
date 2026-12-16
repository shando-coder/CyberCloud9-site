import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
async function files(dir){const out=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())out.push(...await files(p));else if(/\.(?:html|js)$/i.test(e.name))out.push(p)}return out}
test('CyberScot HTML and JavaScript stay free of chat tracking parameters',async()=>{const marker=['utm_source','chatgpt.com'].join('=');const found=[];for(const p of await files('cyberscot'))if((await readFile(p,'utf8')).includes(marker))found.push(p);assert.deepEqual(found,[])})
