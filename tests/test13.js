const H=require('./harness');const {sleep}=H;
const obs=(stap,ok,wat)=>console.log((ok===true?'PASS':ok===false?'FAIL':'NOTE')+' | '+stap+' | '+wat);
(async()=>{
const dom=H.setup(),w=dom.window,d=w.document,$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const submit=f=>f.dispatchEvent(new w.Event('submit',{bubbles:true,cancelable:true}));
const waitFor=async(f,ms=8000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(f())return true}catch(_){}await sleep(50)}return false};
const txt=s=>($(s)||{}).textContent||'';const go=v=>{w.location.hash=v;w.dispatchEvent(new w.HashChangeEvent('hashchange'))};
await sleep(300);const orig=w.claude.use;w.claude.use=async n=>n==='sample'?null:orig(n);
click($('[data-act="demo"]'));await waitFor(()=>!$('#app').hidden&&$$('#sigBody tr.sig').length>0,15000);
go('assistent');await sleep(50);click($('.scnbtn[data-scn="B"]'));await waitFor(()=>!$('#btnDemoAgent').disabled,15000);
obs('Knop automatisch koppelen zichtbaar, AI-knop verborgen',!$('#btnDemoAgent').hidden&&$('#btnAgent').hidden,txt('#agentState'));
click($('#btnDemoAgent'));await waitFor(()=>!$('#askBox').hidden,20000);
obs('Vraag aan functioneel beheer',/Emergency Department/.test(txt('#askBox')),txt('#askBox').slice(0,120));
click($('#askBox [data-a="0"]'));await waitFor(()=>$('#approveForm'),20000);
obs('Feed',/Automatisch koppelen gestart/.test(txt('#feed'))&&/Afdelingsnamen vertaald/.test(txt('#feed')),txt('#feed').replace(/\s+/g,' ').slice(0,300));
obs('Groen na antwoord',/5 van de 5/.test(txt('#feed')),(txt('#feed').match(/Opnieuw getest[^·]*/)||[''])[0]);
obs('Niets naar een AI',!/Beschrijving/.test(txt('#seen')),'');
$('#approveBy').value='Petra Beheer';submit($('#approveForm'));await waitFor(()=>w.eval('activeSource').type==='recept',20000);
obs('In gebruik',w.eval('activeSource').type==='recept',w.eval('activeSource').naam+' · '+w.eval('signals').length+' signalen');
// proefperiode-route met B
go('poc');await sleep(50);await w.eval("trailOpen([],'oefen');pocLoad(null,'B')");await waitFor(()=>$('#pocBox [data-pact="koppel"]'),20000);
click($('#pocBox [data-pact="koppel"]'));await waitFor(()=>!$('#askBox').hidden||$('#approveForm'),25000);
if(!$('#askBox').hidden)click($('#askBox [data-a="0"]'));await waitFor(()=>$('#approveForm'),20000);
$('#approveBy').value='Petra Beheer';submit($('#approveForm'));await waitFor(()=>w.eval('currentView')==='poc'&&/Gekoppeld/.test(txt('#pocBox')),25000);
obs('Proef via demo-assistent',/Gekoppeld/.test(txt('#pocBox')),txt('#pocBox .card:first-child .checks li:first-child').replace(/\s+/g,' '));
process.exit(0)})().catch(e=>{console.log('HARNESS FOUT',e);process.exit(1)});
