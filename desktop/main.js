/* Family Luach as a portable Windows program: one .exe, no install, no sign-in, no internet.
   The family trees and settings are kept in a "Family Luach data" folder next to the .exe,
   so they move with it (a USB stick, another computer). */
const {app,BrowserWindow,shell,Menu}=require('electron');
const path=require('path'),fs=require('fs');

/* where the program sits: the portable .exe sets PORTABLE_EXECUTABLE_DIR */
const base=process.env.PORTABLE_EXECUTABLE_DIR||path.dirname(process.execPath);
const dataDir=path.join(base,'Family Luach data');
let portable=false;
try{
  fs.mkdirSync(dataDir,{recursive:true});
  fs.accessSync(dataDir,fs.constants.W_OK);
  app.setPath('userData',dataDir);portable=true;
}catch(e){/* a folder we can't write to (a CD, Program Files): keep the data in the user's own app folder */}
process.env.FL_DATA_DIR=portable?dataDir:app.getPath('userData');

/* one window at a time: the saved trees can only be open once */
if(!app.requestSingleInstanceLock()){app.quit();}
let win=null;
app.on('second-instance',()=>{if(win){if(win.isMinimized()) win.restore();win.focus();}});

function create(){
  win=new BrowserWindow({
    width:1280,height:860,minWidth:420,minHeight:500,title:'Family Luach',
    icon:path.join(__dirname,'icon.png'),backgroundColor:'#F4F3EF',autoHideMenuBar:true,
    webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,sandbox:true,spellcheck:false}
  });
  win.loadFile(path.join(__dirname,'app','index.html'));
  /* links to websites open in the computer's browser; nothing else opens a new window */
  win.webContents.setWindowOpenHandler(({url})=>{if(/^https?:/i.test(url)) shell.openExternal(url);return {action:'deny'};});
  win.webContents.on('will-navigate',(e,url)=>{if(!/^file:/i.test(url)){e.preventDefault();if(/^https?:/i.test(url)) shell.openExternal(url);}});
  win.on('page-title-updated',e=>e.preventDefault());
  win.on('closed',()=>{win=null;});
}
/* a small menu: the usual edit keys and zoom; no developer tools */
Menu.setApplicationMenu(Menu.buildFromTemplate([
  {label:'File',submenu:[{role:'quit',label:'Exit'}]},
  {label:'Edit',submenu:[{role:'undo'},{role:'redo'},{type:'separator'},{role:'cut'},{role:'copy'},{role:'paste'},{role:'selectAll'}]},
  {label:'View',submenu:[{role:'zoomIn'},{role:'zoomOut'},{role:'resetZoom'},{type:'separator'},{role:'togglefullscreen'}]}
]));
app.whenReady().then(create);
app.on('window-all-closed',()=>app.quit());
