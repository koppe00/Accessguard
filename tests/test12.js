const H=require('./harness');const {sleep}=H;
const obs=(stap,ok,wat)=>console.log((ok===true?'PASS':ok===false?'FAIL':'NOTE')+' | '+stap+' | '+wat);
(async()=>{
const dom=H.setup(),w=dom.window,d=w.document,$=s=>d.querySelector(s),$$=s=>[...d.querySelectorAll(s)];
const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const waitFor=async(f,ms=8000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(f())return true}catch(_){}await sleep(50)}return false};
const txt=s=>($(s)||{}).textContent||'';const go=v=>{w.location.hash=v;w.dispatchEvent(new w.HashChangeEvent('hashchange'))};
await sleep(300);click($('[data-act="demo"]'));await waitFor(()=>!$('#app').hidden&&$$('#sigBody tr.sig').length>0,15000);
go('assistent');await sleep(50);
for(const id of ['A','B','C']){click($('.scnbtn[data-scn="'+id+'"]'));await waitFor(()=>/Wat de AI te zien krijgt/.test(txt('#aiPreview')),15000);await sleep(200);
 const sv=w.eval('asst.preview');const sent=JSON.stringify(sv);
 const vis=sv.tabellen.flatMap(t=>t.kolommen.filter(c=>c.waarden).map(c=>t.tabel+'.'+c.kolom));
 const hid=sv.tabellen.flatMap(t=>t.kolommen.filter(c=>c.waarden_verborgen).map(c=>c.kolom));
 obs('Scenario '+id+' preview',/geen enkele waarde mee/.test(txt('#aiPreview')),'waarden mee: '+vis.join(', ')+' | afgeschermd: '+hid.join(', '));
}
process.exit(0)})().catch(e=>{console.log('HARNESS FOUT',e);process.exit(1)});
