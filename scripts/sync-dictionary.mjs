import {mkdir, copyFile, readFile, writeFile, cp} from 'node:fs/promises';
import {resolve} from 'node:path';

// Refresh the same-origin reader after publishing the standalone project.
const source = resolve(process.argv[2] || '../ciyouxing/dist');
const dest = resolve('art_web/ciyouxing');
await mkdir(dest, {recursive:true});
for (const file of ['index.html','eye.svg','plane.svg','book.css','ink.css','book.js',
  'inline-runtime.js','inline-demos.js','entries.js','entries-vibe.js','entries-volume2.js']) {
  await copyFile(resolve(source,file),resolve(dest,file));
}
await cp(resolve(source,'assets'),resolve(dest,'assets'),{recursive:true});
const ink = await readFile(resolve(source,'ink.js'),'utf8');
await writeFile(resolve(dest,'ink.js'),ink.replace("solo.href = './'", "solo.href = 'https://squaroll.github.io/ciyouxing/'"));
