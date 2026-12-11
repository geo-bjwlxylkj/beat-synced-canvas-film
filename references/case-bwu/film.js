/* 宝鸡文理学院 43.00 秒宣传片 · 逐帧绘制母版
   坐标按 1280×720 编写，渲染时放大到 1920×1080。
   结构沿用《高校快剪宣传片复刻手册》母版：17 段、1290 帧、30 fps。 */

const canvas=document.querySelector('canvas'), g=canvas.getContext('2d',{alpha:false});
const W=1280,H=720;
const paper='#F1EADD', ink='#1E1917', brand='#9A1B1B', hot='#C0231F', brick='#A8503A', bronze='#4C6A5B';
const sans='"Microsoft YaHei","Noto Sans SC",sans-serif';
const serif='"Noto Serif SC","Microsoft YaHei",serif';
const mono='"DejaVu Sans Mono",monospace';
const images={};
const projectAssets='crowd president gate hall bowen lake ting reading oldgate birdseye four badge crowd2 his0 his1 his2 his3 his4 his5 his6'.split(' ');

const range=(n,a,b)=>Math.max(0,Math.min(1,(n-a)/(b-a)));
const smooth=x=>x*x*(3-2*x);
const ease=x=>1-Math.pow(1-x,3);
const mix=(a,b,p)=>a+(b-a)*p;
const loadImage=(path)=>new Promise((resolve,reject)=>{let img=new Image;img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('Missing '+path));img.src=path});

function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function rounded(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function circle(x,y,r,c){if(r<=0)return;g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function lines(coords,c,width=1){if(!coords.length)return;g.beginPath();g.moveTo(...coords[0]);for(let i=1;i<coords.length;i++)g.lineTo(...coords[i]);g.strokeStyle=c;g.lineWidth=width;g.stroke()}
function txt(text,x,y,size,color=ink,weight=400,family=sans,align='left'){g.fillStyle=color;g.font=(Math.round(weight/100)*100)+' '+size+'px '+family;g.textAlign=align;g.textBaseline='alphabetic';g.fillText(text,x,y)}
function type(text,x,y,size,color,align='left'){txt(text,x,y,size,color,500,mono,align)}
function cover(image,x,y,w,h,zoom=1,px=.5,py=.5){
 if(typeof image==='string') image=images[image];
 const scale=Math.max(w/image.width,h/image.height)*zoom, sw=w/scale,sh=h/scale;
 g.drawImage(image,(image.width-sw)*px,(image.height-sh)*py,sw,sh,x,y,w,h);
}
function fit(key,x,y,w,h){const im=images[key],s=Math.min(w/im.width,h/im.height);g.drawImage(im,x+(w-im.width*s)/2,y+(h-im.height*s)/2,im.width*s,im.height*s)}
function grad(x,y,x2,y2,stops){const gr=g.createLinearGradient(x,y,x2,y2);stops.forEach(([p,c])=>gr.addColorStop(p,c));return gr}
function withAlpha(alpha,fun){g.save();g.globalAlpha*=Math.max(0,Math.min(1,alpha));fun();g.restore()}
function frameBox(x,y,w,h,c,weight=1){g.strokeStyle=c;g.lineWidth=weight;g.strokeRect(x,y,w,h)}
function mapped(x,y,s,fn){g.save();g.translate(x,y);g.scale(s,s);fn();g.restore()}
function tracked(s,x,y,size,gap,color){g.font='600 '+size+'px '+sans;const letters=[...s], widths=letters.map(c=>g.measureText(c).width);let at=x-(widths.reduce((a,b)=>a+b,0)+gap*(letters.length-1))/2;for(let i=0;i<letters.length;i++){txt(letters[i],at,y,size,color,600);at+=widths[i]+gap}}

/* 校徽：seal.png 为现行彩色校徽，858px，已裁成圆形透明底。 */
function emblem(cx,cy,width){
 const seal=images.seal;
 g.drawImage(seal,cx-width/2,cy-width/2,width,width);
}
function wordmark(cx,cy,width){const im=images.wordmark,hh=width*im.height/im.width;g.drawImage(im,cx-width/2,cy-hh/2,width,hh)}

let seed=19980516;function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const stars=Array.from({length:275},()=>[random()*W,random()*H,random()]);
const grain=document.createElement('canvas');grain.width=grain.height=140;let gg=grain.getContext('2d'),gd=gg.createImageData(140,140);
for(let i=0;i<gd.data.length;i+=4){const v=random()>.5?255:0;gd.data[i]=gd.data[i+1]=gd.data[i+2]=v;gd.data[i+3]=Math.floor(16*random())}gg.putImageData(gd,0,0);
const texture=g.createPattern(grain,'repeat');
function sheet(){rect(0,0,W,H,paper);rect(0,0,W,H,texture)}

function keys(f, points) {
  if (f<=points[0][0]) return points[0][1];
  for (let i=1;i<points.length;i++){
    const [end,val]=points[i],[start,prev]=points[i-1];
    if(f<=end) return mix(prev,val,smooth(range(f,start,end)));
  }
  return points[points.length-1][1];
}
/* 鼓点上的分档过渡：从上一档缓动到新档，带一点过冲，起势落在拍点上 */
const back=x=>{const c=1.7;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
function pop(f,beat,delta,dur=5){return delta*back(range(f,beat,beat+dur))}
function tap(f,start,duration=6){const t=range(f,start,start+duration);return Math.sin(Math.PI*t)*(1-t)}
function camera(x,y,z,fn,tx=640,ty=360){
  g.save();g.translate(tx,ty);g.scale(z,z);g.translate(-x,-y);fn();g.restore();
}
function ring(x,y,r,c,w=1){
  if(r<=0)return;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.strokeStyle=c;g.lineWidth=w;g.stroke();
}
function ellipseLine(x,y,rx,ry,rot,c,w=1,lo=0,hi=Math.PI*2){
  if(rx<.1||ry<.1||hi<=lo)return;
  g.beginPath();g.ellipse(x,y,rx,ry,rot,lo,hi);g.strokeStyle=c;g.lineWidth=w;g.stroke();
}
function vignette(power=.24){
 const v=g.createRadialGradient(625,340,205,640,350,790);
 v.addColorStop(0,'rgba(35,20,16,0)');v.addColorStop(.7,'rgba(46,26,22,'+power*.23+')');v.addColorStop(1,'rgba(38,20,18,'+power+')');rect(0,0,W,H,v);
}
function borderGlow(x,y,r,color){
 const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'rgba(196,90,80,0)');circle(x,y,r,a);
}
function burst(f,seq) {return seq.reduce((s,v)=>s+tap(f,v,6),0)}
function widthOf(t,size,weight,face){g.font=(Math.round(weight/100)*100)+' '+size+'px '+face;return g.measureText(t).width}
function fitSize(text,weight,face,maxWidth,start){let s=start;while(s>8&&widthOf(text,s,weight,face)>maxWidth)s-=2;return s}

/* ---------- 1. 开场 0–77：定位寻踪（点光 → 地球 → 穿云 → 夜光地图 → 陕西 → 宝鸡） ----------
   数据取自 window.GEO（Natural Earth 110m 公有领域 + DataV.GeoAtlas 公开边界）。
   前 62 帧无鼓点，全部为连续缓动：地球自转式接近 → 云层掠过 → 全国夜光图缩放 → 陕西省 → 宝鸡市 → 校区。 */
const GEO=window.GEO, D2R=Math.PI/180;
const mercY=lat=>Math.atanh(Math.sin(lat*D2R))/D2R;
const BX=GEO.baoji[0], BY=GEO.baoji[1];
const CAMPUS=[107.197,34.344];   // 高新校区（高新大道1号一带）
const SX_POLY=(GEO.prov.find(p=>p.n.includes('陕西'))||GEO.prov[0]);   // 省级轮廓用于高亮
const BJ_POLY=(GEO.sx.find(c=>c.n.includes('宝鸡'))||GEO.sx[1]);       // 地市级轮廓

// 正交投影：视线坐标（x 右、y 上、z 朝观察者）
function g3(lon,lat,lon0,lat0){
 const p=lat*D2R,d=(lon-lon0)*D2R,p0=lat0*D2R;
 return [Math.cos(p)*Math.sin(d),
   Math.cos(p0)*Math.sin(p)-Math.sin(p0)*Math.cos(p)*Math.cos(d),
   Math.sin(p0)*Math.sin(p)+Math.cos(p0)*Math.cos(p)*Math.cos(d)];
}
// 半球裁剪（z≥0），沿大圆方向归一化插值
function clipHemi(a){
 const out=[];
 for(let i=0;i<a.length;i++){
  const p=a[i],q=a[(i+1)%a.length],ip=p[2]>=0,iq=q[2]>=0;
  if(ip)out.push(p);
  if(ip!==iq){
   const t=p[2]/(p[2]-q[2]);
   let x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t;
   const n=Math.hypot(x,y)||1;out.push([x/n,y/n,0]);
  }
 }
 return out;
}
// 高新校区一带街图：依公开地图概略描摹（创新路—学子路、滨河路—高新大道）
const LM={
 water:[[106.9000,34.3510],[107.1700,34.3524],[107.1810,34.3528],[107.1910,34.3524],[107.2010,34.3530],
        [107.2110,34.3526],[107.2240,34.3532],[107.5000,34.3542],[107.5000,34.3582],[107.2240,34.3572],
        [107.2110,34.3570],[107.2010,34.3574],[107.1910,34.3568],[107.1810,34.3572],[107.1700,34.3566],
        [106.9000,34.3556]],
 campus:[[107.1900,34.3394],[107.1998,34.3394],[107.1998,34.3432],[107.2043,34.3432],
         [107.2043,34.3500],[107.1972,34.3500],[107.1972,34.3476],[107.1900,34.3476]],
 roads:[
  [[107.100,34.3386],[107.300,34.3386],2.4],   // 高新大道
  [[107.100,34.3502],[107.300,34.3502],2.0],   // 滨河路
  [[107.100,34.3588],[107.300,34.3588],1.7],   // 滨河北路
  [[107.100,34.3308],[107.300,34.3308],2.0],   // 渭滨大道
  [[107.100,34.3632],[107.300,34.3632],1.5],   // 大庆路
  [[107.1892,34.3250],[107.1892,34.3502],1.8], // 创新路
  [[107.2052,34.3250],[107.2052,34.3502],1.8], // 学子路
  [[107.2122,34.3250],[107.2122,34.3502],1.6], // 和谐路
  [[107.1852,34.3250],[107.1852,34.3600],1.4]  // 团结渭河大桥
 ],
 school:[107.2002,34.3396,107.2043,34.3430],   // 宝鸡中学
 fields:[[107.1920,34.3420,107.1964,34.3462],[107.1970,34.3446,107.1996,34.3472]],
 bld:[[107.1906,34.3400,107.1928,34.3416],
      [107.1910,34.3460,107.1932,34.3474],
      [107.1986,34.3444,107.2016,34.3456],
      [107.1990,34.3462,107.2012,34.3472],
      [107.1978,34.3472,107.2034,34.3494]]
};
// 周边建筑体块：确定性散布（高新大道以南 / 渭河以北 / 学子路—和谐路 / 创新路以西）
const LM_BLOCKS=[];
[[107.175,107.224,34.3314,34.3382],
 [107.176,107.224,34.3590,34.3628],
 [107.2056,107.2118,34.3346,34.3496],
 [107.178,107.1886,34.3346,34.3498]].forEach(([x0,x1,y0,y1],d)=>{
 for(let i=0;i<6;i++)for(let j=0;j<4;j++){
  if((i*3+j*5+d*7)%6===0)continue;
  const u=i/6+.03+((i*7+j*13+d)%4)*.012, v=j/4+.04+((i*5+j*11+d*3)%3)*.02;
  const bw=(x1-x0)/6*(.34+((i*11+j*7+d*5)%4)*.05), bh=(y1-y0)/4*(.34+((i*5+j*13+d)%3)*.05);
  LM_BLOCKS.push([x0+(x1-x0)*u,y0+(y1-y0)*v,x0+(x1-x0)*u+bw,y0+(y1-y0)*v+bh]);
 }
});



function opener(f){
 rect(0,0,W,H,'#03060b');
 /* 一镜到底：同一正交投影，半径按对数增长 —— 地球 → 全国 → 陕西 → 宝鸡 → 高新校区街图，全程不换镜头、不用云遮 */
 const cx=640,cy=362,lon0=CAMPUS[0],lat0=CAMPUS[1];
 const RK=[[0,430],[8,700],[16,1500],[24,4000],[32,12000],[40,40000],[46,120000],[52,400000],[58,1000000],[64,1600000],[70,1900000],[76,2000000]];
 const R=Math.exp((()=>{for(let i=1;i<RK.length;i++)if(f<=RK[i][0]){const [f0,r0]=RK[i-1],[f1,r1]=RK[i];return Math.log(r0)+(Math.log(r1)-Math.log(r0))*(f-f0)/(f1-f0)}return Math.log(2000000)})());
 const ppd=R*Math.PI/180*Math.cos(lat0*Math.PI/180);
 const px=v=>[cx+R*v[0],cy-R*v[1]];
 const cl=a=>Math.max(0,Math.min(1,a));
 // 各层透明度都由当前半径驱动，保证任何帧之间连续
 const starA=cl(1-smooth(range(R,470,720)));
 const earthA=cl(range(f,1,5));
 const sphereA=cl(1-smooth(range(R,800,1700)));
 const atmoA=cl(1-smooth(range(R,650,1300)));
 const rimA=cl(1-smooth(range(R,540,780)));
 const gratA=.10*cl(1-smooth(range(R,700,1500)));
 const shadeA=cl(1-smooth(range(R,700,1500)));
 const coastA=.46*cl(1-smooth(range(R,2800,8000)));
 const landA=cl(1-smooth(range(R,700,1300)));
 const provFillA=smooth(range(R,900,1700))*cl(1-smooth(range(R,14000,22000)));
 const provBdA=.30*smooth(range(R,900,1700))*cl(1-smooth(range(R,16000,26000)));
 const lightA=cl(1-smooth(range(R,9000,16000)));
 const hlA=smooth(range(R,2600,4500))*cl(1-smooth(range(R,14000,22000)));
 const nameA=smooth(range(R,1000,1500))*cl(1-smooth(range(R,2500,3300)));
 const sxA=smooth(range(R,2400,3600))*cl(1-smooth(range(R,7000,9500)));
 const bjA=smooth(range(R,8500,14000));
 const bjBdA=smooth(range(R,8500,14000))*cl(1-smooth(range(R,50000,85000)));
 const bjNameA=smooth(range(R,13500,20000))*cl(1-smooth(range(R,22000,30000)));
 const campA=smooth(range(R,40000,90000))*cl(1-smooth(range(R,450000,900000)));
 const lm=smooth(range(R,50000,160000));

 // 星空
 if(starA>0)stars.forEach(([x,y,t])=>circle(x,y,.6+t*1.1,'rgba(186,208,234,'+(starA*(.18+t*.5)).toFixed(3)+')'));

 // 起点光点
 if(f<7){
  const sp=1-range(f,4,7);
  const sg=g.createRadialGradient(cx,cy,0,cx,cy,34+36*sp);
  sg.addColorStop(0,'rgba(176,222,255,'+(.9*sp)+')');
  sg.addColorStop(.35,'rgba(120,186,255,'+(.4*sp)+')');
  sg.addColorStop(1,'rgba(120,180,255,0)');
  circle(cx,cy,72,sg);
  circle(cx,cy,2.2,'rgba(236,248,255,'+(.95*sp)+')');
 }

 // 大气辉光
 if(atmoA>0){
  const at=g.createRadialGradient(cx,cy,R*.96,cx,cy,R*1.34);
  at.addColorStop(0,'rgba(86,148,214,'+(.30*atmoA*earthA)+')');
  at.addColorStop(.5,'rgba(56,110,180,'+(.12*atmoA*earthA)+')');
  at.addColorStop(1,'rgba(40,80,150,0)');
  circle(cx,cy,R*1.34,at);
 }
 // 球体底色
 if(earthA>0&&sphereA>0&&R<3000){
  const sp=g.createRadialGradient(cx-R*.34,cy-R*.38,R*.08,cx,cy,R*1.02);
  sp.addColorStop(0,'#13294a');sp.addColorStop(.62,'#0b1a30');sp.addColorStop(1,'#061020');
  g.globalAlpha=sphereA*earthA;circle(cx,cy,R,sp);g.globalAlpha=1;
 }

 g.save();g.globalAlpha=earthA;
 // 世界陆地
 if(landA>0||coastA>0)for(const ring of GEO.world){
  const c=clipHemi(ring.map(([lo,la])=>g3(lo,la,lon0,lat0)));
  if(c.length<3)continue;
  g.beginPath();
  for(let i=0;i<c.length;i++){const [x,y]=px(c[i]);i?g.lineTo(x,y):g.moveTo(x,y)}
  g.closePath();
  if(landA>0){g.fillStyle='rgba(21,40,64,'+landA+')';g.fill()}
  if(coastA>0){g.strokeStyle='rgba(112,166,220,'+coastA+')';g.lineWidth=1;g.stroke()}
 }
 // 经纬网
 if(gratA>0){
  g.strokeStyle='rgba(130,170,214,'+gratA+')';g.lineWidth=1;
  for(let lo=-180;lo<180;lo+=30){
   g.beginPath();let pen=false;
   for(let la=-72;la<=72;la+=3){const v=g3(lo,la,lon0,lat0);
    if(v[2]>=0){const [x,y]=px(v);pen?g.lineTo(x,y):g.moveTo(x,y);pen=true}else pen=false}
   g.stroke();
  }
  for(let la=-60;la<=60;la+=20){
   g.beginPath();let pen=false;
   for(let lo=-180;lo<=180;lo+=3){const v=g3(lo,la,lon0,lat0);
    if(v[2]>=0){const [x,y]=px(v);pen?g.lineTo(x,y):g.moveTo(x,y);pen=true}else pen=false}
   g.stroke();
  }
 }
 // 夜光
 if(lightA>0)for(const [lo,la,b] of GEO.lights){
  if(lo<70||lo>140||la<8||la>56)continue;
  const v=g3(lo,la,lon0,lat0);if(v[2]<.04)continue;
  const [x,y]=px(v),r=.7+b*.9;
  circle(x,y,r*2.6,'rgba(255,198,120,'+(.10*b*lightA*v[2]).toFixed(3)+')');
  circle(x,y,r,'rgba(255,214,150,'+(.85*lightA*v[2]).toFixed(3)+')');
 }
 // 明暗
 if(shadeA>0){
  const sh=g.createRadialGradient(cx-R*.34,cy-R*.38,R*.2,cx,cy,R*1.06);
  sh.addColorStop(0,'rgba(2,6,12,0)');sh.addColorStop(.68,'rgba(2,6,12,'+(.10*shadeA)+')');sh.addColorStop(1,'rgba(2,7,14,'+(.62*shadeA)+')');
  circle(cx,cy,R,sh);
 }
 if(rimA>0)ring(cx,cy,R*.998,'rgba(158,206,255,'+(.34*rimA)+')',1.2);
 // 省面
 if(provFillA>0){
  const fill=g.createLinearGradient(0,0,0,H);
  fill.addColorStop(0,'rgba(11,26,43,'+provFillA+')');fill.addColorStop(1,'rgba(8,20,34,'+provFillA+')');
  for(const p of GEO.prov)for(const ring of p.r){
   g.beginPath();
   for(let i=0;i<ring.length;i++){const [x,y]=px(g3(ring[i][0],ring[i][1],lon0,lat0));i?g.lineTo(x,y):g.moveTo(x,y)}
   g.closePath();g.fillStyle=fill;g.fill();
  }
 }
 // 省界
 if(provBdA>0){
  g.strokeStyle='rgba(96,142,192,'+provBdA+')';g.lineWidth=1;
  for(const p of GEO.prov)for(const ring of p.r){
   g.beginPath();
   for(let i=0;i<ring.length;i++){const [x,y]=px(g3(ring[i][0],ring[i][1],lon0,lat0));i?g.lineTo(x,y):g.moveTo(x,y)}
   g.stroke();
  }
 }
 // 陕西高亮
 if(hlA>0){
  g.save();
  for(const ring of SX_POLY.r){
   g.beginPath();
   for(let i=0;i<ring.length;i++){const [x,y]=px(g3(ring[i][0],ring[i][1],lon0,lat0));i?g.lineTo(x,y):g.moveTo(x,y)}
   g.closePath();g.fillStyle='rgba(56,124,210,'+(.30*hlA)+')';g.fill();
  }
  g.shadowColor='rgba(120,190,255,'+(.8*hlA)+')';g.shadowBlur=9;
  g.strokeStyle='rgba(150,206,255,'+(.92*hlA)+')';g.lineWidth=2;
  for(const ring of SX_POLY.r){
   g.beginPath();
   for(let i=0;i<ring.length;i++){const [x,y]=px(g3(ring[i][0],ring[i][1],lon0,lat0));i?g.lineTo(x,y):g.moveTo(x,y)}
   g.stroke();
  }
  g.restore();
 }
 // 邻省名
 if(nameA>0)for(const p of GEO.prov){
  if(!p.c)continue;
  const [x,y]=px(g3(p.c[0],p.c[1],lon0,lat0));
  if(x<90||x>W-90||y<70||y>H-60)continue;
  const short=p.n.replace(/(维吾尔|壮族|回族|自治区|特别行政区|省|市)/g,'');
  withAlpha(nameA*.42,()=>txt(short,x,y,13,'#a9c6e2',500,sans,'center'));
 }
 // 陕西名
 if(sxA>0&&SX_POLY.c){
  const [x,y]=px(g3(SX_POLY.c[0],SX_POLY.c[1],lon0,lat0));
  withAlpha(sxA,()=>{txt('陕 西',x,y,20,'#e8f2ff',600,sans,'center');
   lines([[x,y+10],[x,y+26]],'rgba(180,215,250,'+(.6*sxA)+')',1.4)});
 }
 // 宝鸡：整幅连续底色（不随市界出现明暗缝），市界轮廓在俯冲时淡出
 if(bjA>0){
  const wash=g.createLinearGradient(0,0,0,H);
  wash.addColorStop(0,'rgba(96,150,210,'+(.16*bjA)+')');wash.addColorStop(1,'rgba(82,138,198,'+(.14*bjA)+')');
  rect(0,0,W,H,wash);
  const [x0,y0]=px(g3(BX,BY,lon0,lat0));
  if(bjBdA>0)for(const ring of BJ_POLY.r){
   g.beginPath();
   for(let i=0;i<ring.length;i++){const [x,y]=px(g3(ring[i][0],ring[i][1],lon0,lat0));i?g.lineTo(x,y):g.moveTo(x,y)}
   g.closePath();g.strokeStyle='rgba(150,205,255,'+(.72*bjBdA)+')';g.lineWidth=1.6;g.stroke();
  }
  withAlpha(bjNameA,()=>txt('宝 鸡',x0,y0-18,19,'#eaf3ff',600,sans,'center'));
 }
 // 高新校区街图：渭河、周边体块、道路、校界与校内场地（依公开地图概略）
 if(lm>0){
  const wp=pts=>{
   g.beginPath();
   pts.forEach(([lo,la],i)=>{const [x,y]=px(g3(lo,la,lon0,lat0));i?g.lineTo(x,y):g.moveTo(x,y)});
   g.closePath();
  };
  const box=(x0,y0,x1,y1,fill)=>{
   const [ax,ay]=px(g3(x0,y0,lon0,lat0)),[bx2,by2]=px(g3(x1,y1,lon0,lat0));
   g.fillStyle=fill;g.fillRect(ax,by2,bx2-ax,ay-by2);
  };
  wp(LM.water);g.fillStyle='rgba(34,74,120,'+(.62*lm)+')';g.fill();
  for(const b of LM_BLOCKS)box(b[0],b[1],b[2],b[3],'rgba(208,200,186,'+(.12*lm)+')');
  for(const [[a,b2],[c,d],w] of LM.roads){
   const [x0,y0]=px(g3(a,b2,lon0,lat0)),[x1,y1]=px(g3(c,d,lon0,lat0));
   g.strokeStyle='rgba(24,34,50,'+(.42*lm)+')';g.lineWidth=w+2.0;
   g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
   g.strokeStyle='rgba(232,196,142,'+(.50*lm)+')';g.lineWidth=w+.4;
   g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();
  }
  wp(LM.campus);g.fillStyle='rgba(238,204,150,'+(.12*lm)+')';g.fill();
  for(const fld of LM.fields)box(fld[0],fld[1],fld[2],fld[3],'rgba(90,146,116,'+(.28*lm)+')');
  for(const bd of LM.bld)box(bd[0],bd[1],bd[2],bd[3],'rgba(236,226,208,'+(.17*lm)+')');
  box(LM.school[0],LM.school[1],LM.school[2],LM.school[3],'rgba(140,176,214,'+(.09*lm)+')');
  g.save();g.shadowColor='rgba(255,224,170,'+(.85*lm)+')';g.shadowBlur=14;
  g.strokeStyle='rgba(255,232,190,'+(.95*lm)+')';g.lineWidth=2.8;
  wp(LM.campus);g.stroke();g.restore();
  // 校名落在校界上缘
  const labA=lm*ease(range(f,61,64));
  if(labA>0){
   const topY=cy-0.0060*ppd;
   lines([[cx,topY-46],[cx,topY-6]],'rgba(240,220,186,'+(.65*labA)+')',1.2);
   withAlpha(labA,()=>{
    txt('宝鸡文理学院',cx,topY-92,22,'#f6efe2',600,serif,'center');
    type('BWU · GAOXIN CAMPUS',cx,topY-74,11,'rgba(226,198,158,.9)','center');
    txt('高 新 校 区',cx,topY-58,11,'rgba(226,198,158,.7)',400,sans,'center');
   });
  }
 }
 // 寻踪准星
 if(campA>0){
  const [x,y]=px(g3(CAMPUS[0],CAMPUS[1],lon0,lat0));
  const gl=g.createRadialGradient(x,y,6,x,y,160);
  gl.addColorStop(0,'rgba(255,220,170,'+(.18*campA)+')');gl.addColorStop(1,'rgba(255,200,140,0)');
  circle(x,y,160,gl);
  const ret='rgba(240,214,170,'+(.48*campA)+')';
  lines([[x-104,y],[x-46,y]],ret,1);lines([[x+46,y],[x+104,y]],ret,1);
  lines([[x,y-104],[x,y-52]],ret,1);lines([[x,y+52],[x,y+104]],ret,1);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>
   lines([[x+sx*30,y+sy*46],[x+sx*30,y+sy*31],[x+sx*46,y+sy*31]],'rgba(250,224,182,'+(.62*campA)+')',1.2));
  for(let k=0;k<2;k++){
   const t=(((f-64)/15+k*.5)%1+1)%1;
   ring(x,y,10+t*54,'rgba(240,214,160,'+((1-t)*.5*campA).toFixed(3)+')',1.4);
  }
 }
 g.restore();

 // 聚焦暗角
 const vigA=.36*smooth(range(R,1500,2800));
 if(vigA>0){
  const [vx,vy]=px(g3(CAMPUS[0],CAMPUS[1],lon0,lat0));
  const vg=g.createRadialGradient(vx,vy,140,vx,vy,780);
  vg.addColorStop(0,'rgba(3,7,13,0)');vg.addColorStop(1,'rgba(3,7,13,'+vigA+')');
  rect(0,0,W,H,vg);
 }

 // HUD
 if(f>=7&&f<70){
  const ha=(1-smooth(range(f,62,68)));
  const stage=R<900?'EAST ASIA':R<6000?'CHINA':R<50000?'SHAANXI':'BAOJI';
  withAlpha(ha,()=>{
   const col=R<2000?'rgba(168,206,240,.62)':'rgba(230,210,178,.72)';
   type('LOCATING',40,650,12,col);
   type('34.34°N  107.20°E',40,668,13,col);
   type(stage,40,686,10,col);
   if((f>>3)%2===0)rect(40+146,658,7,10,col);
   const c='rgba(190,214,240,.20)';
   [[30,30,1,1],[W-30,30,-1,1],[30,H-30,1,-1],[W-30,H-30,-1,-1]].forEach(([x,y,sx,sy])=>{
    lines([[x,y+sy*14],[x,y],[x+sx*14,y]],c,1);
   });
  });
 }

 // 收束到卡片
 if(f>=73){
  const [bx,by]=px(g3(CAMPUS[0],CAMPUS[1],lon0,lat0));
  const r=keys(f,[[73,36],[74,320],[75,650],[76,930],[77,1140]]);
  circle(bx,by,r,flashCards[0][1]);
 }
}

/* ---------- 2. 校名十六闪 77–137 ----------
   主行固定为「宝鸡文理学院」六字，前置语上移到 label，说明放 below，避免长句溢出。 */
const flashCards=[
 ['news','#ece5d8','#241b17','#8a3f3c',42,'建校档案 · 1958','在陈仓大地创办','前身宝鸡大学，本科'],
 ['wire','#e9e6df','#2a2622','#8a6a52',42,'ESI 快讯 · 2024.03','工程学进入全球前 1%',''],
 ['rank','#f6f5ef','#221e23','#9c5a58',42,'ABC 中国大学排名 · 2026','位列全国第 311 位','较上年前进 14 位'],
 ['search','#f4f3ef','#27232a','#a0618f',40,'学报 · 人文社科','「周秦文化与青铜器」栏目','入选中宣部首批重点专栏'],
 ['code','#e8e6e1','#242220','#8a7f6a',40,'RESEARCH INDEX','','机构 / 学科：聚集诱导发光'],
 ['letter','#eee9df','#201f24','#a16a7a',40,'学术论文 · 作者单位','化学与材料工程学院','COLLEGE OF CHEMISTRY AND MATERIALS ENGINEERING'],
 ['frame','#efe7e2','#241f22','#a4706c',42,'成果发表 · 2026','为第一完成单位','Science China Chemistry'],
 ['news','#f8f5ee','#212027','#8f6a72',42,'学校概况','在校生近 20000 名','高新、石鼓两个校区'],
 ['wire','#ebe8e2','#2c2824','#8a7052',40,'工程 / 材料','钛基功能材料与器件','陕西省高校工程研究中心'],
 ['badge','#dfe2e5','#26252a','#9c6a74',40,'','','SINCE 1958'],
 ['news','#f0e8d7','#302321','#a5707c',42,'校史 · 1992','经原国家教委批准更名','与宝鸡大学合并'],
 ['red','#f3f0eb','#232128','#b05a58',40,'学位授权','9 个一级学科硕士点','研究生近 2400 人'],
 ['social','#e6ebe9','#2a3330','#6a8f7e',42,'学院设置','16 个二级学院','61 个本科专业'],
 ['social','#faf8f1','#363044','#8a6fa0',42,'校园','文理湖畔的这片绿荫',''],
 ['letter','#eae5d8','#272121','#a8706c',40,'校友','物理系校友苏权科','港珠澳大桥总工程师'],
 ['news','#f0ede5','#201f28','#96638c',42,'校训','博文明理 厚德尚能','']
];
function flashCard(i){
 const [kind,bg,fg,accent,baseSize,label,after,below]=flashCards[i];
 const fs=baseSize+6;
 const beat=i%4===0;                       // 77 / 92 / 107 / 122：四条鼓点用文理红底带做重音，避免黑白闪烁
 const muted='#554b543d',x=255,y=351;
 const face=['news','rank','letter','frame'].includes(kind)?serif:sans;
 rect(0,0,W,H,bg);rect(0,0,W,H,texture);
 if(beat){
  rect(0,506,W,214,'#9A1B1B');
  type('BAOJI  UNIVERSITY  OF  ARTS  AND  SCIENCES   /   1958',60,700,17,'#f0cfc3');
  txt('宝 鸡 文 理 学 院',W-40,700,20,'#f3d8cc',600,serif,'right');
 }
 withAlpha(beat?.09:.055,()=>txt(String(i+1).padStart(2,'0'),W-34,648,236,fg,800,sans,'right'));
 for(let j=0;j<18;j++)rect(50,208+j*13,111+(j*37+i*23)%151,2,muted);
 if(kind==='wire'||kind==='code'){
   for(let j=0;j<90;j++)rect(0,j*9,W,1,'#00000007');
   type(kind==='code'?'01   QUERY  /  INSTITUTION':'NEWS   /   BAOJI   WIRE',x,247,17,accent);
 }else if(kind==='badge'){
   rect(640,-40,40,205,'#7d4448');rounded(340,186,600,338,26,'#faf9f5');
   frameBox(340,186,600,338,'#c9c2c8',1.2);
   rect(341,203,598,47,'#8d5560');rounded(600,199,68,11,5,'#f8f2eb');
 }else if(kind==='search'){
   rounded(220,276,860,108,54,'#ffffff');frameBox(220,276,860,108,'#dcd6d2',1);
   ring(289,324,13,'#9e9da1',4);lines([[299,335],[311,347]],'#9e9da1',4);type('CATALOGUE   /   JOURNAL',x,428,19,'#6f6b74');
 }else if(kind==='red'){
   rect(x,203,810,52,'#9A1B1B');txt(label,x+14,241,28,'#fff7ee',700);
 }else if(kind==='social'){
   circle(x+10,226,12,dark0(bg)?'#6d9bb2':'#8c6f9e');rect(x+36,218,94,5,muted);rect(x+36,229,148,3,muted);
 }else{
   if(kind==='letter')frameBox(199,68,907,562,muted,2);
   rect(300,193,860,2,muted);txt(label,x,236,21,'#6f6266',600);
   for(let j=0;j<4;j++)rect(313,503+j*14,193+(j*73)%320,3,muted);
 }
 const word='宝鸡文理学院';
 if(kind==='badge'){
  const bww=widthOf(word,fs+8,800,face);
  txt(word,640-bww/2,330,fs+8,fg,800,face);
  if(below)txt(below,640-118,420,52,fg,750,face);
  vibrate(beat?'#f0cec4':'#7a4a45');vignette(.24);return;
 }
 const ww=widthOf(word,fs,800,face);
 const singular=['search','code','letter'].includes(kind)||i===13;
 const tail=after;
 if(i!==13)rect(x-2,y-10,ww+5,i%3===0?15:11,accent+'c4');
 txt(word,x,y,fs,fg,800,face);txt(tail,x+ww+4,y,fs,fg,600,face);
 if(!singular&&below){const bs=/^[ -~]+$/.test(below)?29:(i===0?33:42);txt(below,x,y+(i===0?70:68),bs,fg,600,face);}
 if(kind==='code'&&below)txt(below,x,418,27,'#5d6b52',500,mono);
 vibrate(beat?'#f0cec4':'#7a4a45');vignette(.24);
}
function dark0(hex){
 const n=parseInt(hex.slice(1),16);
 return ((n>>16)*.299+(n>>8&255)*.587+(n&255)*.114)<120;
}
function vibrate(color='#7a4a45'){
 let trace=[];for(let j=0;j<106;j++){const u=j/105;let y=664-23*u-9*Math.sin(u*4)-22*(u>.48)-10*(u>.67)+3*Math.sin(j*1.77);trace.push([j*12.3,y])}
 drawPath(trace,1,color,2);
}function flash(f){
 const i=FLASH_STARTS.findIndex((v,j)=>j<16&&f>=v&&f<FLASH_STARTS[j+1]);
 if(f<132){flashCard(i);return}
 const lift=keys(f,[[132,0],[133,3],[134,48],[135,154],[136,345],[137,720]]);
 rect(0,0,W,H,'#e7e0d3');rect(0,0,W,H,texture);
 g.save();g.translate(0,lift);g.shadowColor='#6a5450';g.shadowBlur=26;flashCard(i);g.restore();
 const tip=keys(f,[[132,620],[133,398],[134,170],[135,-40]]);g.save();g.shadowColor='#f0a89a';g.shadowBlur=15;
 rect(635,tip,9,H-tip,'#c9553f');rect(638,tip,3,H-tip,'#ffd9cf');g.restore();
}

/* ---------- 3. 简称显现 137–182：BUAS → 英文全称 ---------- */
function identity(f){
 sheet();
 if(f<152){
  const p=ease(range(f,137,152));
  for(let j=0;j<19;j++){
   const a=j*2.399, r=(220+Math.sin(j*8.85)*150)*(1+1.95*p);
   const x=640+Math.cos(a)*r*1.4,y=360+Math.sin(a)*r*.7;
   g.save();g.translate(x,y);g.rotate(a*.6);g.beginPath();g.moveTo(-95,-33);g.lineTo(83,-26);g.lineTo(112,51);g.lineTo(-102,45);g.closePath();g.fillStyle=j%2?'#e8e4dd':'#f5f2e8';g.fill();g.restore();
  }
  withAlpha(1-range(f,137,149),()=>{const beam=grad(261,0,1019,0,[[0,'#fff0'],[.35,'#fffb'],[.5,'#fff'],[.65,'#fffb'],[1,'#fff0']]);rect(0,0,W,H,beam)});
 }
 const focus=ease(range(f,142,151)),spread=range(f,166,177);
 if(f<167){
   const op=1-range(f,163,167);withAlpha(op*focus,()=>{g.save();const blur=(1-focus)*10;if(blur>0.3)g.filter='blur('+blur.toFixed(2)+'px)';txt('BUAS',640,423,146,ink,800,sans,'center');g.restore()});
 }
 const NAME='BAOJI UNIVERSITY OF ARTS AND SCIENCES';
 if(f>=166){const s=ease(spread),nfs=fitSize(NAME,800,sans,1090,58),w=widthOf(NAME,nfs,800,sans),left=640-w/2;
   withAlpha(range(f,165,167),()=>{
     g.save();g.beginPath();g.rect(left,252,w*spread+1,216);g.clip();txt(NAME,left,404,nfs,ink,800);g.restore();
     if(f<177){const edge=left+w*s;lines([[edge+14,329],[edge+44,403]],brand,12)}
   });}
 // 出画：纸面自下而上推过，抹掉英文全称，接校园四景
 if(f>=178){const o=smooth(range(f,178,182));g.save();g.beginPath();g.rect(0,H*(1-o),W,H*o+1);g.clip();sheet();g.restore();if(o>0&&o<1)rect(0,H*(1-o)-3,W,4,'#ded0bd')}
 vignette(.13);
}

/* ---------- 4. 校园四景 182–212 ---------- */
function landmarks(f){
 sheet();const words=['图 书 馆','博 文 楼','文 理 湖','凤 雅 亭'],active=f<197?0:f<212?1:f<227?2:3;
 const at=[182,197,212,227][active],y0=215,row=86;
 for(let i=0;i<4;i++){
  const e=ease(range(f,181.4+i*1.05,186.4+i*1.05));
  if(e<=0)continue;
  const y=y0+i*row+26*(1-e),w=widthOf(words[i],56,700,serif);
  withAlpha(e,()=>{
   if(i===active){const expand=.84+.16*ease(range(f,at,at+3));rect(492,y-44,(w+22)*expand,52,'#c9887e')}
   txt(words[i],498,y,56,i===active?'#251f1f':'#8c7d74',i===active?700:500,serif);
  });
 }
 vignette(.18);
 // 收尾：纸色让位给文理红，自下而上铺满，接住下一镜
 if(f>=236){const p=smooth(range(f,236,242));g.save();g.beginPath();g.rect(0,H*(1-p),W,H*p+1);g.clip();brandBG();g.restore();if(p>0&&p<1)rect(0,H*(1-p)-5,W,6,'#C0231F')}
}

/* ---------- 5. 文理红 242–272：校徽一步放大落位 → 向左让位 → 拉出书法校名 ---------- */
function brandBG(){
 const bgr=g.createLinearGradient(0,0,W,H);
 bgr.addColorStop(0,'#8E1718');bgr.addColorStop(.52,'#9A1B1B');bgr.addColorStop(1,'#7E1315');
 rect(0,0,W,H,bgr);
 for(let i=-12;i<26;i++)rect(0,i*58,W,1,'#ffffff07');
}
function brandPlate(f){
 brandBG();
 // 不再逐级放大：242 直接落位，242/246 两下推到成品尺寸
 const pop=(1+.06*tap(f,242,4)+.03*tap(f,246,4));
 const scale=168*pop;
 const slide=ease(range(f,249,259)),cx=640-162*slide;
 g.save();g.shadowColor='#3a0b0c';g.shadowBlur=18;
 emblem(cx,359,scale);
 g.restore();
 const reveal=ease(range(f,251,263));
 if(reveal>0){
   const im=images.wordmark,hh=scale*.94,ww=im.width/im.height*hh;
   g.save();g.beginPath();g.rect(cx+hh*.52,359-hh/2,ww*reveal+1,hh);g.clip();
   g.drawImage(im,0,0,im.width,im.height,cx+hh*.52,359-hh/2,ww,hh);g.restore();
 }
}

/* ---------- 6. 研究检索页 272–332 ---------- */
function researchCard(f){
 // 成果示意卡（代码绘制，非期刊封面）
 const x0=0,y0=0,w=390,h=352;
 rect(x0,y0,w,h,'#f7f4ef');
 type('SCIENCE CHINA CHEMISTRY',x0+16,y0+32,15,'#8a7a72');
 txt('智能创面敷料',x0+18,y0+72,29,'#2a2220',700,serif);
 lines([[x0+18,y0+88],[x0+w-18,y0+88]],'#d6c8c0',1);
 // 基底 + 纳米颗粒示意
 rect(x0+18,y0+104,w-36,150,'#efe6dd');
 for(let i=0;i<26;i++){
  const px=x0+30+(i%13)*27, py=y0+120+Math.floor(i/13)*62;
  const r=4+3*Math.sin(i*1.7);
  circle(px,py,r,'#b0553f');
  if(i%4===0)ring(px,py,r+5,'#c98a6a',.9);
 }
 txt('季铵化壳聚糖 / PVP 基底',x0+18,y0+274,18,'#6a5a52');
 txt('金纳米笼 — AIE 光敏剂',x0+18,y0+299,18,'#6a5a52');
 lines([[x0+18,y0+314],[x0+w-18,y0+314]],'#d6c8c0',1);
 type('BUAS  /  FIRST  INSTITUTION',x0+16,y0+338,14,'#9a8a82');
}
function terminalFrame(f){
 const settle=ease(range(f,271,278));rect(0,0,W,H,'#100f14');
 if(f<279){
   withAlpha(1-settle,()=>{camera(640,360,1+3.2*settle,()=>brandPlate(271))});
 }
 const hit=f>=315?[0,8,-4,2,0][Math.min(4,f-315)]:0;
 const zoom=keys(f,[[272,2.75],[274,1.43],[278,1],[314,1],[316,1.028],[317,1.015],[319,1]]);
 withAlpha(Math.max(.09,settle),()=>camera(640,360,zoom,()=>mapped(107,96,1,()=>{
   rounded(0,0,1066,529,11,'#19171d');rect(1,1,1064,42,'#27232b');
   ['#ed8b8a','#e8c685','#83c69c'].forEach((c,i)=>circle(22+i*17,21,4,c));type('BUAS RESEARCH   /   CATALOGUE',89,28,16,'#b8adb3');
   frameBox(32,65,552,80,'#9a4a48',1.5);rect(48,84,43,42,'#b25a52');frameBox(56,92,27,26,'#3e1a1c',2);
   txt('科研检索',106,115,31,'#f7ecec',700);type('RESEARCH INDEX',277,115,18,'#c99a96');
   const q='› 检索  聚集诱导发光',n=Math.ceil(range(f,276,292)*q.length),text=q.slice(0,n);txt(text,37,204,28,'#fbf6f6',650);
   if(f<294)rect(42+widthOf(text,28,600,sans),180,11,29,'#e1c7c7');
   [['研究机构','化学与材料工程学院',292],['发表期刊','Sci. China Chem.',297],['完成单位','宝鸡文理学院（第一）',302]].forEach(([a,b,k],i)=>{
    if(f<k)return;const t=ease(range(f,k,k+2));withAlpha(.5+.5*t,()=>{txt(a,34,269+i*55,22,'#b49999');txt(b,181+9*(1-t),269+i*55,i===1?33:28,i===1?'#e8a07a':'#f2eaec',650)})});
   if(f>=307){circle(44,469,5,'#e8a07a');type('RECORD FOUND',61,476,18,'#e0a882')}
 }),640+hit,360-hit*.43));
}
function coverPose(f){
 // 纸张扣进页面原位（942,341 / 高 352），停两拍后整体放大穿越，直接交星图
 const x=keys(f,[[307,1470],[310,1100],[314,975],[316,950],[318,942],[322,942],[326,800],[331,640]]);
 const y=keys(f,[[307,-245],[310,8],[314,300],[316,332],[318,341],[322,341],[326,352],[331,360]]);
 const height=keys(f,[[307,314],[310,360],[314,430],[316,364],[318,352],[322,352],[326,760],[331,2600]]);
 const angle=keys(f,[[307,-.55],[310,-.34],[314,-.12],[316,-.028],[318,0],[322,0],[331,0]]);
 return {x,y,height,angle};
}
function drawFlyingCard(f){
 const {x,y,height,angle}=coverPose(f);
 const w=height*390/352,l=-w*.497,t=-height*.49;
 g.save();g.translate(x,y);g.rotate(angle);
 const lift=1-range(f,307,315);
 g.fillStyle='#0b0912';g.shadowColor='rgba(8,0,4,.65)';g.shadowBlur=11+24*lift;
 g.shadowOffsetX=7+22*lift;g.shadowOffsetY=8+25*lift;g.fillRect(l,t,w,height);
 g.shadowBlur=g.shadowOffsetX=g.shadowOffsetY=0;
 rect(l+3,t+3,w,height,'#5d555e');rect(l+1,t+2,w,height,'#cdc5bb');
 g.save();g.translate(l,t);g.scale(w/390,height/352);researchCard(f);g.restore();
 g.restore();
}
function terminal(f){
 terminalFrame(f);
 if(f>=307){
  const dim=.30*ease(range(f,307,315));rect(0,0,W,H,'rgba(12,9,17,'+dim+')');drawFlyingCard(f);
  // 卡片放大到铺满，纸色收成整片，直接交给星图（不再压黑再等下一镜）
  if(f>=324){const wash=smooth(range(f,324,331));rect(0,0,W,H,'rgba(244,243,239,'+wash+')')}
 }
}

/* ---------- 通用：路径描线 ---------- */
function drawPath(points,progress,color,width=2){
 let lengths=[],total=0;for(let i=1;i<points.length;i++){let d=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);lengths.push(d);total+=d}
 let left=total*progress,draw=[points[0]];
 for(let i=1;i<points.length;i++){const t=Math.min(1,left/(lengths[i-1]||1));draw.push([mix(points[i-1][0],points[i][0],t),mix(points[i-1][1],points[i][1],t)]);left-=lengths[i-1];if(left<=0)break}
 lines(draw,color,width);
}

/* ---------- 7. 学院星图 332–437（7 拍） ---------- */
/* 星图：星云螺旋散布铺满画面并缓慢自转，镜头整场做一次推进；十六个二级学院的点沿椭圆趋势内外散布，标签排在外圈、引线指回点位；标签按四分之一拍（3.75 帧）逐个点亮 */
function ellipseArcAngles(RX,RY,n){
 const steps=720,ds=[0];let px0=RX,py0=0;
 for(let i=1;i<=steps;i++){const a=i/steps*Math.PI*2,x=Math.cos(a)*RX,y=Math.sin(a)*RY;
  ds.push(ds[i-1]+Math.hypot(x-px0,y-py0));px0=x;py0=y}
 const total=ds[steps];
 return Array.from({length:n},(_,k)=>{
  const target=total*k/n;let i=1;while(i<steps&&ds[i]<target)i++;
  return i/steps*Math.PI*2;
 });
}
const galaxyDust=Array.from({length:2600},(_,i)=>{
 const radius=Math.sqrt(random()),arm=i%4;
 const angle=arm*Math.PI/2+radius*5.1+(random()-.5)*(i%5===0?5:1.2);
 return {radius,angle,light:random(),warm:i%11===0,size:random()};
});
// BUAS 散场用的微尘：自字面向外、向上飘
const buasDust=Array.from({length:170},()=>({x:(random()-.5)*620,y:(random()-.5)*150,vx:(random()-.5)*260,vy:-20-110*random(),w:.8+1.8*random(),a:.35+.5*random()}));
const SCHOOLS=['马克思主义学院','政法与历史学院','教育学院','文学与新闻传播学院','国际教育与文化传播学院','经济管理学院','音乐学院','美术与设计学院','数学与信息科学学院','物理与光电技术学院','化学与材料工程学院','地理与环境学院','机械工程学院','电子电气工程学院','计算机学院','体育学院'];
function galaxy(f){
 const bg='#121016';rect(0,0,W,H,bg);
 const cx=640,cy=352,RX=338,RY=196;
 // 整场从中心铺开再缓慢推近：星云、椭圆、点、标签共用同一个缩放，避免点位与星云脱节
 const zoom=keys(f,[[332,.16],[334,.30],[339,.48],[346,.66],[356,.82],[368,.92],[383,.98],[405,1.03],[437,1.09]]);
 const out=ease(range(f,422,437)); // 收尾：转速加快、星云外散
 const spin=range(f,332,437)*1.15+1.7*out*out;
 const ignition=Math.exp(-Math.max(0,f-333)/4),nextHit=f<405?0:Math.exp(-(f-405)/3),lastHit=f<415?0:Math.exp(-(f-415)/3);
 const angles=ellipseArcAngles(RX,RY,16);
 // 标签排版：上下两极的学院各占一行（横向均匀排开），其余沿椭圆外圈径向标注
 const items=angles.map((a,i)=>{
  const ex=Math.cos(a),ey=Math.sin(a);
  const jr=.90+((i*37)%17)/16*.16;              // 半径抖动：趋势仍是椭圆，点位内外散落
  const da=(((i*53)%13)/12-.5)*.05;             // 切向抖动 ±1.4°
  const pxa=Math.cos(a+da),pya=Math.sin(a+da);
  return {i,ex,ey,px:cx+pxa*RX*jr,py:cy+pya*RY*jr,k:344+i*3.75,side:ex>=0?1:-1,
          lx:cx+ex*RX*(1.14+.05*Math.abs(ey)),ly:cy+ey*RY*(1.14+.05*Math.abs(ey)),pole:0,center:false};
 });
 [['top',-1],['bottom',1]].forEach(([name,sign])=>{
  const grp=items.filter(it=>it.ey*sign>.86).sort((a,b)=>a.ex-b.ex);
  const rowY=cy+sign*RY*1.42,gap=26;
  const pw=grp.map(it=>widthOf(SCHOOLS[it.i],21,600,sans)+18);
  let at=cx-(pw.reduce((a,b)=>a+b,0)+gap*(grp.length-1))/2;
  grp.forEach((it,j)=>{it.lx=at+pw[j]/2;it.ly=rowY;it.pole=sign;it.center=true;at+=pw[j]+gap});
 });

 camera(cx,cy,zoom,()=>{
  g.save();
  borderGlow(cx,cy,60+150*Math.min(1,zoom*1.1),'rgba(214,120,104,'+(.09+.18*ignition+.07*nextHit+.10*lastHit)+')');
  const R=Math.max(W,H)*0.60;
  for(const s of galaxyDust){
   const rr=s.radius*R*1.05*(1+.6*out);
   const a=s.angle+spin*s.radius;
   const x=cx+Math.cos(a)*rr, y=cy+Math.sin(a)*rr*.78;
   if(x<-60||x>W+60||y<-60||y>H+60)continue;
   const al=Math.min(1,(.08+.72*s.light)*Math.min(1,s.radius*3.2+.12)*Math.min(1,zoom*1.25))*(1-.30*out);
   const r=(.4+s.size*.9+s.light*1.2)*(.55+.45*Math.min(1,zoom));
   circle(x,y,r,(s.warm?'rgba(226,160,148,':'rgba(243,228,226,')+al+')');
  }
  g.restore();

  // 先画点位与引线，再压标签底板：文字永远不会被线穿过
  items.forEach(it=>{
   if(f<it.k)return;
   const lit=ease(range(f,it.k,it.k+3)),glint=tap(f,it.k,7);
   withAlpha(lit,()=>{
    borderGlow(it.px,it.py,15+9*glint,'rgba(238,150,120,'+(.30+.30*glint)+')');
    ring(it.px,it.py,5+12*glint,'rgba(232,168,150,'+(.40+.4*glint)+')',1.2);
    circle(it.px,it.py,3.2+glint*2,'#fff0e2');
    const dx=it.center?0:it.lx-it.px, dy=it.center?-1:it.ly-it.py;
    lines([[it.px+it.ex*8,it.py+it.ey*8],[it.lx-dx*.16,it.ly-dy*.16]],'#c99a92',1.1);
   });
  });
  items.forEach(it=>{
   if(f<it.k)return;
   const lit=ease(range(f,it.k,it.k+3)),name=SCHOOLS[it.i],size=21;
   const tw=widthOf(name,size,600,sans);
   const bx=it.center?it.lx-tw/2:(it.side===1?it.lx:it.lx-tw);
   const px=it.center?bx:Math.max(22,Math.min(W-22-tw-18,bx));
   const tx=it.center?it.lx:(px===bx?bx:px);
   withAlpha(lit,()=>{
    rounded(px-9,it.ly-13,tw+18,29,14,'rgba(14,11,18,.92)');
    g.strokeStyle='rgba(202,152,144,.36)';g.lineWidth=1;
    g.beginPath();g.roundRect(px-9,it.ly-13,tw+18,29,14);g.stroke();
    txt(name,tx,it.ly+6,size,'#fbf3ef',600,sans,it.center?'center':'left');
   });
  });

  circle(cx,cy,3.4+3.5*ignition+1.4*nextHit+2.2*lastHit,'#ffd6c6');
  if(f>405)withAlpha(range(f,405,410),()=>{
   const t='宝鸡文理学院',size=38,tw=widthOf(t,size,750,serif);
   rounded(cx-tw/2-18,cy+34,tw+36,58,10,'rgba(14,11,18,.90)');
   g.strokeStyle='rgba(202,152,144,.40)';g.lineWidth=1;g.beginPath();g.roundRect(cx-tw/2-18,cy+34,tw+36,58,10);g.stroke();
   txt(t,cx,cy+76,38,'#f8ece7',750,serif,'center');
  });
 });
 // 收尾：整幅起雾（模糊），交给地理与环境研究页的模糊入场
 const blurPx=13*smooth(range(f,431,437));
 if(blurPx>0.3){g.save();g.filter='blur('+blurPx.toFixed(1)+'px)';g.drawImage(canvas,0,0,W,H);g.restore()}
 // 纸光自四周退向字心：整片浅色先缩成一团核心亮，再熄进星云，避免一大片灰
 const v=range(f,332,344);
 if(v<1){
  const rr=mix(1500,0,v);
  if(rr>3){
   const vg=g.createRadialGradient(640,352,rr*.62,640,352,rr);
   vg.addColorStop(0,'rgba(244,243,239,1)');
   vg.addColorStop(1,'rgba(244,243,239,0)');
   rect(0,0,W,H,vg);
  }
 }
}

/* ---------- 编辑器通用 ---------- */
function pointer(x,y,label,color,side=1){
 g.save();g.translate(x,y);g.beginPath();g.moveTo(0,0);g.lineTo(2,20);g.lineTo(7,14);g.lineTo(14,22);g.lineTo(17,19);g.lineTo(11,11);g.lineTo(20,10);g.closePath();g.fillStyle=color;g.fill();g.strokeStyle='#24161a';g.lineWidth=1;g.stroke();
 g.font='500 15px '+mono;const w=g.measureText(label).width+18;
 const xx=side===1?14:-w+1;rounded(xx,20,w,24,3,color);type(label,xx+8,37,15,'#2a2028');g.restore();
}
function screenChrome(title){
 rounded(0,0,1184,636,8,'#1c1a22');rect(0,0,1184,42,'#27252c');
 ['#e67a7e','#e6c385','#82bf9b'].forEach((v,i)=>circle(20+18*i,20,5,v));
 rounded(92,9,600,27,10,'#141219');type(title,108,28,16,'#a79eae');
}
const cursorColors=['#c98a9c','#7cb89a','#c9a070','#7ba0c9','#a88cc4','#74b4b6','#c97a6e','#8ca876'];
function constructLayer(f,job,draw,interactive,handles){
 const {box:[x,y,w,h],at,d=5,id,tag,corner=0}=job;
 if(!interactive){draw();return}
 if(f<at-4)return;
 const p=ease(range(f,at,at+d)),x0=(corner&1)?x+w:x,y0=(corner&2)?y+h:y,dx=(corner&1)?-w:w,dy=(corner&2)?-h:h;
 const t=ease(range(f,at-4,at));let px=x0+dx*p,py=y0+dy*p;
 if(f<at){px+=Math.sin(id*4.13+.4)*125*(1-t);py+=(id%2?90:-97)*(1-t)}
 const color=cursorColors[id%cursorColors.length];
 if(p>0){
  g.save();g.beginPath();g.rect(Math.min(x0,x0+dx*p)-2,Math.min(y0,y0+dy*p)-2,Math.abs(dx*p)+4,Math.abs(dy*p)+4);g.clip();draw();g.restore();
 }
 if(f<at+d+11){
   const opacity=1-range(f,at+d+3,at+d+11);
   handles.push(()=>withAlpha(opacity,()=>{
    if(f>=at){
     frameBox(Math.min(x0,px),Math.min(y0,py),Math.abs(px-x0),Math.abs(py-y0),color,1.25);
     [[x0,y0],[px,y0],[x0,py],[px,py]].forEach(([a,b])=>{rect(a-2,b-2,4,4,color)});
    }
    pointer(px,py,tag,color,px>990?-1:1);
   }));
 }
}

/* ---------- 8. 秦岭生态研究页 392–452（地理与环境学院） ---------- */
function researchMapCard(f){
 // 成果示意卡：秦岭北麓土地覆盖遥感制图（代码绘制）
 const w=390,h=352;
 rect(0,0,w,h,'#f7f4ef');
 type('QINLING  /  LAND  COVER  2000–2025',16,28,12,'#8a7a72');
 txt('秦岭北麓生态格局',16,60,23,'#2a2220',700,serif);
 lines([[16,74],[w-16,74]],'#d6c8c0',1);
 const mx=16,my=86,mw=w-32,mh=186;
 rect(mx,my,mw,mh,'#e9e2d5');
 g.save();g.beginPath();g.rect(mx,my,mw,mh);g.clip();
 // 山地带：东南向斜置的覆盖区
 g.beginPath();
 g.moveTo(mx-10,my+150);
 g.bezierCurveTo(mx+70,my+120,mx+120,my+60,mx+mw*.52,my+52);
 g.bezierCurveTo(mx+mw*.78,my+46,mx+mw*.9,my+86,mx+mw+10,my+70);
 g.lineTo(mx+mw+10,my+mh);g.lineTo(mx-10,my+mh);g.closePath();
 g.fillStyle='rgba(108,124,84,.22)';g.fill();
 // 等高线
 for(let k=0;k<11;k++){
  const base=my+32+k*15.5,pts=[];
  for(let i=0;i<=42;i++){
   const t=i/42;
   pts.push([mx+t*mw,base+Math.sin(t*5.4+k*.85)*7+Math.sin(t*2.1+k*.4)*4.5]);
  }
  lines(pts,k%3===0?'#bfae98':'#cbbcab',1);
 }
 txt('渭河平原',mx+18,my+mh-9,12,'rgba(90,78,68,.55)');
 txt('秦岭山地',mx+mw*.54,my+158,12,'rgba(70,78,50,.75)');
 // 河流
 const river=[[mx-6,my+170],[mx+70,my+150],[mx+150,my+158],[mx+230,my+128],[mx+300,my+96],[mx+mw+6,my+74]];
 g.beginPath();g.moveTo(river[0][0],river[0][1]);
 for(let i=1;i<river.length;i++)g.quadraticCurveTo(river[i-1][0]+18,river[i-1][1]-10,river[i][0],river[i][1]);
 g.strokeStyle='#8fa4ad';g.lineWidth=2.2;g.stroke();
 // 样带（虚线）
 g.setLineDash([6,5]);
 lines([[mx+40,my+mh-18],[mx+mw*.62,my+64]],'#b0553f',1.6);
 g.setLineDash([]);
 // 样点
 [[mx+58,my+150],[mx+122,my+112],[mx+196,my+120],[mx+262,my+88]].forEach(([x,y])=>{
  circle(x,y,3.4,'#b0553f');ring(x,y,7,'rgba(176,85,63,.5)',1);
 });
 // 宝鸡标记
 circle(mx+mw-64,my+58,4,'#2a2220');
 txt('宝鸡',mx+mw-52,my+64,15,'#2a2220',650);
 g.restore();
 frameBox(mx,my,mw,mh,'#c9b9a5',1);
 // 北针
 g.save();g.translate(mx+mw-18,my+18);g.fillStyle='#8a7a72';
 g.beginPath();g.moveTo(0,-9);g.lineTo(4,6);g.lineTo(0,3);g.lineTo(-4,6);g.closePath();g.fill();
 txt('N',0,-12,10,'#8a7a72',700,sans,'center');g.restore();
 // 图例与比例
 [['#6c7c54','林草地'],['#8fa4ad','水系'],['#b0553f','监测样带']].forEach(([c,t],i)=>{
  rect(18+i*118,286,10,10,c);txt(t,33+i*118,296,14,'#6a5a52');
 });
 lines([[16,308],[96,308]],'#9a8a82',1.4);
 lines([[16,304],[16,312]],'#9a8a82',1.4);lines([[96,304],[96,312]],'#9a8a82',1.4);
 type('0        20 km',18,326,12,'#9a8a82');
 type('SENTINEL / LANDSAT  ·  46 PLOTS',16,344,11,'#8a7a72');
}
function researchPage(f,interactive=true){
 screenChrome('BUAS  /  GEOGRAPHY & ENVIRONMENT  /  MONITORING');
 const cursors=[];
 function add(box,at,d,id,tag,corner,draw){constructLayer(f,{box,at,d,id,tag,corner},draw,interactive,cursors)}
 add([20,57,1143,56],392,7,0,'header',0,()=>{rect(20,57,1143,56,'#2c3226');txt('地理与环境学院',41,96,27,'#f2f3e9',700);type('RESEARCH   FIELD   MONITORING',742,96,17,'#c6cdb6')});
 add([44,143,462,38],394,4,1,'section',0,()=>type('QINLING  /  ECOLOGICAL  BARRIER',47,172,20,'#a9b48c'));
 add([42,183,520,92],396,6,4,'title',2,()=>txt('秦岭生态屏障',40,252,68,'#f4f4ea',750,serif));
 add([42,273,520,81],400,5,2,'subtitle',0,()=>txt('多源遥感监测',43,346,58,'#b3bf95',700,serif));
 add([710,120,425,386],397,8,1,'structure',0,()=>{rect(710,120,425,386,'#faf8f5');g.save();g.translate(718,128);g.scale(1.05,1.05);researchMapCard(f);g.restore()});
 add([47,370,504,43],404,5,3,'byline',1,()=>txt('国家自然科学基金重点项目  /  地理与环境学院',47,402,22,'#d6d8c8'));
 add([47,427,240,44],406,5,6,'journal',0,()=>{rounded(47,426,282,42,21,'#c9cdb9');type('QINLING  /  2000–2025',60,455,17,'#2c3024')});
 add([43,504,1092,99],409,6,7,'panel',2,()=>rect(43,504,1092,99,'#262a22'));
 add([60,524,172,63],413,4,5,'metric',0,()=>txt('监测样带',62,566,24,'#e6e8dc',650));
 add([228,516,239,74],415,4,0,'rank',0,()=>txt('46',230,572,42,'#b9c49a',750));
 add([505,519,590,40],419,5,3,'index',0,()=>type('23,000 KM²  /  LAND  COVER  2000–2025',507,551,22,'#dde2d2'));
 add([505,557,600,37],421,5,2,'source',1,()=>txt('遥感反演 × 样地核查  /  服务秦岭国家公园',506,583,20,'#b9c0ac'));
 if(interactive && f>=425 && f<450){
  const fixes=[[426,42,184,483,90,'type',0],[428,709,119,426,387,'figure',1],[431,44,428,185,42,'journal',6],[434,505,518,460,40,'index',3],[437,42,504,1092,98,'align',7]];
  fixes.forEach(([k,x,y,w,h,tag,id])=>{
    if(f<k||f>k+11)return;
    const d=ease(range(f,k,k+4)),o=1-range(f,k+6,k+11),px=x+w*(.77+.23*d),py=y+h;
    cursors.push(()=>withAlpha(o,()=>{frameBox(x,y,w*(.77+.23*d),h,cursorColors[id],1);rect(px-2,py-2,5,5,cursorColors[id]);pointer(px,py,tag,cursorColors[id],px>920?-1:1)}));
  });
 }
 cursors.forEach(paint=>paint());
}

/* ---------- 9. 钛基工程页 452–512 ---------- */
function titaniumPlate(f){
 // 钛晶格示意：六方密堆积俯视
 const x0=98,y0=73,w=850,h=519;
 rect(x0,y0,w,h,'#1b1d22');
 const rx=x0+w*.52,ry=y0+h*.46,R=64;
 for(let ring_n=0;ring_n<4;ring_n++){
  const n=ring_n===0?1:ring_n*6;
  for(let k=0;k<n;k++){
   const a=k/n*Math.PI*2+(ring_n%2?.26:0);
   const cx=rx+Math.cos(a)*R*ring_n*1.05, cy=ry+Math.sin(a)*R*ring_n*.62;
   const r=13-ring_n*1.6;
   circle(cx,cy,r,'#3f4550');circle(cx-r*.28,cy-r*.28,r*.42,'#7d8794');
   if(ring_n<3)lines([[cx,cy],[rx,ry]],'#2b3038',1);
  }
 }
 textPlate: {
  txt('Ti',rx,ry-6,30,'#c8b06a',700,serif,'center');
  type('22',rx+48,ry-2,18,'#8a7a52','center');
 }
 rect(x0,y0+h-96,w,96,grad(0,y0+h-96,0,y0+h,[[0,'#00000000'],[1,'#14161bdc']]));

}
function reactorPage(f,interactive=true){
 screenChrome('BUAS  /  ENGINEERING  /  TITANIUM');
 rect(0,44,69,592,'#282529');
 for(let i=0;i<8;i++)frameBox(23,71+i*51,19,19,i===2?'#d4a0a4':'#716a71',1.5);
 rect(87,57,876,550,'#292a30');
 rect(980,57,190,550,'#302b34');
 type('LAYERS',997,93,18,'#c8bac8');
 const handles=[];
 function layer(box,at,d,id,tag,corner,draw){
  constructLayer(f,{box,at,d,id,tag,corner},draw,interactive,handles);
 }
 layer([98,73,850,519],452,12,1,'全景',0,()=>{titaniumPlate(f)});
 layer([98,307,850,285],460,6,3,'底色',2,()=>{
  rect(98,307,850,285,grad(0,307,0,592,[[0,'#00000000'],[1,'#16101fde']]));
 });
 const tags=['晶格全景','图版底色','平台名称','共建单位'];
 tags.forEach((name,i)=>{
  const y=114+41*i,k=[452,460,470,478][i];
  layer([990,y,167,31],k,4,4+i,'图层',i%2,()=>{
   rect(990,y,167,31,i===0?'#5c3f48':'#39333a');
   circle(1006,y+16,4,['#aacc99','#93c3e5','#efc683','#c999d8'][i]);
   txt(name,1021,y+23,18,'#efe7ea');
  });
 });
 layer([121,377,448,39],463,4,5,'分类',0,()=>{
  type('SHAANXI  UNIVERSITY  ENGINEERING  CENTER',124,407,17,'white');
 });
 layer([119,406,300,58],467,6,2,'标题',0,()=>{
  txt('钛基材料',121,458,50,'white',700,serif);
 });
 layer([123,498,600,42],472,5,6,'项目名',2,()=>{
  txt('功能材料与器件',125,530,30,'white',600);
 });
 layer([122,548,802,34],477,6,0,'署名',1,()=>{
  txt('陕西省高校工程研究中心   /   服务「中国钛谷」',125,577,22,'#f2e9ea');
 });
 layer([990,315,174,95],473,6,4,'排名',0,()=>{
  txt('Ti',993,398,66,'#dcb8b0',750,serif);
 });
 layer([994,411,166,76],481,5,1,'学科',3,()=>{
  txt('中国钛谷',997,441,22,'#f1e7ea',650);
  txt('陕西 · 宝鸡',998,473,20,'#dbcad0');
 });
 layer([995,500,166,70],486,5,3,'来源',0,()=>{
  txt('陕西省高校',997,531,17,'#c1b5bd');type('ENGINEERING CENTER',997,559,14,'#c1b5bd');
 });
 handles.forEach(draw=>draw());
}
function editor(f){
 rect(0,0,W,H,'#111014');
 if(f<452){const z=keys(f,[[392,.986],[398,1],[405,1.014],[408,1],[452,1]]);
  camera(640,360,z,()=>mapped(48,42,1,()=>researchPage(f)));
  // 末拍：钛基页整版自上方落下压住当前页（PPT 式下拉换页），落定帧与下一镜首帧完全一致
  if(f>=437){
   const p=smooth(range(f,437,452));
   g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
   g.translate(0,-H*(1-p));
   camera(640,360,1,()=>mapped(48,42,1,()=>reactorPage(452,true)));
   g.restore();
   const edge=H*p,sg=g.createLinearGradient(0,edge,0,edge+90);
   sg.addColorStop(0,'rgba(0,0,0,'+(.42*p)+')');sg.addColorStop(1,'rgba(0,0,0,0)');
   rect(0,edge,W,90,sg);
   if(p>0)rect(0,0,W,H,'rgba(0,0,0,'+(.18*p)+')');
  }
  // 从星图的散焦里接入：整幅由糊到清
  const b=12*(1-smooth(range(f,392,400)));
  if(b>0.3){g.save();g.filter='blur('+b.toFixed(1)+'px)';g.drawImage(canvas,0,0,W,H);g.restore()}
 }else{
   const z=1+.012*burst(f,[467,482,497]);
   camera(640,360,z,()=>mapped(48,42,1,()=>reactorPage(f,true)));
 }
}

/* ---------- 10. 科研矩阵 512–572 ---------- */
const tilePics=['gate','bowen','lake','ting','reading','oldgate','birdseye','four','badge','hall','crowd','crowd2'];
const tileNames=['图书馆','博文楼','文理湖','凤雅亭','湖畔读书','石鼓校区','高新校区','四为园','校徽','励志广场','毕业典礼','学位授予'];
function tile(kind,p){
 if(kind===0)return reactorPage(502,false);
 if(kind===1)return researchPage(1,false);
 if(kind===2){galaxyTile(p);return}
 if(kind===3){skyTile(p);return}
 let k=(kind-4)%tilePics.length;
 cover(tilePics[k],0,0,1184,636);
 rect(0,0,1184,636,grad(0,240,0,636,[[0,'#0000'],[1,'#140f18c4']]));
 txt(tileNames[k],39,577,44,'white',650);
}
function galaxyTile(p){
 rect(0,0,1184,636,'#101016');
 for(let i=0;i<130;i++){const s=stars[i];circle(s[0]*.93,s[1]*.88,.7+s[2]*1.7,'#e6d2cc')}
 const cx=560,cy=300;
 for(let n=0;n<5;n++){ellipseLine(cx,cy,60+n*52,(60+n*52)*.36,-.3,n===0?'#e0a89a':'#a87a72',n===0?2.6:1.2)}
 circle(cx,cy,7,'#ffd2c2');
 type('CAMPUS  /  SCHOOLS',52,87,22,'#e0a89a');txt('16 个二级学院',48,451,68,'white',650,serif);txt('61 个本科专业',55,528,31,'#e3dce2',500);
}
function skyTile(p){
 rect(0,0,1184,636,'#141622');
 for(let i=0;i<135;i++){let s=stars[i];circle(s[0]*.93,s[1]*.88,.7+s[2]*1.6,'#ced3e0')}
 const x=830,y=120;let pl=g.createRadialGradient(x-70,y-76,14,x,y,224);
 pl.addColorStop(0,'#c9a07e');pl.addColorStop(.7,'#8a6a5c');pl.addColorStop(1,'#2a2430');
 circle(x,y,220,pl);
 g.beginPath();g.moveTo(71,541);g.bezierCurveTo(387,-30,902,605,1091,175);g.strokeStyle='#c98a6a';g.lineWidth=3;g.stroke();
 circle(90+870*(.3+.16*p),265,9,'white');
 type('TITANIUM  /  MATERIALS',52,87,22,'#c98a6a');txt('中国钛谷',48,451,72,'white',650,serif);txt('宝鸡 · 钛材与功能器件',55,528,30,'#e3dce2',500);
}
const cache=[];
function cacheTiles(){
 for(let i=0;i<16;i++){
  const renderScale=i===0?Math.min(canvas.width/W,canvas.height/H):1;
  const thumbScale=i===0?renderScale:.5;
  const cn=document.createElement('canvas');cn.width=Math.round(1184*thumbScale);cn.height=Math.round(636*thumbScale);
  g.save();g.setTransform(renderScale,0,0,renderScale,0,0);tile(i,.5);g.restore();
  cn.getContext('2d').drawImage(canvas,0,0,1184*renderScale,636*renderScale,0,0,cn.width,cn.height);
  cache[i]=cn;
 }
}
function mosaic(f){
 let p=range(f,512,570);const t=keys(f,[[511,0],[518,.09],[527,.10],[533,.37],[542,.38],[548,.63],[557,.64],[563,.82],[566,.83],[571,1]]);
 let scale=Math.exp(-3.12*t)*1.03+.025;
 rect(0,0,W,H,'#101014');g.save();g.translate(640,360);g.scale(scale,scale);
 g.rotate(-.052*smooth(range(p,.05,.62)));
 const pan=smooth(range(p,.04,.47));g.translate(-592-605*pan,-318-332*pan);
 const hx=Math.ceil(640/(scale*1206))+3,hy=Math.ceil(360/(scale*659))+3;
 for(let j=-hy;j<=hy;j++){for(let i=-hx;i<=hx;i++){let id=((i*5+j*7)%16+16)%16;if(i===0&&j===0)id=0;else if(i===1&&j===0)id=1;else if(i===0&&j===1)id=2;else if(i===1&&j===1)id=3;
 g.drawImage(cache[id],i*1196+(((j%2)+2)%2?38:0),j*652,1184,636)}}g.restore();
 if(f>=565){const p=smooth(range(f,565,572));withAlpha(p,()=>libraryScene(572));}
}

/* ---------- 11. 穹顶点阵 → 图书馆线描 572–677 ---------- */
const DOME_R=84, DOME_Y=210, DOME_X=640;
function domeArc(from,to,steps=28){const a=[];for(let i=0;i<=steps;i++){const t=mix(from,to,i/steps),ang=Math.PI+t*Math.PI;a.push([DOME_X+DOME_R*Math.cos(ang),DOME_Y+DOME_R*Math.sin(ang)])}return a}
const libraryPaths=[
 [[170,506],[1110,506]],                                       // 0 地平线
 domeArc(0,1),                                                  // 1 穹顶
 [[556,210],[724,210]],                                         // 2 穹顶基座
 [[300,506],[300,212],[980,212],[980,506]],                     // 3 主体外框
 [[562,506],[562,402],[718,402],[718,506]],                     // 4 门厅
 [[516,506],[516,464],[764,464],[764,506]],                     // 5 台阶外沿
 [[510,478],[770,478]],                                         // 6 台阶线
 [[430,212],[430,506]],                                         // 7 左分格
 [[850,212],[850,506]],                                         // 8 右分格
 [[180,506],[180,330],[300,330]],                               // 9 左副楼
 [[980,330],[1100,330],[1100,506]],                             // 10 右副楼
 [[430,300],[430,506]],                                         // 11 左副楼窗列
 [[490,236],[490,504]],                                         // 12 窗列
 [[790,236],[790,504]]                                          // 13 窗列
];
const nodeX=492,nodeY=345;
function libraryScene(f){
 sheet();
 if(f<622){
  const hit=burst(f,[587,602,617]),jump=keys(f,[[570,.98],[583,1],[592,1],[602,1.035],[607,1.09],[611,1.38],[614,2.4],[617,5.2],[620,17]]);
  const move=ease(range(f,602,619));
  camera(mix(640,nodeX,move),mix(360,nodeY,move),jump,()=>{
    const edges=[[2,1],[4,0],[5,1],[7,2],[8,3],[6,5],[3,5],[3,2]];
    for(let j=0;j<7;j++)for(let i=0;i<13;i++){
     const phase=(j*3+i*2)%7,beat=15,local=((f-572-phase)%beat+beat)%beat;
     const r=2.6+.95*Math.sin((i+j)*.6)**2+4*Math.exp(-local/2.9);
     circle(nodeX+(i-4)*73,nodeY+(j-3)*73,r,'#3b3236');
    }
    edges.forEach(([i,j],n)=>{const s=591+n*2;if(f<s)return;const end=[nodeX+(i-4)*73,nodeY+(j-3)*73];drawPath([[nodeX,nodeY],end],ease(range(f,s,s+8)),'#a4524a',1.8);circle(...end,3.1,'#a4524a')});
    if(f>=587){const s=ease(range(f,587,596)),r=4+13*s+hit*4;circle(nodeX,nodeY,r,'#a8493f');ring(nodeX,nodeY,r+8+12*hit,'#c99a936b',1)}
  });
  if(f>=617){const end=range(f,617,622);circle(640,360,85+620*end*end,'#a8493f')}
  return;
 }
 const entry=range(f,623,630);
 const frameZoom=keys(f,[[622,2.22],[625,1.28],[630,.97],[635,1],[647,1],[650,1.04],[654,1],[660,1],[664,1.035],[668,1.03],[672,1.26],[675,2.0],[677,5.2]]);
 const cx=640,cy=keys(f,[[622,324],[631,356],[668,356],[677,277]]);
 camera(cx,cy,frameZoom,()=>{
  const fine='#7d6d65', faint='#9a8a80';
  const gd=ease(range(f,619,635));
  if(gd>0)withAlpha(.032*gd,()=>{
   for(let y=118;y<=548;y+=44)lines([[150,y],[1130,y]],'#9c8c84',.5);
   for(let x=150;x<=1130;x+=68)lines([[x,118],[x,548]],'#9c8c84',.5);
  });
  // 主轮廓：从整体到细节，逐笔描出
  drawPath(libraryPaths[3],ease(range(f,622,629)),ink,4.2);   // 主体外框
  drawPath(libraryPaths[1],ease(range(f,625,634)),ink,3.8);   // 穹顶外弧
  drawPath(libraryPaths[2],ease(range(f,627,631)),ink,3.2);   // 穹顶基座
  drawPath(libraryPaths[4],ease(range(f,630,635)),ink,2.8);   // 门厅
  drawPath(libraryPaths[5],ease(range(f,632,636)),ink,2.4);   // 台阶外沿

  drawPath(libraryPaths[9],ease(range(f,636,642)),ink,2.8);   // 左副楼
  drawPath(libraryPaths[10],ease(range(f,637,643)),ink,2.8);  // 右副楼
  drawPath(libraryPaths[0],ease(range(f,644,649)),ink,3.4);   // 地平线

  // 女儿墙：主体顶部双线
  const par=ease(range(f,623,628));
  if(par>0)withAlpha(par,()=>lines([[300,205],[980,205]],ink,2.2));

  // 穹顶玻璃网格：3 条纬弧 + 4 条经弧（真实结构是带骨架的玻璃半球）
  const dm=ease(range(f,630,637));
  if(dm>0){
   g.save();g.beginPath();g.arc(640,212,DOME_R,Math.PI,Math.PI*2);g.clip();
   withAlpha(dm,()=>{
    [.40,.66,.87].forEach(k=>{g.beginPath();g.arc(640,212,DOME_R*k,Math.PI,Math.PI*2);g.strokeStyle=fine;g.lineWidth=.9;g.stroke()});
    [-.74,-.30,.30,.74].forEach(k=>{g.beginPath();g.moveTo(640,212-DOME_R*.96);g.quadraticCurveTo(640+DOME_R*k*1.62,212-DOME_R*.42,640+DOME_R*k*.97,211);g.strokeStyle=fine;g.lineWidth=.9;g.stroke()});
   });
   g.restore();
  }

  // 楼层线：7 道楼板；门厅上方贯通，门厅两侧断开
  [246,282,318,354,390,426,462].forEach((y,i)=>{
   const a=ease(range(f,638+i*1.0,643+i*1.0));if(a<=0)return;
   withAlpha(a,()=>{
    if(y<394) lines([[302,y],[978,y]],fine,1.3);
    else {lines([[302,y],[559,y]],fine,1.3);lines([[721,y],[978,y]],fine,1.3)}
   });
  });

  // 窗间墙垛：左右各 5 列
  [352,400,448,496,544].forEach((x,i)=>{
   const a=ease(range(f,641+i*.7,645+i*.7));if(a>0)withAlpha(a,()=>lines([[x,216],[x,504]],faint,.9));
   const b=ease(range(f,641+i*.7,645+i*.7));
   if(b>0)withAlpha(b,()=>lines([[1280-x-2,216],[1280-x-2,504]],faint,.9));
  });

  // 门厅玻璃幕墙分格
  [581,617,653,689].forEach((x,i)=>{
   const a=ease(range(f,637+i*.6,641+i*.6));if(a>0)withAlpha(a,()=>lines([[x,405],[x,503]],fine,.9));
  });

  // 副楼层线
  [[180,300],[980,1100]].forEach(([x0,x1],k)=>{
   [374,418,462].forEach((y,i)=>{
    const a=ease(range(f,640+i*.7+k*.5,644+i*.7+k*.5));if(a>0)withAlpha(a,()=>lines([[x0,y],[x1,y]],faint,.9));
   });
   const s=ease(range(f,641+k*.6,645+k*.6));
   if(s>0)withAlpha(s,()=>lines([[x0+60,332],[x0+60,504]],faint,.9));
  });

  // 台阶：四级
  [472,484,496].forEach((y,i)=>{
   const a=ease(range(f,633+i*.7,637+i*.7));if(a>0)withAlpha(a,()=>lines([[528,y],[752,y]],ink,1.4));
  });

  if(f>=636)withAlpha(range(f,636,642),()=>{
   const tw=widthOf('图 书 馆',21,700,serif);
   rect(639-tw/2-12,276,tw+24,28,'#F1EADD');
   txt('图 书 馆',639,297,21,brand,700,serif,'center');
  });
  if(f>=648)withAlpha(range(f,648,654),()=>type('LIBRARY   /   HEXI  CAMPUS',640,558,16,'#7c6c70','center'));
 });
 if(f<630){const r=(1-entry)**2*650;circle(640,360,r,'#a8493f')}
 if(f>=672){let r=keys(f,[[672,1],[674,30],[676,250],[677,800]]);circle(640,360,r,'#a8493f')}
}

/* ---------- 12. 校史八卡 677–812 ---------- */
function historyIcon(kind){
 const x=-142,y=215,w=284,h=105;
 // 真实历史影像：his0–his6
 if(/^[0-6]$/.test(String(kind))){
  const im=images['his'+kind];
  if(im){
   g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
   const s=Math.max(w/im.width,h/im.height),dw=im.width*s,dh=im.height*s;
   g.drawImage(im,x+(w-dw)/2,y+(h-dh)*0.42,dw,dh);
   g.restore();
   rect(x,y,w,h,'rgba(124,92,60,.16)');
   rect(x,y+h-20,w,20,grad(0,y+h-20,0,y+h,[[0,'#0000'],[1,'#fcfaf6d6']]));
   return;
  }
 }
 if(kind==='gate'){rect(x,y,w,h,'#e9e2d8');rect(-96,236,192,66,'#cfc4b8');for(let i=0;i<5;i++)rect(-88+i*38,248,26,40,'#8a7c72');lines([[-16,302],[-16,262]],'#5c5148',3);lines([[16,302],[16,262]],'#5c5148',3);return}
 if(kind==='pause'){rect(x,y,w,h,'#e4dccb');txt('1963',0,272,56,'#a8977f',700,serif,'center');type('SCHOOL  CLOSED',-62,303,15,'#b7a892');return}
 if(kind==='books'){rect(x,y,w,h,'#e4dbcd');for(let i=0;i<5;i++){g.save();g.translate(-94+i*38,227+i%2*7);g.rotate(-.075+i*.018);rect(0,0,36,71,['#6b5a5e','#6a5f66','#8a7c82','#5c505a','#756772'][i]);rect(7,5,6,47,'#e6dbbe');g.restore()}return}
 if(kind==='seal'){rect(x,y,w,h,'#eee5d8');rect(-52,238,104,60,'#9A1B1B');txt('师',0,282,42,'#f7ece4',700,serif,'center');return}
 if(kind==='merge'){rect(x,y,w,h,'#ece3d6');lines([[-96,262],[-24,262]],'#7a5a5a',3);lines([[-96,236],[-96,262]],'#7a5a5a',3);lines([[-96,288],[-96,262]],'#7a5a5a',3);lines([[-24,262],[62,262]],brand,4);lines([[36,248],[62,262],[36,276]],brand,4);type('1992',80,270,18,'#7a5a5a');return}
 if(kind==='check'){rect(x,y,w,h,'#e9e0d3');lines([[-30,268],[-4,290],[46,238]],'#4C6A5B',6);type('2008',-128,246,17,'#7a6c62');return}
 if(kind==='cap'){rect(x,y,w,h,'#e6ddd0');g.beginPath();g.moveTo(0,236);g.lineTo(58,258);g.lineTo(0,280);g.lineTo(-58,258);g.closePath();g.fillStyle='#5a4c58';g.fill();rect(-26,268,52,20,'#5a4c58');lines([[58,258],[70,290]],'#8a7c80',2);return}
 if(kind==='star'){rect(x,y,w,h,'#e9e0d3');const pts=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?22:48;pts.push([Math.cos(a)*r,258+Math.sin(a)*r])}g.beginPath();pts.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fillStyle=brand;g.fill();return}
 cover(kind,x,y,w,h,1,.5,.5);
}
function missionPanel(f,empty=false){
 const full=f===-1;
 rounded(0,0,1120,546,9,'#151218');g.save();g.beginPath();g.rect(0,0,1120,546);g.clip();
 const tm=full?814:f;for(let j=-1;j<4;j++)type('◆ BAOJI UNIVERSITY   /   RESEARCH    ',j*499-(tm-814)*1.8,42,20,'#c98a8a');
 lines([[0,63],[1120,63]],'#5c4750',1);
 if(empty){
  // 时间轴上这一格先留空：内容等镜头推近到任务牌之后再逐条填
  rounded(56,102,400,26,3,'#241d25');
  rounded(56,150,270,20,3,'#241d25');
  rounded(56,196,700,104,4,'#1d1721');
  rounded(56,330,1000,2,1,'#3b3038');
  for(let i=0;i<3;i++){
   rounded(46+i*352,368,116,15,3,'#241d25');
   rounded(46+i*352,398,236,32,4,'#1f1922');
   rounded(46+i*352,448,170,17,3,'#221b24');
  }
 } else {
  if(full||f>=812){
   const aa=full?1:ease(range(f,812,819));withAlpha(aa,()=>{
    type('ESI  /  2024—2025',61,133,20,'#c0aab0');
    txt('ESI 全球前 1%',44,272,88,'#f7eff0',750,serif);
    lines([[61,319],[1057,319]],'#5c4752',1);
    const parts=[['2024.03 / 2025.09','进入时间',827],['陕西 · 宝鸡','所在城市',842],['3 个学科','工程·材料·化学',857]];
    parts.forEach(([a,b,k],i)=>{if(!full&&f<k)return;let p=full?1:ease(range(f,k,k+3)),x=46+i*352;
     withAlpha(full?1:.3+.7*p,()=>{type('0'+(i+1),x,371,18,'#bb96a0');txt(a,x,432+(1-p)*13,a.length>9?34:46,'#f1e8ec',700,i===0?mono:sans);txt(b,x+1,478,21,'#b4a2aa')});
    });
   });
  }
 }
 for(let y=0;y<546;y+=5)rect(0,y,1120,1,'#06050a25');g.restore();
}
function history(f){
 sheet();let cursor=0;
 for(let i=1;i<=8;i++){const k=692+(i-1)*15;cursor+=keys(f,[[k-1,0],[k+2,.76],[k+4,1.055],[k+7,1]])}
 const shift=640-cursor*398,bump=burst(f,[692,707,722,737,752,767,782,797]);
 const zoom=keys(f,[[677,1.12],[683,1],[799,1],[803,1.15],[809,2.32],[812,3.02]]);
 const anchorY=keys(f,[[677,360],[799,360],[812,293]]),skew=keys(f,[[677,-.046],[800,-.046],[812,0]]);
 camera(640,anchorY,zoom,()=>{
  g.save();g.translate(0,45);g.transform(1,skew,0,1,0,-640*skew);
  const prog=Math.max(0,Math.min(8,cursor+.02)),cur=shift+prog*398;
  lines([[-40,480],[Math.max(-40,Math.min(1320,cur)),480]],brand,3.4);
  lines([[Math.max(-40,Math.min(1320,cur)),480],[1320,480]],'#2c2527',3);
  for(let j=-18;j<117;j++){
   const x=shift+j*398/12;if(x<-80||x>=W+80)continue;
   const past=x<cur,h=j%15===0?18:j%5===0?11:6;
   lines([[x,480],[x,480+h]],past?'#9c4a44':'#8a7a7c',past?1.3:1);
  }
  rect(-40,452,74,62,grad(0,0,74,0,[[0,paper],[1,'#F1EADD00']]));
  rect(W-34,452,74,62,grad(W-34,0,W+40,0,[[0,'#F1EADD00'],[1,paper]]));
  HISTORY.forEach(([year,title,sub,img],i)=>{
   const x=shift+i*398;if(x<-220||x>1500)return;const near=1-Math.min(1,Math.abs(x-640)/490);
   g.save();g.translate(x,0);const s=.92+.08*near+.009*bump*near;g.scale(s,s);
   g.shadowColor='#4a3a3e31';g.shadowBlur=15;g.shadowOffsetY=6;rounded(-163,116,326,263,5,'#fcfaf6');g.shadowBlur=g.shadowOffsetY=0;frameBox(-162,117,324,261,'#d6c8c6',1);
   type(year,-142,150,19,brand);txt(title,-143,193,title.length>6?23:28,ink,700,serif);historyIcon(img);txt(sub,-142,355,18,'#5c5054');g.restore();
   lines([[x,386],[x,480]],x<cur?'#a8605a':'#a8989a',1.4);
   borderGlow(x,480,16+8*near,'rgba(178,84,70,'+(.16+.22*near)+')');
   circle(x,480,4.6+4*near,brand);ring(x,480,9+3*near,'#b8807a88',1);
   if(near>.7)ring(x,480,15+bump*10,'#b8807aa0',1.2);
   txt(year,x,555,33+20*near,near>.65?ink:'#a9989a',750,sans,'center');
  });
  const bx=shift+8*398;lines([[bx,348],[bx,480]],'#9c7a7c',1.5);circle(bx,480,7,brand);
  if(bx<W+240){mapped(bx-163,166,326/1120,()=>missionPanel(-1,true))}
  g.restore();
 });
 if(f<683)withAlpha(.62*(1-range(f,677,683)),()=>rect(0,0,W,H,'#a8493f'));
}
function board(f){
 sheet();const move=ease(range(f,812,816)),hit=burst(f,[812,827,842,857]);
 const s=mix(.827,1,move)+hit*.014+range(f,869,874)**2*.36;
 const y=mix(349.5,360,move);
 mapped((W-1120*s)/2,y-546*s/2,s,()=>{g.shadowColor='#28141844';g.shadowBlur=20;g.shadowOffsetY=8;rounded(0,0,1120,546,9,'#151218');g.shadowBlur=g.shadowOffsetY=0;missionPanel(f)});
 if(f>=867)withAlpha(range(f,867,872),()=>rect(0,0,W,H,'#101014'));
}

/* ---------- 13. 钛盘 872–1037：内层轮毂 → 外层机匣 → 34 叶绕一圈 → 转起 → 署名 ---------- */
const spaceInk='#0d0b10',silver='#f0e2e4',violet='#c98a8a',gold='#d6a882';
function bladeFill(){
 const gr=g.createLinearGradient(58,-30,170,20);
 gr.addColorStop(0,'#f6f8fb');gr.addColorStop(.4,'#c3cbd5');gr.addColorStop(.7,'#79828e');gr.addColorStop(1,'#d8dee6');
 return gr;
}
const BLADE_N=34;
function bladePath(){
 g.beginPath();
 g.moveTo(58,-15);
 g.quadraticCurveTo(114,-26,157,-33);
 g.lineTo(157,-7);
 g.quadraticCurveTo(114,11,58,17);
 g.closePath();
}
function discBG(){
 rect(0,0,W,H,spaceInk);
 const bgGlow=g.createRadialGradient(640,650,40,640,650,860);
 bgGlow.addColorStop(0,'#232833');bgGlow.addColorStop(.5,'#15161d');bgGlow.addColorStop(1,'#0d0b10');
 rect(0,0,W,H,bgGlow);
 stars.slice(0,108).forEach(([x,y,r],i)=>{if(i%3!==0)circle(x,y,r*.7+.2,'rgba(226,232,240,'+(.07+r*.24)+')')});
}
function titanCopy(alpha){
 if(alpha<=0)return;
 withAlpha(alpha,()=>{
  txt('钛 · 空天装备的关键材料',98,155,40,silver,600,serif);
  txt('强度更高，重量更轻',100,199,24,'#c4b2b6',500);
  lines([[100,222],[188,222]],'#a8858c',2);
  txt('宝鸡 · 中国钛谷',100,262,27,'#dcc4b6',600,serif);
 });
}
/* 同一台盘的分层装配：内层 872–882，外层 884–904，叶 900–962，转起 962–1002 */
function compressorDisc(f){
 const R=170;
 const hub=ease(range(f,872,882));
 const outer=ease(range(f,884,902));
 const rim=ease(range(f,892,904));
 const bolts=ease(range(f,898,908));
 const spin=ease(range(f,962,1002));
 const rot=spin*spin*1.8+.0095*Math.max(0,f-1002);
 circle(0,0,R+30,'rgba(10,11,16,.85)');
 if(hub>0)withAlpha(hub,()=>{
  circle(0,0,56,'#232830');ring(0,0,56,'#aab2bc',2.2);
  circle(0,0,22,'#101318');ring(0,0,22,'#8b939e',1.6);
 });
 if(outer>0){
  const rr=mix(56,R,outer);
  g.beginPath();g.arc(0,0,rr,0,Math.PI*2);
  g.strokeStyle='rgba(194,201,211,'+(.35+.65*outer)+')';g.lineWidth=3.4;g.stroke();
 }
 if(rim>0){
  g.beginPath();
  if(rim>=1)g.arc(0,0,R-11,0,Math.PI*2);else g.arc(0,0,R-11,-Math.PI/2,-Math.PI/2+Math.PI*2*rim);
  g.strokeStyle='#79828e';g.lineWidth=1.4;g.stroke();
 }
 for(let i=0;i<BLADE_N;i++){
  const at=900+i*(62/BLADE_N),ga=ease(range(f,at,at+4));
  if(ga<=0)continue;
  g.save();g.rotate(rot+i/BLADE_N*Math.PI*2);g.scale(ga,1);
  bladePath();g.fillStyle=bladeFill();g.fill();
  g.strokeStyle='rgba(244,248,252,'+(.5*ga)+')';g.lineWidth=.8;g.stroke();
  g.restore();
 }
 if(spin>0&&spin<1){
  const gh=.10*Math.sin(spin*Math.PI);
  for(let k=1;k<=2;k++)for(let i=0;i<BLADE_N;i++){
   g.save();g.rotate(rot-k*.045+i/BLADE_N*Math.PI*2);
   bladePath();g.fillStyle='rgba(216,224,234,'+gh/k+')';g.fill();g.restore();
  }
 }
 // 轮毂最后画：压住叶片自内向外生长的根部
 if(hub>0)withAlpha(hub,()=>{
  circle(0,0,56,'#232830');ring(0,0,56,'#aab2bc',2.2);
  if(bolts>0)for(let i=0;i<8;i++){const a=i/8*Math.PI*2;circle(Math.cos(a)*38,Math.sin(a)*38,3.4,'#6e7682')}
  circle(0,0,22,'#101318');ring(0,0,22,'#8b939e',1.6);
 });
}
function discScene(f){
 discBG();
 const hit=[884,902,917,932].reduce((best,k)=>Math.max(best,onBeatFlash(f,k)),0);
 const rise=ease(range(f,872,892));
 const y=mix(724,372,rise), s=mix(.74,1,rise);
 const z=1+.10*ease(range(f,872,1000))+.014*hit+.95*ease(range(f,996,1006));
 camera(640,360,z,()=>{
  borderGlow(640,y,90+120*ease(range(f,884,902)),'rgba(186,200,218,'+(.05+.14*hit)+')');
  if(f<890){const q=range(f,872,890);ring(640,712,20+250*q,'rgba(206,218,232,'+(.30*(1-q))+')',1.6)}
  mapped(640,y,s,()=>compressorDisc(f));
 });
 if(f>=884)titanCopy(ease(range(f,884,890))*(1-range(f,966,980)));
 if(f>=1004){const a=ease(range(f,1004,1010));withAlpha(a,()=>rect(0,0,W,H,spaceInk));
  if(f>=1006){const enter=ease(range(f,1006,1014)),gone=range(f,1020,1032);
   const size=mix(240,108,enter)*(1+.045*onBeatFlash(f,1022))*(1+.10*gone),dx=mix(60,0,enter);
   const wa=enter*(1-gone);
   if(wa>0)withAlpha(wa,()=>{const ww=widthOf('BUAS',size,800,sans);
    g.save();g.translate(640+dx,360);txt('BUAS',-ww/2,size*.36,size,'#f8f2f0',800,sans,'left');
    lines([[ww/2+6,-size*.36],[ww/2+26,size*.35]],'#d09a9a',Math.max(5,size*.075));g.restore()});
  }
 }
 // 收尾：BUAS 散作微尘向外飘散，整幅只抬约三成暖雾（下一镜是白天的红墙实景，不刷白）
 if(f>=1019){
  const p=range(f,1019,1034);
  if(p>0&&p<1)buasDust.forEach(d=>{
   const q=Math.min(1,p*1.15),x=640+d.x+d.vx*ease(q),y=360+d.y+d.vy*ease(q);
   circle(x,y,d.w*(1+.6*q),'rgba(246,238,232,'+(d.a*(1-q)*.8).toFixed(3)+')');
  });
  const lift=smooth(range(f,1029,1037));
  if(lift>0)rect(0,0,W,H,'rgba(250,244,236,'+(.30*lift)+')');
 }
}
function flight(f){discScene(f)}
function orbit(f){discScene(f)}
function onBeatFlash(f,beat){
 if(f<beat)return 0;
 return Math.exp(-(f-beat)/2.2);
}

/* ---------- 14. 校训 1037–1097 ---------- */
function motto(f){
 const n=f-1037,i=Math.min(3,Math.floor(n/15)),t=n/60;
 const key=['gate','lake','bowen','crowd'][i];cover(key,0,0,W,H,1.65+.18*t,.44,.53);
 rect(0,0,W,H,i%2?'#1d10187c':'#0d101889');
 const word=n<30?'博文明理':'厚德尚能';txt(word,640,404,110,'#fffaf6',700,serif,'center');
 const veil=.30*(1-range(f,1037,1044));
 if(veil>0)rect(0,0,W,H,'rgba(250,244,236,'+veil+')');
}

/* ---------- 17. 落版 1142–1290：湖畔实景 → 白色校徽完整线描 → 上移出校名 → 黑 ---------- */
const SEAL={R:236,RI:146,CN:['宝','鸡','文','理','学','院'],EN:'BAOJI UNIVERSITY OF ARTS AND SCIENCES'};
// 内纹按官方线稿逐段重描：中心线坐标与 236 外环同口径，直接使用
const CIRCLE=[18.9,-4.0,56.5,243,58]; // 球弧：左上起，经左、底至右下
const CREST=[[-6.8,-54.4],[-2,-60],[3,-63],[10,-65.2],[19,-67],[29,-68.1],[39,-68],[48,-66.8],[56,-65],[62,-63],[69,-57.5]];
const WING_OUT=[[7,-21],[7.6,-26],[8.2,-31],[9.8,-36.5],[13,-41.5],[18.5,-45.5],[25.5,-49],[33,-52],[40.5,-54.4],[48,-55.5],[57,-55.7],[65,-55.4],[71,-54],[76.5,-50],[83,-43.5],[91,-36],[99,-28.5],[107,-20.5],[114,-12.5],[121,-5]];
const WING_IN=[[7,-21],[10,-17.5],[16,-15.2],[24,-14.6],[32,-15.2],[40,-16],[46,-18.6],[50,-20.8],[56,-21.3],[60,-20.6],[64,-19.6],[66.5,-19.2],[67.6,-20.4],[66.3,-22.6],[63.5,-23.6]];
const MOUTH=[[41.5,4],[45,8.8],[50,11.2],[58,11.7],[66,12],[73,11.6],[79,9.8],[84,6.6],[88,2.6],[90.5,-1.5],[88.5,3.5],[86,8.5],[82.5,14],[77,20.5],[71,27],[64,33.5],[57,39],[50,43.5],[43,46.5],[37,48.3],[33,49.4]];
function arcPts(cx,cy,r,a0,a1,n=140){ // a0→a1 按角度递减扫过（经左侧/底部）
 const out=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;out.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}
 return out;
}
const BALL=arcPts(...CIRCLE);
function arcText(str,r,a0,a1,size,weight,family,color,reveal,flip){
 for(let i=0;i<str.length;i++){
  const vis=reveal-i;if(vis<=0)continue;
  const t=str.length===1?0:i/(str.length-1),a=(a0+(a1-a0)*t)*Math.PI/180;
  g.save();g.translate(Math.cos(a)*r,Math.sin(a)*r);g.rotate(a+(flip?-Math.PI/2:Math.PI/2));
  withAlpha(Math.min(1,vis),()=>txt(str[i],0,size*.34,size,color,weight,family,'center'));
  g.restore();
 }
}
function badgeLine(f,start){
 // 每笔起点落在半拍（7.5 帧）网格上，收笔约一拍，整体节奏与全片鼓点同速
 const ink='#f8f3ec',HB=7.5,at=i=>start+i*HB;
 const ringP=range(f,at(0),at(0)+10);
 const cn=range(f,at(0),at(0)+30)*SEAL.CN.length,en=range(f,at(1),at(1)+30)*SEAL.EN.length;
 const innerP=range(f,at(2),at(2)+10),dia=range(f,at(3),at(3)+10);
 const ball=range(f,at(4),at(4)+12),crest=range(f,at(5),at(5)+10),wingO=range(f,at(6),at(6)+16);
 const wingI=range(f,at(7),at(7)+14),mouth=range(f,at(8),at(8)+14);
 const dot=range(f,at(9),at(9)+5),yr=range(f,at(10),at(10)+15);
 g.save();
 g.translate(640,330);
 g.shadowColor='#fff6ee';g.shadowBlur=8;
 const sweep=(cx,cy,r,prog,w)=>{
  if(prog<=0)return;
  g.beginPath();
  if(prog>=1)g.arc(cx,cy,r,0,Math.PI*2);
  else g.arc(cx,cy,r,-Math.PI/2,-Math.PI/2+Math.PI*2*prog);
  g.strokeStyle=ink;g.lineWidth=w;g.stroke();
 };
 sweep(0,0,SEAL.R,ringP,3.0);
 arcText(SEAL.CN,203,-145,-35,42,700,serif,ink,cn,false);
 arcText(SEAL.EN,207,163,17,15,600,sans,ink,en,true);
 sweep(0,0,SEAL.RI,innerP,2.9);
 if(dia>0)drawPath([[0,-130],[130,0],[0,130],[-130,0],[0,-130]],dia,ink,3.2);
 if(ball>0)drawPath(BALL,ball,ink,3.2);
 if(crest>0)drawPath(CREST,crest,ink,3.0);
 if(wingO>0)drawPath(WING_OUT,wingO,ink,3.0);
 if(wingI>0)drawPath(WING_IN,wingI,ink,3.0);
 if(mouth>0)drawPath(MOUTH,mouth,ink,3.0);
 if(dot>0){const sv=g.shadowBlur;if(dot<1)g.shadowBlur=0;withAlpha(dot,()=>ring(-0.7,-89,11.6,ink,3.0));g.shadowBlur=sv}
 if(yr>0){const sv=g.shadowBlur;if(yr<1)g.shadowBlur=0;withAlpha(yr,()=>txt('1958',1,97,34,ink,700,serif,'center'));g.shadowBlur=sv}
 g.restore();
}
function closing(f){
 cover('reading',0,0,W,H,1.03+range(f,1142,1170)*.05,.49,.50);
 rect(0,0,W,H,grad(0,0,0,H,[[0,'#10101a67'],[.5,'#17101ca8'],[1,'#13101b86']]));
 const dark=range(f,1149,1162);
 if(dark>0)rect(0,0,W,H,'rgba(9,8,11,'+(.97*dark)+')');
 if(f>=1162){
  const up=62*ease(range(f,1264,1275));
  g.save();g.translate(0,-up);badgeLine(f,1162);g.restore();
 }
 if(f>=1266){const p=ease(range(f,1266,1277));withAlpha(p,()=>wordmark(640,600+14*(1-p),440))}
 const fade=range(f,1278,1290);
 if(fade>0)rect(0,0,W,H,'rgba(0,0,0,'+fade+')');
}

const scenes=[opener,flash,identity,landmarks,brandPlate,terminal,galaxy,editor,editor,mosaic,libraryScene,history,board,flight,orbit,motto,closing];
// 星图多分 3 拍、落版多分 5 拍，其余镜头长度不变；7–15 号镜整体顺延 45 帧，
// 因此仍按各自“旧编号时间轴”运行（vf），星图与落版重写成绝对帧
function drawFrame(frame){
 const f=Math.max(0,Math.min(1289,Math.floor(frame)));
 g.save();g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);g.lineJoin='round';g.lineCap='round';
 let i=SHOTS.findIndex(k=>f<k[1]);if(i<0)i=SHOTS.length-1;
 const vf=(i>=7&&i<=15)?f-45:f;
 scenes[i](vf);g.restore();
}
window.drawFrame=drawFrame;
window.filmReady=(async()=>{
 await Promise.all(projectAssets.map(async k=>{images[k]=await loadImage('assets/'+k+'.jpg')}));
 [images.seal,images.wordmark]=await Promise.all(['seal','wordmark'].map(key=>loadImage('assets/'+key+'.png')));
 cacheTiles();drawFrame(0);
})();
const play=document.querySelector('#play'),scrub=document.querySelector('#scrub'),audio=document.querySelector('audio'),clock=document.querySelector('#clock');
let running=false,start=0,req=0;
function display(f){drawFrame(f);scrub.value=f;clock.value=(f/30).toFixed(2)+' / 43.00'}
function stop(){running=false;audio.pause();cancelAnimationFrame(req);play.textContent='播放'}
function tick(now){if(!running)return;let f=Math.min(1289,Math.floor(audio.currentTime*30));display(f);if(f>=1289||audio.ended){display(1289);stop()}else req=requestAnimationFrame(tick)}
play.onclick=async()=>{await window.filmReady;if(running){stop();return}let f=Number(scrub.value);if(f>=1289)f=0;
 audio.currentTime=f/30;await audio.play();running=true;play.textContent='暂停';start=performance.now()-f/30*1000;req=requestAnimationFrame(tick)};
scrub.oninput=async()=>{await window.filmReady;stop();display(Number(scrub.value))};
