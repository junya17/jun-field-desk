const assert=require('node:assert/strict'), C=require('./dist/calc.js');
let checks=0;const check=(a,b,tol=1e-7)=>{assert.ok(Math.abs(a-b)<tol,`${a} vs ${b}`);checks++};
let f={span:1820,cl:105,cr:105,bl:12.5,br:12.5,fw:1645,fh:2035,align:'center',offset:0};let r=C.frame(f);check(r.rough,1715);check(r.clear,1690);check(r.free,45);check(r.l,22.5);check(r.r,22.5);assert.equal(r.fit,true);checks++;
r=C.frame({...f,align:'left',offset:4});check(r.l,4);check(r.r,41);assert.equal(C.frame({...f,fw:1800}).fit,false);checks++;
r=C.stair({height:2800,n:15,going:230,width:750,thick:30,nose:20,waste:5});check(r.h,2800/15);check(r.t,14);check(r.run,3220);check(r.depth,250);check(r.order,15);
for(const n of [3,4,6])for(const post of [0,105]){const args={outer:910,post,n,walk:600,h:190,thick:30,waste:0};const l=C.winder({...args,side:'left'}),rr=C.winder({...args,side:'right'});check(l.area,(910**2-post**2)/1e6);check(rr.area,l.area);check(l.parts.length,n);check(l.rise,n*190);check(l.angle,90/n);for(let i=0;i<n;i++){check(l.parts[i].area,rr.parts[i].area);check(l.parts[i].w,rr.parts[i].w);check(l.parts[i].d,rr.parts[i].d);l.parts[i].p.forEach((p,j)=>{check(p[0]+rr.parts[i].p[j][0],910);check(p[1],rr.parts[i].p[j][1]);});}}
r=C.riser({height:190,tread:30,up:5,down:0,width:750,left:5,right:5,thick:12,qty:14,waste:5});check(r.cutH,165);check(r.cutW,760);check(r.order,15);
r=C.board({width:3640,height:2400,qty:1,opening:1.5,bw:910,bh:2420,waste:10});check(r.net,7.236);check(r.layout,4);check(r.order,5);check(r.gridOrder,5);
r=C.studs({width:3640,height:2400,qty:1,pitch:455,plates:2,stock:3000,waste:10});check(r.per,9);check(r.actual,455);check(r.order,10);check(r.total,28.88);
r=C.fasteners({qty:12,length:2400,edgeRows:2,fieldRows:1,edgePitch:150,fieldPitch:200,pack:500,waste:10});check(r.edge,17);check(r.field,13);check(r.per,47);check(r.total,564);check(r.purchase,621);check(r.packs,2);
assert.throws(()=>C.frame({...f,span:100}));assert.throws(()=>C.stair({height:200,n:1,going:230,width:750,thick:30,nose:20,waste:5}));checks+=2;

const ceiling={mode:'target',height:2400,floor:12,board:9.5,furring:30,beam:2600,laserBase:'subfloor',laser:1000,topOverlap:0,bottomOverlap:0};
let c=C.ceiling(ceiling);
check(c.ch,2400);check(c.finish,2412);check(c.underside,2421.5);check(c.upper,2451.5);check(c.gap,148.5);check(c.cut,148.5);check(c.laserZ,1000);check(c.undersideMark,1421.5);check(c.finishMark,1412);check(c.upperMark,1451.5);check(c.beamFromLaser,1600);check(c.floorMark,-988);check(c.beamToUnderside,178.5);
c=C.ceiling({...ceiling,mode:'measured',height:2421.5});check(c.ch,2400);check(c.underside,2421.5);check(c.cut,148.5);
c=C.ceiling({...ceiling,laserBase:'finished',topOverlap:25,bottomOverlap:15});check(c.laserZ,1012);check(c.undersideMark,1409.5);check(c.finishMark,1400);check(c.upperMark,1439.5);check(c.floorMark,-1000);check(c.cut,188.5);
c=C.ceiling({...ceiling,laser:2500});check(c.undersideMark,-78.5);
c=C.ceiling({...ceiling,laser:2421.5});check(c.undersideMark,0);
c=C.ceiling({...ceiling,beam:2450});check(c.gap,-1.5);assert.equal(c.fit,false);assert.equal(c.cut,null);checks+=2;
c=C.ceiling({...ceiling,beam:2451.5});check(c.gap,0);assert.equal(c.fit,true);assert.equal(c.cut,null);checks+=2;
c=C.ceiling({...ceiling,mode:'measured',height:2400,floor:0,board:0});check(c.ch,2400);check(c.underside,2400);check(c.upper,2430);
for (const v of [{mode:'invalid'},{laserBase:'invalid'},{height:0},{board:-1},{laser:-1},{furring:0},{beam:0},{topOverlap:-1},{floor:-12},{mode:'measured',height:21.5},{height:NaN}]) {assert.throws(()=>C.ceiling({...ceiling,...v}));checks++;}

const slope={mode:'measure',unit:'mm',runMM:910,riseMM:320,runShaku:3,runSun:0,riseShaku:1,riseSun:.56,pitchDesign:3.5,candidateStep:.5};
let sr=C.slope(slope);
check(sr.pitch,3200/910);check(sr.angle,Math.atan(320/910)*180/Math.PI);check(sr.length,Math.hypot(910,320));check(sr.percent,320/910*100);check(sr.candidate,3.5);check(sr.predicted,318.5);check(sr.delta,1.5);
sr=C.slope({...slope,riseMM:317});check(sr.candidate,3.5);check(sr.delta,-1.5);
sr=C.slope({...slope,riseMM:318.5});check(sr.delta,0);check(sr.pitchDelta,0);
sr=C.slope({...slope,mode:'rise'});check(sr.rise,318.5);check(sr.pitch,3.5);assert.equal(sr.delta,null);checks++;
sr=C.slope({...slope,mode:'run',riseMM:318.5});check(sr.run,910);check(sr.rise,318.5);check(sr.pitch,3.5);
sr=C.slope({...slope,unit:'shaku',runShaku:3,runSun:0,riseShaku:1,riseSun:.5});check(sr.run,30000/33);check(sr.rise,10500/33);check(sr.pitch,3.5);check(sr.delta,0);
sr=C.slope({...slope,unit:'shaku',runShaku:2,runSun:5.5,riseShaku:0,riseSun:7.5});check(sr.run,25500/33);check(sr.rise,7500/33);
sr=C.slope({...slope,mode:'rise',unit:'shaku',pitchDesign:4});check(sr.rise,12000/33);
sr=C.slope({...slope,mode:'run',unit:'shaku',riseShaku:1,riseSun:5,pitchDesign:5});check(sr.run,30000/33);
sr=C.slope({...slope,runMM:1000,riseMM:375,candidateStep:.5});check(sr.candidate,4);check(sr.delta,-25);
sr=C.slope({...slope,runMM:1000,riseMM:362,candidateStep:.1});check(sr.candidate,3.6);check(sr.delta,2);
sr=C.slope({...slope,runMM:1000,riseMM:362,candidateStep:.25});check(sr.candidate,3.5);
sr=C.slope({...slope,riseMM:0});check(sr.pitch,0);check(sr.angle,0);check(sr.length,910);check(sr.candidate,0);
sr=C.slope({...slope,mode:'rise',pitchDesign:0});check(sr.rise,0);
for (const v of [{runMM:0},{riseMM:-1},{candidateStep:.3},{mode:'invalid'},{unit:'invalid'},{unit:'shaku',runSun:10},{unit:'shaku',runShaku:1.5},{mode:'run',pitchDesign:0},{mode:'run',riseMM:0},{mode:'rise',pitchDesign:-1},{riseMM:NaN}]){assert.throws(()=>C.slope({...slope,...v}));checks++;}

let fr=C.frame({...f,adjMode:'manual',adjLeft:15,adjRight:20});
check(fr.baseFree,45);check(fr.adjusted,1655);check(fr.free,10);check(fr.l,5);check(fr.r,5);check(fr.fromLeft,85);check(fr.fromRight,90);assert.equal(fr.fit,true);checks++;
fr=C.frame({...f,adjMode:'auto',targetGap:10,adjSplit:'equal'});
check(fr.sl,17.5);check(fr.sr,17.5);check(fr.free,10);check(fr.l,5);check(fr.r,5);check(fr.fromLeft,87.5);assert.equal(fr.targetMet,true);checks++;
fr=C.frame({...f,adjMode:'auto',targetGap:10,adjSplit:'left',align:'right',offset:3});check(fr.sl,35);check(fr.sr,0);check(fr.l,7);check(fr.r,3);check(fr.fromLeft+f.fw+fr.fromRight,f.span);
fr=C.frame({...f,adjMode:'auto',targetGap:10,adjSplit:'right'});check(fr.sl,0);check(fr.sr,35);check(fr.l,5);check(fr.r,5);
fr=C.frame({...f,adjMode:'auto',targetGap:50});check(fr.sl,0);check(fr.sr,0);check(fr.free,45);assert.equal(fr.targetMet,false);checks++;
fr=C.frame({...f,adjMode:'manual',adjLeft:30,adjRight:30});check(fr.free,-15);assert.equal(fr.fit,false);checks++;
fr=C.frame({...f,adjMode:'auto',targetGap:0});check(fr.free,0);check(fr.sl,22.5);check(fr.sr,22.5);
for(const v of [{adjLeft:-1},{adjRight:1800},{targetGap:-1},{adjMode:'x'},{adjSplit:'x'}]){assert.throws(()=>C.frame({...f,...v}));checks++;}
const ht={...f,heightMode:'on',heightBase:'subfloor',openingH:2100,floorThick:12,topBoard:12.5,bottomOffset:0,topAdjMode:'auto',topAdj:0,topTarget:5};
let vh=C.frame(ht);check(vh.vertical.header,2100);check(vh.vertical.bottom,12);check(vh.vertical.frameTop,2047);check(vh.vertical.before,2087.5);check(vh.vertical.baseGap,40.5);check(vh.vertical.add,35.5);check(vh.vertical.adjustedTop,2052);check(vh.vertical.topGap,5);check(vh.vertical.available,2040);check(vh.vertical.frameTopFL,2035);check(vh.vertical.adjustedTopFL,2040);assert.equal(vh.overallFit,true);checks++;
vh=C.frame({...ht,heightBase:'finished',openingH:2088});check(vh.vertical.header,2100);check(vh.vertical.add,35.5);check(vh.vertical.topGap,5);
vh=C.frame({...ht,bottomOffset:-12});check(vh.vertical.bottom,0);check(vh.vertical.baseGap,52.5);
vh=C.frame({...ht,bottomOffset:10});check(vh.vertical.baseGap,30.5);check(vh.vertical.frameTopFL,2045);
vh=C.frame({...ht,topBoard:0,topAdjMode:'manual',topAdj:20});check(vh.vertical.topGap,33);check(vh.vertical.add,20);
vh=C.frame({...ht,topTarget:50});check(vh.vertical.add,0);check(vh.vertical.topGap,40.5);assert.equal(vh.vertical.targetMet,false);checks++;
vh=C.frame({...ht,openingH:2050});assert.equal(vh.vertical.fit,false);assert.equal(vh.fit,true);assert.equal(vh.overallFit,false);checks+=3;
vh=C.frame({...ht,topAdjMode:'manual',topAdj:50});check(vh.vertical.topGap,-9.5);assert.equal(vh.overallFit,false);checks++;
vh=C.frame({...ht,fw:1800});assert.equal(vh.vertical.fit,true);assert.equal(vh.overallFit,false);checks+=2;
assert.equal(C.frame(f).vertical,null);assert.equal(C.frame({...ht,heightMode:'off'}).vertical,null);checks+=2;
for(const v of [{heightMode:'x'},{heightBase:'x'},{openingH:0},{floorThick:-1},{topBoard:-1},{bottomOffset:-13},{topAdj:-1},{topTarget:-1},{topAdjMode:'x'}]){assert.throws(()=>C.frame({...ht,...v}));checks++;}
console.log(checks+' calculation assertions passed');
