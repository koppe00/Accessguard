const fs=require('fs'),vm=require('vm'),path=require('path'),{JSDOM,VirtualConsole}=require('jsdom');
const html=fs.readFileSync(path.join(__dirname,'..','app','index.html'),'utf8');
const errors=[],clip=[],store={};
const vc=new VirtualConsole();vc.on('jsdomError',e=>{const m=String(e.message||e);if(!/Not implemented: window.scrollTo/.test(m))errors.push('jsdom: '+m)});vc.on('error',e=>errors.push('console.error: '+e));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let SCRIPTED=null;
const cl=m=>{try{return structuredClone(m)}catch(e){return m}};
function setup(){
  return new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,url:'https://inzagewacht.test/',virtualConsole:vc,beforeParse(w){
    Object.defineProperty(w,'crypto',{value:require('crypto').webcrypto});
    w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.structuredClone=structuredClone;
    w.URL.createObjectURL=()=>'blob:engine';
    w.Worker=class{constructor(){const src=w.document.getElementById('engineSrc').textContent;const ctx={performance,console,setTimeout,TextDecoder,TextEncoder,DecompressionStream,Response,Blob};ctx.self=ctx;
      ctx.postMessage=m=>setTimeout(()=>this.onmessage&&this.onmessage({data:cl(m)}),0);vm.createContext(ctx);vm.runInContext(src,ctx);this.ctx=ctx}
      postMessage(m){setTimeout(()=>this.ctx.onmessage({data:cl(m)}),0)}terminate(){this.dead=true}};
    Object.defineProperty(w.navigator,'clipboard',{value:{writeText:async t=>{clip.push(t)}}});
    const db={doc:p=>({get:async()=>({exists:!!store[p],data:()=>store[p]}),set:async d=>{store[p]=JSON.parse(JSON.stringify(d))}}),collection:c=>({get:async()=>({docs:Object.keys(store).filter(k=>k.startsWith(c+'/')&&k.split('/').length===c.split('/').length+1).map(k=>({id:k.slice(c.length+1),data:()=>store[k]}))})})};
    const user={isOwner:async()=>true,me:async()=>({name:'Eric Koppel'}),id:async()=>'u_controleur',profiles:async ids=>Object.fromEntries(ids.map(i=>[i,{name:i==='u_controleur'?'Sanne Controleur':''}]))};
    const sample=async(prompt,opts)=>{if(!SCRIPTED)throw{code:'not_granted',message:'x'};return SCRIPTED(prompt,opts)};
    sample.limits=async()=>({tools:{maxCount:8}});
    w.claude={use:async n=>({db,user,sample}[n]||null)};
  }});
}
module.exports={setup,sleep,errors,clip,store,setScripted:f=>{SCRIPTED=f}};
