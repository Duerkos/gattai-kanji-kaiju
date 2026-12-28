import {chromium} from 'playwright-core';import http from 'http';import fs from 'fs';
const D='/tmp/w/site';const srv=http.createServer((q,s)=>{const f=D+(q.url=='/'?'/index.html':q.url.split('?')[0]);if(!fs.existsSync(f)){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':f.endsWith('html')?'text/html':f.endsWith('css')?'text/css':f.endsWith('js')?'text/javascript':'application/json'});s.end(fs.readFileSync(f))}).listen(8123);
const [w,h,tag,lv='5']=process.argv.slice(2);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server']});
const p=await b.newPage({viewport:{width:+w,height:+h}});p.on('pageerror',e=>console.log('ERR',e.stack));p.on('console',m=>m.type()=='error'&&!/ERR_|404/.test(m.text())&&console.log('CON',m.text()));
await p.goto('http://localhost:8123/');await p.waitForFunction(()=>__gattai().L[5]);await p.waitForTimeout(500);
const st=(n)=>p.evaluate(async n=>{for(let i=0;i<n;i+=3){for(let j=0;j<3;j++){__stepq(1/30)}await 0;await new Promise(r=>setTimeout(r,0))}__step(1,.001)},n);
await p.evaluate(()=>{window.__stepq=d=>__step1(d)});
const shot=n=>p.screenshot({path:`/tmp/w/t/${tag}-${n}.jpg`,type:'jpeg',quality:80});
await st(9);await shot('menu');
await p.click(`#levels [data-v="${lv}"]`);await p.click('#start');await p.waitForFunction(()=>__gattai().G);
await st(60);await shot('wave');
const pick=(wrong)=>p.evaluate((wrong)=>{const g=__gattai();const G=g.G;const used=new Set;for(const q of (G.solo?[0]:G.k.p)){const m=g.pit.find(m=>!used.has(m)&&(wrong?(G.solo?g.P[m.id].k!=G.k:!G.k.p.some(z=>z[0]==m.id)):G.solo?g.P[m.id].k==G.k:m.id==q[0]));used.add(m);if(m)g.toggle(m)}return [G.k.k,G.k.w,G.solo,g.pit.length]},wrong);
let turns=0,shots={};
while(turns++<400){const s=await p.evaluate(()=>{const G=__gattai().G;return {ph:G.phase,n:G.n,boss:G.boss,hp:G.bossHP,score:G.score,lives:G.lives}});
 if(s.ph=='over')break;
 if(s.ph=='pick'){const wrong=s.n==2&&!shots.wrong;if(wrong){shots.wrong=1;await pick(1);await st(12);await shot('wrong');continue}
  console.log(JSON.stringify(await pick()),JSON.stringify(s));if(!shots.sel){shots.sel=1;await st(3);await shot('sel');await st(27);await shot('fuse')}else await st(12);}
 else if(s.ph=='quiz'){if(!shots.quiz){shots.quiz=1;await st(6);await p.waitForTimeout(1200);await shot('quiz')}
  await p.evaluate(()=>{const G=__gattai().G;const o=[...document.querySelectorAll('#opts button')];(o.find(b=>G.word.includes(b.textContent))||o[0]).click()});await st(9);if(!shots.beam&&s.n!=1){shots.beam=1;console.log("gl",await p.evaluate(()=>{const g=document.getElementById("gl");return [g.getContext("webgl2")?.isContextLost(),g.width,g.height]}));await shot('beam');await st(20);await shot('shout')}}
 else await st(12);
 if(s.boss&&!shots.boss&&s.ph=='pick'){shots.boss=1;await shot('boss')}
}
await st(3);await shot('over');console.log('turns',turns);
await p.evaluate(()=>document.querySelector('.got button').click());await p.waitForTimeout(900);await shot('study');
await p.click('#shut');await p.click('#home');await p.click('#opendex');await p.waitForTimeout(300);await shot('dex');
console.log('overflow',await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]));await b.close();srv.close();
