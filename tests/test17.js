// Maand op maand: koppeling hergebruiken, openstaande signalen meenemen, uitzondering, trend, kluisbestand
const H=require('./harness');const {sleep}=H;
const E=require('./engine');
const obs=(stap,ok,wat)=>console.log((ok===true?'PASS':ok===false?'FAIL':'NOTE')+' | '+stap+' | '+wat);
const S=E.genScenario('D');const csv=t=>[t.headers.join(';'),...t.rows.map(r=>r.join(';'))].join('\n');
const shift=(v,d)=>{const m=String(v).match(/^(\d{4}-\d{2}-\d{2})(.*)$/);if(!m)return v;const t=new Date(m[1]+'T00:00:00Z').getTime()+d*864e5;return new Date(t).toISOString().slice(0,10)+m[2]};
const month=(suffix,days)=>Object.entries(S).map(([n,t])=>({name:n.replace('.csv','_'+suffix+'.csv'),text:csv({headers:t.headers,rows:t.rows.map(r=>r.map((v,i)=>(n==='inzagelog.csv'&&i===0)||(n==='zorgcontacten.csv'&&(i===2||i===3))?shift(v,days):v))})}));
(async()=>{
const dom=H.setup(),w=dom.window,d=w.document,$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const submit=f=>f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
const waitFor=async(f,ms=8000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(f())return true}catch(_){}await sleep(50)}return false};
const txt=s=>($(s)||{}).textContent||'';const go=v=>{w.location.hash=v;w.dispatchEvent(new w.HashChangeEvent('hashchange'))};
await sleep(300);const orig=w.claude.use;w.claude.use=async n=>n==='sample'?null:orig(n);
click($('[data-act="demo"]'));await waitFor(()=>!$('#app').hidden&&$$('#sigBody tr.sig').length>0,15000);
await waitFor(()=>/Opslag/.test(txt('#vaultStatus'))&&!/verbinden/.test(txt('#vaultStatus')),12000);
// maand 1
go('assistent');await sleep(50);w.chooseSourceTest=w.eval('chooseSource');
await w.eval('chooseSource')(null,'Oktober',month('okt',0));await waitFor(()=>!$('#btnDemoAgent').disabled,15000);
click($('#btnDemoAgent'));for(let k=0;k<5;k++){await waitFor(()=>!$('#askBox').hidden||$('#approveForm'),20000);if(!$('#askBox').hidden){click($('#askBox [data-a="0"]'));await sleep(200)}else break}
$('#approveBy').value='Petra Beheer';submit($('#approveForm'));await waitFor(()=>w.eval('activeSource').type==='recept'&&w.eval('currentView')==='signalen'&&!w.eval('busy'),20000);await sleep(300);
const sig1=w.eval('signals.length');
// oordelen: twee signalen
const ids=w.eval('signals.filter(s=>s.patient).slice(0,3).map(s=>s.id)');
await w.eval(`(()=>{reviews['${ids[0]}']={v:'terecht',by:myId,at:Date.now()};reviews['${ids[1]}']={v:'onderzoek',n:'Navraag loopt bij leidinggevende',by:myId,at:Date.now()};})()`);
// uitzondering voor de medewerker van signaal 3
go('signalen');await sleep(50);w.eval(`openId='${ids[2]}';filter='alle';renderTable()`);await sleep(50);
obs('Formulier uitzondering zichtbaar',!!$('#ux-t-'+ids[2]),'');
$('#ux-n-'+ids[2]).value='kort';click($('[data-uitz-add="'+ids[2]+'"]'));obs('Reden verplicht',/vijf tekens/.test(txt('#ux-e-'+ids[2])),txt('#ux-e-'+ids[2]));
$('#ux-n-'+ids[2]).value='Gedetacheerd bij Geriatrie';$('#ux-r-'+ids[2]).value='alle';click($('[data-uitz-add="'+ids[2]+'"]'));await sleep(100);
const g3=w.eval(`signals.find(s=>s.id==='${ids[2]}').gebruiker`);const nU=w.eval(`signals.filter(s=>s.uitz).length`);
obs('Uitzondering toegepast',nU>0&&w.eval(`signals.filter(s=>s.gebruiker==='${g3}').every(s=>s.uitz)`),nU+' signalen uitgezonderd; chip: '+(($$('#chips .chip').find(c=>c.dataset.f==='uitz')||{}).textContent||'-'));
go('controles');await sleep(50);obs('Uitzondering in Instellingen',/Gedetacheerd bij Geriatrie/.test(txt('#uitzBox')),txt('#uitzBox').replace(/\s+/g,' ').slice(0,120));
w.eval('runChecks()');await waitFor(()=>!w.eval('busy'),15000);await sleep(200);
const open1=w.eval('Object.keys(archief).length');obs('Openstaande signalen bewaard',open1>0&&open1<sig1&&!w.eval(`'${ids[0]}' in archief`)&&w.eval(`'${ids[1]}' in archief`),open1+' in archief (in orde niet, nog uitzoeken wel)');
await w.eval('saveVault()');await sleep(300);
const stored=Object.keys(H.store).filter(k=>/kluis/.test(k));obs('Kluis opgeslagen (eventueel in delen)',stored.length>=1,stored.join(', ')+' · '+H.store[stored[0]].v+' / '+(H.store[stored[0]].delen||1)+' deel');
obs('Kluis bevat alleen versleutelde tekst',stored.every(k=>Object.keys(H.store[k]).every(f=>['v','alg','kdf','zip','wrap','iv','ct','delen','saved'].includes(f))),Object.keys(H.store[stored[0]]).join(','));
// nieuwe sessie
await w.eval('logout()');await sleep(200);click($('[data-act="demo"]'));await waitFor(()=>!$('#app').hidden,15000);
await waitFor(()=>/Opslag open/.test(txt('#vaultStatus')),15000);
obs('Na opnieuw inloggen: kluis open',/Opslag open/.test(txt('#vaultStatus'))&&w.eval('recepten.length')>=1&&w.eval('uitz.length')===1,txt('#vaultStatus'));
// maand 2
go('assistent');await sleep(50);await w.eval('chooseSource')(null,'November',month('nov',31));await waitFor(()=>!$('#btnLib').disabled,15000);await sleep(200);
obs('Bekende opbouw herkend',/Zelfde opbouw als een eerdere maand/.test(txt('#feed')),txt('#agentState'));
click($('#btnLib'));await waitFor(()=>$('#approveForm')||/bestaande koppeling/i.test(txt('#agentState')),15000);await sleep(300);
obs('Koppeling van vorige maand werkt op nieuwe bestandsnamen',/Gekoppeld zonder AI/.test(txt('#agentState')),txt('#feed').replace(/\s+/g,' ').slice(0,200));
if($('#approveForm')){$('#approveBy').value='Petra Beheer';submit($('#approveForm'))}else{await w.eval('approveRecipe(asst.final.rc,"Petra Beheer")')}
await waitFor(()=>w.eval('activeSource').naam&&w.eval('stats.from')>Date.UTC(2026,9,25),20000);await sleep(300);
const vorig=w.eval('signals.filter(s=>s.vorig).length');
obs('Openstaande signalen uit oktober meegenomen',vorig>0&&w.eval(`signals.some(s=>s.vorig&&s.id==='${ids[1]}')`),vorig+' uit eerdere maanden · totaal '+w.eval('signals.length'));
obs('Uitzondering geldt ook in november',w.eval(`signals.filter(s=>!s.vorig&&s.gebruiker==='${g3}').every(s=>s.uitz)`),'');
go('signalen');await sleep(50);w.eval("filter='vorig';renderChips();renderTable()");await sleep(50);
obs('Filter Uit eerdere maanden',$$('#sigBody tr.sig').length===Math.min(600,vorig-w.eval('signals.filter(s=>s.vorig&&s.uitz).length'))&&/uit oktober 2026/.test(txt('#sigBody')),$$('#sigBody tr.sig').length+' rijen');
go('rapport');await sleep(50);w.eval('renderReport()');
obs('Trend per afdeling over twee maanden',/oktober 2026/.test(txt('#trendBox'))&&/november 2026/.test(txt('#trendBox')),txt('#trendBox').replace(/\s+/g,' ').slice(0,160));
// rapport per kwartaal
let saved=null;w.claude.use=async n=>n==='downloads'?{save:async o=>{saved=o;return{status:'saved'}}}:n==='sample'?null:orig(n);
const rd=b=>new Promise(r=>{const f=new w.FileReader();f.onload=()=>r(f.result);f.readAsText(b)});
const opts=$$('#repPeriod option').map(o=>o.value+'='+o.textContent);obs('Kwartaal als periode te kiezen',opts.some(o=>/^2026-Q4=Kwartaal 4 2026 \(oktober 2026, november 2026/.test(o)),opts.join(' | '));
$('#repPeriod').value='2026-Q4';click($('#btnRepHtml'));await waitFor(()=>saved,5000);const html=saved?await rd(saved.data):'';
const ids2=w.eval('[...new Set(signals.map(s=>s.gebruiker).concat(signals.map(s=>s.patient)).filter(x=>x&&x.length>3))]');
obs('Kwartaalrapport met maanden',saved&&/\.html$/.test(saved.filename)&&/<h2>Per maand<\/h2>/.test(html)&&/oktober 2026/.test(html)&&/november 2026/.test(html)&&/Uitzonderingen in deze periode/.test(html),saved?saved.filename+' · '+html.length+' tekens':'-');
obs('Geen inlognamen of patiëntnummers in het rapport',ids2.every(x=>!html.includes('>'+x+'<')&&!html.includes(' '+x+' ')),ids2.length+' waarden gecontroleerd');
saved=null;click($('#btnRepCsv'));await waitFor(()=>saved,5000);const csvT=saved?await rd(saved.data):'';const csvB=saved?await new Promise(r=>{const f=new w.FileReader();f.onload=()=>r(new Uint8Array(f.result));f.readAsArrayBuffer(saved.data)}):[];obs('CSV voor Excel',saved&&/\.csv$/.test(saved.filename)&&csvB[0]===0xEF&&csvB[1]===0xBB&&/;vastlegging/.test(csvT),saved?saved.filename:'-');
// kluisbestand
saved=null;
go('sleutel');await sleep(50);click($('#btnVaultSave'));await waitFor(()=>saved,5000);
const file=saved?JSON.parse(typeof saved.data==='string'?saved.data:await rd(saved.data)):null;obs('Kluisbestand aangeboden',!!file&&file.soort==='accessguard-kluis'&&file.delen===1&&!/Geriatrie|Navraag/.test(JSON.stringify(file)),saved?saved.filename+' · '+JSON.stringify(file).length+' tekens, versleuteld':'-');
await w.eval('logout()');await sleep(200);for(const k of Object.keys(H.store))delete H.store[k];
click($('[data-act="demo"]'));await waitFor(()=>!$('#app').hidden,15000);await sleep(500);
const f=new w.File([JSON.stringify(file)],'kluis.json',{type:'application/json'});f.text=async()=>JSON.stringify(file);
await w.eval('vaultImport')(f);
obs('Kluisbestand teruggezet zonder online opslag',/Kluisbestand geopend/.test(txt('#vaultFileMsg'))&&w.eval('uitz.length')===1&&w.eval('recepten.length')>=1,txt('#vaultFileMsg'));
const bad=Object.assign({},file,{ct:'AAAA'+file.ct.slice(4)});const f2=new w.File(['x'],'k.json');f2.text=async()=>JSON.stringify(bad);await w.eval('vaultImport')(f2);
obs('Beschadigd bestand geweigerd',/past niet/.test(txt('#vaultFileMsg')),txt('#vaultFileMsg'));
obs('Console',H.errors.length===0,H.errors.slice(0,3).join(' | ')||'geen fouten');
process.exit(0)})().catch(e=>{console.log('HARNESS FOUT',e);process.exit(1)});
