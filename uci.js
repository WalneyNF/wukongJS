// Wukong JS - original engine by Code Monkey King.
// WMK: UCI transport using a separate worker, Node.js 18+.
'use strict';
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads');
const { Engine } = require('./wukong.js');
const legal = e => e.generateLegalMoves().map(x => e.moveToString(x.move));
function setup(e, args) {
  const split = args.indexOf('moves');
  const base = split < 0 ? args : args.slice(0, split);
  if (base[0] === 'startpos' && base.length === 1) e.setBoard(e.START_FEN);
  else if (base[0] === 'fen' && base.length === 7) e.setBoard(base.slice(1).join(' '));
  else throw Error('Invalid position');
  for (const m of split < 0 ? [] : args.slice(split + 1)) {
    if (!legal(e).includes(m)) throw Error('Illegal move: ' + m);
    e.loadMoves(m);
  }
}
if (!isMainThread) {
  console.log = (...a) => parentPort.postMessage(a.join(' '));
  const e = new Engine();
  e.setHashSize(workerData.hash);
  setup(e, workerData.position);
  e.resetTimeControl();
  if (workerData.ms !== null) {
    const t = e.getTimeControl();
    t.timeSet = 1; t.time = workerData.ms; t.stopTime = Date.now() + t.time;
    e.setTimeControl(t);
  }
  e.search(workerData.depth);
} else {
  const readline = require('node:readline');
  const out = s => process.stdout.write(s + '\n');
  // Keep internal diagnostic output out of protocol stdout.
  console.log = (...a) => process.stderr.write(a.join(' ') + '\n');
  const e = new Engine();
  let position = ['startpos'], hash = 16, active = null;
  setup(e, position);
  function finish(job, emit) {
    if (active !== job) return;
    active = null;
    if (emit) out('bestmove ' + job.best);
    job.worker.terminate().catch(() => {});
  }
  function stop(emit = true) { if (active) finish(active, emit); }
  function go(args) {
    stop();
    const moves = legal(e);
    if (!moves.length) { out('bestmove 0000'); return; }
    const opts = {};
    const numeric = new Set(['depth','movetime','wtime','btime','winc','binc','movestogo']);
    for (let i=0; i<args.length; i++) {
      if (numeric.has(args[i])) {
        const key=args[i], n=Number(args[++i]);
        if (!Number.isFinite(n) || n<0) throw Error('Invalid go parameter: '+key);
        opts[key]=Math.floor(n);
      } else if (args[i] === 'infinite') opts.infinite=true;
      else throw Error('Unsupported go parameter: '+args[i]);
    }
    const white=e.getSide()===e.COLOR.WHITE;
    const remaining=opts[white?'wtime':'btime'];
    const inc=opts[white?'winc':'binc'] || 0;
    let ms=null;
    if (opts.movetime !== undefined) ms=Math.max(1,opts.movetime-20);
    else if (remaining !== undefined) ms=Math.max(1, Math.min(remaining-50,Math.floor((remaining-50)/Math.max(1,opts.movestogo||30)+inc)));
    else if (!opts.infinite && opts.depth===undefined) ms=1000;
    const depth=Math.max(1,Math.min(64,opts.depth===undefined?64:opts.depth));
    const worker=new Worker(__filename,{workerData:{position,hash,ms,depth}});
    const job={worker,best:moves[0],moves,infinite:!!opts.infinite};
    active=job;
    worker.on('message',line=>{
      if(active!==job)return;
      if(line.startsWith('info score ')){
        const pv=line.match(/\bpv\s+(\S+)/);
        if(pv && moves.includes(pv[1])) job.best=pv[1];
        out(line.trim());
      } else if(line.startsWith('bestmove ')){
        const m=line.split(/\s+/)[1];
        if(moves.includes(m))job.best=m;
        if(!job.infinite)finish(job,true);
      }
    });
    worker.on('error',err=>{if(active===job){out('info string '+err.message.replace(/[\r\n]/g,' '));finish(job,true);}});
    worker.on('exit',()=>{if(active===job&&!job.infinite)finish(job,true);});
  }
  const rl=readline.createInterface({input:process.stdin,terminal:false});
  rl.on('line',line=>{
    const [cmd,...args]=line.trim().split(/\s+/);
    try{
      switch(cmd){
        case 'uci': out('id name WukongJS '+e.VERSION+' WMK UCI');out('id author Code Monkey King; UCI transport WMK');out('option name Hash type spin default 16 min 4 max 128');out('uciok');break;
        case 'isready':out('readyok');break;
        case 'ucinewgame':stop(false);position=['startpos'];setup(e,position);break;
        case 'position':stop(false);try{setup(e,args);position=args;}catch(err){setup(e,position);throw err;}break;
        case 'setoption':if(args[0]==='name'&&args[1]==='Hash'&&args[2]==='value'){const n=Number(args[3]);if(!Number.isInteger(n)||n<4||n>128)throw Error('Hash must be 4..128');hash=n;}break;
        case 'go':go(args);break;
        case 'stop':stop();break;
        case 'quit':stop(false);rl.close();process.exit(0);break;
        case 'perft':if(!active)e.perft(Math.max(1,Math.min(5,Number(args[0])||1)));break;
      }
    }catch(err){out('info string '+err.message.replace(/[\r\n]/g,' '));if(cmd==='go'){const m=legal(e);out('bestmove '+(m[0]||'0000'));}}
  });
  rl.on('close',()=>stop(false));
}
