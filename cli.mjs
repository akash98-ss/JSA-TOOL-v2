import { readFile, lstat, realpath, mkdir, writeFile } from 'node:fs/promises';
import { basename, extname, resolve, normalize, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { analyze } from './analyzer.mjs';
import { renderHtml } from './report.mjs';

const base = fileURLToPath(new URL('.',import.meta.url));
const args = process.argv.slice(2);
const HELP = 'Usage: npm run scan -- --owned <file.js> [file.mjs ...]\nOnly explicit user-owned local JavaScript files; no network, folders, or execution. Reports under reports/.';
async function main() {
  if (args.length===1 && args[0]==='--help') { console.log(HELP); return; }
  if (args.shift() !== '--owned' || !args.length || args.length>50) { console.error(HELP); process.exitCode=2; return; }
  const files=[];
  for (const [i,input] of args.entries()) {
    const path = resolve(input);
    if (/^(?:\\\\|\/\/)/.test(input) || /^(?:\\\\|\/\/)/.test(path) || /^[a-z][a-z0-9+.-]*:\/\//i.test(input) || !['.js','.mjs','.cjs'].includes(extname(path).toLowerCase())) throw new Error('Inputs must be explicit local JavaScript files.');
    const stat=await lstat(path);
    if (!stat.isFile() || stat.isSymbolicLink() || stat.size>2*1024*1024) throw new Error('Input must be a regular local file <= 2 MiB.');
    const resolved=await realpath(path);
    if (normalize(path).toLowerCase() !== normalize(resolved).toLowerCase()) throw new Error('Symlink or redirected path not supported.');
    const source=await readFile(path,'utf8');
    if (Buffer.byteLength(source)>2*1024*1024) throw new Error('Input exceeds size limit.');
    const label='File '+(i+1)+': '+basename(path).replace(/[\x00-\x1f\x7f]/g,'?');
    files.push(analyze(source,label));
  }
  const report={version:'2.0.0',mode:'local-only',summary:{files:files.length,parseErrors:files.filter(f=>f.status==='parse-error').length,findings:files.reduce((n,f)=>n+f.findings.length,0)},files};
  const out=join(base,'reports',new Date().toISOString().replace(/[:.]/g,'-')+'-'+process.pid);
  await mkdir(out,{recursive:true});
  await writeFile(join(out,'findings.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
  await writeFile(join(out,'report.html'),renderHtml(report),{flag:'wx'});
  console.log('Review completed: '+JSON.stringify(report.summary));
  console.log('Reports: '+out);
  if (report.summary.parseErrors) process.exitCode=1;
}
main().catch(()=>{console.error('Review failed. Check local file selection, file size, permissions and parser installation.');process.exitCode=2;});
