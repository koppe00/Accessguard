// Andere bronformaten geven dezelfde uitkomst als het standaardformaat: Excel, FHIR (NDJSON en Bundle), losse datum/tijd met afwijkende codes
const E=require('./engine');const fs=require('fs'),path=require('path');
const ok=(c,stap,wat)=>console.log((c?'PASS':'FAIL')+' | '+stap+' | '+(wat||''));
const sum=d=>d?d.signalen.totaal+' signalen, '+d.poorten.filter(g=>g.ok).length+'/'+d.poorten.length:'-';
async function load(files){E.setSRC({});for(const [n,blob] of files)E.putTables(n,await E.readTable({name:n,file:blob}))}
const csv=t=>[t.headers.join(';'),...t.rows.map(r=>r.join(';'))].join('\n')+'\n';
(async()=>{
  const S=E.genScenario('D');E.setSRC(S);const base=E.dryRun(E.validateSpec(E.SPEC).recept).signalen.totaal,baseA=E.dryRun(E.autoRecipe().recept).signalen.totaal;
  const L=S['inzagelog.csv'],C=S['zorgcontacten.csv'],M=S['medewerkers.csv'],R=S['rechten.csv'];
  // Excel
  await load([['export.xlsx',new Blob([fs.readFileSync(path.join(__dirname,'fixtures','export.xlsx'))])]]);
  const ti=E.tabInfo();ok(ti.filter(t=>t.regels).length===4&&ti[0].afgeleid&&ti[0].afgeleid[0].kolom==='tijdstip','Excel: tabbladen en datum + tijd samengevoegd',ti.map(t=>t.tabel+' '+t.regels).join(', '));
  let v=E.validateSpec(E.SPEC),a=E.autoRecipe();ok(v.recept&&E.dryRun(v.recept).signalen.totaal===base&&E.dryRun(a.recept).signalen.totaal===baseA,'Excel: zelfde signalen',sum(E.dryRun(v.recept))+' / automatisch '+sum(E.dryRun(a.recept)));
  // FHIR
  const ae=L.rows.map((r,k)=>{const [t,u,p,act,reden,soort]=r;return JSON.stringify({resourceType:'AuditEvent',type:{code:'110110',display:'Patient Record'},subtype:act==='afdruk'?[{code:'print',display:'Afdruk'}]:act==='export'?[{code:'export',display:'Export'}]:act==='automatisch'?[{code:'batch',display:'Automatisch proces'}]:[{code:'read',display:'read'}],
    action:{inzage:'R',wijziging:'U',afdruk:'E',export:'E',noodtoegang:'R',automatisch:'E'}[act],recorded:t+'+01:00',outcome:'0',agent:[{who:{identifier:{value:u}},requestor:soort!=='systeem',purposeOfUse:act==='noodtoegang'?[{coding:[{code:'BTG'}]}]:reden?[{text:reden}]:undefined}],entity:[{what:{reference:'Patient/'+p}}]})});
  ae.push(JSON.stringify({resourceType:'AuditEvent',action:'R',recorded:'2026-10-15T10:00:00',outcome:'4',agent:[{who:{identifier:{value:M.rows[3][0]}},requestor:true}],entity:[{what:{reference:'Patient/'+C.rows[5][0]}}]}));
  const enc={resourceType:'Bundle',entry:C.rows.map(r=>({resource:{resourceType:'Encounter',class:{code:r[4]==='opname'?'IMP':'AMB',display:r[4]},subject:{reference:'Patient/'+r[0]},serviceProvider:{display:r[1]},period:{start:r[2],end:r[3]||undefined}}}))};
  await load([['auditevents.ndjson',new Blob([ae.join('\n')])],['encounters.json',new Blob([JSON.stringify(enc)])],['medewerkers.csv',new Blob([csv(M)])],['rechten.csv',new Blob([csv(R)])]]);
  v=E.validateSpec(E.SPEC);a=E.autoRecipe();ok(v.recept&&E.dryRun(v.recept).signalen.totaal===base&&E.dryRun(a.recept).signalen.totaal===baseA,'FHIR AuditEvent en Encounter: zelfde signalen',sum(E.dryRun(v.recept))+' / automatisch '+sum(E.dryRun(a.recept)));
  // losse datum/tijd, kleine letters, voorvoegsel en voorloopnullen
  const pid=new Map();let n=1000;const P=x=>{if(!pid.has(x))pid.set(x,n++);return pid.get(x)},dmy=t=>t.slice(8,10)+'-'+t.slice(5,7)+'-'+t.slice(0,4);
  await load([['auditlog.csv',new Blob(['Datum;Tijd;Gebruiker;Patientnummer;Actie;Reden;Soort\n'+L.rows.map(r=>[dmy(r[0]),r[0].slice(11),r[1].toLowerCase(),'P'+String(P(r[2])).padStart(8,'0'),r[3],r[4],r[5]].join(';')).join('\n')])],
    ['contacten.csv',new Blob(['Patientnummer;Afdeling;Begin;Einde;Soort\n'+C.rows.map(r=>[String(P(r[0])),r[1],r[2],r[3],r[4]].join(';')).join('\n')])],['medewerkers.csv',new Blob([csv(M)])],['rechten.csv',new Blob([csv(R)])]]);
  a=E.autoRecipe();ok(E.dryRun(a.recept).signalen.totaal===baseA&&a.recept.sleutels.gebruiker==='tekst'&&a.recept.sleutels.patient==='cijfers','Afwijkende codes en losse datum/tijd: zelfde signalen',sum(E.dryRun(a.recept))+' · sleutels '+JSON.stringify(a.recept.sleutels));
  // geen valse gelijktrekking
  ok(E.keyChoice(new Set(['P1','Q1','P2']),new Set(['1','2'])).mode==='','Codes worden niet gelijkgetrokken als nummers samenvallen','');
})().catch(e=>{console.log('HARNESS FOUT',e);process.exit(1)});
