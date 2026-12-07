/* Builds the portable Windows program: desktop/dist/Family Luach.exe (one file, a few MB).
   It runs on Windows' own browser engine (WebView2, part of Windows 10 and 11) through Neutralino.
   Steps:  node tools/build.js   (writes desktop/resources/index.html)
           cd desktop && npm install && npm run dist */
const fs=require('fs'),path=require('path'),cp=require('child_process');
const here=__dirname,res=path.join(here,'resources');
const run=(cmd,args)=>cp.execFileSync(cmd,args,{cwd:here,stdio:'inherit'});
if(!fs.existsSync(path.join(res,'index.html'))) cp.execFileSync(process.execPath,[path.join(here,'..','tools','build.js')],{stdio:'inherit'});
fs.copyFileSync(path.join(here,'node_modules','@neutralinojs','lib','dist','neutralino.js'),path.join(res,'neutralino.js'));
const neu=path.join(here,'node_modules','@neutralinojs','neu','bin','neu.js');
if(!fs.existsSync(path.join(here,'bin','neutralino-win_x64.exe'))) run(process.execPath,[neu,'update']);
run(process.execPath,[neu,'build','--release','--embed-resources']);
const out=path.join(here,'dist','Family Luach');
const exe=fs.readdirSync(out).find(n=>/win_x64\.exe$/i.test(n));
if(!exe) throw new Error('no Windows program was built');
fs.copyFileSync(path.join(out,exe),path.join(here,'dist','Family Luach.exe'));
console.log('dist/Family Luach.exe:',Math.round(fs.statSync(path.join(here,'dist','Family Luach.exe')).size/1024)+' KB');
