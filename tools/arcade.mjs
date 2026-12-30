import assert from 'node:assert/strict';

const between = (n,lo,hi) => Number.isInteger(n) && n>=lo && n<=hi;

// Stop once a second solution has been found.
function solutions(puzzle) {
  const cells=Array.from(puzzle,Number), used=Array(27).fill(0);
  const unit=i=>[Math.floor(i/9),9+i%9,18+Math.floor(i/27)*3+Math.floor(i%9/3)];
  const toggle=(i,d)=>{ for(const k of unit(i)) used[k]^=1<<d; };
  const mask=i=>unit(i).reduce((acc,k)=>acc & ~used[k],1022);
  for (let i=0;i<81;i++) if(cells[i]) {
    if(!(mask(i)&(1<<cells[i])))return 0;
    toggle(i,cells[i]);
  }
  let count=0,steps=0;
  function search(){
    if(++steps>250000)throw Error('Sudoku search limit');
    let best=-1, options=0, n=10;
    for(let i=0;i<81;i++) if(!cells[i]){
      const m=mask(i);
      if(!m)return;
      let c=0; for(let z=m;z;z&=z-1)c++;
      if(c<n){n=c;options=m;best=i;}
    }
    if(best<0){count++;return;}
    for(let d=1;d<=9 && count<2;d++)if(options&(1<<d)){
      cells[best]=d;toggle(best,d);search();toggle(best,d);cells[best]=0;
    }
  }
  search();
  return count;
}

function validMap(map) {
  assert.ok(Array.isArray(map) && between(map.length,7,19));
  const width=map[0].length;
  assert.ok(between(width,9,25) && map.every(row=>row.length===width && /^#[.#X*@]+#$/.test(row)));
  assert.ok(/^#+$/.test(map[0]) && /^#+$/.test(map.at(-1)));
  const cells=map.join('');
  assert.equal(cells.split('@').length,2);
  assert.ok(between(cells.split('X').length-1,1,5));
  const open = new Set([cells.indexOf('@')]);
  for (const p of open)
    for (const d of [1,-1,width,-width]) if (cells[p+d]!=='#') open.add(p+d);
  assert.equal(open.size, cells.replaceAll('#','').length, 'Unreachable maze cell');
}

export function checkArcade(pack) {
  const r=pack.options;
  const {kind,width,height}=r;
  const board=(x1,x2,y1,y2)=>between(width,x1,x2) && between(height,y1,y2);
  if (['blocks','snake','maze'].includes(kind)) {
    assert.ok(between(r.minimum,55,2000) && between(r.interval,r.minimum,2000));
    assert.ok(between(r.acceleration,0,80));
  }
  switch(kind) {
    case 'snake':
      assert.ok(board(10,26,8,20) && between(r.length,2,Math.floor(width/2)-1));
      break;
    case 'blocks':
      assert.ok(board(8,12,12,22) && Array.isArray(r.pieces) && between(r.pieces.length,2,9));
      for(const shape of r.pieces) {
        const rows=shape.split('/');
        assert.ok(rows.length<=2 && rows.every(s=>/^[+.@]{1,4}$/.test(s) && s.length===rows[0].length));
        assert.ok(shape.split('@').length===2 && between(shape.split('+').length-1,1,3));
      }
      break;
    case 'maze':
      assert.ok(between(r.lives,1,5) && between(r.shield,1,120));
      validMap(r.map);
      break;
    case 'mines':
      assert.ok(board(5,18,5,14) && between(r.mines,1,width*height-9));
      break;
    case 'merge':
      assert.ok(between(width,3,6) && between(r.initial,1,4) && between(r.rareChance,1,50));
      break;
    case 'blackjack':
      assert.ok(between(r.bank,10,10000) && between(r.bet,2,r.bank) && r.bet%2===0 && between(r.stand,15,19));
      break;
    case 'roulette':
      assert.ok(between(r.bank,10,10000) && between(r.bets.length,2,5) && r.bets[0]===1);
      assert.ok(r.bets.every((n,i)=>between(n,1,r.bank) && (!i || n>r.bets[i-1])));
      assert.ok(r.wheel.length===37 && new Set(r.wheel).size===37 && r.wheel.every(n=>between(n,0,36)));
      assert.ok(r.reds.length===18 && new Set(r.reds).size===18 && r.reds.every(n=>between(n,1,36)));
      break;
    case 'sudoku':
      assert.ok(Array.isArray(pack.levels) && between(pack.levels.length,1,64));
      assert.equal(r.answers.length,pack.levels.length);
      assert.equal(new Set(pack.levels).size,pack.levels.length);
      for(const [index,grid] of pack.levels.entries()) {
        const answer=r.answers[index];
        assert.ok(/^[0-9]{81}$/.test(grid) && grid.includes('0') && grid.replaceAll('0','').length>=17);
        assert.ok(/^[1-9]{81}$/.test(answer) && [...grid].every((d,i)=>d==='0' || d===answer[i]));
        assert.equal(solutions(answer),1,'Wrong answer for board '+(index+1));
        assert.equal(solutions(grid),1,'Expected a unique solution for board '+(index+1));
      }
      return pack.levels.length;
    default:
      throw new Error('Unsupported game kind: '+kind);
  }
  return 0;
}
