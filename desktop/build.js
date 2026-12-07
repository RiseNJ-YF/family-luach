/* The program's page, desktop/app/index.html, is made by tools/build.js (with the website).
   Build the portable Windows program:  node tools/build.js && cd desktop && npm install && npm run dist
   → desktop/dist/Family Luach portable.exe */
const fs=require('fs'),path=require('path'),cp=require('child_process');
const page=path.join(__dirname,'app','index.html');
if(!fs.existsSync(page)) cp.execFileSync(process.execPath,[path.join(__dirname,'..','tools','build.js')],{stdio:'inherit'});
console.log('desktop/app/index.html ready');
