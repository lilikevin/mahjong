#!/usr/bin/env node
'use strict';
const fs=require('node:fs');
const path=require('node:path');

const root=__dirname;
const metadataPath=path.join(root,'version.json');
const metadata=JSON.parse(fs.readFileSync(metadataPath,'utf8'));
const previous=metadata.version;
const checkOnly=process.argv[2]==='--check';
const next=checkOnly?previous:process.argv[2];
if(!checkOnly&&!/^\d+\.\d+\.\d+$/.test(next||'')){
  console.error('Usage: node version-bump.js <major.minor.patch>');
  process.exit(1);
}
const compare=(a,b)=>a.split('.').map(Number).reduce((order,n,i)=>order||Math.sign(n-Number(b.split('.')[i])),0);
if(!checkOnly&&compare(next,previous)<=0){
  console.error(`New version must be greater than ${previous}.`);
  process.exit(1);
}
const majorMinor=next.split('.').slice(0,2).join('');
const files=['ui.js','version.json','sw.js','wild-worker.js','index.html','app.html','manifest.json','README.md'];
const contents=new Map(files.map(file=>[file,fs.readFileSync(path.join(root,file),'utf8')]));
for(const file of files){
  if(!contents.get(file).includes(previous)){
    console.error(`${file} does not contain current version ${previous}; no files changed.`);
    process.exit(1);
  }
}
if(checkOnly){
  const cache=contents.get('sw.js').match(/mj-v(\d+)-v(\d+\.\d+\.\d+)/);
  const expectedMajorMinor=previous.split('.').slice(0,2).join('');
  if(!cache||cache[1]!==expectedMajorMinor||cache[2]!==previous){
    console.error('Service Worker cache key is out of sync with version.json.');
    process.exit(1);
  }
  const versionedFiles=['ui.js','sw.js','wild-worker.js','index.html','app.html','manifest.json'];
  for(const file of versionedFiles){
    const versions=contents.get(file).match(/\d+\.\d+\.\d+/g)||[];
    if(versions.some(version=>version!==previous)){
      console.error(`${file} contains release versions that differ from ${previous}.`);
      process.exit(1);
    }
  }
  if(!contents.get('ui.js').includes(`const APP_VERSION='${previous}'`)){
    console.error('APP_VERSION in ui.js is out of sync with version.json.');
    process.exit(1);
  }
  console.log(`All ${files.length} release files match ${previous}.`);
  process.exit(0);
}
for(const file of files){
  let text=contents.get(file).replaceAll(previous,next);
  if(file==='sw.js')text=text.replace(/mj-v\d+-v\d+\.\d+\.\d+/g,`mj-v${majorMinor}-v${next}`);
  if(file==='version.json')text=text.replace(/"updated"\s*:\s*"[^"]*"/,`"updated": "${new Date().toISOString().slice(0,10)}"`);
  fs.writeFileSync(path.join(root,file),text);
}
console.log(`Updated ${files.length} files: ${previous} -> ${next}`);
