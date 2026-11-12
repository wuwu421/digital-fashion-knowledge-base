import {copyFile,mkdir,readdir} from 'node:fs/promises';
await import('./prepare-vendor.mjs');
const root=new URL('../',import.meta.url);
await mkdir(new URL('dist/vendor/',root),{recursive:true});
for(const name of ['index.html','app.js','morphs.js','shaders.js','surface-labels.js'])await copyFile(new URL(name,root),new URL('dist/'+name,root));
for(const name of await readdir(new URL('vendor/',root)))await copyFile(new URL('vendor/'+name,root),new URL('dist/vendor/'+name,root));
console.log('Built dist/ — static homepage, no knowledge-vault files included.');
