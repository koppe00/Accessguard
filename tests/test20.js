// Inlezen in delen: elke opdeling in blokken geeft hetzelfde resultaat; tekensets
const E=require('./engine');const fs=require('fs'),path=require('path');let pass=0,fail=0;
const ok=(c,stap,wat)=>{console.log((c?'PASS':'FAIL')+' | '+stap+' | '+(wat||''));c?pass++:fail++};
const cases=['a;b;c\n1;2;3\n','﻿a,b\r\n"x,y","he said ""hi"""\r\n3,4','a\tb\n"multi\nline"\t2\n\n\n4\t5\n','a|b\n1|2','x;y\n"";""\n1;\n','kop1;kop2\n"a""b";"c\r\nd"\r\n','enkel'];
const exp=[{"headers":["a","b","c"],"rows":[["1","2","3"]]},{"headers":["a","b"],"rows":[["x,y","he said \"hi\""],["3","4"]]},{"headers":["a","b"],"rows":[["multi\nline","2"],["4","5"]]},{"headers":["a","b"],"rows":[["1","2"]]},{"headers":["x","y"],"rows":[["1",""]]},{"headers":["kop1","kop2"],"rows":[["a\"b","c\r\nd"]]},{"headers":["enkel"],"rows":[]}];
cases.forEach((c,i)=>{const r=JSON.stringify(E.parseCsv(c));ok(r===JSON.stringify(exp[i]),'Bijzonder geval '+(i+1),r.slice(0,80))});
const big=fs.readFileSync(path.join(__dirname,'fixtures','1_standaardformaat','zorgcontacten.csv'),'utf8').slice(0,30000)+'\n"q;1";"a""b\r\nc";x\r\n"";"""";"\r"\r\n';
const whole=JSON.stringify(E.parseCsv(big));let same=0;
for(let k=0;k<300;k++){const P=new E.CsvParser();let i=0;while(i<big.length){const n=1+Math.floor(Math.random()*(k<150?5:3000));P.push(big.slice(i,i+n));i+=n}if(JSON.stringify(P.end())===whole)same++}
ok(same===300,'300 willekeurige opdelingen in blokken',same+' gelijk');
(async()=>{
  const txt='naam;afdeling\nJosé Müller;Cardiologie\nRenée;Gynaecologie\n';
  for(const [e,buf] of [['UTF-8',Buffer.from(txt,'utf8')],['Windows-1252',Buffer.from(txt,'latin1')],['UTF-16',Buffer.from('﻿'+txt,'utf16le')]]){const r=await E.readTable({name:'x.csv',file:new Blob([buf])});ok(r.rows[0][0]==='José Müller'&&r.rows.length===2,'Tekenset '+e,r.tekenset)}
  console.log('TOTAAL '+pass+' pass, '+fail+' fail')})();
