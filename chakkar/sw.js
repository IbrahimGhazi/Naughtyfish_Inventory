/* Newest page first, saved copy when offline. Libraries and fonts come from the cache, so change the cache name when updating /lib. */
const C='chakkar-5',LIB=/^https:\/\/(fonts\.gstatic\.com\/|fonts\.googleapis\.com\/css)/;
const LIBS=['/velocity.js','/districts.js','/coachwork.js','/paddock.css','/paddock.js','/art-direction.js','/lib/type/barlow-condensed-latin-600-normal.woff2','/lib/type/barlow-condensed-latin-800-italic.woff2',...Array.from({length:6},(_,i)=>'/lib/circuits/'+i+'.jpg'),'/lib/addons/postprocessing/EffectComposer.js','/lib/addons/postprocessing/MaskPass.js','/lib/addons/postprocessing/OutputPass.js','/lib/addons/postprocessing/Pass.js','/lib/addons/postprocessing/RenderPass.js','/lib/addons/postprocessing/ShaderPass.js','/lib/addons/postprocessing/UnrealBloomPass.js','/lib/addons/shaders/CopyShader.js','/lib/addons/shaders/LuminosityHighPassShader.js','/lib/addons/shaders/OutputShader.js','/lib/addons/utils/BufferGeometryUtils.js','/lib/peerjs.min.js','/lib/three.core.min.js','/lib/three.module.min.js'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['/','/manifest.webmanifest','/icon-180.png','/icon-192.png','/icon-512.png',...LIBS])))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('chakkar-')&&n!=C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
const lib=async(c,u)=>{const h=await c.match(u);if(h)return h;const r=await fetch(u,{mode:'cors',credentials:'omit'});if(r.ok)await c.put(u,r.clone());return r};
addEventListener('message',e=>{if(Array.isArray(e.data))e.waitUntil(caches.open(C).then(c=>Promise.all(e.data.filter(u=>LIB.test(u)).map(u=>lib(c,u).catch(()=>{})))))});
addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET')return;
 if(LIB.test(q.url))return e.respondWith(caches.open(C).then(c=>lib(c,q.url)));
 if(u.origin!=location.origin)return;if(u.pathname.startsWith('/lib/'))return e.respondWith(caches.open(C).then(c=>lib(c,u.pathname)));
 const key=q.mode=='navigate'?'/':u.pathname;
 e.respondWith(caches.open(C).then(async c=>{try{const r=await Promise.race([fetch(q),new Promise((_,n)=>setTimeout(()=>n(Error('slow')),6000))]);if(r.ok&&(key!='/'||u.pathname=='/'))await c.put(key,r.clone());return r}catch(x){const h=await c.match(key);if(h)return h;return fetch(q)}}))});
