// Laadt de rekenmotor uit app/index.html in Node, voor tests zonder browser.
const fs=require('fs'),path=require('path'),vm=require('vm');
const html=fs.readFileSync(path.join(__dirname,'..','app','index.html'),'utf8');
const src=html.match(/<script type="text\/plain" id="engineSrc">([\s\S]*?)<\/script>/)[1];
const ctx={performance,console,setTimeout,TextDecoder,TextEncoder,DecompressionStream,Response,Blob};ctx.self=ctx;ctx.postMessage=()=>{};
vm.createContext(ctx);
vm.runInContext(src+'\n;this.__E={CsvParser,parseCsv,readTable,putTables,tabInfo,genScenario,validateSpec,dryRun,transform,autoRecipe,run,keyChoice,joinDateTime,setSRC:v=>{SRC=v},getSRC:()=>SRC};',ctx);
const SPEC=new Function(html.match(/(const SPEC=\{versie[\s\S]*?\]\};)/)[1]+';return SPEC')();
module.exports=Object.assign({SPEC},ctx.__E);
