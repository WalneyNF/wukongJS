'use strict';
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const path = require('node:path');
const { Engine } = require('./wukong.js');
const p = spawn(process.execPath,[path.join(__dirname,'uci.js')],{stdio:['pipe','pipe','inherit']});
const rl = require('node:readline').createInterface({input:p.stdout});
const queue=[]; let wake;
rl.on('line',l=>{console.log(l);queue.push(l);if(wake)wake();});
function send(s){p.stdin.write(s+'\n');}
async function wait(re){
 const deadline=Date.now()+15000;
 while(Date.now()<deadline){
  while(queue.length){const l=queue.shift();if(re.test(l))return l;}
  await new Promise(r=>{const t=setTimeout(()=>{wake=null;r();},100);wake=()=>{clearTimeout(t);wake=null;r();};});
 }
 throw Error('Timeout: '+re);
}
(async()=>{
 send('uci');await wait(/^uciok$/);
 send('isready');await wait(/^readyok$/);
 const e=new Engine();e.setBoard(e.START_FEN);
 assert.equal(e.generateLegalMoves().length,20);
 e.loadMoves('e2e4');
 const legal=e.generateLegalMoves().map(x=>e.moveToString(x.move));
 send('position startpos moves e2e4');send('go depth 3');
 let best=await wait(/^bestmove /);assert(legal.includes(best.split(' ')[1]));
 send('go infinite');send('isready');await wait(/^readyok$/);send('stop');
 best=await wait(/^bestmove /);assert(legal.includes(best.split(' ')[1]));
 send('quit');console.log('PASS: handshake, legal move, infinite/stop');
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{p.kill();rl.close();});
