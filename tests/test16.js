// XSS: kwaadaardige waarden en kolomnamen door alle schermen
const H=require('./harness');const {sleep}=H;const fs=require('fs'),path=require('path');
const obs=(stap,ok,wat)=>console.log((ok===true?'PASS':ok===false?'FAIL':'NOTE')+' | '+stap+' | '+wat);
const X='<img src=x onerror=window.__x=1>';
const dir=path.join(__dirname,'fixtures','1_standaardformaat');
const evil=f=>{let t=fs.readFileSync(path.join(dir,f),'utf8');t=t.replace(/Cardiologie/g,X+'Cardio').replace(/noodtoegang/g,'<svg onload=window.__x=2>').replace(/Spoedopvang/g,'<script>window.__x=3</script>');return t};
const files=fs.readdirSync(dir).map(f=>({name:f,text:evil(f)}));
const evil2=[{name:X+'.csv',text:'"'+X+'";tijd\n'+X+';2026-10-01T10:00:00\n'}];
(async()=>{
const dom=H.setup(),w=dom.window,d=w.document,$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const waitFor=async(f,ms=8000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(f())return true}catch(_){}await sleep(50)}return false};
const txt=s=>($(s)||{}).textContent||'';const go=v=>{w.location.hash=v;w.dispatchEvent(new w.HashChangeEvent('hashchange'))};
const bad=()=>{const el=$$('img[src="x"],svg[onload],[onerror],[onload]').filter(e=>!/^(BODY|IFRAME)$/.test(e.tagName));const sc=$$('script').filter(s=>/__x/.test(s.textContent));return el.length+sc.length+(w.__x?100:0)};
await sleep(300);const orig=w.claude.use;w.claude.use=async n=>n==='sample'?null:orig(n);
click($('[data-act="demo"]'));await waitFor(()=>!$('#app').hidden&&$$('#sigBody tr.sig').length>0,15000);
go('poc');await sleep(50);w.__f=files;
await w.eval("trailOpen([],'oefen');pocLoad(window.__f)");await waitFor(()=>/Test met deze bestanden|eigen opbouw/.test(txt('#pocBox')),20000);
obs('Proef: controle',bad()===0,'treffers '+bad());
for(const l of ['fb','it','jij']){click($('[data-layer="'+l+'"]'));await sleep(30)}
if($('[data-pact="use"]')){if($('[data-breedadd]'))click($('[data-breedadd]'));await sleep(500);click($('[data-pact="use"]'));await waitFor(()=>w.eval("activeSource.type==='recept'"),20000);await sleep(800)}
for(const v of ['signalen','rapport','inrichting','bronnen','controles','team','abonnement','sleutel','veiligheid','poc']){go(v);await sleep(250);if(v==='signalen'){const r=$('#sigBody tr.sig');if(r){click(r);await sleep(100)}const t=$('[data-mode="medewerker"]')||$('[data-view-mode="medewerker"]');if(t){click(t);await sleep(100)}}obs('Scherm '+v,bad()===0,'treffers '+bad())}
go('assistent');await sleep(50);w.__g=evil2.concat(files);await w.eval("chooseSource(null,'X',window.__g)");await waitFor(()=>/Opbouw ter beoordeling/.test(txt('#reportBox')),15000);
obs('Bron koppelen: overzicht en voorvertoning',bad()===0,'treffers '+bad());
click($('#btnDemoAgent'));await sleep(200);await waitFor(()=>{if(!$('#askBox').hidden)click($('#askBox [data-a="0"]'));return w.eval('!asst.running')},30000);await sleep(300);
obs('Demo-assistent',bad()===0,'treffers '+bad());
click($('[data-rep="open"]'));await sleep(30);$('#repNote').value=X;$('#repNames').checked=true;$('#repCodes').checked=true;click($('[data-rep="make"]'));await waitFor(()=>/Controle:/.test(txt('#reportBox')),20000);
obs('Structuurmelding',bad()===0,'treffers '+bad());
obs('Kwaadaardige tekst zichtbaar als tekst',d.body.innerHTML.split('&lt;img src=x').length-1>0,'aantal: '+(d.body.innerHTML.split('&lt;img src=x').length-1));go('meldingen');await sleep(300);obs('Meldingen',bad()===0,'treffers '+bad());
obs('Geen scriptfouten',H.errors.filter(e=>!/Could not load img/.test(e)).length===0,H.errors.slice(0,3).join(' | '));
process.exit(0)})().catch(e=>{console.log('HARNESS FOUT',e);process.exit(1)});
