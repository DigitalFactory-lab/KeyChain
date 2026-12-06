import fs from 'node:fs';import assert from 'node:assert/strict';import {JSDOM} from 'jsdom';
const dom=new JSDOM(fs.readFileSync('index.html','utf8'),{runScripts:'outside-only',url:'https://example.com/'}),w=dom.window;
w.Blob=Blob;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.structuredClone=structuredClone;
w.HTMLCanvasElement.prototype.getContext=()=>({measureText:()=>({width:0})});
w.fetch=async p=>{const b=fs.readFileSync(p);return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}};
const blobs=new Map(),downloads=[];let last;w.URL.createObjectURL=b=>{let id='blob:'+blobs.size;blobs.set(id,b);return id};w.URL.revokeObjectURL=()=>{};w.HTMLAnchorElement.prototype.click=function(){last={name:this.download,blob:blobs.get(this.href)};downloads.push(last);};
w.eval(fs.readFileSync('app.js','utf8'));await new Promise(r=>setTimeout(r,900));const d=w.document,results=[];
for(const variant of ['luckiestguy','russoone','both','multiline']){
 if(['luckiestguy','russoone'].includes(variant)){d.querySelector(`[data-font="${variant}"]`).click();}else if(variant==='multiline'){d.getElementById('text').value='Digi\nFactory';d.getElementById('text').dispatchEvent(new w.Event('input'));}else{d.querySelector(`[data-position="${variant}"]`).click();}
 if(variant==='both'){
  for(const [side,shape] of [['left','microphone'],['right','music']]){
   d.querySelector('[data-side="'+side+'"]').click();
   d.querySelector('[data-shape="'+shape+'"]').click();
  }
  assert.deepEqual([...d.querySelectorAll('#stage [data-motif]')].map(g=>g.dataset.motif),['microphone','music']);
 }
 await new Promise(r=>setTimeout(r,200));const dims=d.querySelector('#stage svg').getAttribute('viewBox');
 for(const type of ['laser','uv','all']){last=null;d.getElementById('export-'+type).click();for(let i=0;i<100&&!last;i++)await new Promise(r=>setTimeout(r,50));assert(last,'PDF download missing: '+variant+' '+type);assert(last.name.endsWith('-'+(type==='all'?'complet':type)+'.pdf'));const bytes=Buffer.from(await last.blob.arrayBuffer());assert.equal(bytes.subarray(0,5).toString(),'%PDF-');const pages=(bytes.toString('latin1').match(/\/Type \/Page\b/g)||[]).length;assert.equal(pages,1,'nombre de pages '+variant+' '+type);{const [,,vw,vh]=dims.split(' ').map(Number),m=2,box=bytes.toString('latin1').match(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/);assert(box,'MediaBox absente');assert(Math.abs(+box[1]-(vw+2*m)*72/25.4)<.05&&Math.abs(+box[2]-(vh+2*m)*72/25.4)<.05,`format de page ${variant} ${type} : ${box[1]} × ${box[2]} pt`);}const path='/tmp/'+variant+'-'+type+'.pdf';fs.writeFileSync(path,bytes);results.push({variant,type,path,dims});}
}
// Découpe + impression : un clic, deux PDF téléchargés (laser puis UV), au même format.
{const from=downloads.length;d.getElementById('export-cut-print').click();for(let i=0;i<120&&downloads.length<from+2;i++)await new Promise(r=>setTimeout(r,50));const pair=downloads.slice(from);assert.equal(pair.length,2,'découpe + impression : deux fichiers attendus');assert(pair[0].name.endsWith('-laser.pdf')&&pair[1].name.endsWith('-uv.pdf'),pair.map(p=>p.name).join(', '));const boxes=[];for(const p of pair){const bytes=Buffer.from(await p.blob.arrayBuffer());assert.equal(bytes.subarray(0,5).toString(),'%PDF-');boxes.push(bytes.toString('latin1').match(/\/MediaBox \[[^\]]+\]/)[0]);}assert.equal(boxes[0],boxes[1],'formats laser et UV différents');assert(!d.getElementById('export-cut-print').disabled);}
fs.writeFileSync('/tmp/pdf-checks.json',JSON.stringify(results));dom.window.close();console.log('Douze exports PDF vérifiés (laser, UV et complet découpe + gravure sur une page) : Luckiest Guy, Russo One, deux côtés et texte multiligne ; découpe + impression en un clic : deux PDF au même format.');
