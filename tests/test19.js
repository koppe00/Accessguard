// Databaseroute: sjablonen en de nieuwste maandmap kiezen
const H=require('./harness');const {sleep}=H;
const obs=(stap,ok,wat)=>console.log((ok===true?'PASS':ok===false?'FAIL':'NOTE')+' | '+stap+' | '+wat);
(async()=>{
const dom=H.setup(),w=dom.window,d=w.document,$=s=>d.querySelector(s);
const click=el=>el.dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
const waitFor=async(f,ms=8000)=>{const t=Date.now();while(Date.now()-t<ms){try{if(f())return true}catch(_){}await sleep(50)}return false};
await sleep(300);click($('[data-act="demo"]'));await waitFor(()=>!$('#app').hidden,15000);
const sql=w.eval('sqlTemplate()'),ps=w.eval('psTemplate()');
obs('SQL-sjabloon: vier views, codes in de view, leesaccount',['inzagelog','zorgcontacten','medewerkers','rechten'].every(v=>sql.includes('CREATE VIEW klinq.'+v+' AS'))&&(sql.match(/HASHBYTES\('SHA2_256'/g)||[]).length===2&&/GRANT SELECT ON SCHEMA::klinq/.test(sql)&&/DENY SELECT ON klinq\.zout/.test(sql),'');
obs('SQL: geen komma in commentaar',!/--[^\n]*,\s*$/m.test(sql.replace(/^--.*$/mg,'')),'');
obs('PowerShell: vier exports naar maandmap, oude mappen opruimen',/foreach \(\$v in 'inzagelog','zorgcontacten','medewerkers','rechten'\)/.test(ps)&&/-Delimiter ';'/.test(ps)&&/AddMonths\(-3\)/.test(ps),'');
const F=(path,mod)=>({path,file:{name:path.split('/').pop(),size:10,lastModified:mod}});
const r=w.eval('pickNewest')([F('exp/2026-09/a.csv',1),F('exp/2026-11/inzagelog.csv',2),F('exp/2026-11/notes.docx',3),F('exp/2026-10/a.csv',9),F('exp/.git/x.csv',9)]);
obs('Nieuwste maandmap gekozen',r.map==='exp/2026-11'&&r.files.length===1,r.map+' · '+r.files.map(f=>f.name).join(','));
const r2=w.eval('pickNewest')([F('exp/a.csv',5),F('exp/oud/b.csv',2)]);obs('Zonder maandnamen: meest recente map',r2.map==='exp',r2.map);
w.location.hash='poc';w.dispatchEvent(new w.HashChangeEvent('hashchange'));await sleep(50);w.eval("pocLayer='it';renderPoc()");
let saved=null;const orig=w.claude.use;w.claude.use=async n=>n==='downloads'?{save:async o=>{if(/\.(sql|ps1)$/.test(o.filename))throw{code:'rejected_extension'};saved=o;return{status:'saved'}}}:orig(n);
click($('[data-dbt="sql"]'));await waitFor(()=>saved,5000);
obs('Download in Claude-weergave valt terug op .txt',saved&&saved.filename==='accessguard-views.sql.txt'&&/\.txt/.test($('#dbtMsg').textContent),saved?saved.filename:'-');
obs('Console',H.errors.length===0,H.errors.slice(0,3).join(' | ')||'geen fouten');
process.exit(0)})().catch(e=>{console.log('HARNESS FOUT',e);process.exit(1)});
