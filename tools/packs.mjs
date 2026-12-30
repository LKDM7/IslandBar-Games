import { readFileSync,writeFileSync,existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';
const root=new URL('../packs/',import.meta.url);
const file=name=>new URL(name,root);
const read=name=>readFileSync(file(name),'utf8').replaceAll('\r\n','\n');
const write=process.argv.includes('--write');
const list=JSON.parse(read('src/games.json'));
const ids=new Set();
assert.ok(list.length<=48);
const games=list.map(item=>{
  const {id,version}=item;
  assert.ok(/^[a-z][a-z0-9-]{1,35}$/.test(id) && !ids.has(id));
  ids.add(id);
  assert.ok(Number.isInteger(version) && version>0 && version<=999999);
  for (const key of ['name','nameEn','summary','summaryEn']){
    const s=item[key];
    assert.ok(typeof s==='string' && s.trim() && s.length<=(key.startsWith('name')?32:95) && !/[\p{Cc}]/u.test(s));
  }
  const html=read('src/'+id+'.html').replace('<!--common-->',()=>read('src/common.html'));
  assert.ok(html.length<96000 && !html.includes('\0'));
  for(const [,js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Script(js);
  const bytes=Buffer.from(JSON.stringify({format:3,id,version,html})+'\n');
  assert.ok(bytes.length<128*1024);
  const path='games/'+id+'-'+version+'.json';
  if(write && !existsSync(file(path))) writeFileSync(file(path),bytes,{flag:'wx'});
  assert.deepEqual(readFileSync(file(path)),bytes,'Rebuild '+id+' with a new version');
  return {...item,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};
});
const out=JSON.stringify({format:1,games},null,2)+'\n';
if(write) writeFileSync(file('catalog.json'),out);
assert.equal(read('catalog.json'),out);
console.log(games.length+' independent games verified');
