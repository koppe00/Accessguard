const H=require('./harness');const {sleep}=H;
const obs=(stap,ok,wat)=>console.log((ok===true?'PASS':ok===false?'FAIL':'NOTE')+' | '+stap+' | '+wat);
(async()=>{
const dom=H.setup(),w=dom.window,d=w.document,$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const change=(el,v)=>{if(el.type==='checkbox')el.checked=v;else el.value=v;el.dispatchEvent(new w.Event('change',{bubbles:true}))};
const input=(el,v)=>{el.value=v;el.dispatchEvent(new w.Event('input',{bubbles:true}))};
const submit=f=>f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
const waitFor=async(f,ms=8000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(f())return true}catch(_){}await sleep(50)}return false};
const go=v=>{w.location.hash=v;w.dispatchEvent(new w.HashChangeEvent('hashchange'))};
const txt=s=>($(s)||{}).textContent||'';
await sleep(300);click($('[data-act="demo"]'));await waitFor(()=>$$('#sigBody tr.sig').length>0,15000);await waitFor(()=>/leeg|ontgrendeld/.test(txt('#vaultTop')));
obs('Tegels',null,$$('#tiles .tile').map(t=>t.textContent.replace(/\s+/g,' ').trim()).join(' | '));
const row0=$$('#sigBody tr.sig')[0];
obs('Medewerker gepseudonimiseerd',/M·[0-9a-f]{6}/.test(row0.cells[3].textContent),row0.cells[3].textContent.trim());
// verplichte toelichting
const id=row0.dataset.id;change($('#o-'+id),'onterecht');await sleep(30);
obs('Toelichting verplicht',!(w.eval('reviews')[id]&&w.eval('reviews')[id].v)&&$('#o-'+id).value==='onterecht'&&/verplicht/.test(txt('#sigBody tr.detail'))&&$$('[data-commit="'+id+'"]').every(b=>b.disabled),'Keuze blijft staan, nog niet vastgelegd, knoppen uit tot er een toelichting is');
input(d.querySelector('textarea[data-note="'+id+'"]'),'Geen zorgrelatie, navraag gedaan bij leidinggevende.');change($('#o-'+id),'onterecht');await sleep(30);
const rv=w.eval('reviews')[id];obs('Beoordelaar vastgelegd',rv.by==='u_controleur'&&!!rv.at,JSON.stringify({v:rv.v,by:rv.by,at:!!rv.at}));
obs('Vervolgblok',!!d.getElementById('f-fg-'+id),'Vervolgvelden zichtbaar in detail');
change(d.getElementById('f-af-'+id),true);await sleep(20);
obs('Afsluiten geblokkeerd',!w.eval('reviews')[id].f||!w.eval('reviews')[id].f.af,txt('#ferr-'+id));
change(d.getElementById('f-fg-'+id),true);change(d.getElementById('f-dl-'+id),'geen');
input(d.getElementById('f-mt-'+id),'Gesprek met medewerker');change(d.getElementById('f-mt-'+id),'Gesprek met medewerker');
change(d.getElementById('f-af-'+id),true);await sleep(20);
obs('Afsluiten na FG en datalekafweging',w.eval('reviews')[id].f.af===true,JSON.stringify(w.eval('reviews')[id].f));
// per medewerker + bulk
click($('#modeEmp'));await sleep(30);
obs('Weergave per medewerker',/Signalen/.test(txt('#sigHead')),$$('#sigBody tr.sig').length+' medewerkers; eerste: '+$$('#sigBody tr.sig')[0].textContent.replace(/\s+/g,' ').slice(0,160));
const multi=$$('#sigBody tr.sig').find(r=>/([2-9]|\d\d) signalen/.test(r.cells[1].textContent)&&/nog bekijken/.test(r.cells[6].textContent));
click(multi.cells[1]);await sleep(30);
obs('Dossier medewerker',!$('#bulkBar').hidden,txt('#bulkCount')+' · chip: '+txt('#chips [data-clear-emp]'));
change($('#bulkV'),'onderzoek');submit($('#bulkBar'));obs('Groepsoordeel zonder motivatie',/motivatie/.test(txt('#bulkErr')),txt('#bulkErr'));
$('#bulkN').value='Werklijst afdeling, verklaarbaar';submit($('#bulkBar'));obs('Groepsoordeel zonder bevestiging',/doorgenomen/.test(txt('#bulkErr')),txt('#bulkErr'));
change($('#bulkChk'),true);submit($('#bulkBar'));await sleep(30);
obs('Groepsoordeel',/zijn bekeken/.test(txt('#bulkCount')),txt('#bulkCount'));
click($('#chips [data-clear-emp]'));click($('#modeSig'));
// instellingen
go('controles');$('#pVenster').value='14';change($('#r-R5b'),false);click($('#btnRun'));await sleep(1500);
const lg=w.eval('logbook').filter(x=>x.a==='Instellingen gewijzigd').pop();
obs('Instellingen gelogd',!!lg&&/30 → 14/.test(lg.d)&&/R5b/.test(lg.d),lg&&lg.d);
obs('Waarschuwing in Signalen',!$('#devBanner').hidden,txt('#devBanner'));
go('rapport');await sleep(30);
const rp=txt('#reportCard');obs('Rapport reikwijdte',/Uitgezette regels.*R5b/.test(rp)&&/Afwijkende instellingen.*14/.test(rp),'bevat uitgezette controle en afwijkend venster');
obs('Rapport onderdelen',/Afhandeling/.test(rp)&&/Wie heeft beoordeeld/.test(rp)&&/Nog te bekijken/.test(rp),(rp.match(/Wie heeft beoordeeld.{0,40}/)||[''])[0]);
click($('#btnCopyCsv'));await sleep(20);const csv=H.clip.pop();
obs('CSV zonder accountcodes',!/;"u1\d{3}"/.test(csv)&&/M·/.test(csv),'kolommen: '+csv.split('\n')[0]);
go('controles');$('#pVenster').value='30';change($('#r-R5b'),true);click($('#btnRun'));await sleep(1500);
obs('Banner weg bij standaard',$('#devBanner').hidden,'');
// periode in id
const s1=w.eval('signals').find(s=>s.rule==='R1');obs('Signaal per maand',null,'Groepering per controle, medewerker, patiënt en kalendermaand ('+new Date(s1.last).toISOString().slice(0,7)+')');
// recept: functiescheiding
go('assistent');click($('.scnbtn[data-scn="A"]'));await waitFor(()=>!$('#btnLib').disabled);click($('#btnLib'));await waitFor(()=>$('#approveForm'),15000);
$('#approveBy').value='';submit($('#approveForm'));obs('Aftekenen zonder naam',/naam/i.test(txt('#approveErr')),txt('#approveErr'));
$('#approveBy').value='Peter Beheer';submit($('#approveForm'));await waitFor(()=>w.location.hash==='#signalen'&&w.eval('activeSource').type==='recept',15000);
obs('Afgetekend',w.eval('activeSource').door==='Peter Beheer',JSON.stringify({naam:w.eval('activeSource').naam,door:w.eval('activeSource').door}));
obs('Geen waarschuwing functiescheiding (klein team)',!/wee paar ogen/.test(txt('#devBanner')),'');
const tp=w.eval('signals').filter(s=>s.rule==='R0');click($('#modeEmp'));await sleep(30);
const r0row=$$('#sigBody tr.sig').filter(r=>/niet in personeelslijst/.test(r.cells[3].textContent));
obs('Testaccount als één dossier',r0row.length===1,tp.length+' R0-signalen → '+r0row.length+' dossierregel: '+(r0row[0]?r0row[0].cells[1].textContent.replace(/\s+/g,' '):''));
click($('#modeSig'));
// beoordeel 1 en check rapport sameHand
const one=$$('#sigBody tr.sig')[0].dataset.id;change($('#o-'+one),'terecht');go('rapport');await sleep(30);
obs('Rapport functiescheiding',/dezelfde persoon heeft de koppeling goedgekeurd/.test(txt('#reportCard')),(txt('#reportCard').match(/Recept afgetekend door[^U]*/)||[''])[0]);
// agent B lek
go('assistent');click($('.scnbtn[data-scn="B"]'));await waitFor(()=>!$('#btnAgent').disabled);
H.setScripted(async(prompt,opts)=>{const T=Object.fromEntries(opts.tools.map(t=>[t.name,t]));
  const rc={naam:'Rapportagedatabase',sector:'ziekenhuis',inzagelog:{tabel:'ACCESS_LOG.csv',tijdstip:'ACCESS_INSTANT',tijdformaat:'iso',gebruiker:'USER_ID',patient:'PAT_ID',actie:'METRIC_NAME',inzage_acties:['Chart Review','Note Viewed','Order Entry','Report Printed'],btg_acties:['Break-the-Glass Access'],negeer_acties:['Background Prefetch'],reden:'ACCESS_REASON',uitsluiten_accounts:[]},medewerkers:{tabel:'EMPLOYEES.csv',koppelsleutel:'USER_ID',koppel_fallback:'geen',naam:'EMP_NAME',afdeling:'DEPARTMENT',functie:'JOB_TITLE',uit_dienst:'TERMINATION_DATE',uit_dienst_formaat:'jjjj-mm-dd'},relaties:{tabel:'ENCOUNTERS.csv',patient:'PAT_ID',afdeling:'ENC_DEPT',datum:'CONTACT_DATE',datum_tot:'DISCHARGE_DATE',datumformaat:'jjjj-mm-dd',lege_einddatum:'zelfde_dag'},afdeling_mapping:{'CARDIOLOGY CLINIC':'Cardiology','INTERNAL MED WARD':'Internal Medicine','SURGERY WARD':'General Surgery','PULM CLINIC':'Pulmonology','GERIATRICS UNIT':'Geriatrics','EMERGENCY':'Emergency Department'},breed_afdelingen:['Emergency Department','Radiology','Pharmacy']};
  await T.dry_run.execute({recept:rc},{signal:new AbortController().signal});rc.inzagelog.uitsluiten_accounts=['E00001'];
  await T.submit_recipe.execute({recept:rc,toelichting:'ok'});return{text:'Klaar.'}});
click($('#btnAgent'));await waitFor(()=>/Controle op persoonsgegevens/.test(txt('#feed')),20000);
obs('Lekcontrole zonder vals alarm',/persoonsgegevens: in orde/.test(txt('#feed')),($$('#feed li').pop()||{}).textContent);
go('veiligheid');await sleep(400);
obs('Zelftests (slotbout hoort hier let op: geen CSP in deze omgeving)',$$('#checks li').filter(l=>/let op/.test(l.textContent)&&!/Slotbout/.test(l.textContent)).length===0,$$('#checks .res').map(x=>x.textContent).join(','));
obs('Console',H.errors.length===0,H.errors.slice(0,4).join(' || ')||'geen fouten');
process.exit(0);
})().catch(e=>{console.log('HARNESS FOUT',e&&e.stack||e);process.exit(1)});
