const SK='cnc-v13-key.v2';
const b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('exa-lock',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const key=async()=>{const db=await idb();return new Promise((ok,no)=>{const q=db.transaction('k').objectStore('k').get(SK);q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)})};
async function dec(D,raw){
  const m=await crypto.subtle.importKey('raw',raw.slice(32),{name:'HMAC',hash:'SHA-256'},false,['verify']);
  if(!await crypto.subtle.verify('HMAC',m,b(D.chk),new TextEncoder().encode(D.chkmsg)))throw 'pw';
  const iv=b(D.iv),ct=b(D.ct),ivct=new Uint8Array(iv.length+ct.length);ivct.set(iv);ivct.set(ct,iv.length);
  if(!await crypto.subtle.verify('HMAC',m,b(D.mac),ivct))throw 'bad';
  const k=await crypto.subtle.importKey('raw',raw.slice(0,32),'AES-CBC',false,['decrypt']);
  const t=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-CBC',iv:iv},k,ct));
  if(!t.startsWith(D.mark))throw 'bad';
  return t.slice(D.mark.length);
}
async function handle(req){
  const res=await fetch(req);
  if(!res.ok||!(res.headers.get('content-type')||'').includes('text/html'))return res;
  const txt=await res.clone().text();
  const m=txt.match(/\(\(\)=>\{const D=(\{[^\n]*\});\n/);
  if(!m)return res;
  let s;try{s=await key()}catch(x){}
  if(!s)return res;
  try{const h=await dec(JSON.parse(m[1]),b(s));return new Response(h,{status:200,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})}catch(x){return res}
}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;if(r.mode!=='navigate'&&r.destination!=='document'&&r.destination!=='iframe')return;e.respondWith(handle(r))});
