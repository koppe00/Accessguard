// Draait alle tests. Exitcode 1 bij een fout.
const {spawnSync}=require('child_process'),fs=require('fs'),path=require('path');
const files=fs.readdirSync(__dirname).filter(f=>/^test\d+\.js$/.test(f)).sort((a,b)=>parseInt(a.slice(4))-parseInt(b.slice(4)));
let pass=0,bad=[];
for(const f of files){const r=spawnSync(process.execPath,[path.join(__dirname,f)],{encoding:'utf8',timeout:600000});const out=(r.stdout||'')+(r.stderr||'');
  const p=(out.match(/^PASS/mg)||[]).length,fl=out.split('\n').filter(l=>/^FAIL|HARNESS FOUT/.test(l));pass+=p;
  console.log(f.padEnd(10)+String(p).padStart(4)+' geslaagd'+(fl.length?'  '+fl.length+' FOUT':''));fl.forEach(l=>console.log('   '+l.slice(0,200)));
  if(fl.length||r.status!==0||p===0)bad.push(f)}
console.log('\nTotaal '+pass+' geslaagd'+(bad.length?', fouten in: '+bad.join(', '):', geen fouten'));process.exit(bad.length?1:0);
