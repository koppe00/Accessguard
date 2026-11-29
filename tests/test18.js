// Herstelcode en vastlegging van oordelen
const H=require('./harness');const {sleep}=H;
const obs=(stap,ok,wat)=>console.log((ok===true?'PASS':ok===false?'FAIL':'NOTE')+' | '+stap+' | '+wat);
(async()=>{
const dom=H.setup(),w=dom.window,d=w.document,$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const waitFor=async(f,ms=8000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(f())return true}catch(_){}await sleep(50)}return false};
const txt=s=>($(s)||{}).textContent||'';const go=v=>{w.location.hash=v;w.dispatchEvent(new w.HashChangeEvent('hashchange'))};
const change=(el,v)=>{el.value=v;el.dispatchEvent(new w.Event('change',{bubbles:true}))};const input=(el,v)=>{el.value=v;el.dispatchEvent(new w.Event('input',{bubbles:true}))};
await sleep(300);click($('[data-act="demo"]'));await waitFor(()=>!$('#app').hidden&&$$('#sigBody tr.sig').length>0,15000);
await waitFor(()=>/Opslag/.test(txt('#vaultStatus'))&&!/verbinden/.test(txt('#vaultStatus')),12000);
// vastlegging
go('signalen');await sleep(50);const tr=$('#sigBody tr.sig');const id=tr.dataset.id;click(tr);await sleep(50);
input($('#n-'+id),'Navraag gedaan bij de leidinggevende');input($('#n-'+id),'Navraag gedaan bij de leidinggevende, telefonisch consult');
change($('#o-'+id),'onderzoek');await sleep(50);
w.eval(`openId='${id}';renderTable()`);await sleep(30);
const fg=$('#f-fg-'+id);fg.checked=true;fg.dispatchEvent(new w.Event('change',{bubbles:true}));await sleep(30);
const h=w.eval(`reviews['${id}'].h`);
obs('Vastlegging per wijziging',h.length===3&&h.map(x=>x.a).join(',')==='toelichting,oordeel,afhandeling'&&h.every(x=>x.by&&x.at),h.map(x=>x.a+':'+x.w).join(' | '));
w.eval(`openId='${id}';renderTable()`);await sleep(30);
obs('Vastlegging zichtbaar bij het signaal',/Vastlegging/.test(txt('#sigBody tr.detail'))&&/Sanne Controleur/.test(txt('#sigBody tr.detail'))&&/gemeld bij de FG: ja/.test(txt('#sigBody tr.detail')),txt('#sigBody tr.detail').match(/Vastlegging.{0,160}/)[0]);
const csv=w.eval('signalsCsv()');obs('Vastlegging in export voor Excel',/;vastlegging/.test(csv.split('\n')[0])&&/Oordeel Nog uitzoeken/.test(csv),'');
go('rapport');await sleep(30);obs('Vastlegging in rapport',/wijzigingen vastgelegd, elk met wie en wanneer/.test(txt('#reportCard')),'');
// herstelcode maken
go('sleutel');await sleep(50);obs('Uitleg herstelcode',/Herstelcode maken/.test(txt('#herstelBox')),'');
click($('#btnHerstelMaak'));await waitFor(()=>$('#herstelCode'),8000);const code=txt('#herstelCode');
obs('Herstelcode getoond',/^[0-9A-Z]{5}(-[0-9A-Z]{5}){4}$/.test(code),code.slice(0,6)+'…');
click($('#btnHerstelOk'));await sleep(50);obs('Code daarna niet meer zichtbaar',!$('#herstelCode')&&/kenmerk/.test(txt('#herstelBox')),txt('#herstelBox').slice(0,90));
await w.eval('saveVault()');await sleep(200);const k=Object.keys(H.store).find(x=>/kluis$/.test(x));const rec=H.store[k];
obs('Sleutel twee keer ingepakt, code niet leesbaar',rec.v===3&&rec.wrap&&rec.wrap.p&&rec.wrap.r&&!JSON.stringify(H.store).includes(code)&&!JSON.stringify(H.store).includes(code.replace(/-/g,'')),Object.keys(rec.wrap).join('+'));
// vergrendelen en herstellen op het slotscherm
const fp0=w.eval('fp');await w.eval("lock('Test.')");await sleep(50);
obs('Slotscherm biedt herstel',!$('#lockHerstel').hidden,'');
$('#hsLCode').value='AAAAA-BBBBB-CCCCC-DDDDD-EEEEE';$('#hsLPass').value='nieuwe wachtwoordzin 2026';click($('[data-herstel-use="hsL"]'));await waitFor(()=>txt('#hsLErr'),8000);
obs('Verkeerde code geweigerd',/past niet/.test(txt('#hsLErr')),txt('#hsLErr'));
$('#hsLCode').value=code.toLowerCase().replace(/-/g,' ');click($('[data-herstel-use="hsL"]'));await waitFor(()=>$('#lockScreen').hidden,15000);
obs('Hersteld met code en nieuwe wachtwoordzin',$('#lockScreen').hidden&&w.eval('fp')!==fp0&&w.eval(`reviews['${id}']&&reviews['${id}'].v`)==='onderzoek',txt('#vaultStatus')+' · controlecode '+fp0+' → '+w.eval('fp'));
await w.eval('saveVault()');await sleep(200);
// nieuwe sessie met de oude (demo)wachtwoordzin: kluis dicht, herstel in Sleutel en opslag
await w.eval('logout()');await sleep(200);click($('[data-act="demo"]'));await waitFor(()=>!$('#app').hidden,15000);await waitFor(()=>/dicht/.test(txt('#vaultStatus')),12000);
obs('Oude wachtwoordzin past niet meer',/dicht/.test(txt('#vaultStatus')),txt('#vaultStatus'));
go('sleutel');await sleep(50);obs('Herstelformulier in Sleutel en opslag',!!$('#hsKCode'),'');
$('#hsKCode').value=code;$('#hsKPass').value='derde wachtwoordzin hier';click($('[data-herstel-use="hsK"]'));await waitFor(()=>/hersteld/i.test(txt('#vaultStatus')),15000);
obs('Opnieuw hersteld',/hersteld/i.test(txt('#vaultStatus'))&&w.eval(`reviews['${id}'].h.length`)>=3,txt('#vaultStatus'));
obs('Logboek bevat herstel',w.eval("logbook.some(x=>x.a==='Kluis hersteld met herstelcode')"),'');
obs('Console',H.errors.length===0,H.errors.slice(0,3).join(' | ')||'geen fouten');
process.exit(0)})().catch(e=>{console.log('HARNESS FOUT',e);process.exit(1)});
