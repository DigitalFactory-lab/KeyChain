import {jsPDF} from 'jspdf';
import 'svg2pdf.js';
import {FONTS,FONT_FILES,MOTIFS,MATERIALS,parseFont,buildGeometry,svgDocument,pageSize,fontPreview} from './geometry.js';
const $=id=>document.getElementById(id);const initial=()=>({text:'DigiFactory',font:'bagelfatone',material:'black',textColor:'#ffffff',lineGap:2,width:80,border:2.5,hole:4,decorations:[{shape:'flame',color:'#ff3a30',size:90,gap:1.5,position:'right'}]});let config=initial(),fonts={},geometry,view='result',timer,toastTimer;
const palette=['#2f3a48','#5b60a8','#8c4292','#d5ff3f','#000000','#ffffff'];
function toast(message){$('status').textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('status').textContent='',4500);}
function swatches(id,key){$(id).innerHTML=palette.map(c=>`<button type="button" data-color="${c}" style="background:${c}" aria-label="Choisir ${c}" title="${c}"></button>`).join('');$(id).addEventListener('click',e=>{const c=e.target.dataset.color;if(c){if(key==='text')config.textColor=c;else config.decorations[0].color=c;sync();render();}});}
function icon(key){if(key==='none')return '<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="5"><circle cx="50" cy="50" r="36"/><path d="M24 76 L76 24"/></svg>';const m=MOTIFS[key];return `<svg viewBox="-5 -5 110 110"><path d="${m.d} ${m.cutouts||''}" fill="currentColor" stroke="currentColor" stroke-width="${m.strokeWidth||0}" stroke-linejoin="round" stroke-linecap="round" fill-rule="evenodd"/>${m.detail?`<path d="${m.detail}" fill="white"/>`:''}</svg>`;}
$('font-grid').innerHTML=Object.entries(FONTS).map(([key,font])=>`<button type="button" class="font-card" data-font="${key}" aria-pressed="false"><span class="font-preview" aria-hidden="true"></span><span class="font-name">${font.name}</span></button>`).join('');
function previews(){for(const card of document.querySelectorAll('.font-card')){const font=fonts[card.dataset.font];if(font)card.querySelector('.font-preview').innerHTML=fontPreview(config.text,font);}}
$('shapes').innerHTML=Object.entries(MOTIFS).map(([k,m])=>`<button type="button" class="shape-button" data-shape="${k}" aria-label="${m.name}" title="${m.name}">${icon(k)}<span class="shape-name">${m.name}</span></button>`).join('');
function syncLineGap(){const gap=config.lineGap??2;$('line-gap-control').hidden=config.text.split(/\r?\n/).filter(line=>line.trim()).length<2;$('line-gap').value=gap;$('line-gap-value').textContent=`${gap.toLocaleString('fr-BE')} mm`;$('line-gap').setAttribute('aria-valuetext',$('line-gap-value').textContent);}
let editingSide='left';
function selectedShape(d){return d.position==='both' ? d[editingSide+'Shape'] : d.shape;}
function syncSides(d){
 const both=d.position==='both';
 $('side-picker').hidden=!both;
 if(!both)return;
 document.querySelectorAll('[data-side]').forEach(button=>{
  const side=button.dataset.side, selected=side===editingSide;
  button.textContent=(side==='left'?'Gauche':'Droite')+' · '+MOTIFS[d[side+'Shape']].name;
  button.classList.toggle('selected',selected);
  button.setAttribute('aria-pressed',selected);
 });
}
function sync(){syncLineGap();document.querySelectorAll('[data-material]').forEach(b=>{if(b.tagName!=='BUTTON')return;const on=b.dataset.material===config.material;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on);});const d=config.decorations[0];syncSides(d);document.querySelectorAll('[data-position]').forEach(b=>{const on=b.dataset.position===(d.position||'right');b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on);});$('text').value=config.text;$('char-count').textContent=`${[...config.text].length} / 18`;$('text-color').value=config.textColor;$('text-color-value').textContent=config.textColor.toUpperCase();$('shape-color').value=d.color;$('shape-color-value').textContent=d.color.toUpperCase();$('shape-size').value=d.size;$('shape-size-value').textContent=`${d.size} %`;$('shape-gap').value=d.gap;$('shape-gap').disabled=d.position==='both' ? d.leftShape==='none' && d.rightShape==='none' : d.shape==='none';$('shape-gap-value').textContent=`${d.gap.toLocaleString('fr-BE')} mm`;for(const k of ['width','border','hole'])$(k).value=config[k];$('border-value').textContent=`${config.border.toLocaleString('fr-BE')} mm`;$('border').setAttribute('aria-valuetext',$('border-value').textContent);document.querySelectorAll('[data-font]').forEach(b=>{let on=b.dataset.font===config.font;b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on);});document.querySelectorAll('[data-shape]').forEach(b=>{let on=b.dataset.shape===selectedShape(d);b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on);});document.querySelectorAll('[data-view]').forEach(b=>{let on=b.dataset.view===view;b.classList.toggle('active',on);b.setAttribute('aria-pressed',on);});for(const [id,c]of [['text-swatches',config.textColor],['shape-swatches',d.color]])$(id).querySelectorAll('button').forEach(b=>b.classList.toggle('selected',b.dataset.color===c));}
function render(){try{if(!fonts[config.font])return;geometry=buildGeometry(config,fonts[config.font]);$('stage').style.setProperty('--preview-width',geometry.width+'mm');$('stage').innerHTML=svgDocument(geometry,view,true);$('stage').className=`preview-stage mode-${view}`;$('dimensions').textContent=`${geometry.width.toFixed(1)} × ${geometry.height.toFixed(1)} mm`;for(const k of ['export-laser','export-uv','export-png','export-all'])$(k).disabled=false;}catch(e){geometry=null;$('stage').replaceChildren();const p=document.createElement('p');p.className='error';p.textContent=e.message;$('stage').append(p);$('dimensions').textContent='Dimensions à ajuster';for(const k of ['export-laser','export-uv','export-png','export-all'])$(k).disabled=true;}}
function filename(type){return `porte-cles-${config.text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/gi,'-').replace(/-+/g,'-')}-${type}`;}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);}
async function exportPDF(type){
 if(!geometry)return;
 const g=geometry,ids={laser:'export-laser',uv:'export-uv',all:'export-all'},name=filename(type==='all'?'complet':type)+'.pdf',button=$(ids[type]);button.disabled=true;
 // PDF complet : une seule page pour le laser, contour de découpe et gravure superposés. Tous les exports ont le même format : objet + marge.
 const pages=type==='all'?['engrave']:[type],page=pageSize(g),orientation=page.width>=page.height?'landscape':'portrait';
 const host=document.createElement('div');host.style.cssText='position:fixed;left:-10000px;top:0;pointer-events:none';
 try{
  document.body.appendChild(host);
  const pdf=new jsPDF({orientation,unit:'mm',format:[page.width,page.height],precision:8,compress:true});
  pdf.setProperties({title:name,subject:type==='all'?'Découpe laser (trait rouge) et gravure (noir) sur la même page':'',creator:'Digital Factory — Atelier porte-clés'});
  for(const [i,mode] of pages.entries()){
   if(i)pdf.addPage([page.width,page.height],orientation);
   // SVG numeric coordinates are millimetres; use unitless dimensions to avoid CSS px conversion.
   host.innerHTML=svgDocument(g,mode).replace(/width="[^"]+" height="[^"]+"/,`width="${page.width}" height="${page.height}"`);
   await pdf.svg(host.firstElementChild,{x:0,y:0,width:page.width,height:page.height});
  }
  download(pdf.output('blob'),name);toast(type==='all'?'PDF complet exporté : découpe en rouge et gravure en noir, à l’échelle 1:1.':'PDF vectoriel exporté à l’échelle 1:1.');
 }catch(e){toast('Le PDF n’a pas pu être préparé. Réessaie.');console.error(e);}finally{host.remove();button.disabled=!geometry;}
}
function crc32(bytes){let c=0xffffffff;for(const b of bytes){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;}
async function withDPI(blob){const png=new Uint8Array(await blob.arrayBuffer()),chunk=new Uint8Array(21),dv=new DataView(chunk.buffer);dv.setUint32(0,9);chunk.set([112,72,89,115],4);dv.setUint32(8,23622);dv.setUint32(12,23622);chunk[16]=1;dv.setUint32(17,crc32(chunk.slice(4,17)));const parts=[png.slice(0,33),chunk];for(let at=33;at<png.length;){const length=new DataView(png.buffer,png.byteOffset+at,4).getUint32(0);const end=at+length+12;if(String.fromCharCode(...png.slice(at+4,at+8))!=='pHYs')parts.push(png.slice(at,end));at=end;}return new Blob(parts,{type:'image/png'});}
async function exportPNG(){if(!geometry)return;const g=geometry,page=pageSize(g),button=$('export-png');button.disabled=true;let url;try{const svg=svgDocument(g,'uv').replace(/width="[^"]+" height="[^"]+"/,`width="${Math.round(page.width/25.4*600)}" height="${Math.round(page.height/25.4*600)}"`);url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));const image=new Image();await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('Le PNG n’a pas pu être préparé.'));image.src=url;});const canvas=document.createElement('canvas');canvas.width=Math.round(page.width/25.4*600);canvas.height=Math.round(page.height/25.4*600);canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);const png=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!png)throw Error('Le PNG n’a pas pu être préparé.');download(await withDPI(png),filename('uv-600ppp')+'.png');toast(`PNG transparent exporté · ${canvas.width} × ${canvas.height} pixels · 600 ppp`);}catch(e){toast(e.message);}finally{if(url)URL.revokeObjectURL(url);button.disabled=!geometry;}}
swatches('text-swatches','text');swatches('shape-swatches','shape');$('text').addEventListener('input',e=>{config.text=e.target.value;syncLineGap();$('char-count').textContent=`${[...config.text].length} / 18`;clearTimeout(timer);timer=setTimeout(()=>{render();previews();},120);});document.querySelectorAll('[data-font]').forEach(b=>b.addEventListener('click',()=>{config.font=b.dataset.font;sync();render();}));document.querySelectorAll('[data-position]').forEach(button=>button.addEventListener('click',()=>{
 const d=config.decorations[0], next=button.dataset.position;
 if(next===d.position)return;
 if(next==='both'){
  const current=d.position==='left'?'left':'right';
  editingSide=current==='left'?'right':'left';
  d[current+'Shape']=d.shape;
  d[editingSide+'Shape']??=d.shape==='star'?'heart':'star';
 }else if(d.position==='both'){
  d.shape=d[next+'Shape'];
 }
 d.position=next;
 sync();render();
}));
document.querySelectorAll('[data-side]').forEach(button=>button.addEventListener('click',()=>{
 editingSide=button.dataset.side;sync();
}));
$('shapes').addEventListener('click',event=>{
 const button=event.target.closest('[data-shape]');
 if(!button)return;
 const d=config.decorations[0];
 d[d.position==='both'?editingSide+'Shape':'shape']=button.dataset.shape;
 sync();render();
});
document.querySelectorAll('button[data-material]').forEach(b=>b.addEventListener('click',()=>{config.material=b.dataset.material;sync();render();}));document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{view=b.dataset.view;sync();render();}));$('text-color').addEventListener('input',e=>{config.textColor=e.target.value;sync();render();});$('shape-color').addEventListener('input',e=>{config.decorations[0].color=e.target.value;sync();render();});$('shape-size').addEventListener('input',e=>{config.decorations[0].size=+e.target.value;sync();render();});$('shape-gap').addEventListener('input',e=>{config.decorations[0].gap=+e.target.value;sync();render();});for(const k of ['width','border','hole'])$(k).addEventListener('input',e=>{config[k]=+e.target.value;if(k==='border'){$('border-value').textContent=`${config.border.toLocaleString('fr-BE')} mm`;$('border').setAttribute('aria-valuetext',$('border-value').textContent);}render();});$('line-gap').addEventListener('input',e=>{config.lineGap=+e.target.value;syncLineGap();render();});$('reset').addEventListener('click',()=>{config=initial();view='result';sync();render();previews();});$('export-laser').addEventListener('click',()=>{render();exportPDF('laser');});$('export-uv').addEventListener('click',()=>{render();exportPDF('uv');});$('export-png').addEventListener('click',()=>{render();exportPNG();});$('export-all').addEventListener('click',()=>{render();exportPDF('all');});
async function init(){
 sync();
 // Toutes les polices se chargent en parallèle ; l’aperçu s’affiche dès que la police choisie est prête.
 const jobs=Object.entries(FONT_FILES).map(([key,path])=>fetch(path).then(r=>{if(!r.ok)throw Error('Les polices ne sont pas disponibles. Recharge la page.');return r.arrayBuffer();}).then(buffer=>{fonts[key]=parseFont(buffer);previews();if(key===config.font)render();}));
 try{await Promise.all(jobs);registerTools();}catch(e){if(fonts[config.font])toast(e.message);else $('stage').textContent=e.message;}
}
function registerTools(){const ctx=document.modelContext;if(!ctx?.registerTool)return;const lifecycle=new AbortController();window.addEventListener('pagehide',()=>lifecycle.abort(),{once:true});const tools=[{name:'read_keychain',description:'Lire la composition et les dimensions actuelles du porte-clés.',inputSchema:{type:'object',properties:{},additionalProperties:false},annotations:{readOnlyHint:true,untrustedContentHint:false},execute:()=>({composition:structuredClone(config),dimensions:geometry?{width:geometry.width,height:geometry.height}:null})},{name:'configure_keychain',description:'Modifier le texte, la police, la couleur des lettres et le matériau aperçu du porte-clés affiché.',inputSchema:{type:'object',properties:{text:{type:'string',minLength:1,maxLength:18},font:{type:'string',enum:Object.keys(FONT_FILES)},material:{type:'string',enum:Object.keys(MATERIALS)},textColor:{type:'string',pattern:'^#[0-9a-fA-F]{6}$'}},additionalProperties:false},annotations:{readOnlyHint:false,untrustedContentHint:false},execute:input=>{if(!input||typeof input!=='object'||Object.keys(input).some(k=>!['text','font','textColor','material'].includes(k)))throw Error('Paramètres non reconnus.');if(input.text!==undefined&&(typeof input.text!=='string'||!input.text.trim()||[...input.text].length>18))throw Error('Texte non valide.');if(input.material!==undefined&&!MATERIALS[input.material])throw Error('Matériau non valide.');if(input.font!==undefined&&!FONT_FILES[input.font])throw Error('Police non valide.');if(input.textColor!==undefined&&!/^#[\da-f]{6}$/i.test(input.textColor))throw Error('Couleur non valide.');const next={...config,...input};buildGeometry(next,fonts[next.font]);config=next;sync();render();return {composition:structuredClone(config),dimensions:{width:geometry.width,height:geometry.height}};}}];for(const t of tools){try{Promise.resolve(ctx.registerTool(t,{signal:lifecycle.signal})).catch(()=>{});}catch{}}}
init();
