// Franjas vacias: energia de borde por fila, llevada a coordenadas de pagina, contra la referencia de la misma pagina.
const fs=require('fs'),{spawnSync}=require('child_process'),S='./';
const W=201,H=437,T0=72,T1=392,R=T1-T0,N=1300; // 2 pt por fila; contenido entre 144 y 784 pt
function cuadros(m,t,d){const r=spawnSync('ffmpeg',['-hide_banner','-ss',t.toFixed(3),'-i',S+m+'/video.mp4','-t',''+d,'-fps_mode','passthrough','-vf',`showinfo,scale=${W}:${H}:flags=area,format=gray`,'-f','rawvideo','-'],{maxBuffer:1e9});
 const pt=[...r.stderr.toString().matchAll(/pts_time:([\d.]+)/g)].map(x=>+x[1]),b=r.stdout,n=Math.min(pt.length,Math.floor(b.length/W/H)),E=[];
 for(let i=0;i<n;i++){const e=new Float32Array(R);for(let j=0;j<R;j++){let s=0,o=(i*H+j+T0)*W;for(let x=10;x<190;x++)s+=Math.abs(b[o+x+1]-b[o+x]);e[j]=s/180;}E.push(e);}return[pt.slice(0,n),E];}
const interp=(p,t)=>{if(t<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(t<=p[i][0]){const a=p[i-1],b=p[i];return a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]||1);}return p[p.length-1][1];};
const suave=a=>a.map((_,i)=>{let s=0;for(let k=-7;k<=7;k++)s+=a[i+k]||0;return s/15;});
const ms=process.argv.slice(2);let D=[];
for(const m of ms){const off=JSON.parse(fs.readFileSync(S+m+'/desfase.json'));
 for(const l of fs.readFileSync(S+m+'/qa.jsonl','utf8').split('\n').filter(Boolean)){const e=JSON.parse(l);if(e.evento!='scroll')continue;
  const z=/screen-(home|stats)/.exec(e.zona),p=e.puntos;if(!z||Math.abs(p[p.length-1][1]-p[0][1])<300)continue;
  const t0=p[0][0]/1000+off-.1,[pt,E]=cuadros(m,t0,1.1);
  D.push({m,modo:/light/.test(m)?'l':'d',z:z[1],dir:p[p.length-1][1]<p[0][1]?'sube':'baja',pt,E,t0,y:pt.map(t=>interp(p,(t+t0-off)*1000)/2)});}}
for(const modo of['l','d'])for(const z of['home','stats']){const X=D.filter(d=>d.z==z&&d.modo==modo);if(!X.length)continue;X.forEach(d=>d.s=d.y.map(Math.round));let ref;
 for(let it=0;it<4;it++){const acc=Array.from({length:N},()=>[]);
  for(const d of X)d.E.forEach((e,i)=>{for(let j=0;j<R;j++){const q=d.s[i]+j+T0;if(q>=0&&q<N)acc[q].push(e[j]);}});
  ref=acc.map(c=>c.length>3?c.sort((a,b)=>a-b)[Math.floor(c.length*.6)]:0);
  for(const d of X)d.E.forEach((e,i)=>{let b=1e9,bs=0;for(let s=-75;s<=75;s++){let c=0,n=0,k=Math.round(d.y[i])+s+T0;for(let j=0;j<R;j+=1){const q=k+j;if(q>=0&&q<N){c+=Math.min(Math.abs(e[j]-ref[q]),4);n++;}}c=c/n+Math.abs(s)*.0008;if(c<b){b=c;bs=s;}}d.s[i]=Math.round(d.y[i])+bs;});}
 for(const d of X)d.v=d.E.map((e,i)=>{const f=suave([...e].map((_,j)=>ref[d.s[i]+j+T0]||0)),g=suave([...e]);let c=0,b=0,p=0;for(let j=0;j<R;j++){c=f[j]>1.2&&g[j]<.25*f[j]?c+1:0;const borde=d.dir=='sube'?(j-c+1)*2<=40:(R-1-j)*2<=60;if(borde&&c>b){b=c;p=j;}}d.p=d.p||[];d.p[i]=(p-b+T0)*2;const pos=d.s[i]*2;return pos<0||pos>(z=='home'?1421:1448)?0:b*2;});}
for(const d of D){d.ms=0;const mal=[];d.v.forEach((v,i)=>{if(v>=40){const dt=(d.pt[i+1]??d.pt[i]+.0167)-d.pt[i];d.ms+=dt*1000;mal.push([Math.round(1000*d.pt[i]),v,d.p[i]]);}});
 console.log(d.m.padEnd(18),d.z.padEnd(5),d.dir,'vacio',(d.ms.toFixed(0)+' ms').padStart(7),' max',Math.max(...d.v),'pt',JSON.stringify(mal.slice(0,14)));}
fs.writeFileSync(S+'detecta.json',JSON.stringify(D.map(({m,z,dir,ms,v,p,t0,pt})=>({m,z,dir,ms,v,p,t0,pt}))));
