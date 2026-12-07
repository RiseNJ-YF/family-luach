/* Puts the Family Luach icon and name into the program (without wine): dist/win-unpacked/Family Luach.exe */
const fs=require('fs'),path=require('path'),ResEdit=require('resedit');
const exe=path.join(__dirname,'dist','win-unpacked','Family Luach.exe');
const ico=path.join(__dirname,'dist','.icon-ico','icon.ico');
const pkg=require('./package.json');
const data=fs.readFileSync(exe);
const e=ResEdit.NtExecutable.from(data,{ignoreCert:true}),res=ResEdit.NtExecutableResource.from(e);
if(fs.existsSync(ico)){
  const icon=ResEdit.Data.IconFile.from(fs.readFileSync(ico));
  const groups=ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
  const id=groups.length?groups[0].id:1,lang=groups.length?groups[0].lang:1033;
  ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries,id,lang,icon.icons.map(i=>i.data));
}
const vi=ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0];
const lang={lang:1033,codepage:1200};
vi.setStringValues(lang,{FileDescription:'Family Luach',ProductName:'Family Luach',CompanyName:'Family Luach',LegalCopyright:'Family Luach',InternalName:'Family Luach',OriginalFilename:'Family Luach.exe'});
const v=pkg.version.split('.').map(Number);vi.setFileVersion(v[0],v[1],v[2],0,1033);vi.setProductVersion(v[0],v[1],v[2],0,1033);
vi.outputToResourceEntries(res.entries);
res.outputResource(e);
fs.writeFileSync(exe,Buffer.from(e.generate()));
console.log('icon and name set:',path.basename(exe));
