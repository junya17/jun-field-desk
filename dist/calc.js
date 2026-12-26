/* All dimensions in mm. Geometry is a planning model, not an engineered detail. */
(function(root){
const round=(x,d=1)=>Math.round((x+Number.EPSILON)*10**d)/10**d;
const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const sum=a=>a.reduce((v,x)=>v+x,0);
const requireCond=(ok,msg)=>{if(!ok)throw new Error(msg)};
const positive=(...xs)=>requireCond(xs.every(x=>Number.isFinite(x)&&x>0),'0より大きい寸法・数量を入力してください。');
const nonnegative=(...xs)=>requireCond(xs.every(x=>Number.isFinite(x)&&x>=0),'0以上の値を入力してください。');
const integer=(...xs)=>requireCond(xs.every(x=>Number.isSafeInteger(x)&&x>0),'数量・段数は正の整数で入力してください。');
const limit=(n,max=200)=>requireCond(n<=max,'入力値が計算上限を超えています。');
const pct=p=>{nonnegative(p);requireCond(p<=100,'予備・ロス率は100%以下にしてください。');return 1+p/100};
const order=(n,p)=>Math.ceil(n*pct(p));
const frame=v=>{
 const {span,cl,cr,bl,br,fw,fh,align,offset,adjMode='manual',adjLeft=0,adjRight=0,targetGap=10,adjSplit='equal'}=v;
 positive(span,cl,cr,fw,fh);nonnegative(bl,br,offset);
 requireCond(['center','left','right'].includes(align),'枠の配置を選択してください。');
 requireCond(['manual','auto'].includes(adjMode),'調整方法を選択してください。');
 requireCond(['equal','left','right'].includes(adjSplit),'調整材の配置を選択してください。');
 nonnegative(adjLeft,adjRight,targetGap);
 const rough=span-(cl+cr)/2,clear=rough-bl-br,baseFree=clear-fw;
 requireCond(rough>0&&clear>0,'柱幅・ボード厚に対して芯芯寸法が不足しています。');
 let sl=adjLeft,sr=adjRight;
 if(adjMode==='auto'){
 const extra=Math.max(0,baseFree-targetGap);
 sl=adjSplit==='left'?extra:adjSplit==='right'?0:extra/2;sr=extra-sl;
 }
 const adjusted=clear-sl-sr,free=adjusted-fw;
 requireCond(adjusted>0,'調整材が開口幅以上になっています。厚みを減らしてください。');
 const l=align==='left'?offset:align==='right'?free-offset:free/2,r=free-l;
 const fit=l>=-1e-8&&r>=-1e-8, targetMet=adjMode!=='auto'||baseFree>=targetGap-1e-8;
 const vertical=frameHeight(v);
 return {rough,clear,baseFree,adjusted,sl,sr,free,l,r,fit,targetMet,vertical,overallFit:fit&&(!vertical||vertical.fit),fromLeft:cl/2+bl+sl+l,fromRight:cr/2+br+sr+r};
};
// All vertical elevations are transformed to the substrate top (zero).
const frameHeight=v=>{
 const {heightMode='off',heightBase='subfloor',openingH=2100,floorThick=12,topBoard=12.5,bottomOffset=0,topAdjMode='manual',topAdj=0,topTarget=5,fh}=v;
 requireCond(['off','on'].includes(heightMode),'高さの計算方法を選択してください。');
 if(heightMode==='off')return null;
 requireCond(['subfloor','finished'].includes(heightBase),'開口高さの測定基準を選択してください。');
 requireCond(['manual','auto'].includes(topAdjMode),'上側調整方法を選択してください。');
 positive(openingH,fh);nonnegative(floorThick,topBoard,topAdj,topTarget);
 requireCond(Number.isFinite(bottomOffset),'枠下端の位置を入力してください。');
 const header=openingH+(heightBase==='finished'?floorThick:0),bottom=floorThick+bottomOffset;
 requireCond(bottom>=-1e-8,'枠下端が床下地より下です。このモデルでは計算できません。');
 const before=header-topBoard,frameTop=bottom+fh,baseGap=before-frameTop;
 const add=topAdjMode==='auto'?Math.max(0,baseGap-topTarget):topAdj,adjustedTop=before-add,topGap=adjustedTop-frameTop;
 const fit=topGap>=-1e-8&&adjustedTop>bottom,targetMet=topAdjMode!=='auto'||baseGap>=topTarget-1e-8;
 return {header,bottom,frameTop,before,baseGap,add,adjustedTop,topGap,available:adjustedTop-bottom,fit,targetMet,frameTopFL:frameTop-floorThick,adjustedTopFL:adjustedTop-floorThick};
};
const stair=v=>{
 const {height,n,going,width,thick,nose,waste}=v;
 positive(height,going,width,thick); nonnegative(nose); integer(n);requireCond(n>=2,'蹴上は2段以上にしてください。');limit(n,100);
 const h=height/n, t=n-1,run=going*t, depth=going+nose, angle=Math.atan2(h,going)*180/Math.PI;
 requireCond(thick<h,'踏板厚は蹴上より小さくしてください。');
 return {h,t,run,depth,angle,length:Math.hypot(run,h*t),treadArea:t*width*depth/1e6,order:order(t,waste),ratio:2*h+going};
};
function ray(a,r){const c=Math.cos(a),s=Math.sin(a),m=Math.max(c,s);return [r*c/m,r*s/m];}
function wedge(a,b,inner,outer){
 const cross=a<Math.PI/4-1e-9&&b>Math.PI/4+1e-9;
 const p=[ray(a,inner),ray(a,outer)];if(cross)p.push([outer,outer]);p.push(ray(b,outer),ray(b,inner));if(cross&&inner>0)p.push([inner,inner]);
 return p.filter((point,i)=>i===0||len(point,p[i-1])>1e-8).filter((point,i,arr)=>i!==arr.length-1||len(point,arr[0])>1e-8);
}
function area(p){return Math.abs(sum(p.map((a,i)=>a[0]*p[(i+1)%p.length][1]-a[1]*p[(i+1)%p.length][0])))/2;}
const winder=v=>{
 const {outer,post,n,walk,h,thick,side,waste}=v;
 positive(outer,h,walk,thick);nonnegative(post);integer(n);requireCond([3,4,6].includes(n),'回り段数は3・4・6段から選択してください。');requireCond(post<outer,'親柱の逃げは外形より小さくしてください。');requireCond(thick<h,'踏板厚は蹴上より小さくしてください。');requireCond(walk>post*Math.SQRT2&&walk<=outer,'歩行線の半径は親柱角より外側、外形寸法以下にしてください。');
 const angle=Math.PI/2/n;
 const parts=Array.from({length:n},(_,i)=>{
 const p=wedge(i*angle,(i+1)*angle,post,outer).map(([x,y])=>side==='right'?[outer-x,y]:[x,y]);
 const xs=p.map(a=>a[0]),ys=p.map(a=>a[1]),minX=Math.min(...xs),minY=Math.min(...ys),w=Math.max(...xs)-minX,d=Math.max(...ys)-minY;
 return {p,w,d,area:area(p),edges:p.map((a,j)=>len(a,p[(j+1)%p.length])),local:p.map(a=>[a[0]-minX,a[1]-minY])};
 });
 return {parts,angle:90/n,arc:walk*angle,chord:2*walk*Math.sin(angle/2),area:sum(parts.map(a=>a.area))/1e6,blankArea:sum(parts.map(a=>a.w*a.d))/1e6,order:order(n,waste),rise:n*h,width:outer-post};
};
const riser=v=>{
 const {height,tread,up,down,width,left,right,thick,qty,waste}=v;
 positive(height,tread,width,thick);nonnegative(up,down,left,right);integer(qty);requireCond(tread<height,'踏板厚は蹴上より小さくしてください。');requireCond(up<=tread,'上側飲み込みは踏板厚以下にしてください。');
 const cutH=height-tread+up+down,cutW=width+left+right;
 return {cutH,cutW,visible:height-tread,area:cutW*cutH*qty/1e6,order:order(qty,waste)};
};
const board=v=>{
 const {width,height,qty,opening,bw,bh,waste}=v;
 positive(width,height,bw,bh);integer(qty);nonnegative(opening);const gross=width*height*qty/1e6;
 requireCond(opening<=gross,'開口合計が壁面積を超えています。');
 const net=gross-opening,sheet=bw*bh/1e6,minimum=Math.ceil(net/sheet),columns=Math.ceil(width/bw),rows=Math.ceil(height/bh),layout=columns*rows*qty;
 return {gross,net,sheet,minimum,columns,rows,layout,order:order(minimum,waste),gridOrder:order(layout,waste)};
};
const studs=v=>{
 const {width,height,qty,pitch,plates,stock,waste}=v;
 positive(width,height,pitch,stock);integer(qty);nonnegative(plates);requireCond(Number.isSafeInteger(plates),'上下横材本数は整数にしてください。');const bays=Math.ceil(width/pitch),per=bays+1,n=per*qty,plateLength=width*plates*qty;
 return {bays,per,n,actual:width/bays,verticalLength:n*height/1000,plateLength:plateLength/1000,total:(n*height+plateLength)/1000,order:order(n,waste),stockCount:order(Math.ceil(plateLength/stock),waste),heightFits:height<=stock};
};
const fasteners=v=>{
 const {qty,length,edgeRows,fieldRows,edgePitch,fieldPitch,pack,waste}=v;
 integer(qty,pack);nonnegative(edgeRows,fieldRows);positive(length,edgePitch,fieldPitch);requireCond(Number.isSafeInteger(edgeRows)&&Number.isSafeInteger(fieldRows)&&edgeRows+fieldRows>0,'留め付け列数は合計1列以上の整数にしてください。');
 const edge=Math.ceil(length/edgePitch)+1,field=Math.ceil(length/fieldPitch)+1,per=edgeRows*edge+fieldRows*field,total=per*qty,purchase=order(total,waste);
 return {edge,field,per,total,purchase,packs:Math.ceil(purchase/pack)};
};
// All absolute elevations use the top of the structural floor substrate as zero.
const ceiling=v=>{
 const {mode,height,floor,board,furring,beam,laserBase,laser,topOverlap,bottomOverlap}=v;
 requireCond(['target','measured'].includes(mode),'計算方法を選択してください。');
 requireCond(['subfloor','finished'].includes(laserBase),'レーザー基準面を選択してください。');
 positive(height,furring,beam);nonnegative(floor,board,laser,topOverlap,bottomOverlap);
 const underside=mode==='target'?height+floor+board:height;
 const finish=underside-board, ch=finish-floor;
 requireCond(ch>0,'下地間高さが床材厚と天井仕上げ厚の合計以下です。');
 const upper=underside+furring,laserZ=laser+(laserBase==='finished'?floor:0);
 const clearance=beam-upper, fit=clearance>=-1e-8;
 const gap=Math.abs(clearance)<1e-8?0:clearance;
 // Geometric blank length only: measured gap plus user-specified extension at each end.
 const cut=gap>0?gap+topOverlap+bottomOverlap:null;
 return {ch,finish,underside,upper,laserZ,gap,fit,cut,
   finishMark:finish-laserZ,undersideMark:underside-laserZ,upperMark:upper-laserZ,
   beamFromLaser:beam-laserZ,floorMark:floor-laserZ,beamToUnderside:beam-underside};
};
// One shaku = 10/33 m exactly; one sun = 1/33 m.
const shakuMM=10000/33;
const traditionalMM=(shaku,sun)=>{
 nonnegative(shaku,sun);requireCond(Number.isSafeInteger(shaku)&&sun<10,'尺は整数、寸は0以上10未満で入力してください。');return (shaku+sun/10)*shakuMM;
};
const slope=v=>{
 const {mode,unit,pitchDesign,candidateStep}=v;
 requireCond(['measure','rise','run'].includes(mode),'計算方法を選択してください。');
 requireCond(['mm','shaku'].includes(unit),'寸法の入力単位を選択してください。');
 requireCond([0.1,0.25,0.5,1].includes(candidateStep),'候補の刻みを選択してください。');
 let run=null,rise=null;
 if(mode!=='run')run=unit==='mm'?v.runMM:traditionalMM(v.runShaku,v.runSun);
 if(mode!=='rise')rise=unit==='mm'?v.riseMM:traditionalMM(v.riseShaku,v.riseSun);
 if(mode==='measure'){positive(run);nonnegative(rise);}
 else if(mode==='rise'){positive(run);nonnegative(pitchDesign);rise=run*pitchDesign/10;}
 else {positive(rise,pitchDesign);run=rise*10/pitchDesign;}
 positive(run);nonnegative(rise);
 const ratio=rise/run,pitch=ratio*10,angle=Math.atan(ratio)*180/Math.PI,length=Math.hypot(run,rise);
 requireCond([ratio,pitch,angle,length].every(Number.isFinite),'寸法の組み合わせが計算上限を超えています。');
 const candidate=mode==='measure'?round(Math.round(pitch/candidateStep+1e-10)*candidateStep,6):null;
 const predicted=candidate===null?null:run*candidate/10;
 const delta=predicted===null?null:rise-predicted;
 return {run,rise,ratio,pitch,angle,length,percent:ratio*100,candidate,predicted,delta:delta===null?null:Math.abs(delta)<1e-9?0:delta,pitchDelta:candidate===null?null:pitch-candidate};
};
const calculators={frame,ceiling,slope,stair,winder,riser,board,studs,fasteners};
if(typeof module!=='undefined')module.exports={...calculators,round,wedge,area};else root.Calc={...calculators,round,wedge,area};
})(typeof globalThis!=='undefined'?globalThis:this);
