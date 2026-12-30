// No packages or network access required. Run from any directory with Node.js.
import { checkArcade } from './arcade.mjs';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const root = new URL('../', import.meta.url);
const file = name => readFileSync(new URL(name, root));
const read = name => JSON.parse(file(name).toString('utf8'));
const digest = data => createHash('sha256').update(data).digest('hex');
const original = read('catalog.json');
const catalog = structuredClone(original);
const solutions = read('tests/solutions.json');
const seen = new Set();
const validLabel = (label, max) => typeof label === 'string' && label.trim() && label.length <= max && !/[\p{Cc}]/u.test(label);
const limit = 128 * 1024;
let levels = 0;

assert.equal(catalog.format, 1);
assert.ok(Array.isArray(catalog.games) && catalog.games.length <= 48);
for (const item of catalog.games) {
  const { id, version } = item;
  assert.ok(typeof id === 'string' && /^[a-z][a-z0-9-]{1,35}$/.test(id) && !seen.has(id), 'Invalid or duplicate ID');
  seen.add(id);
  assert.ok(Number.isInteger(version) && version > 0 && version <= 999999, id);
  for (const key of ['name', 'nameEn']) assert.ok(validLabel(item[key], 32), key);
  for (const key of ['summary', 'summaryEn']) assert.ok(validLabel(item[key], 95), key);
  const key = id + '-' + version;
  const bytes = file('games/' + key + '.json');
  const cover = file('covers/' + key + '.png');
  assert.ok(bytes.length <= limit && cover.length <= limit, key);
  assert.equal(cover.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', key);
  assert.equal(cover.toString('ascii', 12, 16), 'IHDR', key);
  assert.equal(cover.readUInt32BE(16), 320, key);
  assert.equal(cover.readUInt32BE(20), 320, key);
  item.bytes = bytes.length;
  item.sha256 = digest(bytes);
  item.coverSha256 = digest(cover);

  const pack = JSON.parse(bytes.toString('utf8'));
  assert.equal(pack.id, id);
  assert.equal(pack.version, version);
  assert.ok(validLabel(pack.help, 145) && validLabel(pack.helpEn, 145), key);
  if (pack.format === 2) {
    levels += checkArcade(pack);
    continue;
  }
  assert.equal(pack.format, 1);
  assert.match(pack.remaining, /^[.+@]$/);
  assert.ok(Array.isArray(pack.levels) && pack.levels.length > 0 && pack.levels.length <= 64, key);
  assert.equal(solutions[key]?.length, pack.levels.length, 'Missing solutions for ' + key);
  const rule = pack.rule;
  for (const s of [rule.from, rule.to, rule.neighborFrom, rule.neighborTo]) assert.match(s, /^[.+@]{1,3}$/);
  assert.equal(rule.from.length, rule.to.length);
  assert.equal(rule.neighborFrom.length, rule.neighborTo.length);
  assert.equal(typeof rule.requireNeighbor, 'boolean');
  assert.ok(rule.offsets.length > 0 && rule.offsets.length <= 8);
  assert.equal(new Set(rule.offsets.map(v => v.join(','))).size, rule.offsets.length);
  for (const point of rule.offsets)
    assert.ok(point.length === 2 && point.some(Boolean) && point.every(n => [-1,0,1].includes(n)));

  // Replay one winning path per board before publishing the catalog.
  for (const [level, encoded] of pack.levels.entries()) {
    const label = key + ', level ' + (level + 1);
    const rows = encoded.split('/');
    const width = rows[0].length;
    assert.ok(rows.length >= 2 && rows.length <= 6 && width >= 2 && width <= 6, label);
    assert.ok(rows.every(row => row.length === width && /^[.+@#]+$/.test(row)), label);
    const cells = [...rows.join('')];
    assert.ok(cells.includes(pack.remaining), label);
    const path = solutions[key][level];
    assert.ok(Array.isArray(path), label);
    for (const i of path) {
      assert.ok(Number.isInteger(i) && i >= 0 && i < cells.length && cells.includes(pack.remaining), label);
      const change = rule.from.indexOf(cells[i]);
      assert.ok(change >= 0, label);
      let count = 0;
      for (const [dx,dy] of rule.offsets) {
        const x = i % width + dx;
        const y = Math.floor(i / width) + dy;
        if (x < 0 || x >= width || y < 0 || y >= rows.length) continue;
        const n = y * width + x;
        const action = rule.neighborFrom.indexOf(cells[n]);
        if (action < 0) continue;
        cells[n] = rule.neighborTo[action];
        count++;
      }
      assert.ok(!rule.requireNeighbor || count > 0, label);
      cells[i] = rule.to[change];
    }
    assert.ok(!cells.includes(pack.remaining), label);
    levels++;
  }
}
const data = JSON.stringify(catalog, null, 2) + '\n';
assert.ok(Buffer.byteLength(data) <= limit);
if (process.argv.includes('--write')) writeFileSync(new URL('catalog.json', root), data);
else {
  assert.deepEqual(original, catalog, 'Outdated catalog. Run node tools/catalog.mjs --write.');
  assert.ok(file('catalog.json').length <= limit);
}
console.log('OK · ' + seen.size + ' games · ' + levels + ' solved levels');
