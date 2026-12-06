import fs from 'node:fs';import assert from 'node:assert/strict';import {JSDOM} from 'jsdom';
// Mémorisation de la composition et enregistrement sur tablette (feuille de partage).
const STORE='porte-cles-composition-v1';
async function open({stored,ipad=false,share}={}){
 const dom=new JSDOM(fs.readFileSync('index.html','utf8'),{runScripts:'outside-only',url:'https://example.com/'}),w=dom.window;
 w.Blob=Blob;w.File=File;w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.structuredClone=structuredClone;
 w.HTMLCanvasElement.prototype.getContext=()=>({measureText:()=>({width:0})});
 w.fetch=async p=>{const b=fs.readFileSync(p);return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}};
 const downloads=[];w.URL.createObjectURL=()=>'blob:x';w.URL.revokeObjectURL=()=>{};w.HTMLAnchorElement.prototype.click=function(){downloads.push(this.download);};
 if(stored!==undefined)w.localStorage.setItem(STORE,stored);
 if(ipad){Object.defineProperty(w.navigator,'userAgent',{value:'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'});w.navigator.canShare=data=>Array.isArray(data.files)&&data.files.every(f=>f instanceof File);w.navigator.share=share;}
 w.eval(fs.readFileSync('app.js','utf8'));await new Promise(r=>setTimeout(r,900));
 return {w,d:w.document,downloads,close:()=>dom.window.close()};
}
const wait=async(test,ms=6000)=>{for(let t=0;t<ms&&!test();t+=50)await new Promise(r=>setTimeout(r,50));};
// 1. Les réglages sont gardés et reviennent au rechargement.
{const a=await open();const {d,w}=a;d.querySelector('[data-font="chewy"]').click();d.querySelector('[data-shape="robot"]').click();d.querySelector('button[data-material="wood"]').click();const t=d.getElementById('text');t.value='Atelier';t.dispatchEvent(new w.Event('input'));await new Promise(r=>setTimeout(r,250));const saved=w.localStorage.getItem(STORE);a.close();
 const b=await open({stored:saved});assert.equal(b.d.getElementById('text').value,'Atelier');assert.equal(b.d.querySelector('[data-font="chewy"]').getAttribute('aria-pressed'),'true');assert.equal(b.d.querySelector('button[data-material="wood"]').getAttribute('aria-pressed'),'true');assert.deepEqual([...b.d.querySelectorAll('#stage [data-motif]')].map(g=>g.dataset.motif),['robot']);assert.match(b.d.getElementById('status').textContent,/dernière composition/);
 b.d.getElementById('reset').click();assert.equal(JSON.parse(b.w.localStorage.getItem(STORE)).text,'DigiFactory');b.close();}
// 2. Une sauvegarde abîmée ou hors limites ne casse rien.
for(const stored of ['{pas du json',JSON.stringify({text:'',font:'inconnue',width:999,decorations:[{shape:'licorne',color:'rouge'}]})]){const c=await open({stored});assert.equal(c.d.getElementById('text').value,'DigiFactory');assert(c.d.querySelector('#stage svg'));assert.equal(c.d.getElementById('width').value,'80');c.close();}
// 3. Tablette : les deux PDF partent ensemble dans la feuille de partage, sans téléchargement.
{let shared=null;const e=await open({ipad:true,share:async data=>{shared=data.files;}});e.d.getElementById('export-cut-print').click();await wait(()=>shared);assert.deepEqual(Array.from(shared,f=>f.name.split('-').pop()),['laser.pdf','uv.pdf']);assert(shared.every(f=>f.type==='application/pdf'&&f.size>1000));assert.equal(e.downloads.length,0);assert.match(e.d.getElementById('status').textContent,/2 PDF enregistrés/);e.close();}
// 4. Tablette, partage refusé faute de geste récent : bouton « Enregistrer les fichiers prêts », puis partage au toucher.
{let calls=0,shared=null;const f=await open({ipad:true,share:async data=>{calls++;if(calls===1){const err=new Error('activation');err.name='NotAllowedError';throw err;}shared=data.files;}});f.d.getElementById('export-all').click();await wait(()=>!f.d.getElementById('save-ready').hidden);assert(!f.d.getElementById('save-ready').hidden,'bouton de reprise absent');f.d.getElementById('save-ready').click();await wait(()=>shared);assert.equal(shared.length,1);assert(shared[0].name.endsWith('-complet.pdf'));assert(f.d.getElementById('save-ready').hidden);
 f.d.getElementById('export-all').click();await wait(()=>!f.d.getElementById('save-ready').hidden);f.d.querySelector('[data-font="bungee"]').click();assert(f.d.getElementById('save-ready').hidden,'fichiers périmés après modification');f.close();}
console.log('Enregistrement vérifié : composition mémorisée et restaurée, sauvegarde abîmée ignorée, tablette : 2 PDF dans une seule feuille de partage, reprise si le partage est refusé.');
