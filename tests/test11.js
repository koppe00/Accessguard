const H=require('./harness');const {sleep}=H;
const obs=(stap,ok,wat)=>console.log((ok===true?'PASS':ok===false?'FAIL':'NOTE')+' | '+stap+' | '+wat);
(async()=>{
const dom=H.setup(),w=dom.window,d=w.document,$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const waitFor=async(f,ms=8000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(f())return true}catch(_){}await sleep(50)}return false};
const txt=s=>($(s)||{}).textContent||'';const go=v=>{w.location.hash=v;w.dispatchEvent(new w.HashChangeEvent('hashchange'))};
await sleep(300);click($('[data-act="demo"]'));await waitFor(()=>!$('#app').hidden&&$$('#sigBody tr.sig').length>0,15000);
go('poc');await sleep(50);
obs('Woorden',/Open bestanden van deze computer/.test(txt('#pocBox'))&&/niets geüpload/.test(txt('#pocBox')),'');
obs('Nog geen spoor',!$('#pocBox .trail'),'');
// eigen bestand openen via File
const f=new w.File(['tijdstip;gebruiker;patient;actie\n2026-10-01T10:00:00;A;123;inzage\n'],'inzagelog_hix.csv',{type:'text/csv',lastModified:Date.UTC(2026,9,30)});
f.text=()=>Promise.resolve('tijdstip;gebruiker;patient;actie\n2026-10-01T10:00:00;A;123;inzage\n');const inp=$('#pocFiles');Object.defineProperty(inp,'files',{value:[f]});inp.dispatchEvent(new w.Event('change',{bubbles:true}));
await waitFor(()=>$('#pocBox .trail')&&!/controleren…/i.test(txt('#pocBox .busy')),15000);await sleep(200);
obs('Spoor zichtbaar',!!$('#pocBox .trail'),txt('#pocBox .trail').replace(/\s+/g,' ').slice(0,400));
obs('Bestandsnaam en grootte',/inzagelog_hix\.csv · \d+ B/.test(txt('#pocBox .trail')),'');
obs('Nul verbindingen',txt('#pocBox .trailNet')==='0','');
obs('Logboek',w.eval('logbook').some(x=>/Bestanden geopend op deze computer/.test(x.a)),'');
process.exit(0)})().catch(e=>{console.log('HARNESS FOUT',e);process.exit(1)});
