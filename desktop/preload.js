/* Tells the page it is running as the portable program, and where the family trees are kept. */
const {contextBridge}=require('electron');
contextBridge.exposeInMainWorld('flDesktop',{dataDir:process.env.FL_DATA_DIR||''});
