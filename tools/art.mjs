import {execFileSync as run} from 'node:child_process'
import {writeFileSync} from 'node:fs'
let seed=41
function rand(){ seed=seed*16807%2147483647; return seed/2147483647 }
const {hypot,sin,cos,atan2,exp,pow,max,min,abs,sqrt}=Math
const N=560, buf=Buffer.alloc(N*N*4)
function height(x,y) {
  let r=hypot(x,y), a=atan2(y,x)
  let radius=.89+.029*sin(a*5+.2)+.021*cos(a*3)+.016*cos(a*8+4)+.006*sin(a*16)+.005*sin(a*23)
  let edge=(radius-r)/.099, near=min(1,max(0,edge))
  let rim=.125*sqrt(near*(2-near))+.021*sin(a*5)*(1-abs(edge-1)/2)
  let wax=.048+.008*cos(7*x+2*y)+.004*sin(10*y-3*x)
  let t=min(1,max(0,(r-.689)/.104))
  let h=wax+(rim-wax)*t*t*(3-2*t)+.013*exp(-pow((r-.65)/.018,2))-.016*exp(-pow((r-.682)/.014,2))
  // Relief in the wax
  let dx=abs(x), dy=-y+.084
  let d=hypot(dx,dy-.155*sqrt(dx+.002)*2.65+.087)-.44
  let s=min(1,max(0,(-d+.02)/.068))
  h+=s*s*(3-2*s)*(.066-.09*d)-.014*exp(-pow((d-.012)/.02,2))
  return [h+.00045*sin(48*x+4*sin(27*y))*cos(65*y+sin(x*100)),edge]
}
for(let j=0;j<N;j++) for(let i=0;i<N;i++){
  let x=2*(i/N-.5),y=2*(j/N-.5),[z,e]=height(x,y)
  if(e<=0) continue
  let dx=(z-height(x+.005,y)[0])/.005,dy=(z-height(x,y+.005)[0])/.005
  let L=hypot(dx,dy,1)
  let shade=max(0,(.72-.5*dx-.55*dy)/L)
  let gloss=pow(max(0,(.92-.28*dx-.27*dy)/L),42)*132+pow(max(0,(.84+.46*dx+.28*dy)/L),32)*74
  let k=4*(j*N+i),grain=rand()*5, f=min(1,.42+z*7.8)
  ;[72+136*shade+grain,1+13*shade+grain,9+19*shade+grain].forEach((v,b)=>buf[k+b]=min(255,v*f+gloss*[1,.85,.66][b]))
  buf[k+3]=min(255,255*e*25)
}
function raw(b,n,name){run('convert',['-size',n+'x'+n,'-depth','8','rgba:-','-quality','93',name],{input:b})}
raw(buf,N,'dist/seal.webp')
let g=Buffer.alloc(384*384*4)
for(let i=0;i<384*384;i++) {let v=rand()*255;g.set([v,v,v,255],4*i)}
raw(g,384,'dist/grain.webp')
const out=[]
// Copperplate peonies, with veins running from the base of each petal.
const fix=n=>n.toFixed(2)
function leaf(x,y,a,w,h){
 out.push('<g transform="translate('+[x,y]+') rotate('+a+') scale('+[w,h]+')" stroke="url(#ink)" stroke-width=".65"><path fill="#31141d" d="M0 0Q-44 -52 8 -113Q37 -45 0 0Z"/><path d="M0 0Q-7 -54 8 -113"/>')
 for(let i=0;i<17;i++){let v=i/18;for(let s of [-1,1])out.push('<path stroke-width=".43" d="M'+[fix(-14*v*(1-v)+8*v*v),-96*v]+'q'+[s*4,-12,s*16*sin(3*v+.42),-24]+'"/>')}
 out.push('</g>')
}
out.push('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 540 620" fill="none"><defs><linearGradient id="ink" x2=".25" y2="1"><stop stop-color="#ffe0a5"/><stop offset=".45" stop-color="#c58559"/><stop offset=".9" stop-color="#895037"/></linearGradient><linearGradient id="rose" x2=".2" y2="1"><stop stop-color="#963548"/><stop offset=".35" stop-color="#5c1a30"/><stop offset="1" stop-color="#210f1a"/></linearGradient></defs>')
for(let k=0;k<3;k++) {
 let d=k*46
 out.push('<path d="M-20 580Q'+[130+d,120+d,490-d,65+d]+'" stroke="#bb815f" stroke-width="1.6"/>')
 for(let i=0;i<7;i++){let t=.22+i*.127,u=1-t;leaf(-20*u*u+2*u*t*(130+d)+t*t*(490-d),580*u*u+2*u*t*(120+d)+t*t*(65+d),i%2?80+rand()*38:rand()*34-21,.7+rand()*.64,.55+rand()*.55)}
}
function bloom(x,y,s,angle){
 out.push('<g transform="translate('+[x,y]+') rotate('+angle+') scale('+[s,s*.91]+')" stroke="url(#ink)" stroke-width="1.1">')
 for(let j=0;j<6;j++){
  let n=10-j
  for(let i=0;i<n;i++){
   let r=(1-j*.154)*(.88+rand()*.21)
   let tilt=rand()*23-20
   out.push('<g transform="rotate('+(360*i/n+j*49+rand()*17)+') scale('+[r,r]+') skewX('+tilt+')"><path fill="url(#rose)" d="M-5 0 C-64 -56 -112 -126 -76 -163 Q-62 -183 -44 -181 C-13 -200 -7 -179 17 -186 Q68 -192 77 -156 C115 -94 5 -19 -5 0Z"/>')
   for(let k=-14;k<15;k++){
    let b=k/14, end=-183+28*b*b+rand()*10
    out.push('<path stroke-width="'+fix(.29+rand()*.75)+'" opacity="'+fix(.36+rand()*.54)+'" d="M'+[b*31-4,-61-rand()*32]+'Q'+[b*105-2,-149,b*75,end]+'"/>')
   }
   out.push('<path d="M-77 -161 Q-58 -184 -34 -176 Q-11 -181 15 -179 Q58 -191 74 -155"/></g>')
  }
 }
 out.push('</g>')
}
const foliageEnd=out.length
bloom(154,307,1.04,11)
const largeEnd=out.length
bloom(294,108,.55,-42)
out.push('</svg>')
writeFileSync('tools/flowers.svg',out.join(''))
run('inkscape',['tools/flowers.svg','-w','1200','-o','tools/flowers.png'])
run('convert',['tools/flowers.png','-quality','94','dist/flowers.webp'])

// Final seal ornament. Keep the original petal geometry and optical centres,
// but export directly from the uncut paths, with room around all four sides.
const header=out[0].replace('0 0 540 620','-118.125 -135 1080 675')
const leaves=out.slice(1,foliageEnd).filter(v=>!v.startsWith('<path d="M-20 580Q')).join('')
const large=out.slice(foliageEnd,largeEnd).join('')
const small=out.slice(largeEnd,-1).join('')
function pair(parts){
  const side='<g transform="translate(219.375 221.484) rotate(64) translate(-270 -310)">'+parts+'</g>'
  return side+'<g transform="translate(843.75 0) scale(-1 1)">'+side+'</g>'
}
const ornament=header+pair(leaves)+pair(large)+
  '<g transform="translate(421.875 155) rotate(64) translate(-294 -108)">'+small+'</g></svg>'
const rendered=run('inkscape',['--pipe','--export-type=png','--export-width=1440','--export-filename=-'],{input:ornament,maxBuffer:12000000})
run('convert',['png:-','-quality','96','dist/finale.webp'],{input:rendered})
