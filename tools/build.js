/* Builds the website from src/app.html.
   - index.html: a complete page for GitHub Pages, carrying only the fictional example family.
     Real family data never goes into the repository unencrypted; it lives in family.enc.json,
     which the page itself writes (encrypted) when the owner presses Save.
   Run: node tools/build.js */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(root,'src','app.html'),'utf8');
const example=JSON.parse(fs.readFileSync(path.join(__dirname,'example.json'),'utf8'));

const DATA_RE=/(<script type="application\/json" id="family-data">)([\s\S]*?)(<\/script>)/;
if(!DATA_RE.test(src)) throw new Error('family-data block not found in src/app.html');
const body=src.replace(DATA_RE,(m,a,b,c)=>a+JSON.stringify(example).replace(/</g,'\\u003c')+c);

// everything before the app container belongs in <head>
const cut=body.indexOf('<div id="app">');
const head=body.slice(0,cut).trim(),rest=body.slice(cut).trim();
const html='<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="robots" content="noindex, nofollow">\n'+head+'\n</head>\n<body>\n'+rest+'\n</body>\n</html>\n';
fs.writeFileSync(path.join(root,'index.html'),html);
fs.writeFileSync(path.join(root,'.nojekyll'),'');

// safety check: the built page must hold only the example family
const built=JSON.parse(html.match(DATA_RE)[2]);
if(!built.meta.example) throw new Error('index.html is not carrying the example data');
console.log('index.html written:',Math.round(html.length/1024)+' KB,',built.people.length,'example people');

/* ---------- The portable program's page (desktop/resources/index.html): the same app with no sign-in and no server ----------
   Family trees are kept in the browser; each can be exported to a file and imported again.
   The PDF libraries and the page's fonts are carried inside the file, so nothing comes from the internet. */
const V=path.join(__dirname,'vendor');
const LIBS={
  'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js':'html2canvas.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js':'jspdf.umd.min.js',
  'https://cdn.jsdelivr.net/npm/svg2pdf.js@2.2.4/dist/svg2pdf.umd.min.js':'svg2pdf.umd.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js':'pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js':'pdf.worker.min.js'
};
const RANGE={hebrew:'U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F',
  latin:'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'};
const FAMS={assistant:'Assistant','frank-ruhl-libre':'Frank Ruhl Libre'};
let css='',vf='';
fs.readdirSync(V).filter(n=>/\.ttf$/.test(n)).sort().forEach(n=>{
  const m=/^(.+)-(hebrew|latin)-(\d+)\.ttf$/.exec(n);if(!m) return;
  const b64=fs.readFileSync(path.join(V,n)).toString('base64');
  css+="@font-face{font-family:'"+FAMS[m[1]]+"';font-style:normal;font-weight:"+m[3]+";font-display:swap;src:url(data:font/ttf;base64,"+b64+") format('truetype');unicode-range:"+RANGE[m[2]]+"}\n";
  vf+='<script type="text/plain" data-vf="'+m[1]+'|'+m[2]+'|'+m[3]+'">'+b64+'</script>\n';
});
let libs='';
Object.keys(LIBS).forEach(u=>{libs+='<script type="text/plain" data-lib="'+u+'">'+fs.readFileSync(path.join(V,LIBS[u])).toString('base64')+'</script>\n';});
let off=html;
const FLAG='var OFFLINE=false;';
if(off.split(FLAG).length!==2) throw new Error('OFFLINE flag not found');
off=off.replace(FLAG,'var OFFLINE=true;');
// the page's fonts come from inside the file, not from Google
off=off.replace(/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin>\s*<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com\/css2[^"]*">/,'<style id="offline-fonts">\n'+css+'</style>');
if(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis/.test(off.slice(0,off.indexOf('</head>')))) throw new Error('Google font link left in offline.html');
off=off.replace('<title>Family Luach</title>','<title>Family Luach (offline)</title>').replace('<meta name="robots" content="noindex, nofollow">\n','');
const bodyEnd=off.lastIndexOf('</body>');
off=off.slice(0,bodyEnd)+'<!-- Embedded for offline use: see tools/vendor/README.txt for the licences -->\n'+libs+vf+off.slice(bodyEnd);
/* the portable program (Neutralino) talks to Windows through its small client library, loaded first */
const appTag='<script id="app-script">';
if(off.indexOf(appTag)<0) throw new Error('app script tag not found');
off=off.slice(0,off.indexOf(appTag))+'<script src="neutralino.js"></script>\n'+off.slice(off.indexOf(appTag));
fs.mkdirSync(path.join(root,'desktop','resources'),{recursive:true});
fs.writeFileSync(path.join(root,'desktop','resources','index.html'),off);
console.log('desktop/resources/index.html written (the portable program\'s page):',Math.round(off.length/1024)+' KB');
