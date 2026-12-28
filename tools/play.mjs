import {chromium} from 'playwright-core';import http from 'http';import fs from 'fs';import {execFileSync} from 'child_process';
const UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36';const [w,h,tag,lv,port,full]=process.argv.slice(2);const D='/home/user/gattai';const srv=http.createServer((q,s)=>{const f=D+(q.url=='/'?'/index.html':q.url);if(!fs.existsSync(f)){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':f.endsWith('html')?'text/html':f.endsWith('css')?'text/css':f.endsWith('js')?'text/javascript':'application/json'});s.end(fs.readFileSync(f))}).listen(+port);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']});
const p=await b.newPage({viewport:{width:+w,height:+h}});await p.route(/fonts\.g/,r=>{try{r.fulfill({body:execFileSync('curl',['-sf','-A',UA,r.request().url()],{maxBuffer:3e7}),contentType:r.request().url().includes('css2')?'text/css':'font/woff2',headers:{'access-control-allow-origin':'*'}})}catch{r.abort()}});await p.addInitScript(()=>{const o=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,a){return o.call(this,t,t[0]=='w'?{...a,preserveDrawingBuffer:true}:a)}});
p.on('pageerror',e=>console.log('ERR',e.stack));p.on('console',m=>m.type()=='error'&&!/ERR_|404/.test(m.text())&&console.log('CON',m.text()));
await p.goto(`http://localhost:${port}/`);await p.waitForFunction(()=>__gattai().L[5]);
const st=n=>p.evaluate(async n=>{for(let i=0;i<n;i++){__step1(1/30);if(i%3==0)await new Promise(r=>setTimeout(r,0))}__step(1,.001)},n);const done={};
const shot=async n=>{if(done[n])return;done[n]=1;await p.waitForTimeout(350);await p.evaluate(()=>__step(1,.001));await p.screenshot({path:`/tmp/w/t/${tag}-${n}.jpg`,type:'jpeg',quality:85})};
await st(20);
if(process.argv[8]){const lvl=process.argv[8];await p.evaluate(()=>0);const ks=[...'語森気電楽休'];for(const [i,c] of ks.entries()){await p.evaluate(c=>{const g=__gattai();const k=Object.values(g.L).flat().find(k=>k.k==c);if(!k)return;__show(k)},c)}}
await shot('menu');await p.click(`#levels [data-v="${lv}"]`);await p.click('#start');await p.waitForFunction(()=>__gattai().G);await st(3);
const state=()=>p.evaluate(()=>{const G=__gattai().G;return {ph:G.phase,mode:G.mode,k:G.k.k+G.k.w,n:G.n,boss:G.boss,left:G.left?.length,solo:G.solo,isNew:G.isNew,score:G.score,lives:G.lives}});
let last='';for(let i=0;i<500;i++){const s=await state();if(s.ph=='over')break;const id=s.k+s.n+s.boss;if(id!=last){last=id;console.log(JSON.stringify(s))}
 if(s.ph=='pick'&&s.mode=='balloon'){await st(24);await shot('bal'+(s.isNew?'New':'')+(s.solo?'Solo':''));await st(6);
  if(!done.laugh&&!s.solo){await p.evaluate(()=>{const g=__gattai();const m=g.pit.find(m=>!m.fly&&!g.G.k.p.some(q=>g.same(m.id,q[0])));g.hurl(m)});await st(18);await shot('laugh');await st(20)}
  await p.evaluate(()=>{const g=__gattai(),G=g.G;if(G.phase!='pick'||!G.left.length)return;const m=g.pit.find(m=>!m.fly&&(G.solo||g.same(m.id,G.k.p[G.left[0]][0])));if(!m)throw Error('no root for '+G.k.k);g.hurl(m)});await st(17);await shot('ouch');if(!done.hurt&&s.n==2){await p.evaluate(()=>{__gattai().G.gauge=1});await st(17);await shot('hurt');await st(40)}}
 else if(s.ph=='pick'){await st(24);await shot('fuse');await p.evaluate(()=>{const g=__gattai(),G=g.G,u=new Set;for(const q of (G.solo?[0]:G.k.p)){const m=g.pit.find(m=>!u.has(m)&&m.id==q[0]);u.add(m);g.toggle(m)}});await st(12)}
 else if(s.ph=='name'){await st(12);await shot('name');await p.evaluate(()=>{const G=__gattai().G;[...document.querySelectorAll('#opts button')].find(b=>b.textContent==G.k.w).click()});await st(9);await shot('blast');await st(26);await shot('lastword');await p.evaluate(()=>{__gattai().G.skip=true});}
 else if(s.ph=='quiz'){await p.evaluate(()=>{const G=__gattai().G;[...document.querySelectorAll('#opts button')].find(b=>G.word.includes(b.textContent)).click()});await st(9)}
 else {if(s.ph=='bye'){await st(14);await shot('bye')}await st(6);await p.evaluate(()=>{__gattai().G.skip=true})}
 if(s.boss&&s.ph=='pick')await shot('boss');if(!full&&done.bye&&s.n>3)break;}
await shot('over');console.log(JSON.stringify(await state()));await b.close();srv.close();
