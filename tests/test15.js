const H=require('./harness');const {sleep}=H;const fs=require('fs'),path=require('path');
const obs=(stap,ok,wat)=>console.log((ok===true?'PASS':ok===false?'FAIL':'NOTE')+' | '+stap+' | '+wat);
const dir=path.join(__dirname,'fixtures','7_afwijkende_codes');const files=fs.readdirSync(dir).map(f=>({name:f,text:fs.readFileSync(path.join(dir,f),'utf8')}));
(async()=>{
const dom=H.setup(),w=dom.window,d=w.document,$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));const change=(el,v)=>{el.checked=v;el.dispatchEvent(new w.Event('change',{bubbles:true}))};
const waitFor=async(f,ms=8000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(f())return true}catch(_){}await sleep(50)}return false};
const txt=s=>($(s)||{}).textContent||'';const go=v=>{w.location.hash=v;w.dispatchEvent(new w.HashChangeEvent('hashchange'))};
await sleep(300);const orig=w.claude.use;w.claude.use=async n=>n==='sample'?null:orig(n);
click($('[data-act="demo"]'));await waitFor(()=>!$('#app').hidden&&$$('#sigBody tr.sig').length>0,15000);
go('assistent');await sleep(50);w.__files=files;await w.eval("chooseSource(null,'Set 7',window.__files)");await waitFor(()=>/Opbouw ter beoordeling/.test(txt('#reportBox')),15000);
obs('Insturen zichtbaar',/Er gaan geen gegevens mee/.test(txt('#reportBox')),'');
click($('#btnDemoAgent'));await sleep(200);await waitFor(()=>{if(!$('#askBox').hidden)click($('#askBox [data-a="0"]'));return w.eval('!asst.running&&!!asst.final')},30000);
obs('Gedrag in feed',/HARTCENTRUM → Cardiologie/.test(txt('#feed'))&&/BRKGL → noodtoegang/.test(txt('#feed')),(txt('#feed').match(/Test van de koppeling.{0,60}/)||[''])[0]);
click($('[data-rep="open"]'));await sleep(50);$('#repSys').value='HiX';$('#repNote').value='Export via rapportage';
click($('[data-rep="make"]'));await waitFor(()=>/Controle:/.test(txt('#reportBox')),20000);
obs('Geen lek',/geen enkele waarde uit je bestanden/.test(txt('#reportBox')),txt('#reportBox .ok-text, #reportBox .err'));
obs('Versturen pas na akkoord',$('[data-rep="send"]').disabled===true,'');
change($('#repOk1'),true);await sleep(20);change($('#repOk2'),true);await sleep(20);
obs('Knop actief na akkoord',$('[data-rep="send"]').disabled===false,'');
click($('[data-rep="send"]'));await waitFor(()=>/Verstuurd \(melding/.test(txt('#reportBox')),10000);
const st=H.store['meldingen/u_controleur'];obs('In back-end opgeslagen',!!st&&st.items.length===1,st?st.items[0].id+' · '+JSON.stringify(st.items[0]).length+' tekens':'');
const blob=JSON.stringify(st);obs('Geen patiëntcodes of inlognamen',!/[0-9a-f]{16}/.test(blob)&&!/JANSENA|M·|P·/.test(blob),(blob.match(/[0-9a-f]{16}/)||[''])[0]+' '+(blob.match(/.{40}[0-9a-f]{16}.{20}/)||[''])[0]);
// bewust lek in toelichting
const L=files.find(f=>/auditlog/.test(f.name)).text.split('\n')[3].split(';');
$('#repNote').value='Kijk naar patient '+L[2];click($('[data-rep="make"]'));await waitFor(()=>/Controle:/.test(txt('#reportBox'))&&w.eval('REP.leak&&REP.draft&&/Kijk naar/.test(REP.draft.toelichting||"")'),20000);
obs('Lek geblokkeerd',/Versturen is geblokkeerd/.test(txt('#reportBox')),txt('#reportBox .err').slice(0,120));
// eigenaar
await waitFor(()=>!$('#navMeld').hidden,5000);obs('Meldingen-menu voor eigenaar',!$('#navMeld').hidden,'');
go('meldingen');await waitFor(()=>/Melding|Nog geen/.test(txt('#meldBox')),5000);click($('[data-meld="0"]'));await waitFor(()=>/data-mstat/.test($('#meldBox').innerHTML),5000);
obs('Back-end lijst en detail',/HiX/.test(txt('#meldBox'))&&/waarschijnlijke_indeling/.test(txt('#meldBox')),txt('#meldBox tbody tr').replace(/\s+/g,' ').slice(0,140));
click($('[data-mstat="in behandeling"]'));await sleep(300);obs('Status bijwerken',H.store['meldingen/u_controleur'].items[0].status==='in behandeling','');
process.exit(0)})().catch(e=>{console.log('HARNESS FOUT',e);process.exit(1)});
