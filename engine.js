// Draws every patch as SVG markup on a 400 x 400 jacket. stitch.js turns that markup into thread and felt.
// Letters are centre lines; stacking wider strokes behind them makes the patch outlines.
const G={S:[60,'M60 20V16L44 0H16L0 16V44L16 60H44L60 76V104L44 120H16L0 104V100'],
E:[56,'M8 0V120M0 0H56V14M0 120H56V106M8 60H36'],F:[56,'M8 0V120M0 0H56V14M8 60H36M0 120H18'],
N:[64,'M10 0V120M54 0V120M14 10L50 110M0 0H12M0 120H20M44 0H64'],I:[24,'M12 0V120M0 0H24M0 120H24'],
O:[60,'M16 0H44L60 16V104L44 120H16L0 104V16Z'],R:[64,'M10 0V120M0 0H42L56 14V46L42 60H10M36 60L54 116M0 120H20M52 120H64'],
U:[60,'M0 0V104L16 120H44L60 104V0'],Y:[60,'M0 0V20L30 62L60 20V0M30 62V120M18 120H42'],
Q:[60,'M16 0H44L60 16V104L44 120H16L0 104V16ZM36 88L60 120'],T:[64,'M0 14V0H64V14M32 0V120M20 120H44'],H:[60,'M4 0V120M56 0V120M4 60H56'],
2:[62,'M0 30V16L16 0H46L62 16V44L0 100V120H62V106'],7:[62,'M0 20V0H62V24L31 98V120M16 120H46'],
0:[60,'M16 0H44L60 16V104L44 120H16L0 104V16Z'],5:[60,'M58 0H4V50H44L60 66V104L44 120H16L0 104V98']};
function word(t,cx,y,h,layers,w=22,rot=0,gap=16){
 let x=0,d=[];for(const c of t){if(c===' '){x+=48;continue}const[a,p]=G[c];d.push(`<path transform="translate(${x} 0)" d="${p}"/>`);x+=a+w+gap}
 const W=x-gap-w,k=h/(120+w);
 return`<g transform="translate(${cx} ${y+h/2}) rotate(${rot}) scale(${k}) translate(${-W/2} -60)" fill="none" stroke-linecap="square" stroke-miterlimit="3">${layers.map(([e,c])=>`<g stroke="${c}" stroke-width="${w+e}">${d.join('')}</g>`).join('')}</g>`}
const SA='M9 120L35 0H51L77 120M20 82H66M-6 120H22M64 120H92M27 0H59',SS='M62 26V14L48 0H18L4 14V44L18 60H48L62 76V106L48 120H18L4 106V94',ST='M4 18V0H80V18M42 0V120M25 120H59';
let SL='#5c1626',ST2='#5c1626',AL='#1d2a57',AO='#5c1626';
// Option C: letters step down, white with a navy line, and a solid burgundy block shadow.
const PA='M22 -11H64V11H61L80 109H97V131H54V109H57L54 93H32L29 109H32V131H-11V109H6L25 11H22ZM36 73H50L43 34Z';
function aast(cx,cy,H){
 const L=[PA,PA,SS,ST].map((d,i)=>[d,i*82,i*72]),D=22,w=3*82+84+D,ht=3*72+120+D,k=H/(ht+44);
 const P=(c,wd,i,q=0)=>'<path transform="translate('+(L[i][1]+q)+' '+(L[i][2]+q)+')" d="'+L[i][0]+'"'+(i<2?' fill="'+c+'" fill-rule="evenodd" stroke="'+c+'" stroke-width="'+(wd-22)+'"':' stroke="'+c+'" stroke-width="'+wd+'"')+'/>';
 let g='';for(let q=D;q>=0;q-=1)g+=[0,1,2,3].map(i=>P(AO,44,i,q)).join('');
 g+=[0,1,2,3].map(i=>P(W,44,i)+P(AL,36,i)+P(W,22,i)).join('');
 return '<g transform="translate('+cx+' '+cy+') scale('+k+') translate('+(-w/2)+' '+(-ht/2)+')" fill="none" stroke-linecap="square" stroke-miterlimit="4">'+g+'</g>'}
const W='#f3f1ea';let B='#15161a';
let FONT='Rakkas',KO='#15161a',SI='#b4b8c0';let AC='white';const plain=()=>AC==='white';
const ctx=document.createElement('canvas').getContext('2d');
const st=(d,c,w)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'"/>';
// Plain mode: one white thread, one line thickness, no inner details
const tube=(d,k=1)=>plain()?st(d,KO,19*k)+st(d,W,8.5*k):st(d,KO,17*k)+st(d,W,10.5*k)+st(d,AC,5*k);
const wire=(d,w=5.5)=>st(d,KO,w+6)+st(d,plain()?W:SI,w);
// Headset: tubing joins at 0,0 and the earpieces point up
const head=(x,y,q=0,k=1)=>{const p=plain(),A='M-31 -40L-41 -78C-45 -96 -36 -106 -19 -107M31 -40L41 -78C45 -96 36 -106 19 -107',Y='M-32 -46C-31 -18 -17 0 0 0C17 0 31 -18 32 -46';
 return '<g transform="translate('+x+' '+y+') rotate('+q+') scale('+k+')">'+(p?tube(A+Y,1/k)+'<ellipse cx="-17" cy="-107" rx="'+(11/k+2)+'" ry="'+(7/k+1.5)+'" fill="'+W+'"/><ellipse cx="17" cy="-107" rx="'+(11/k+2)+'" ry="'+(7/k+1.5)+'" fill="'+W+'"/>':wire(A)+wire('M-34 -52Q0 -22 34 -52',3.5)+tube(Y)+[-1,1].map(s=>'<rect x="'+(s<0?-23:7)+'" y="-114" width="16" height="13" rx="5.500" fill="'+W+'" stroke="'+KO+'" stroke-width="2" transform="rotate('+s*-6+')"/>').join(''))+'</g>'};
const disc=(x,y,q=21)=>{const c=(R,f)=>'<circle cx="'+x+'" cy="'+y+'" r="'+R+'" fill="'+f+'"/>';return '<g stroke="none">'+(plain()?c(q+5,KO)+c(q+1,W)+c(q*.66,KO)+c(q*.36,W):c(q+3.5,KO)+c(q,W)+c(q*.8,AC)+c(q*.56,W)+c(q*.4,SI))+'</g>'};
const beat='l-7 0l-7 -11l-8 11l-7 0l-9 -34l-13 60l-11 -38l-7 12l-9 0';// runs right to left, 78 wide
function text(t,size,maxw){ctx.font='400 200px '+FONT;ctx.direction='rtl';ctx.textAlign='center';const m=ctx.measureText(t),l=m.actualBoundingBoxLeft,q=m.actualBoundingBoxRight,u=m.actualBoundingBoxAscent,d=m.actualBoundingBoxDescent,s=Math.min(size,200*maxw/(l+q)),k=s/200;
 const at=(c,w)=>'<text direction="rtl" text-anchor="middle" x="'+-(q-l)/2*k+'" y="'+(u-d)/2*k+'" font-family="'+FONT+'" font-weight="400" font-size="'+s+'" fill="'+c+'" stroke="'+c+'" stroke-width="'+w+'">'+t+'</text>';
 return{a:(l+q)*k/2,b:(u+d)*k/2,svg:at(KO,17)+at(plain()?W:AC,3)}}
const DES={
 line:['Heartbeat line',t=>{const n=text(t,190,290),a=Math.max(n.a,88),y=n.b+27;return head(a+24,y,38,.92)+tube('M'+(a+24)+' '+y+'C'+(a+6)+' '+(y+12)+' '+(a-4)+' '+(y+10)+' '+(a-16)+' '+(y+10)+'H'+(a>105?a*.5+39:39)+beat+(a>105?'H'+(-a*.5+39)+beat:'')+'H'+(-a-12)+'C'+(-a-62)+' '+(y+10)+' '+(-a-62)+' '+(y-30)+' '+(-a-38)+' '+(y-38))+disc(-a-34,y-40,17)+n.svg}],
 wrap:['Wrapped around',t=>{const n=text(t,190,290),y=n.b+8,k=Math.min(1.75,Math.max(1.15,(2*n.b+48)/110)),a=n.a;return head(0,y,0,k)+tube('M0 '+y+'C2 '+(y+34)+' -98 '+(y+4)+' -98 '+(y+42)+'C-98 '+(y+88)+' 40 '+(y+86)+' 74 '+(y+44))+disc(84,y+30)+n.svg}],
 wave:['Flowing tube',t=>{const n=text(t,190,290),a=n.a,y=n.b+6;return head(-a-22,y-14,-14,1.05)+tube('M'+(-a-22)+' '+(y-14)+'C'+(-a-10)+' '+(y+72)+' '+(-a*.35)+' '+(y+62)+' 0 '+(y+30)+'S'+(a*.75)+' '+(y+62)+' '+(a+42)+' '+(y-4))+disc(a+46,y-24)+n.svg}],
 heart:['Heart',t=>{const n=text(t,180,290),R=Math.max(100,Math.min(n.a*.92,125)),b=Math.max(R*.98,n.b+10);return tube('M66 '+(b+20)+'C44 '+(b+26)+' 20 '+(b+14)+' 0 '+b+'C'+(-1.65*R)+' '+(.12*R)+' '+(-1.05*R)+' '+(-1.28*R)+' 0 '+(-.62*R)+'C'+(1.05*R)+' '+(-1.28*R)+' '+(1.65*R)+' '+(.12*R)+' 0 '+b+'C-20 '+(b+14)+' -36 '+(b+20)+' -52 '+(b+18))+disc(82,b+14,19)+head(-52,b+18,-78,.66)+n.svg}],
 hline:['Line with a heart',t=>{const n=text(t,190,290),a=Math.max(n.a,112),y=n.b+68;return head(a+16,y,90,.72)+tube('M'+(a+16)+' '+y+'H'+(a*.5+44)+beat+'H0c14 -9 38 -28 25 -46c-8 -11 -22 -7 -25 5c-3 -12 -17 -16 -25 -5c-13 18 11 37 25 46H'+(-a-14))+disc(-a-28,y,19)+n.svg}]};
let PK='line',NAME='عُـــمَر';
const emb=(p,t)=>'<g fill="none" stroke-linecap="round" stroke-linejoin="round">'+DES[p][1](t)+'</g>';
// Fit any emblem into a box using its real drawn size
function fit(p,t,W0,H0,cap){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.style.cssText='position:absolute;left:-9999px';s.innerHTML=emb(p,t);document.body.append(s);const b=s.firstChild.getBBox();s.remove();const k=Math.min(W0/b.width,H0/b.height,cap||9);return'scale('+k+') translate('+-(b.x+b.width/2)+' '+-(b.y+b.height/2)+')'}
const omar=()=>'<g data-k="thread" transform="translate(151 152) '+fit(PK,NAME,76,70)+'">'+emb(PK,NAME)+'</g>';
// Badges: pictures the person attaches. sl = sleeve, d = size, off = keep the background
let PICS=[];
// Cut the subject out: spread inwards from the picture's edge over background-like colours, then add a white patch edge.
function cutout(p){const{w,h,px}=p,n=w*h,bg=new Uint8Array(n),t=45,stack=new Int32Array(n);
 const D=(i,c)=>Math.hypot(px[i*4]-c[0],px[i*4+1]-c[1],px[i*4+2]-c[2]),col=i=>[px[i*4],px[i*4+1],px[i*4+2]];
 const flood=(from,pal,t)=>{let k=0;const near=i=>Math.min(...pal.map(c=>D(i,c))),add=(i,j)=>{if(bg[i])return;const d=near(i);if(d<t||(j>=0&&d<t*1.8&&D(i,col(j))<t*.2)){bg[i]=1;stack[k++]=i}};
  from.forEach(i=>add(i,-1));while(k){const i=stack[--k],x=i%w;if(x)add(i-1,i);if(x<w-1)add(i+1,i);if(i>=w)add(i-w,i);if(i<n-w)add(i+w,i)}};
 const edge=[];for(let x=0;x<w;x++)edge.push(x,n-w+x);for(let y=1;y<h-1;y++)edge.push(y*w,y*w+w-1);
 let clear=0;for(let i=0;i<n;i++)if(px[i*4+3]<40){bg[i]=1;clear++}
 p.warn='';if(clear<n*.02){const cl=[];for(const i of edge){const c=cl.find(c=>D(i,c.m)<45);if(c){c.k++;for(let z=0;z<3;z++)c.m[z]+=(px[i*4+z]-c.m[z])/c.k}else cl.push({m:col(i),k:1})}
  // A photo background changes colour all along the edge; a plain or checkered one mostly does not
  let jump=0,pairs=0;const run=(a,s,k)=>{for(let q=0;q<k-3;q++){pairs++;jump+=D(a+q*s,col(a+(q+3)*s))>40}};run(0,1,w);run(n-w,1,w);run(0,w,h);run(w-1,w,h);
  const main=cl.filter(c=>c.k>edge.length*.06);if(main.reduce((a,c)=>a+c.k,0)<edge.length*.6||main.length>5||jump>pairs*.4)p.warn='This background is too busy to remove here. Cut it out on your phone first, then attach the PNG.';else{const pal=main.map(c=>c.m);flood(edge,pal,t);
   // Gaps closed in by the subject go too, unless the background is white or black: those also appear inside drawings
   if(pal.every(c=>Math.min(...c)<215&&Math.max(...c)>45)){const gaps=[];for(let i=0;i<n;i++)if(!bg[i]&&pal.some(c=>D(i,c)<26))gaps.push(i);flood(gaps,pal,26)}}}
 // Drop loose specks
 const id=new Int32Array(n),size=[0];for(let s=0;s<n;s++)if(!bg[s]&&!id[s]){const g=size.length;let k=0,q=0;stack[k++]=s;id[s]=g;while(k){const i=stack[--k],x=i%w;q++;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<n&&!bg[j]&&!id[j]){id[j]=g;stack[k++]=j}}size.push(q)}
 const min=Math.max(...size)*.004;let x0=w,y0=h,x1=-1,y1=-1,fg=0;for(let i=0;i<n;i++)if(!bg[i]){if(size[id[i]]<min){bg[i]=1;continue}fg++;const x=i%w,y=(i-x)/w;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(fg<n*.01){p.warn='The background could not be separated in this picture.';p.cut=p.url;p.ar=w/h;return}
 p.paint=col=>{const mk=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c},sub=mk(w,h),im=new ImageData(new Uint8ClampedArray(px),w,h);
 for(let i=0;i<n;i++){if(bg[i]){im.data[i*4+3]=0;continue}const x=i%w;let a=0,m=0;for(let dy=-w;dy<=w;dy+=w)for(let dx=-1;dx<2;dx++){const j=i+dy+dx;if(j<0||j>=n||x+dx<0||x+dx>=w)continue;m++;a+=!bg[j]}if(a<m)im.data[i*4+3]*=a/m}
 sub.getContext('2d').putImageData(im,0,0);const sil=mk(w,h),z=sil.getContext('2d');z.drawImage(sub,0,0);z.globalCompositeOperation='source-in';z.fillStyle=col;z.fillRect(0,0,w,h);
 const e=Math.max(4,Math.max(x1-x0,y1-y0)*.028),pad=Math.ceil(e+2),o=mk(x1-x0+1+2*pad,y1-y0+1+2*pad),c=o.getContext('2d');
 for(let a=0;a<32;a++)c.drawImage(sil,pad-x0+e*Math.cos(a*Math.PI/16),pad-y0+e*Math.sin(a*Math.PI/16));c.drawImage(sil,pad-x0,pad-y0);c.drawImage(sub,pad-x0,pad-y0);p.cut=o.toDataURL('image/png');p.ar=o.width/o.height};p.paint(OC)}
const badgePic=(src,x,y,d,q)=>'<g transform="translate('+x+' '+y+') rotate('+q+') scale('+d/580+')"><image href="'+src+'" x="-290" y="-290" width="580" height="580"/></g>';
// Five fixed places: three on the left sleeve, two on the right under the birth year. Size only grows a badge around its place.
const midX=y=>y<160?194.5:y<238?194.5+(y-160)*.032:197+(y-238)*.05;
const SLOTS=[['Left upper','left',136,'UPPER'],['Left middle','left',214,'MIDDLE'],['Left lower','left',292,'LOWER'],['Right middle','right',214,'MIDDLE'],['Right lower','right',292,'LOWER']];
const src=p=>p.off?p.url:p.cut;
// Longest side that keeps the badge on the cloth and clear of its neighbours
const fitD=(p,y)=>{const a=p.off?p.w/p.h:p.ar;return Math.min(p.d,73/Math.min(1,1/a),(y>280?70:80)/Math.min(1,a))};
function badges(v){return SLOTS.map(([,sl,y,name],i)=>{const p=PICS.find(p=>p.s===i);
 if(v===sl){const x=v==='right'?midX(y):400-midX(y);return p?badgePic(src(p),x,y,fitD(p,y),0):badge(x,y,24,0,name)}
 if(!p||v==='left'||v==='right')return'';
 // Front and back: the same badges, smaller, following the slope of each arm
 const m=(v==='front')===(sl==='left')?1:-1,Y=129+(y-106)*.7;return badgePic(src(p),200+m*(Y<200?121+(Y-154)*.08:124.8+(Y-200)*.134),Y,fitD(p,y)*.42,-8*m)}).join('')}
const badge=(x,y,r,rot=0,t=1,W=SLV===1?"#15161a":"#f3f1ea")=>`<g data-flat="1" transform="translate(${x} ${y}) rotate(${rot})"><circle r="${r}" fill="#ffffff18" stroke="${W}" stroke-width="1.6" stroke-dasharray="5 4"/>${t?`<text text-anchor="middle" fill="${W}" font-size="${r*.38}" font-weight="700" y="${r*.13}">${t}</text>`:''}</g>`;
function star(a){const k=120/148,X=200-(62+28+20+62)/2*k-23*k,Yt=195-83*k,w=(62+46)*k,h=166*k;
 const P=[[353,95],[418,292],[668,210],[465,408],[540,610],[368,500],[158,690],[248,432],[112,368],[305,325]].map(([x,y])=>((X+(x-82)/550*w).toFixed(1)+' '+(Yt+(y-48)/882*h).toFixed(1)));
 return '<path d="M'+P.join('L')+'Z" fill="'+a+'" stroke="'+(a===W?D:'#c3c5cb')+'" stroke-width="'+(a===W?2.4:1.8)+'" stroke-miterlimit="12"/>'}
const R='#7a1a30',N='#1c2856',D='#15161a',GY='#85888f',c='#641628';
// Five colours for every part. Sleeves use slightly different cloth shades. SC, NC: null = the design's own colour
const PAL=[['Burgundy',R,'#641628'],['White',W,'#ebe9e2'],['Navy',N,N],['Black',D,'#1b1c20'],['Gray',GY,'#74777f']];
let AA=R,YC=N,SC=null,NC=null,OC='#ffffff',SLV=0;SL=c;ST2=R;AL=N;
const ink=a=>a===W?D:a;                                   // a line that must show on white
const edged=(a,e=14)=>a===W?[[0,W]]:[[e,W],[0,a]];        // coloured letters get a white edge
const dark=a=>a===R||a===N||a===D;

// AAST patch styles. Letters are drawn once, then stacked with wider strokes behind them as felt layers.
const LT={A:(c,w)=>'<path data-w="'+w+'" d="'+PA+'" fill="'+c+'" fill-rule="evenodd" stroke="'+c+'" stroke-width="'+Math.max(0,w-22)+'"/>',S:(c,w)=>'<path d="'+SS+'" stroke="'+c+'" stroke-width="'+w+'"/>',T:(c,w)=>'<path d="'+ST+'" stroke="'+c+'" stroke-width="'+w+'"/>'};
const put=(P,c,w)=>P.map(([l,x,y,r=0])=>'<g transform="translate('+x+' '+y+') rotate('+r+' 42 60)">'+LT[l](c,w)+'</g>').join('');
const felt=(P,ls)=>ls.map(([w,c])=>put(P,c,w)).join('');            // merged layers: one patch
const each=(P,ls)=>P.map(p=>ls.map(([w,c])=>put([p],c,w)).join('')).join(''); // letter by letter: overlaps show
const row=(g,y=0)=>['A','A','S','T'].map((l,i)=>[l,[0,108,216,302][i]+i*g,y]);
const IDEAS=[
 ['Steps with shadow','On the jacket now',a=>{const P=[['A',0,0],['A',82,72],['S',164,144],['T',246,216]];let g='';for(let q=22;q>=0;q--)g+=put(P.map(([l,x,y])=>[l,x+q,y+q]),a,44);return g+each(P,[[44,W],[36,ink(a)],[22,W]])},44],
 ['Steps, one patch','Like the CCS patch',a=>{const P=[['A',0,0],['A',92,66],['S',188,132],['T',270,198]];return felt(P,[[58,W],[40,a===D?W:B]])+felt(P,[[24,a]])},58],
 ['Locked together','Like the DCS patch',a=>{const P=[['A',0,0],['A',66,82],['S',146,156],['T',216,238]];return felt(P,[[66,a],[50,W]])+each(P,[[36,ink(a)],[22,W]])},66],
 ['Your sketch','Leaning letters, one line around',a=>{const P=[['A',0,0,-7],['A',88,52,9],['S',140,150,-10],['T',214,190,5]];return'<g stroke-linejoin="round" stroke-linecap="round">'+felt(P,[[88,W],[75,B]])+'</g>'+each(P,[[46,B],[36,ink(a)],[22,W]])},86],
 ['Straight block','Simple and easy to read',a=>{const P=row(16);return felt(P,[[56,W],[42,ink(a)]])+each(P,[[22,W]])},56]];
function size(s){const v=document.createElementNS('http://www.w3.org/2000/svg','svg');v.style.cssText='position:absolute;left:-9999px;width:10px';v.innerHTML='<g>'+s+'</g>';document.body.append(v);const b=v.firstChild.getBBox();v.remove();return b}
function patch(i,x,y,w,hh,a=R){const[, ,f,p]=IDEAS[i],s=f(a),b=size(s),k=Math.min(w/(b.width+p),hh/(b.height+p));return'<g transform="translate('+x+' '+y+') scale('+k+') translate('+-(b.x+b.width/2)+' '+-(b.y+b.height/2)+')" fill="none" stroke-linecap="square" stroke-miterlimit="4">'+s+'</g>'}
// Back designs. Every design draws inside x 112-288, y 70-305 of the back panel.
Object.assign(G,{A:[72,'M8 120L30 0H42L64 120M18 80H54M-4 120H22M50 120H76'],C:[60,'M60 26V16L44 0H16L0 16V104L16 120H44L60 104V94'],L:[56,'M8 0V120M0 0H24M0 120H56V98'],W:[84,'M6 0L22 114L42 44L62 114L78 0M-4 0H18M66 0H88']});
let QT='YOUR QUOTE HERE';
Object.assign(G,{B:[62,'M10 0V120M0 0H44L58 14V44L44 58H10M44 58L62 74V106L48 120H0'],D:[62,'M10 0V120M0 0H44L62 18V102L44 120H0'],G:[62,'M60 24V16L44 0H16L0 16V104L16 120H44L60 104V66H36'],J:[56,'M46 0V104L32 120H14L0 106V92M28 0H56'],K:[64,'M10 0V120M56 0L10 66M28 44L56 120M0 0H20M0 120H20M46 0H64M46 120H64'],M:[80,'M10 0V120M70 0V120M10 0L40 74L70 0M0 0H10M70 0H80M0 120H20M60 120H80'],P:[60,'M10 0V120M0 0H44L60 16V50L44 66H10M0 120H22'],V:[66,'M8 0L33 116L58 0M0 0H18M48 0H66'],X:[64,'M4 0L60 120M60 0L4 120'],Z:[60,'M0 16V0H60L0 120H60V104'],
 '.':[6,'M3 118V120'],',':[8,'M6 116L0 136'],"'":[6,'M3 0V22'],'!':[6,'M3 0V78M3 118V120'],'?':[56,'M0 22V16L16 0H40L56 16V40L28 64V82M28 118V120'],'-':[36,'M0 60H36'],'&':[66,'M62 120L12 34V14L24 0H36L46 12V28L6 74V104L20 120H38L62 76']});
// The quote shrinks to stay on the back panel
const quote=s=>[...s.toUpperCase().replace(/[’‘`]/g,"'")].filter(c=>c===' '||G[c]).join('').replace(/\s+/g,' ').trim();
const Q=(y=284,h=15)=>{const t=quote(QT);if(!t)return'';let x=-35;for(const c of t)x+=c===' '?48:G[c][0]+35;const k=Math.min(1,170*139/(x+19)/h);return word(t,200,y+h*(1-k)/2,h*k,[[0,W]],19,0,16)};
function arc(t,cx,y,h,rad,ls,w=24,gap=14){let x=0,p=[];for(const c of t){if(c===' '){x+=50;continue}const g=G[c];p.push([x+g[0]/2,g]);x+=g[0]+w+gap}const T=x-gap-w,k=h/(120+w);
 return'<g fill="none" stroke-linecap="square" stroke-miterlimit="3">'+ls.map(([e,c])=>p.map(([m,g])=>{const q=(m-T/2)*k/rad;return'<path stroke="'+c+'" stroke-width="'+(w+e)+'" transform="translate('+(cx+rad*Math.sin(q))+' '+(y+h/2+rad*(1-Math.cos(q)))+') rotate('+q*57.296+') scale('+k+') translate('+-g[0]/2+' -60)" d="'+g[1]+'"/>'}).join('')).join('')+'</g>'}
const star5=(x,y,r,f,s=0,rot=0,sw=1)=>'<path d="M'+[...Array(10)].map((_,i)=>{const a=(i*36-90+rot)*Math.PI/180,q=i%2?r*.42:r;return(x+q*Math.cos(a)).toFixed(1)+' '+(y+q*Math.sin(a)).toFixed(1)}).join('L')+'Z" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+sw+'"':'')+'/>';
const line=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>';
// 27 with a straight, footless 7; the five stars sit evenly on the centre line of its stem
function starSeven(y,h){const nl=ink(NC||N),k=h/154,S7='M-17 -17H79V14L48 137H8L39 17H17V44H-17Z',two=(c,e)=>'<path d="'+G[2][1]+'" stroke="'+c+'" stroke-width="'+(34+e)+'"/>',sev=(c,e)=>'<path data-w="'+(34+e)+'" transform="translate(112 0)" d="'+S7+'" fill="'+c+'" stroke="'+c+'" stroke-width="'+e+'"/>';
 return'<g transform="translate(200 '+(y+h/2)+') scale('+k+') translate(-87 -60)" fill="none" stroke-linecap="square" stroke-miterlimit="4">'+two(nl,12)+sev(nl,12)+two(W,0)+sev(W,0)+[12,38,64,90,116].map(v=>star5(112+59.2-.2505*(v-15.5),v,10.5,ink(ST2),0,14)).join('')+'</g>'}
const serif=(t,y,s,f=W)=>'<text x="200" y="'+y+'" text-anchor="middle" font-family="Graduate,Georgia,serif" font-size="'+s+'" fill="'+f+'" stroke="'+W+'" paint-order="stroke" stroke-linejoin="round" stroke-width="'+(f===W?.7:3.2)+'">'+t+'</text>';
const vert=(x,y)=>word('TWENTY',x,y,17,[[0,W]],24,90,66);
const BACKS=[
 ['27 with the star','The one you have now',()=>word('SENIORS',200,74,26,edged(SC||R),22,0,16)+word('OF',200,106,15,edged(SC||R),22,0,16)+line('M134 113.500H178M222 113.500H266',W,2)+word('27',200,135,120,[[21,W],[8,ink(NC||N)],[0,W]],28,0,20)+star(ST2)+Q()],
 ['Stars down the 7','Like the WASAN jacket',()=>word('SENIORS',200,70,30,!SC||SC===W?[[16,ink(NC||N)],[0,W]]:edged(SC,16),24,0,14)+word('CLASS OF',200,108,15,edged(SC||W),24,0,16)+star5(140,115.5,8,'none',W,-8,1.2)+star5(260,115.5,8,'none',W,8,1.2)+starSeven(132,124)+Q(272,16)],
 ['TWENTY inside the 2','Like the CLASS OF 26 jacket',()=>arc('CLASS OF',200,74,29,190,edged(SC||W),26,14)+word('27',200,130,124,edged(NC||W,8),34,0,14)+word('TWENTY',155.7,234.3,12,[[0,(NC||W)===W?B:W]],24,0,16)+Q(276,16)],
 ['TWENTY down the middle','Like the blue jacket',()=>serif('SENIORS',101,36,SC||W)+word('2',147,114,110,edged(NC||R,11),30)+word('7',253,140,110,edged(NC||R,11),30)+vert(200,173)+Q(276,16)],
 ['TWENTY with gold stars','Like the grey jacket',()=>serif('SENIORS',101,36,SC||W)+word('2',148,114,108,edged(NC||GY,10),26)+word('7',252,140,108,edged(NC||GY,10),26)+vert(200,172)+[[252,124,6,10],[134,240,6,-10],[287,232,5,10]].map(([x,y,r,q])=>star5(x,y,r,'#e6b32e',0,q)).join('')+Q(276,16)]];
let BK=0;const BACK=()=>BACKS[BK][2]();
// Birth year on the right sleeve: always the last two digits of what was typed
Object.assign(G,{1:[40,'M4 0H22V120M2 120H42'],3:[60,'M0 16L16 0H44L60 16V44L44 60H26M44 60L60 76V104L44 120H16L0 104'],4:[62,'M46 120V0H36L0 76V88H64M32 120H60'],6:[60,'M60 20V16L44 0H16L0 16V104L16 120H44L60 104V72L44 56H2'],8:[60,'M16 0H44L60 16V44L44 60L60 76V104L44 120H16L0 104V76L16 60L0 44V16ZM16 60H44'],9:[60,'M0 100V104L16 120H44L60 104V16L44 0H16L0 16V48L16 64H58']});
let YR='05',YS=0;
const YEARS=[['Outlined',(x,y,h,q)=>word(YR,x,y-h/2,h,YC===W?[[14,D],[0,W]]:[[14,W],[0,YC]],24,q)],['One colour',(x,y,h,q)=>word(YR,x,y-h/2,h,(YC===W?SLV===1:SLV===1?false:dark(YC)?SLV!==1&&SLV!==4:SLV===4)?[[7,YC===W?D:W],[0,YC]]:[[0,YC]],30,q,14)]];
const YEAR=(...a)=>YR?YEARS[YS][1](...a):'';
let AS=0;aast=()=>patch(AS,249,150,AS<4?70:78,AS<4?76:50,AA);
const M=['عُـــمَر','مُحَـــمَّد','أَحْـــمَد','يُوسُـــف','عَـــلِيّ','كَـــرِيم','خَـــالِد','حَـــسَن','حُـــسَيْن','مُصْطَـــفَى','إِبْرَاهِيـــم','زِيَـــاد','طَـــارِق','عَبْدُ الرَّحْمَـــن','مَـــازِن','سَـــيْف','آدَم','بِـــلَال','حَـــمْزَة','أَنَـــس','هِـــشَام','مَـــالِك','شَـــرِيف','بَاسِـــم','يَـــاسِين'];
const F=['مَـــرْيَم','سَـــلْمَى','نُـــور','فَاطِمَـــة','فَرِيـــدَة','سَـــارَة','لَـــيْلَى','يَاسْمِـــين','هَـــنَا','جَـــنَى','مَـــلَك','رَنَا','دِينَـــا','حَبِيبَـــة','آيَـــة','شَـــهْد','رِيـــم','عَائِشَـــة','زَيْنَـــب','نَـــدَى','أَمِـــيرَة','بَسْمَـــلَة','مِـــنَّة','هَـــاجَر','سَـــمَر'];
// Drop marks that could be mistaken for a letter's dots once stitched
const safe=s=>s.normalize('NFC').replace(/[\u064D\u0650-\u0652]/g,'').replace(/([نتثشفقخذزضظغةج])[\u064E\u064F]/g,'$1');[M,F].forEach(a=>a.forEach((n,i)=>a[i]=safe(n)));
const bare=s=>s.normalize('NFC').replace(/[\u064B-\u0652\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/\s+/g,'').trim(),DICT=Object.fromEntries([...M,...F].map(n=>[bare(n),n]));
const JOIN=/[بتثجحخسشصضطظعغفقكلمنهيئ]/;
// Known names use their checked spelling; others get the long stroke at a letter join
function style(s){s=safe(s.trim());if(DICT[bare(s)])return DICT[bare(s)];if(s.includes('ـ'))return s;const c=[...s],p=[];c.forEach((x,i)=>{const y=c[i+1];if(y&&JOIN.test(x)&&/[\u0621-\u064A]/.test(y)&&y!=='ء'&&!(x==='ل'&&/[اأإآ]/.test(y)))p.push(i)});if(!p.length)return s;const i=c.length<5?p[0]:p[p.length-1];return c.slice(0,i+1).join('')+'ـــ'+c.slice(i+1).join('')}
