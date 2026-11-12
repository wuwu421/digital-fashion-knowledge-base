import {copyFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const base=new URL('../',import.meta.url);
await mkdir(new URL('vendor/',base),{recursive:true});
for(const [from,to] of [
 ['node_modules/three/build/three.module.js','three.module.js'],
 ['node_modules/three/build/three.core.js','three.core.js'],
 ['node_modules/three/examples/jsm/environments/RoomEnvironment.js','RoomEnvironment.js'],
 ['node_modules/three-custom-shader-material/vanilla/three-custom-shader-material.es.js','custom-shader-material.js'],
 ['node_modules/three/LICENSE','THREE-LICENSE.txt'],
 ['node_modules/three-custom-shader-material/LICENSE.md','CSM-LICENSE.md']
])await copyFile(new URL(from,base),new URL('vendor/'+to,base));
console.log('Local 3D dependencies and license notices are ready.');
