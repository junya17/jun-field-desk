'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const f=(key,label,value,unit='mm',extra={})=>({key,label,value,unit,...extra});
const sel=(key,label,value,options,extra={})=>({key,label,value,options,...extra});
const group=label=>({group:label});
const C=Calc;
const configs={
frame:{group:'納まり',icon:'⊡',title:'建具枠の納まり',sub:'柱芯から左右の隙間、床基準から枠上の隙間と取付位置を算出。',fields:[
group('柱・開口寸法'),f('span','柱芯芯寸法',1820),f('cl','左柱幅',105),f('cr','右柱幅',105),f('bl','左ボード厚',12.5,'mm',{min:0}),f('br','右ボード厚',12.5,'mm',{min:0}),
group('建具枠'),f('fw','枠の外々幅',1645),f('fh','枠の外々高さ',2035),
group('余り寸法の調整'),sel('adjMode','調整方法','manual',[['manual','左右の調整材厚を指定'],['auto','残したい隙間から逆算']],{wide:true}),
f('adjLeft','左の調整材厚',0,'mm',{min:0}),f('adjRight','右の調整材厚',0,'mm',{min:0}),
f('targetGap','残したい左右隙間の合計',10,'mm',{min:0,wide:true,help:'例：左右5mmずつなら合計10mm。必要な隙間は製品仕様で確認。'}),
sel('adjSplit','調整材を入れる側','equal',[['equal','左右均等に振り分け'],['left','左側にまとめる'],['right','右側にまとめる']],{wide:true}),
group('枠の取付位置'),sel('align','枠の配置','center',[['center','中央振り分け'],['left','左側基準'],['right','右側基準']],{wide:true}),f('offset','基準側の隙間',0,'mm',{min:0,help:'片側基準時：調整材・ボードの内面から枠まで'}),
group('高さの納まり'),sel('heightMode','高さ計算','on',[['on','高さも計算する'],['off','横幅だけ計算する']],{wide:true}),
sel('heightBase','開口高さの測定基準','subfloor',[['subfloor','床下地上面'],['finished','仕上げ床上面（FL）']],{wide:true}),
f('openingH','垂れ壁・まぐさ下までの高さ',2100,'mm',{wide:true,help:'測定基準面から上側ボードを張る前の下地下面まで。初期値は例。'}),
f('floorThick','床仕上げ厚',12,'mm',{min:0}),f('topBoard','上側ボード厚',12.5,'mm',{min:0,help:'ない場合は0'}),
f('bottomOffset','枠下端の位置（FLから）',0,'mm',{min:-1000,wide:true,help:'FL上は0、FLより上は正、FLより下は負。床下地より下は未対応。'}),
sel('topAdjMode','上側の調整方法','manual',[['manual','上の調整材厚を指定'],['auto','希望の上側隙間から逆算']],{wide:true}),
f('topAdj','上の調整材厚',0,'mm',{min:0}),f('topTarget','残したい上側隙間',5,'mm',{min:0,help:'必要な隙間は製品仕様で確認。'})],
note:'柱幅は左右別々に入力。ボードを入れない側は0 mm。枠幅は製品の外々寸法。調整材はボードより開口側の厚み（左右の追加分）とし、余りを減らす量として計算します。逆算では残したい隙間の合計を指定できます。',
warn:'柱の倒れ・ねじれ、床の不陸、枠下端の接合・段差条件、調整材の固定方法・取付可否を含みません。入力した残り隙間は推奨施工寸法ではありません。負の隙間は納まらないことを示します。実測した最小開口幅と製品施工説明書で照合してください。高さの初期値は試算例で、実測に置き換えてください。',three:true},
ceiling:{group:'納まり',icon:'↕',title:'天井高・天井下地',sub:'仕上げCHからの逆算、実測下地間の正算、レーザー墨出し、吊り木の寸法。',fields:[
group('天井高の計算'),sel('mode','計算方法','target',[['target','仕上げCHから逆算'],['measured','下地間高さから正算']],{wide:true}),
f('height','入力高さ（計算方法に対応）',2400,'mm',{wide:true}),
f('floor','床仕上げ総厚',12,'mm',{min:0,help:'床下地上面から仕上げ床上面'}),f('board','天井仕上げ総厚',9.5,'mm',{min:0,help:'野縁下面から天井仕上げ面'}),
group('レーザー墨出し'),sel('laserBase','レーザー高さの基準','subfloor',[['subfloor','床下地上面'],['finished','仕上げ床上面（FL）']],{wide:true}),f('laser','基準面からレーザーまで',1000,'mm',{min:0,wide:true}),
group('野縁・吊り木'),f('furring','野縁の高さ（縦厚）',30),f('beam','床下地上面から梁下',2600),f('topOverlap','吊り木 上側の伸び',0,'mm',{min:0,help:'梁下より上へ伸ばす実測寸法'}),f('bottomOverlap','吊り木 下側の伸び',0,'mm',{min:0,help:'野縁上端より下へ伸ばす実測寸法'})],
note:'床下地上面を±0、上方向を正とする。CHは仕上げ床上面から天井仕上げ下面まで。下地間高さは床下地上面から野縁下面まで。モード切替時は現在の計算結果を入力高さに引き継ぎます。厚みには必要な接着剤・調整材などを含めて入力してください。',
warn:'吊り木は梁下から野縁上端までの隙間に、指定した上下の伸びを加えた直吊りの幾何モデルです。野縁受け、吊り金物、接合・固定方法、部材断面、耐荷重、天井の構造・法令適合は未検証。梁下の不陸や各箇所の実測、施工図・メーカー仕様で確認してください。隙間が0以下の場合は吊り木の加工長を表示しません。'},
slope:{group:'納まり',icon:'◿',title:'勾配・角度',sub:'実測から寸勾配を推定、設計勾配から高低差や水平距離を逆算。',fields:[
group('計算方法'),sel('mode','算出する寸法','measure',[['measure','水平距離・高低差 → 勾配'],['rise','水平距離・設計勾配 → 高低差'],['run','高低差・設計勾配 → 水平距離']],{wide:true}),
sel('unit','長さの入力単位','mm',[['mm','ミリ（mm）'],['shaku','尺・寸（分は小数）']],{wide:true}),
group('寸法・勾配'),f('runMM','水平距離',910,'mm',{min:0,wide:true,help:'斜辺ではなく水平に測った距離'}),f('runShaku','水平距離（尺）',3,'尺',{min:0,integer:true}),f('runSun','水平距離（寸）',0,'寸',{min:0,max:9.999999999}),
f('riseMM','高低差',320,'mm',{min:0,wide:true,help:'垂直方向の差の絶対値'}),f('riseShaku','高低差（尺）',1,'尺',{min:0,integer:true}),f('riseSun','高低差（寸）',0.56,'寸',{min:0,max:9.999999999}),
f('pitchDesign','設計勾配',3.5,'寸',{min:0,wide:true,help:'例：3.5寸なら水平10寸に対して高さ3.5寸'}),
sel('candidateStep','設計勾配候補の刻み','0.5',[['0.5','0.5寸刻み（標準）'],['1','1寸刻み'],['0.25','0.25寸刻み'],['0.1','0.1寸刻み']],{number:true,wide:true})],
note:'水平距離を水平に、高低差を垂直に測定。単位切替時は同じ実寸を換算します。尺寸は厳密に1尺＝10000/33 mm、1寸＝1000/33 mm。現場の呼び寸法910 mmは実測値として入力してください。モード切替時は計算できた寸法を引き継ぎます。',
warn:'設計勾配候補は指定刻みで最も近い数値（同距離なら大きい側）であり、実際の設計勾配や施工誤差を確定するものではありません。高低差の差分は実測−候補の理論値で、測定誤差・不陸・施工差等を含みます。屋根仕様・防水・加工寸法・安全性は施工図と現場で確認してください。'},
stair:{group:'階段',icon:'▤',title:'直階段',sub:'階高と蹴上数から踏板寸法・水平距離を算出。',fields:[
group('階段形状'),f('height','階高（仕上げ面間）',2800),f('n','蹴上数（段）',15,'段',{integer:true,min:2,max:100}),f('going','踏面（水平ピッチ）',230),f('width','階段幅',750),
group('踏板加工'),f('thick','踏板厚',30),f('nose','段鼻の出',20,'mm',{min:0}),f('waste','予備率',5,'%',{min:0,max:100})],
note:'上階床を最終段の踏面として、踏板枚数＝蹴上数−1。段鼻は踏板奥行きに加算します。',
warn:'直階段の幾何モデルです。上がり框・床納まり、側桁溝、踏板飲み込み、段鼻仕様、頭上空間、構造・法令適合は未検証。加工前に施工図・実測・メーカー仕様を確認してください。',three:true},
winder:{group:'階段',icon:'◔',title:'90° 回り階段',sub:'3・4・6段の扇形踏板の外形、辺長、材料寸法を算出。',fields:[
group('回り形状'),sel('n','回り段数','3',[['3','3段'],['4','4段'],['6','6段']],{number:true}),sel('side','上り方向','left',[['left','左回り'],['right','右回り']]),f('outer','90°区画の外法',910),f('post','中心から親柱の逃げ',105,'mm',{min:0,help:'中心基準の正方形除外寸法'}),f('walk','歩行線半径',600),f('h','1段の蹴上',190),
group('踏板加工'),f('thick','踏板厚',30),f('waste','予備率',0,'%',{min:0,max:100})],
note:'正方形外周・正方形内周（親柱の除外）を等角度で分割する90°モデル。右／左で形状を鏡映。内周・外周角の切替点も加工形状に含みます。',
warn:'この等角度扇形は試算用モデルです。実際の親柱位置、溝、飲み込み、段鼻、側桁、墨付け基準、歩行線の法令上の踏面測定位置・構造を未検証。加工指示・法令判定には使用せず現物・施工図と照合してください。',three:true},
riser:{group:'階段',icon:'▱',title:'蹴込み板',sub:'踏板裏への飲み込みと左右の溝から切断寸法を算出。',fields:[
group('納まり'),f('height','蹴上',190),f('tread','上段踏板厚',30),f('up','上側飲み込み',5,'mm',{min:0}),f('down','下側重なり',0,'mm',{min:0}),f('width','左右の見付け幅',750),f('left','左側飲み込み',5,'mm',{min:0}),f('right','右側飲み込み',5,'mm',{min:0}),f('thick','蹴込み板厚',12),f('qty','枚数',14,'枚',{integer:true}),f('waste','予備率',5,'%',{min:0,max:100})],
note:'下段踏板の上面を高さ基準とし、上側を上段踏板裏に5 mm飲み込み、下側を下段踏板後端に突き当てる前提。必要に応じて下側重なりを入力。',
warn:'直階段・矩形板のモデル。実物の下端高さ、段鼻・切欠き、溝深さや加工余長、回り段の斜め納まりは未反映です。墨付け・実測で最終確認してください。',three:true},
board:{group:'材料拾い',icon:'▧',title:'ボード拾い出し',sub:'同寸法の壁面の面積・割付概算からボード枚数を算出。',fields:[
group('壁面'),f('width','壁の幅',3640),f('height','壁の高さ',2400),f('qty','同寸法の面数',1,'面',{integer:true}),f('opening','全壁の開口合計',1.5,'m²',{min:0,step:0.01}),
group('ボード寸法'),f('bw','ボード幅',910),f('bh','ボード長さ',2420),f('waste','ロス率',10,'%',{min:0,max:100})],
note:'幅・長さは張り方向に合わせて入力。面積換算（端材再利用を仮定）と開口を無視した縦横割付の2種類を比較します。',
warn:'開口の位置・継ぎ目・張り方向・段差・目地・端材再利用・耐火等の張り方を考慮していません。実際の数量は割付図と材料規格で確認してください。'},
studs:{group:'材料拾い',icon:'▥',title:'下地・間柱数量',sub:'壁幅と最大ピッチから間柱・上下横材の概算を算出。',fields:[
group('壁面'),f('width','壁の幅',3640),f('height','縦下地の切断長',2400),f('qty','同寸法の壁数',1,'面',{integer:true}),
group('下地条件'),f('pitch','最大ピッチ',455),f('plates','上下横材の合計列数',2,'列',{min:0,integer:true}),f('stock','定尺材の長さ',3000),f('waste','予備率',10,'%',{min:0,max:100})],
note:'壁両端に縦下地を1本ずつ設け、間隔を均等割り。縦材は定尺1本から1本取る想定、横材は総延長換算。',
warn:'開口補強・入隅・継手・端部・縦材の複数本取り・切断ロスは未反映。必要ピッチや断面、接合部などの施工仕様はメーカー・設計図に従ってください。'},
fasteners:{group:'材料拾い',icon:'⋮',title:'釘・ビス数量',sub:'留め付け列数とピッチから必要本数・箱数を算出。',fields:[
group('施工量'),f('qty','施工枚数',12,'枚',{integer:true}),f('length','1列の留め付け長さ',2400),
group('留め付け条件'),f('edgeRows','端部列数',2,'列',{min:0,integer:true}),f('edgePitch','端部ピッチ',150),f('fieldRows','中間列数',1,'列',{min:0,integer:true}),f('fieldPitch','中間ピッチ',200),
group('購入単位'),f('pack','1箱あたり本数',500,'本',{integer:true}),f('waste','予備率',10,'%',{min:0,max:100})],
note:'1列の両端に留め付けると仮定。各列で計算し、枚数を掛けます。端部・中間の列数とピッチは自分の施工仕様に合わせて入力。',
warn:'留め付けピッチの例は計算用の仮定であり、性能・耐火・耐力の施工基準ではありません。釘種・ビス種、端距離、継手、重複、横端部の列は実際の仕様で確認してください。'}
};
const defaults=k=>Object.fromEntries(configs[k].fields.filter(x=>x.key).map(x=>[x.key,x.number?Number(x.value):x.value]));
const state={tool:'frame',view:'2d',values:defaults('frame'),result:null,part:0,rotation:35,saved:false};
const storeKey='jun-field-desk-v1';
let records=[],storageOk=true;
try{const raw=localStorage.getItem(storeKey);records=raw?JSON.parse(raw):[];if(!Array.isArray(records))records=[];}catch(e){storageOk=false;}
function persist(next){try{localStorage.setItem(storeKey,JSON.stringify(next));records=next;storageOk=true;updateCount();return true}catch(e){storageOk=false;toast('端末に保存できません。空き容量・ブラウザ設定を確認してください。');return false}}
function updateCount(){$('#savedCount').textContent=records.length}
let toastTimer;
function toast(msg){const e=$('#toast');e.textContent=msg;e.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('show'),2500)}
const fmt=(x,d=1)=>Number.isFinite(x)?C.round(x,d).toLocaleString('ja-JP',{maximumFractionDigits:d}):'—';
const mm=x=>fmt(x)+' mm';
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
function nav(){
 let last='';$('#nav').innerHTML=Object.entries(configs).map(([k,c])=>{const g=last!==c.group?'<div class="groupname">'+c.group+'</div>':'';last=c.group;return g+'<button type="button" class="navitem" data-tool="'+k+'"><span class="navicon" aria-hidden="true">'+c.icon+'</span>'+c.title+'</button>'}).join('')+'<div class="groupname">記録</div><button class="navitem" data-tool="saved"><span class="navicon" aria-hidden="true">▤</span>保存した計算</button>';
 $$('#nav [data-tool]').forEach(b=>b.onclick=()=>b.dataset.tool==='saved'?openSaved():openTool(b.dataset.tool));
}
function highlight(k){$$('.navitem').forEach(b=>{const on=b.dataset.tool===k;b.classList.toggle('active',on);b.setAttribute('aria-current',on?'page':'false')})}
function openTool(k,values=null,scroll=true){
 if(!configs[k])return;
 state.tool=k;state.saved=false;state.view='2d';state.part=0;state.result=null;state.values={...defaults(k),...values};if(k==='frame'&&values&&!Object.hasOwn(values,'heightMode'))state.values.heightMode='off';
 const c=configs[k];highlight(k);$('#savedPage').hidden=true;$('#workspace').hidden=false;$('.headActions').hidden=false;
 $('#category').textContent=c.group;$('#title').textContent=c.title;$('#subtitle').textContent=c.sub;$('#inputNote').textContent=c.note;
 $('#inputs').innerHTML=c.fields.map(item=>{
 if(item.group)return '<div class="sectionLabel">'+item.group+'</div>';
 const val=state.values[item.key],id='in-'+item.key;
 let control;
 if(item.options){control='<select id="'+id+'" name="'+item.key+'">'+item.options.map(([v,l])=>'<option value="'+v+'" '+(String(val)===v?'selected':'')+'>'+l+'</option>').join('')+'</select>';}
 else{control='<div class="fieldwrap"><input id="'+id+'" type="number" name="'+item.key+'" value="'+escapeHtml(val)+'" min="'+(item.min??(item.integer?1:0.01))+'" max="'+(item.max??10000000)+'" step="'+(item.integer?1:'any')+'" inputmode="'+(item.integer?'numeric':'decimal')+'" required><span class="suffix">'+item.unit+'</span></div>';}
 return '<div class="field '+(item.wide?'wide':'')+'"><label for="'+id+'">'+item.label+'</label>'+control+(item.help?'<small>'+item.help+'</small>':'')+'</div>';
 }).join('');
 if(k==='slope'){
 const target=$('#in-runMM').closest('.field');
 target.insertAdjacentHTML('beforeend','<div class="slope-presets" aria-label="水平距離の呼び寸法">'+[303,455,910,1820].map(n=>'<button type="button" class="btn small" data-run="'+n+'">'+n+'</button>').join('')+'</div>');
 $$('.slope-presets button').forEach(b=>b.onclick=()=>{$('#in-runMM').value=b.dataset.run;read();});
 }
 $('#inputs').addEventListener('submit',e=>e.preventDefault(),{once:true});
 $('#inputs').oninput=()=>read();$('#inputs').onchange=()=>read();
 $('#warning').innerHTML='<strong>⚠ 未検証の施工条件</strong>'+escapeHtml(c.warn);
 $('#views').hidden=!c.three;$('#views [data-view="elevation"]').hidden=k!=='frame'||state.values.heightMode!=='on';$('#views [data-view="2d"]').textContent=k==='frame'?'横断面':'寸法図';setView('2d');read();
 if(scroll){window.scrollTo(0,0);const active=$('.navitem.active');if(active&&active.getBoundingClientRect().right>innerWidth)active.scrollIntoView({block:'nearest',inline:'center'});}
}
function slopeActive(key,mode,unit){
 if(key==='pitchDesign')return mode!=='measure';
 if(key==='candidateStep')return mode==='measure';
 if(key.startsWith('run'))return mode!=='run'&&(unit==='mm'?key==='runMM':key!=='runMM');
 if(key.startsWith('rise'))return mode!=='rise'&&(unit==='mm'?key==='riseMM':key!=='riseMM');
 return true;
}
function storeSlopeLength(prefix,mm){
 if(!Number.isFinite(mm)||mm<0)return;
 let shaku=Math.floor(mm/(10000/33)),sun=C.round((mm/(10000/33)-shaku)*10,8);
 if(sun>=10){shaku++;sun=0;}
 $('#in-'+prefix+'MM').value=C.round(mm,8);
 $('#in-'+prefix+'Shaku').value=shaku;$('#in-'+prefix+'Sun').value=sun;
}
const frameHeightKeys=['heightMode','heightBase','openingH','floorThick','topBoard','bottomOffset','topAdjMode','topAdj','topTarget'];
function frameActive(key,mode,heightMode='off',topAdjMode='manual'){
 if(frameHeightKeys.includes(key)&&key!=='heightMode'){
 if(heightMode!=='on')return false;
 if(key==='topAdj')return topAdjMode==='manual';
 if(key==='topTarget')return topAdjMode==='auto';
 }

 if(key==='adjLeft'||key==='adjRight')return mode==='manual';
 if(key==='targetGap'||key==='adjSplit')return mode==='auto';
 return true;
}
function read(){
 if(state.tool==='frame'){
 const mode=$('#in-adjMode').value,heightMode=$('#in-heightMode').value,topAdjMode=$('#in-topAdjMode').value;
 const base=$('#in-heightBase').value;
 if(state.result?.vertical&&state.values.heightBase!==base&&heightMode==='on')$('#in-openingH').value=C.round(state.result.vertical.header-(base==='finished'?state.values.floorThick:0),6);
 $('#views [data-view="elevation"]').hidden=heightMode!=='on';
 if(heightMode==='off'&&state.view==='elevation')setView('2d');
 for(const item of configs.frame.fields){
 if(!item.key||!['adjLeft','adjRight','targetGap','adjSplit',...frameHeightKeys.filter(k=>k!=='heightMode')].includes(item.key))continue;
 const el=$('#in-'+item.key),active=frameActive(item.key,mode,heightMode,topAdjMode);
 if(!active&&!el.checkValidity())el.value=item.value;
 el.disabled=!active;el.closest('.field').hidden=!active;
 if(!active&&!item.options&&(el.value===''||!Number.isFinite(Number(el.value))||Number(el.value)<(item.min??0.01)||Number(el.value)>(item.max??10000000)))el.value=item.value;
 }
 }
 if(state.tool==='slope'){
 const mode=$('#in-mode').value,unit=$('#in-unit').value;
 if(state.result&&(state.values.mode!==mode||state.values.unit!==unit)){
 storeSlopeLength('run',state.result.run);storeSlopeLength('rise',state.result.rise);
 if(state.values.mode==='measure'&&mode!=='measure')$('#in-pitchDesign').value=state.result.candidate;
 }
 for(const item of configs.slope.fields){
 if(!item.key)continue;const el=$('#in-'+item.key),active=slopeActive(item.key,mode,unit);
 el.disabled=!active;el.closest('.field').hidden=!active;
 if(!active&&!item.options&&(!Number.isFinite(Number(el.value))||el.value===''||Number(el.value)<(item.min??0)||Number(el.value)>(item.max??10000000)||(item.integer&&!Number.isSafeInteger(Number(el.value)))))el.value=item.value;
 }
 }
 if(state.tool==='ceiling'){
 const mode=$('#in-mode').value, old=state.values.mode, height=$('#in-height');
 if(old&&old!==mode&&state.result)height.value=C.round(mode==='target'?state.result.ch:state.result.underside,6);
 const label=document.querySelector('label[for="in-height"]');
 label.textContent=mode==='target'?'仕上がり天井高 CH':'床下地〜野縁下面の実測高さ';
 }
 let invalid=false;const values={};for(const item of configs[state.tool].fields){if(!item.key)continue;const el=$('#in-'+item.key);if(!el.checkValidity()&&!(item.key==='offset'&&$('#in-align')?.value==='center')){invalid=true;continue;}values[item.key]=item.key==='offset'&&$('#in-align')?.value==='center'?0:item.options&&!item.number?el.value:Number(el.value);if(typeof values[item.key]==='number'&&!Number.isFinite(values[item.key]))invalid=true;}
 const off=$('#in-offset');if(off){off.disabled=values.align==='center';off.parentElement.parentElement.style.opacity=off.disabled?.48:1;}
 state.values=values;
 if(invalid){showError('すべての有効な数値を入力してください。入力上限または整数条件も確認してください。');return;}
 try{state.result=C[state.tool](values);$('#error').hidden=true;$('#save').disabled=false;$('#copy').disabled=false;$('#canvasEmpty').hidden=true;render();}
 catch(e){showError(e.message)}
}
function showError(msg){state.result=null;$('#error').textContent=msg;$('#error').hidden=false;$('#save').disabled=true;$('#copy').disabled=true;$('#metrics').innerHTML='';$('#details').textContent='入力条件を修正すると結果を更新します。';$('#formula').innerHTML='';$('#canvasEmpty').hidden=false;draw();}
function metric(label,val,unit='',sub='',bad=false){return {label,val,unit,sub,bad}}
function row(label,val){return [label,val]}
function data(){
 const v=state.values,r=state.result;
 switch(state.tool){
 case 'frame':{
 const h=r.vertical,automatic=v.adjMode==='auto', warning=!r.overallFit?'納まり不足・配置条件を確認':!r.targetMet||h&&!h.targetMet?'希望する隙間を確保できません（該当側は調整材なし）':h?'横幅・高さの納まり計算':'横方向の納まり計算';
 const formula=['柱内法 = '+fmt(v.span)+' − ('+fmt(v.cl)+' + '+fmt(v.cr)+') ÷ 2 = '+mm(r.rough),'ボード後有効幅 = '+fmt(r.rough)+' − '+fmt(v.bl)+' − '+fmt(v.br)+' = '+mm(r.clear),'調整前の余り = '+fmt(r.clear)+' − '+fmt(v.fw)+' = '+mm(r.baseFree)];
 if(automatic)formula.push('必要調整材厚（合計） = max(0, '+fmt(r.baseFree)+' − '+fmt(v.targetGap)+') = '+mm(r.sl+r.sr));
 formula.push('調整後の有効幅 = '+fmt(r.clear)+' − '+fmt(r.sl)+' − '+fmt(r.sr)+' = '+mm(r.adjusted),'調整後の余り = '+fmt(r.adjusted)+' − '+fmt(v.fw)+' = '+mm(r.free),v.align==='center'?'中央振分 = 調整後の余り ÷ 2 = '+mm(r.l):'基準側 = '+mm(v.offset)+'、反対側 = 調整後の余り − 基準側');
 if(h){
 formula.push('【高さ】床下地基準のまぐさ下面 = '+fmt(v.openingH)+(v.heightBase==='finished'?' + '+fmt(v.floorThick):'')+' = '+mm(h.header),
 '枠下端 = 床材厚 + FLからの枠下端位置 = '+fmt(v.floorThick)+' + '+fmt(v.bottomOffset)+' = '+mm(h.bottom),
 '調整前の上側隙間 = まぐさ下面 − 上側ボード厚 − 枠下端 − 枠高 = '+fmt(h.header)+' − '+fmt(v.topBoard)+' − '+fmt(h.bottom)+' − '+fmt(v.fh)+' = '+mm(h.baseGap));
 if(v.topAdjMode==='auto')formula.push('上の調整材厚 = max(0, '+fmt(h.baseGap)+' − '+fmt(v.topTarget)+') = '+mm(h.add));
 formula.push('調整後の上側隙間 = '+fmt(h.baseGap)+' − '+fmt(h.add)+' = '+mm(h.topGap));
 }
 return {note:warning,metrics:[
 metric('調整前の余り（合計）',r.baseFree,'mm','ボード後有効幅 − 枠幅',r.baseFree<0),
 metric('調整後の余り（合計）',r.free,'mm','左右の残り隙間',!r.fit||!r.targetMet),
 metric('調整材厚（合計）',r.sl+r.sr,'mm',automatic?'希望隙間から逆算':'入力した追加厚'),
 metric('左側隙間',r.l,'mm','調整材・ボード面から',r.l<0),
 metric('右側隙間',r.r,'mm','調整材・ボード面から',r.r<0),
 metric('横幅の納まり',r.fit?'収まる':'不足','','横幅のみ',!r.fit),...(h?[
 metric('上側の余り（調整前）',h.baseGap,'mm','枠上の空き',h.baseGap<0),
 metric('上側の隙間（調整後）',h.topGap,'mm',h.targetMet?'上の調整材を引いた後':'希望隙間を確保不可',!h.fit||!h.targetMet),
 metric('上の調整材厚',h.add,'mm',v.topAdjMode==='auto'?'希望隙間から逆算':'入力した追加厚'),
 metric('高さの納まり',h.fit?'収まる':'不足','','高さのみ',!h.fit)]:[])],rows:[row('柱内法',mm(r.rough)),row('ボード後有効幅',mm(r.clear)),row('左の調整材厚',mm(r.sl)),row('右の調整材厚',mm(r.sr)),row('調整後の有効幅',mm(r.adjusted)),...(automatic?[row('希望の左右隙間合計',mm(v.targetGap)+(r.targetMet?'':'（確保不可）'))]:[]),row('左柱芯から枠左端',mm(r.fromLeft)),row('右柱芯から枠右端',mm(r.fromRight)),row('枠外々寸法',mm(v.fw)+' × '+mm(v.fh)),...(h?[
 row('まぐさ下面（床下地から）',mm(h.header)),row('枠下端（床下地から）',mm(h.bottom)),row('枠上端（床下地から）',mm(h.frameTop)),row('枠上端（FLから）',mm(h.frameTopFL)),row('上側調整後の開口上端（FLから）',mm(h.adjustedTopFL)),row('枠下端〜開口上端の有効高さ',mm(h.available)),...(v.topAdjMode==='auto'?[row('希望の上側隙間',mm(v.topTarget)+(h.targetMet?'':'（確保不可）'))]:[])]:[])],formula};
 }
 case 'ceiling':{
 const mark=x=>Math.abs(x)<1e-8?'レーザーと同じ':(x>0?'上へ ':'下へ ')+mm(Math.abs(x));
 const note=r.gap<0?'梁下不足：野縁との干渉あり':r.gap===0?'野縁上端と梁下が一致（吊り木寸法なし）':v.mode==='target'?'仕上げCHから逆算（床下地＝±0）':'下地間高さから正算（床下地＝±0）';
 return {note,metrics:[
 metric(v.mode==='target'?'野縁下面の墨高さ':'仕上がり天井高 CH',v.mode==='target'?r.underside:r.ch,'mm',v.mode==='target'?'床下地上面から':'仕上げ床上面から'),
 metric(v.mode==='target'?'仕上がり天井高 CH':'野縁下面の墨高さ',v.mode==='target'?r.ch:r.underside,'mm',v.mode==='target'?'仕上げ床上面から':'床下地上面から'),
 metric('レーザー → 野縁下面',Math.abs(r.undersideMark),'mm',r.undersideMark>0?'上へ':r.undersideMark<0?'下へ':'同じ高さ'),
 metric('野縁上端',r.upper,'mm','床下地上面から'),
 metric('梁下〜野縁上端',r.gap,'mm',r.gap<0?'干渉・不足':r.gap===0?'隙間なし':'空き寸法',r.gap<0),
 metric('吊り木の加工長（目安）',r.cut===null?'—':r.cut,r.cut===null?'':'mm',r.cut===null?'納まり要確認':'上下の伸びを含む',r.cut===null)
 ],rows:[row('仕上げ床上面（FL）',mm(v.floor)),row('天井仕上げ下面（床下地から）',mm(r.finish)),row('梁下（床下地から）',mm(v.beam)),row('レーザー高さ（床下地から）',mm(r.laserZ)),row('レーザー → 仕上げ床上面',mark(r.floorMark)),row('レーザー → 天井仕上げ下面',mark(r.finishMark)),row('レーザー → 野縁上端',mark(r.upperMark)),row('レーザー → 梁下',mark(r.beamFromLaser)),row('梁下〜野縁下面',mm(r.beamToUnderside))],
 formula:[v.mode==='target'?'野縁下面 = CH + 床仕上げ厚 + 天井仕上げ厚 = '+fmt(v.height)+' + '+fmt(v.floor)+' + '+fmt(v.board)+' = '+mm(r.underside):'CH = 下地間高さ − 床仕上げ厚 − 天井仕上げ厚 = '+fmt(v.height)+' − '+fmt(v.floor)+' − '+fmt(v.board)+' = '+mm(r.ch),
 '天井仕上げ下面 = 野縁下面 − 天井仕上げ厚 = '+mm(r.finish),
 '野縁上端 = 野縁下面 + 野縁高さ = '+mm(r.upper),
 'レーザー高さ（床下地基準） = '+fmt(v.laser)+(v.laserBase==='finished'?' + '+fmt(v.floor):' + 0')+' = '+mm(r.laserZ),
 '墨出し寸法 = 目標面の高さ − レーザー高さ（正：上、負：下）。野縁下面 = '+fmt(r.underside)+' − '+fmt(r.laserZ)+' = '+mm(r.undersideMark),
 '吊り木の空き = 梁下 − 野縁上端 = '+fmt(v.beam)+' − '+fmt(r.upper)+' = '+mm(r.gap),
 r.cut===null?'梁下〜野縁上端の空きが0以下のため、吊り木の加工長は算出しません。':'吊り木加工長 = 空き + 上側の伸び + 下側の伸び = '+fmt(r.gap)+' + '+fmt(v.topOverlap)+' + '+fmt(v.bottomOverlap)+' = '+mm(r.cut)]};
 }
 case 'slope':{
 const measured=v.mode==='measure',signed=x=>(x>0?'+':'')+fmt(x,3)+' mm';
 const candidateRows=measured?[row('候補の理論高低差',mm(r.predicted)),row('勾配差（実測−候補）',(r.pitchDelta>0?'+':'')+fmt(r.pitchDelta,4)+' 寸'),row('実測高低差との差',signed(r.delta))]:[row('逆算に用いた設計勾配',fmt(v.pitchDesign,3)+' 寸')];
 const metrics=[metric(measured?'実測勾配':v.mode==='rise'?'高低差（逆算）':'水平距離（逆算）',measured?r.pitch:v.mode==='rise'?r.rise:r.run,measured?'寸':'mm'),
 metric(measured?'最も近い設計勾配候補':'設計勾配',measured?r.candidate:r.pitch,'寸',measured?fmt(v.candidateStep,2)+'寸刻み・推定':'入力値'),
 metric(measured?'高低差の差（実測−候補）':'勾配率',measured?r.delta:r.percent,measured?'mm':'%',measured?r.delta>0?'実測が高い':r.delta<0?'実測が低い':'一致':'水平距離に対する比'),
 metric('角度',r.angle,'°','水平からの角度'),metric('斜辺長',r.length,'mm'),
 metric(measured?'勾配率':v.mode==='rise'?'水平距離':'高低差',measured?r.percent:v.mode==='rise'?r.run:r.rise,measured?'%':'mm')];
 const formula=[v.mode==='rise'?'高低差 = 水平距離 × 設計勾配 ÷ 10 = '+mm(r.rise):v.mode==='run'?'水平距離 = 高低差 × 10 ÷ 設計勾配 = '+mm(r.run):'寸勾配 = 高低差 ÷ 水平距離 × 10 = '+fmt(r.rise,3)+' ÷ '+fmt(r.run,3)+' × 10 = '+fmt(r.pitch,4)+' 寸',
 '角度 = atan(高低差 ÷ 水平距離) = '+fmt(r.angle,3)+'°','斜辺長 = √(水平距離² + 高低差²) = '+mm(r.length),'勾配率 = 高低差 ÷ 水平距離 × 100 = '+fmt(r.percent,3)+'%'];
 if(measured)formula.push('候補 = 最も近い '+fmt(v.candidateStep,2)+' 寸刻み = '+fmt(r.candidate,3)+' 寸','理論高低差 = 水平距離 × 候補勾配 ÷ 10 = '+mm(r.predicted),'差 = 実測 − 理論 = '+signed(r.delta));
 return {note:measured?'実測勾配と設計候補の比較（推定）':'入力設計勾配からの逆算',metrics,rows:[row('水平距離',mm(r.run)),row('高低差',mm(r.rise)),...candidateRows],formula};
 }
 case 'stair':return {note:'上階床を最終踏面とする計算',metrics:[metric('蹴上',r.h,'mm'),metric('踏板枚数',r.t,'枚'),metric('水平距離',r.run,'mm'),metric('踏板加工奥行',r.depth,'mm'),metric('勾配角',r.angle,'°'),metric('予備込み踏板',r.order,'枚')],rows:[row('1枚の切断目安',fmt(v.width)+' × '+fmt(r.depth)+' × '+fmt(v.thick)+' mm'),row('斜行長（踏板ピッチ間）',mm(r.length)),row('踏板面積合計',fmt(r.treadArea,3)+' m²'),row('2 × 蹴上 ＋ 踏面（参考値）',mm(r.ratio))],formula:['蹴上 = '+fmt(v.height)+' ÷ '+v.n+' = '+mm(r.h),'踏板枚数 = '+v.n+' − 1 = '+r.t+'枚','水平距離 = '+fmt(v.going)+' × '+r.t+' = '+mm(r.run),'踏板奥行 = '+fmt(v.going)+' + '+fmt(v.nose)+' = '+mm(r.depth),'斜行長 = √(水平距離² + (蹴上 × 踏板枚数)²) = '+mm(r.length),'勾配角 = atan(蹴上 ÷ 踏面) = '+fmt(r.angle)+'°']};
 case 'winder':return {note:(v.side==='left'?'左':'右')+'回り・90° 等角度モデル',metrics:[metric('1段の角度',r.angle,'°'),metric('歩行線円弧',r.arc,'mm','参考・法定踏面ではない'),metric('回り部高さ',r.rise,'mm'),metric('内外周差',r.width,'mm','軸方向の幅'),metric('加工外形面積',r.area,'m²'),metric('予備込み枚数',r.order,'枚')],rows:[row('歩行線の弦長（参考）',mm(r.chord)),row('全踏板の必要矩形面積合計（ロス前）',fmt(r.blankArea,3)+' m²')],formula:['分割角 = 90° ÷ '+v.n+' = '+fmt(r.angle)+'°','歩行線円弧 = 半径 × (π ÷ 2 ÷ 段数) = '+mm(r.arc),'回り部高さ = '+v.n+' × '+fmt(v.h)+' = '+mm(r.rise),'外形は半径方向の直線と正方形境界の交点で生成。素材寸法は各ポリゴンのXY外接矩形。辺長は各頂点間のユークリッド距離。']};
 case 'riser':return {note:'上側飲み込み・下段突き当て基準',metrics:[metric('加工高さ',r.cutH,'mm'),metric('加工幅',r.cutW,'mm'),metric('予備込み枚数',r.order,'枚')],rows:[row('見付け高さ（基準面）',mm(r.visible)),row('1枚の切断寸法',fmt(r.cutW)+' × '+fmt(r.cutH)+' × '+fmt(v.thick)+' mm'),row('加工面積合計',fmt(r.area,3)+' m²'),row('必要枚数（ロス前）',fmt(v.qty)+' 枚')],formula:['加工高さ = '+fmt(v.height)+' − '+fmt(v.tread)+' + '+fmt(v.up)+' + '+fmt(v.down)+' = '+mm(r.cutH),'加工幅 = '+fmt(v.width)+' + '+fmt(v.left)+' + '+fmt(v.right)+' = '+mm(r.cutW)]};
 case 'board':return {note:'面積換算と開口なし割付の比較',metrics:[metric('正味面積',r.net,'m²'),metric('面積換算・予備込',r.order,'枚','概算'),metric('縦横割付・予備込',r.gridOrder,'枚','開口無視')],rows:[row('総面積',fmt(r.gross,3)+' m²'),row('ボード1枚の面積',fmt(r.sheet,3)+' m²'),row('面積換算（ロス前）',r.minimum+' 枚'),row('割付（開口無視・1面）',r.columns+' 列 × '+r.rows+' 段'),row('縦横割付（ロス前）',r.layout+' 枚')],formula:['正味面積 = (壁幅 × 高さ × 面数) ÷ 1,000,000 − 開口面積 = '+fmt(r.net,3)+' m²','面積換算 = 切上げ(正味面積 ÷ 1枚面積) = '+r.minimum+' 枚','縦横割付 = 切上げ(壁幅 ÷ ボード幅) × 切上げ(壁高さ ÷ ボード高さ) × 面数 = '+r.layout+' 枚']};
 case 'studs':return {note:'開口・補強なしの均等割り',metrics:[metric('縦材（予備込み）',r.order,'本',r.heightFits?'定尺1本/縦材':'定尺が短い',!r.heightFits),metric('実ピッチ',r.actual,'mm'),metric('総延長（ロス前）',r.total,'m')],rows:[row('1面の区画数',r.bays+' 区画'),row('1面の縦材',r.per+' 本'),row('縦材（ロス前）',r.n+' 本'),row('縦材延長',fmt(r.verticalLength)+' m'),row('横材延長',fmt(r.plateLength)+' m'),row('横材・定尺換算（予備込み）',r.stockCount+' 本'+(r.stockCount?'（延長のみ）':''))],formula:['区画数 = 切上げ(壁幅 ÷ 最大ピッチ) = '+r.bays,'縦材本数 = (区画数 + 1) × 壁数 = '+r.n+' 本','均等ピッチ = 壁幅 ÷ 区画数 = '+mm(r.actual),'横材延長 = 壁幅 × 横材列数 × 壁数 = '+fmt(r.plateLength)+' m','横材定尺換算 = 切上げ(横材延長 ÷ 定尺長)（継手・切断条件は未考慮）']};
 case 'fasteners':return {note:'各列の両端を含む間隔計算',metrics:[metric('1枚あたり',r.per,'本'),metric('予備込み必要本数',r.purchase,'本'),metric('購入箱数',r.packs,'箱')],rows:[row('端部1列あたり',r.edge+' 本'),row('中間1列あたり',r.field+' 本'),row('予備前合計',r.total+' 本'),row('箱単位購入本数',fmt(r.packs*v.pack)+' 本')],formula:['1列本数 = 切上げ(留付長 ÷ ピッチ) + 1','1枚本数 = '+v.edgeRows+' × '+r.edge+' + '+v.fieldRows+' × '+r.field+' = '+r.per+' 本','合計 = '+r.per+' × '+v.qty+' = '+r.total+' 本','購入箱数 = 切上げ(予備込み本数 ÷ 箱入数) = '+r.packs+' 箱']};
 }
}
function render(){
 const d=data();$('#resultnote').textContent=d.note;$('#metrics').innerHTML=d.metrics.map((m,i)=>'<div class="metric '+(i===0?'primaryMetric ':'')+(m.bad?'bad':'')+'"><span class="mlabel">'+m.label+'</span><span class="value">'+(typeof m.val==='number'?fmt(m.val,m.unit==='m²'||(state.tool==='slope'&&(m.unit==='寸'||m.label==='高低差の差（実測−候補）'))?3:state.tool==='slope'&&m.unit==='°'?2:1):m.val)+(m.unit?'<small>'+m.unit+'</small>':'')+'</span>'+(m.sub?'<span class="sub">'+m.sub+'</span>':'')+'</div>').join('');
 $('#details').innerHTML='<div class="tablewrap"><table><tbody>'+d.rows.map(([a,b])=>'<tr><td>'+escapeHtml(a)+'</td><td>'+escapeHtml(b)+'</td></tr>').join('')+'</tbody></table></div>';
 if(state.tool==='winder'){
 state.part=Math.min(state.part,state.result.parts.length-1);let p=state.result.parts[state.part];
 $('#details').insertAdjacentHTML('beforeend','<div class="tablewrap"><table class="parts"><thead><tr><th>踏板</th><th>素材幅</th><th>素材奥行</th><th>面積</th></tr></thead><tbody>'+state.result.parts.map((p,i)=>'<tr class="'+(i===state.part?'selected':'')+'"><td><button data-part="'+i+'">'+(i+1)+'段目</button></td><td>'+mm(p.w)+'</td><td>'+mm(p.d)+'</td><td>'+fmt(p.area/1e6,3)+' m²</td></tr>').join('')+'</tbody></table></div><div class="detailBlock"><b>'+ (state.part+1)+'段目　加工輪郭（左下原点・mm）</b><br>頂点 '+p.local.map((xy,i)=>String.fromCharCode(65+i)+'('+fmt(xy[0])+', '+fmt(xy[1])+')').join(' → ')+'<br>辺長 '+p.edges.map((e,i)=>String.fromCharCode(65+i)+String.fromCharCode(65+(i+1)%p.edges.length)+': '+fmt(e)).join(' / ')+'</div>');
 $$('[data-part]').forEach(b=>b.onclick=()=>{state.part=Number(b.dataset.part);render();});
 }
 const extras=['waste' in state.values?'予備込み数量 = 切上げ(基準数量 × (1 + '+fmt(state.values.waste)+' ÷ 100))':''].filter(Boolean);
 $('#formula').innerHTML=[...d.formula,...extras].map(s=>'<div class="equation">'+escapeHtml(s)+'</div>').join('');
 setDrawingMeta();draw();
}
function setView(view){state.view=view;$$('#views button').forEach(b=>b.classList.toggle('active',b.dataset.view===view));$('#rotateControl').hidden=view!=='3d';setDrawingMeta();draw()}
function setDrawingMeta(){const v=state.view,t=state.tool;$('#drawingTitle').textContent=v==='3d'?'3D 模式図':v==='elevation'?'高さ寸法図':'寸法図';const tips={slope:['水平・垂直・斜辺の三角形と候補線',''],ceiling:['断面図・床下地を±0とする各面の高さ',''],frame:['柱芯・柱面・ボード・枠の横方向断面','枠と柱の位置関係（柱高さの表示は参考）'],stair:['上り方向の側面図・踏面と蹴上','踏板の形状と高さの関係'],winder:['90°平面図・選択した踏板を強調','段差のある扇形踏板を回転表示'],riser:['蹴込み板と上下踏板の断面','蹴込み板の幅・高さ・厚さモデル'],board:['開口なし・割付の縦横模式図',''],studs:['均等ピッチによる下地の正面図',''],fasteners:['端部・中間の列と留め付け点','']};
 $('#drawingCaption').textContent=v==='elevation'?'床下地・床仕上げ・枠上・まぐさ下面の位置関係':tips[t][v==='3d'?1:0];$('#drawFoot').textContent=v==='elevation'?'正面模式図（mm）。緑：調整材、黄：建具枠。床下地を±0とし、薄い部材や隙間は見やすく誇張する場合があります。':t==='frame'&&v==='2d'?'模式図（mm）。緑：追加調整材、黄：建具枠。施工図と実測で確認。':t==='slope'?'青実線：計算した勾配。黄破線：推定した設計候補（実測モードのみ）。縦横は同一縮尺、寸法はmm。':t==='ceiling'?'模式図（厚み・空きは誇張表示）。レーザーの高さは実測値で設定、吊り木は直吊りの概念図。':t==='winder'&&v==='2d'?'表の段番号をタップして踏板を選択。A、B…の頂点座標・辺長は表の下に表示。':v==='3d'?'スライダーで回転できます。構造・溝・金物は再現していません。':'模式図（mm）。細部・切断位置は実測および施工図で確認してください。';
}
$$('#views button').forEach(b=>b.onclick=()=>setView(b.dataset.view));
$('#rotation').oninput=e=>{state.rotation=+e.target.value;$('#angleLabel').textContent=state.rotation+'°';draw()};
/* Canvas technical diagrams and adjustable orthographic 3D */
const canvas=$('#canvas'),ctx=canvas.getContext('2d');let W=0,H=0;
const ink='#315865',dim='#426b7a',amber='#db9b32',wood='#e8bd75',gray='#b5c6ca',blue='#8bacb7';
function line(a,b,color=ink,width=1,dash=[]){ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();ctx.setLineDash([])}
function poly(p,fill='#fff',stroke=ink,width=1){if(p.length<2)return;ctx.beginPath();ctx.moveTo(...p[0]);for(const xy of p.slice(1))ctx.lineTo(...xy);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function rect(x,y,w,h,fill='#fff',stroke=ink){if(w<=0||h<=0)return;ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.strokeRect(x,y,w,h)}}
function txt(s,x,y,opts={}){ctx.font=(opts.bold?'700 ':'500 ')+(opts.size||12)+'px system-ui,sans-serif';ctx.fillStyle=opts.color||ink;ctx.textAlign=opts.align||'center';ctx.textBaseline=opts.base||'middle';if(opts.bg){const m=ctx.measureText(s);ctx.fillStyle='#f5f8f8';ctx.fillRect(x-(opts.align==='left'?0:m.width/2)-4,y-8,m.width+8,16);ctx.fillStyle=opts.color||ink;}ctx.fillText(s,x,y)}
function circle(x,y,r,fill){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()}
function arrow(a,b,color=dim){line(a,b,color,1.2);const ang=Math.atan2(a[1]-b[1],a[0]-b[0]);for(const d of [-.45,.45])line(b,[b[0]+7*Math.cos(ang+d),b[1]+7*Math.sin(ang+d)],color,1.2)}
function hdim(x1,x2,y,ref,label){line([x1,ref],[x1,y+5],dim,.75);line([x2,ref],[x2,y+5],dim,.75);line([x1,y],[x2,y],dim,.9);line([x1-4,y+4],[x1+4,y-4],dim);line([x2-4,y+4],[x2+4,y-4],dim);txt(label,(x1+x2)/2,y-9,{bg:true,bold:true,size:12})}
function vdim(y1,y2,x,ref,label){line([ref,y1],[x+5,y1],dim,.75);line([ref,y2],[x+5,y2],dim,.75);line([x,y1],[x,y2],dim,1);line([x-4,y1+4],[x+4,y1-4],dim);line([x-4,y2+4],[x+4,y2-4],dim);ctx.save();ctx.translate(x-10,(y1+y2)/2);ctx.rotate(-Math.PI/2);txt(label,0,0,{bg:true,bold:true});ctx.restore()}
function grid(){ctx.clearRect(0,0,W,H);ctx.fillStyle='#f5f8f8';ctx.fillRect(0,0,W,H);for(let x=0;x<W;x+=20)line([x,0],[x,H],'#e7eeee',.55);for(let y=0;y<H;y+=20)line([0,y],[W,y],'#e7eeee',.55);}
function draw(){
 if(!canvas||!ctx||state.saved)return;
 const bounds=canvas.getBoundingClientRect();if(!bounds.width||!bounds.height)return;
 const dpr=Math.min(2,window.devicePixelRatio||1);W=bounds.width;H=bounds.height;canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);grid();
 if(!state.result){txt('入力条件を確認してください',W/2,H/2,{color:'#9b412c'});return;}
 if(state.view==='3d'){draw3d();return;}
 if(state.view==='elevation'){drawFrameElevation();return;}
 ({frame:drawFrame,ceiling:drawCeiling,slope:drawSlope,stair:drawStair,winder:drawWinder,riser:drawRiser,board:drawBoard,studs:drawStuds,fasteners:drawFasteners}[state.tool])();
}
function drawSlope(){
 const v=state.values,r=state.result,x=25,base=H-48,maxRise=Math.max(r.rise,r.predicted??0),scale=Math.min((W-104)/r.run,(H-108)/Math.max(maxRise,1));
 const end=x+r.run*scale,top=base-r.rise*scale,pred=base-(r.predicted??r.rise)*scale;
 poly([[x,base],[end,base],[end,top]],'#d9e8eb',ink,1.1);
 line([x,base],[end,top],'#1b6076',2.5);
 if(r.candidate!==null)line([x,base],[end,pred],'#b37a20',1.5,[5,4]);
 hdim(x,end,base+24,base,'');txt('水平 '+mm(r.run),W/2,base+15,{bg:true,bold:true,size:12});
 line([end,base],[end,top],dim,1.2);line([end,top],[end+8,top],dim,1);
 txt('高低差',end+11,Math.max(38,Math.min(base-32,(top+base)/2-9)),{align:'left',size:11});
 txt(fmt(r.rise),end+11,Math.max(51,Math.min(base-18,(top+base)/2+5)),{align:'left',size:11,bold:true});
 txt('斜辺 '+mm(r.length),W/2,16,{bold:true,size:12});
 txt(fmt(r.pitch,3)+'寸  /  '+fmt(r.angle,2)+'°',W/2,35,{size:12,color:'#1b6076',bold:true});
 if(r.candidate!==null)txt('候補 '+fmt(r.candidate,3)+'寸  /  差 '+(r.delta>0?'+':'')+fmt(r.delta,2)+' mm',W/2,H-10,{size:11,color:'#98671c'});
}
function drawCeiling(){
 const v=state.values,r=state.result;
 const x=38,w=Math.max(65,Math.min(W*.38,190)),right=x+w,lx=right+10;
 const floorY=H-34,finishFloor=floorY-(v.floor>0?12:0),ceilingY=91,underY=ceilingY-(v.board>0?14:0),topY=underY-18,beamY=topY-27;
 const label=(text,y,value,color=ink,dy=0)=>{line([right,y],[lx-3,y+dy],color,.8);txt(text+' '+fmt(value),lx,y+dy,{align:'left',size:11,color,bold:true});};
 rect(x,floorY,w,14,'#9b8266');if(v.floor>0)rect(x,finishFloor,w,floorY-finishFloor,wood);line([x,finishFloor],[right,finishFloor],ink,1.4);
 rect(x,topY,w,underY-topY,wood);if(v.board>0)rect(x,underY,w,ceilingY-underY,'#b5c6ca');line([x,ceilingY],[right,ceilingY],ink,1.4);
 if(r.fit){const by=r.gap===0?topY:beamY;rect(x,by-14,w,14,'#9aa9ac');if(r.gap>0){rect(x+w*.52-5,by-(v.topOverlap>0?6:0),10,topY-by+(v.topOverlap>0?6:0)+(v.bottomOverlap>0?6:0),'#c88e39');}if(r.gap>0)label('梁下',by,v.beam);}else{txt('梁下不足 '+fmt(Math.abs(r.gap))+' mm',lx,14,{align:'left',size:11,bold:true,color:'#a4402c'});}
 label(r.gap===0?'梁下＝野縁上端':'野縁上端',topY,r.upper);label(v.board===0?'野縁下面＝仕上げ':'野縁下面',underY,r.underside);if(v.board>0)label('天井仕上げ',ceilingY,r.finish,ink,2);
 label('仕上げ床',finishFloor,v.floor,ink,-3);label('床下地',floorY,0,ink,10);
 const laserY=finishFloor-(r.laserZ-v.floor)/r.ch*(finishFloor-ceilingY);
 const ly=Math.max(ceilingY+24,Math.min(finishFloor-24,laserY));
 const outside=laserY!==ly;
 if(!outside){line([x-5,ly],[right+5,ly],'#b04b37',1.5,[5,3]);label('レーザー',ly,r.laserZ,'#b04b37');}
 else{txt('レーザー '+fmt(r.laserZ),lx,H*.61,{align:'left',size:11,color:'#b04b37',bold:true});txt(r.laserZ>r.finish?'天井仕上げより上':r.laserZ<v.floor?'仕上げ床より下':'線の表示を省略',lx,H*.61+15,{align:'left',size:10,color:'#b04b37'});}
 vdim(ceilingY,finishFloor,x-15,x,'CH '+mm(r.ch));
 txt('高さ基準：床下地 ±0（mm）',W/2,H-10,{size:10,color:dim});
 if(r.gap>0)txt('吊り木 '+mm(r.cut),lx,beamY+12,{align:'left',size:11,color:'#98671c',bold:true});
}
function drawFrameElevation(){
 const v=state.values,r=state.result,h=r.vertical;if(!h){drawFrame();return;}
 const left=25,base=H-36,top=27,diagramW=Math.max(80,Math.min(W*.46,240)),s=Math.min(diagramW/(v.span+(v.cl+v.cr)/2),(base-top)/Math.max(h.header+100,h.frameTop+30,1));
 const x=m=>left+(m+v.cl/2)*s,y=z=>base-z*s,rx=x(v.span+v.cr/2),lx=left+diagramW+12;
 const colH=Math.max(h.header+100,h.frameTop+30),colY=y(colH);
 rect(x(-v.cl/2),colY,v.cl*s,base-colY,'#96a9ab');rect(x(v.span-v.cr/2),colY,v.cr*s,base-colY,'#96a9ab');
 const insideL=x(v.cl/2),insideR=x(v.span-v.cr/2),iw=insideR-insideL;
 rect(insideL,y(h.header+100),iw,100*s,'#96a9ab');rect(insideL,y(h.header),iw,v.topBoard*s,'#d7e2e4');
 rect(insideL,y(h.before),iw,h.add*s,'#79a996');
 rect(insideL,y(h.header),v.bl*s,h.header*s,'#d7e2e4');rect(x(v.span-v.cr/2-v.br),y(h.header),v.br*s,h.header*s,'#d7e2e4');
 rect(x(v.cl/2+v.bl),y(h.header),r.sl*s,h.header*s,'#79a996');rect(x(v.span-v.cr/2-v.br-r.sr),y(h.header),r.sr*s,h.header*s,'#79a996');
 rect(left,base,rx-left,9,'#9b8266');if(v.floorThick>0)rect(insideL,y(v.floorThick),iw,Math.max(v.floorThick*s,2),wood);
 const fx=x(r.fromLeft),fw=v.fw*s,fy=y(h.frameTop),fy2=y(h.bottom),t=Math.max(3,Math.min(7,fw/5));
 if(r.overallFit){rect(fx,fy,t,fy2-fy,wood);rect(fx+fw-t,fy,t,fy2-fy,wood);rect(fx,fy,fw,t,wood);}
 else{line([fx,fy],[fx+fw,fy],'#b34a38',2,[4,3]);line([fx,fy],[fx,fy2],'#b34a38',2,[4,3]);line([fx+fw,fy],[fx+fw,fy2],'#b34a38',2,[4,3]);}
 const rows=[['まぐさ下面',h.header],['上側調整後',h.adjustedTop],['枠上端',h.frameTop],['上側の隙間',h.topGap],['仕上げ床（FL）',v.floorThick],['枠下端',h.bottom]];
 rows.forEach(([label,val],i)=>{let yy=32+i*36;txt(label,lx,yy,{align:'left',size:11,color:label==='上側の隙間'&&val<0?'#a4402c':dim});txt(mm(val),lx,yy+14,{align:'left',size:13,bold:true,color:label==='上側の隙間'&&val<0?'#a4402c':ink});});
 txt('床下地 ±0',left,base+18,{align:'left',size:11,bold:true});txt('枠高 '+mm(v.fh),lx,H-16,{align:'left',size:11,bold:true});
}
function drawFrame(){
 const v=state.values,r=state.result,x0=27,x1=W-27,s=(x1-x0)/(v.span+(v.cl+v.cr)/2),x=m=>x0+(m+v.cl/2)*s, cy=H*.45,hh=52;
 rect(x(-v.cl/2),cy-hh,v.cl*s,hh*2,'#96a9ab');rect(x(v.span-v.cr/2),cy-hh,v.cr*s,hh*2,'#96a9ab');
 rect(x(v.cl/2),cy-hh,v.bl*s,hh*2,'#d7e2e4');rect(x(v.span-v.cr/2-v.br),cy-hh,v.br*s,hh*2,'#d7e2e4');
 rect(x(v.cl/2+v.bl),cy-hh,r.sl*s,hh*2,'#79a996');rect(x(v.span-v.cr/2-v.br-r.sr),cy-hh,r.sr*s,hh*2,'#79a996');
 const a=r.fromLeft,b=a+v.fw;
 if(r.fit){const wall=Math.max(4,Math.min(10,v.fw*s*.06));rect(x(a),cy-26,wall,52,wood);rect(x(b)-wall,cy-26,wall,52,wood);line([x(a)+wall,cy],[x(b)-wall,cy],amber,2,[4,3]);txt('建具枠',Math.max(30,Math.min(W-30,(x(a)+x(b))/2)),cy-15,{bold:true,color:'#98671c'});}
 else {line([x(a),cy],[x(b),cy],'#b34a38',3,[5,4]);txt('枠が納まりません',W/2,cy-15,{color:'#a4402c',bold:true});}
 line([x(0),cy-hh-12],[x(0),cy+hh+55],dim,1,[4,3]);line([x(v.span),cy-hh-12],[x(v.span),cy+hh+55],dim,1,[4,3]);hdim(x(0),x(v.span),36,cy-hh,'芯芯 '+mm(v.span));hdim(x(v.cl/2+v.bl+r.sl),x(v.span-v.cr/2-v.br-r.sr),cy+hh+19,cy+hh,'調整後 '+mm(r.adjusted));
 txt('調整材 左 '+fmt(r.sl)+' / 右 '+fmt(r.sr)+' mm',W/2,65,{size:12,bold:true,color:'#407a65',bg:true});
 txt('左隙間 '+mm(r.l),W*.25,H-34,{bold:true,color:r.l<0?'#a4402c':dim});txt('右隙間 '+mm(r.r),W*.75,H-34,{bold:true,color:r.r<0?'#a4402c':dim});txt('枠幅 '+mm(v.fw),W/2,H-14,{color:'#98671c',bold:true});
}
function drawStair(){
 const v=state.values,r=state.result,s=Math.min((W-100)/r.run,(H-105)/v.height),x0=55,y0=H-52,x=m=>x0+m*s,y=m=>y0-m*s;
 line([x(0)-10,y(0)],[x(0)+35,y(0)],ink,2);
 for(let i=0;i<r.t;i++){let a=i*v.going,b=(i+1)*v.going,top=(i+1)*r.h;
 rect(x(a),y(top),Math.max(1,r.depth*s),Math.max(2,v.thick*s),wood);line([x(a),y(i*r.h)],[x(a),y(top)],blue,1.3);}
 line([x(r.run),y(r.t*r.h)],[x(r.run),y(v.height)],ink,1.2);line([x(r.run),y(v.height)],[Math.min(W-8,x(r.run)+34),y(v.height)],ink,3);
 hdim(x(0),x(r.run),H-23,y0,'水平 '+mm(r.run));vdim(y(v.height),y0,x0-20,x0,'階高 '+mm(v.height));txt('蹴上 '+mm(r.h)+' ／ 踏面 '+mm(v.going),W/2,17,{bold:true});arrow([x(0)+5,y0-16],[x(r.run)*.62,y(v.height)*.62+y0*.38-15],dim);
}
function drawWinder(){
 const v=state.values,r=state.result,room=Math.min(W-86,H-81),s=room/v.outer,x0=(W-room)/2,y0=H-43,P=([x,y])=>[x0+x*s,y0-y*s];
 const corner=v.side==='right'?v.outer:0;
 const colors=['#c9dbe0','#dbe7e9','#c3d5d9','#dce9e9','#bcd5dc','#d7e5e7'];
 r.parts.forEach((p,i)=>{const points=p.p.map(P);poly(points,i===state.part?'#edc681':colors[i%colors.length],i===state.part?'#a6711f':ink,i===state.part?2:1);const rad=(v.post+v.outer)*.55,a=(i+.5)*Math.PI/2/v.n,px=v.side==='right'?v.outer-rad*Math.cos(a):rad*Math.cos(a),py=rad*Math.sin(a);const q=P([px,py]);txt(String(i+1),q[0],q[1],{bold:true,size:14,color:i===state.part?'#80551a':ink})});
 if(v.post>0){const left=v.side==='right'?v.outer-v.post:0;rect(P([left,v.post])[0],P([left,v.post])[1],v.post*s,v.post*s,'#8fa3a9');}
 const pts=[];for(let i=0;i<=40;i++){const a=i*Math.PI/80;pts.push(P([v.side==='right'?v.outer-v.walk*Math.cos(a):v.walk*Math.cos(a),v.walk*Math.sin(a)]))}for(let i=1;i<pts.length;i++)line(pts[i-1],pts[i],'#226f8a',1.4,[4,3]);arrow(pts[pts.length-6],pts[pts.length-2],'#226f8a');
 hdim(x0,x0+room,H-15,y0,mm(v.outer));vdim(y0-room,y0,x0-18,x0,mm(v.outer));const selected=r.parts[state.part];selected.p.forEach((p,i)=>{const a=P(p);circle(a[0],a[1],3,'#a6711f');const dx=a[0]>W/2?8:-8,dy=a[1]>H/2?10:-10;txt(String.fromCharCode(65+i),a[0]+dx,a[1]+dy,{bold:true,size:12,color:'#78551b',bg:true})});txt((v.side==='left'?'左':'右')+'回り　'+v.n+'段',W/2,15,{bold:true});
}
function drawRiser(){
 const v=state.values,r=state.result;
 const s=Math.min((W-100)/250,(H-78)/(v.height+v.tread+r.cutH*.12)),x0=W*.49,y0=H-42;
 const y=z=>y0-z*s,low=y(0),up=y(v.height),underside=y(v.height-v.tread),bottom=y(-v.down),top=y(v.height-v.tread+v.up);
 rect(x0-98*s,up,176*s,v.tread*s,wood);rect(x0-v.thick*s,low,100*s,v.tread*s,wood);rect(x0-v.thick*s,top,Math.max(v.thick*s,4),bottom-top,'#e3a542');vdim(up,low,30,x0-100*s,mm(v.height));vdim(top,bottom,W-28,x0+6,'板 '+mm(r.cutH));line([x0,top],[x0+25,top],dim);txt('上部 '+mm(v.up),Math.min(W-55,x0+64),top+13,{bg:true,size:12});txt('上段踏板',x0-38*s,up+v.tread*s*.5,{size:11,bold:true});txt('下段踏板',x0+45*s,low+v.tread*s*.5,{size:11,bold:true});txt('加工幅 '+mm(r.cutW)+'　厚さ '+mm(v.thick),W/2,H-15,{bold:true});
}
function drawBoard(){
 const v=state.values,r=state.result,s=Math.min((W-74)/v.width,(H-75)/v.height),ww=v.width*s,hh=v.height*s,x=(W-ww)/2,y=(H-hh)/2-7;
 rect(x,y,ww,hh,'#dfe9e9');if(r.columns<=200&&r.rows<=200){for(let i=1;i<r.columns;i++)line([x+i*v.bw*s,y],[x+i*v.bw*s,y+hh],ink,1.15);for(let i=1;i<r.rows;i++)line([x,y+i*v.bh*s],[x+ww,y+i*v.bh*s],ink,1.15);}
 hdim(x,x+ww,y+hh+25,y+hh,mm(v.width));vdim(y,y+hh,x-21,x,mm(v.height));txt(r.columns+'列 × '+r.rows+'段',W/2,14,{bold:true});
}
function drawStuds(){
 const v=state.values,r=state.result,s=Math.min((W-78)/v.width,(H-81)/v.height),ww=v.width*s,hh=v.height*s,x=(W-ww)/2,y=(H-hh)/2-7;
 if(r.bays<250)for(let i=0;i<=r.bays;i++)line([x+i*ww/r.bays,y],[x+i*ww/r.bays,y+hh],'#b1823b',Math.min(8,Math.max(1,ww/r.bays*.2)));
 if(v.plates>0){line([x,y+hh],[x+ww,y+hh],ink,5);if(v.plates>1)line([x,y],[x+ww,y],ink,5)}
 hdim(x,x+ww,y+hh+23,y+hh,mm(v.width));vdim(y,y+hh,x-22,x,mm(v.height));txt(r.per+'本 / 面　＠'+mm(r.actual),W/2,15,{bold:true});
}
function drawFasteners(){
 const v=state.values,r=state.result;const total=v.edgeRows+v.fieldRows,shown=Math.min(total,12),x0=45,x1=W-45,y0=35,y1=H-47;
 rect(x0-13,y0-10,x1-x0+26,y1-y0+20,'#e5eded');
 for(let i=0;i<shown;i++){const x=total===1?W/2:x0+(x1-x0)*i/(shown-1);const isEdge=i<Math.ceil(v.edgeRows/2)||i>=shown-Math.floor(v.edgeRows/2);const count=isEdge?r.edge:r.field;const n=Math.min(count,45);line([x,y0],[x,y1],isEdge?'#a6711f':'#7295a1',1,[4,4]);for(let j=0;j<n;j++)circle(x,y0+(y1-y0)*j/(n-1),2.3,isEdge?'#a6711f':'#315865')}
 txt('端部 '+fmt(v.edgePitch)+' / 中間 '+fmt(v.fieldPitch),W/2,H-17,{bold:true});if(total>shown||r.edge>45||r.field>45)txt('表示点数を省略',W/2,14,{size:11})
}
function makeBox(x,y,z,w,d,h,color){if(w<=0||d<=0||h<=0)return null;return {p:[[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,h,color}}
function draw3d(){
 const v=state.values,r=state.result,objects=[];const box=(...a)=>{const o=makeBox(...a);if(o)objects.push(o)};
 switch(state.tool){
 case 'frame':{const depth=Math.min(v.cl,v.cr,105),framew=24,x=r.fromLeft,h=r.vertical,z=h?h.bottom:0,head=h?h.header:v.fh+100,colH=h?Math.max(head+100,h.frameTop+30):v.fh+100;
 box(-v.cl/2,0,0,v.cl,depth,colH,'#96acb0');box(v.span-v.cr/2,0,0,v.cr,depth,colH,'#96acb0');box(v.cl/2,0,0,v.bl,depth,head,'#d8e4e5');box(v.span-v.cr/2-v.br,0,0,v.br,depth,head,'#d8e4e5');box(v.cl/2+v.bl,0,0,r.sl,depth,head,'#79a996');box(v.span-v.cr/2-v.br-r.sr,0,0,r.sr,depth,head,'#79a996');
 if(h){box(v.cl/2,0,head,r.rough,depth,100,'#96acb0');box(v.cl/2,0,h.before,r.rough,depth,v.topBoard,'#d8e4e5');box(v.cl/2,0,h.adjustedTop,r.rough,depth,h.add,'#79a996');box(v.cl/2,0,0,r.rough,depth,v.floorThick,'#b49168');}
 if(r.overallFit){box(x,0,z,Math.min(framew,v.fw/3),depth,v.fh,'#d8a358');box(x+v.fw-Math.min(framew,v.fw/3),0,z,Math.min(framew,v.fw/3),depth,v.fh,'#d8a358');box(x,0,z+v.fh-framew,v.fw,depth,framew,'#d8a358');}break;}
 case 'stair':for(let i=0;i<r.t;i++)box(i*v.going,0,(i+1)*r.h-v.thick,r.depth,v.width,v.thick,'#dca85f');break;
 case 'winder':r.parts.forEach((p,i)=>objects.push({p:p.p,z:(i+1)*v.h-v.thick,h:v.thick,color:i===state.part?'#dca352':'#c1d5da'}));break;
 case 'riser':box(0,0,0,r.cutW,v.thick,r.cutH,'#dca85f');break;
 }
 if(!objects.length)return;
 const a=state.rotation*Math.PI/180,c=Math.cos(a),s=Math.sin(a),tilt=.47;
 const raw=([x,y,z])=>[x*c-y*s,(x*s+y*c)*tilt-z,(x*s+y*c)*.85+z*.4];
 let faces=[];
 for(const o of objects){const top=o.p.map(([x,y])=>[x,y,o.z+o.h]),bottom=o.p.map(([x,y])=>[x,y,o.z]);faces.push({p:top,fill:o.color});for(let i=0;i<top.length;i++){const j=(i+1)%top.length;faces.push({p:[bottom[i],bottom[j],top[j],top[i]],fill:i%2===0?'#9b7950':'#ad936f'});}}
 const all=faces.flatMap(o=>o.p.map(raw)),minX=Math.min(...all.map(p=>p[0])),maxX=Math.max(...all.map(p=>p[0])),minY=Math.min(...all.map(p=>p[1])),maxY=Math.max(...all.map(p=>p[1])),scale=Math.min((W-42)/Math.max(1,maxX-minX),(H-55)/Math.max(1,maxY-minY));const project=p=>{const xy=raw(p);return [W/2+(xy[0]-(maxX+minX)/2)*scale,H/2+(xy[1]-(minY+maxY)/2)*scale];};
 const depth=f=>f.p.reduce((a,p)=>a+raw(p)[2],0)/f.p.length;
 faces.sort((a,b)=>depth(a)-depth(b)).forEach(f=>poly(f.p.map(project),f.fill,'#536b72',.8));
 txt('概念3D・縮尺自動調整',W/2,H-15,{size:11,color:dim});
}
const observer=new ResizeObserver(()=>draw());observer.observe(canvas);

/* Named, browser-local records and a portable backup. */
function openSaved(){
 state.saved=true;highlight('saved');$('#workspace').hidden=true;$('#savedPage').hidden=false;$('.headActions').hidden=true;$('#category').textContent='記録';$('#title').textContent='保存した計算';$('#subtitle').textContent='現場ごとの条件を呼び出して再計算。';$('#search').value='';renderSaved();window.scrollTo(0,0);
}
function renderSaved(){
 const q=$('#search').value.trim().toLowerCase(),filtered=records.filter(x=>(x.name+' '+x.memo+' '+configs[x.tool]?.title).toLowerCase().includes(q));
 $('#savedList').innerHTML=filtered.length?filtered.map(r=>'<article class="saveitem"><div><h3>'+escapeHtml(r.name)+'</h3><p>'+escapeHtml(configs[r.tool]?.title)+' ｜ '+escapeHtml(new Date(r.time).toLocaleString('ja-JP'))+'</p>'+(r.memo?'<p>'+escapeHtml(r.memo)+'</p>':'')+'<p>'+escapeHtml(r.summary||'')+'</p></div><div class="savedActions"><button class="btn primary small" data-open="'+escapeHtml(r.id)+'">開く</button><button class="btn small" data-del="'+escapeHtml(r.id)+'">削除</button></div></article>').join(''):'<div class="empty">'+(q?'一致する計算はありません。':'まだ保存した計算がありません。各計算画面の「計算を保存」から記録できます。')+'</div>';
 $$('[data-open]').forEach(b=>b.onclick=()=>{const r=records.find(x=>x.id===b.dataset.open);if(r){openTool(r.tool,r.values);toast('保存時の入力条件を読み込みました。')}});$$('[data-del]').forEach(b=>b.onclick=()=>{const r=records.find(x=>x.id===b.dataset.del);if(r&&confirm('「'+r.name+'」を削除しますか？')){if(persist(records.filter(x=>x.id!==r.id))){renderSaved();toast('削除しました。')}}});
}
$('#jumpResults').onclick=()=>$('.resultcard').scrollIntoView({behavior:'smooth',block:'start'});$('#savedTop').onclick=openSaved;$('#search').oninput=renderSaved;$('#reset').onclick=()=>openTool(state.tool,null,false);
$('#save').onclick=()=>{if(state.result){$('#saveName').value='';$('#saveMemo').value='';$('#saveDialog').showModal();$('#saveName').focus()}};
$('#cancelSave').onclick=()=>$('#saveDialog').close();
$('#saveForm').onsubmit=e=>{e.preventDefault();if(!state.result)return;const name=$('#saveName').value.trim();if(!name){$('#saveName').focus();return;}const d=data();const summary=d.metrics.slice(0,3).map(m=>m.label+' '+(typeof m.val==='number'?fmt(m.val,3):m.val)+m.unit).join(' / ');const record={id:globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2),name,memo:$('#saveMemo').value.trim(),time:new Date().toISOString(),tool:state.tool,values:{...state.values},result:state.result,summary};if(persist([record,...records])){$('#saveDialog').close();toast('計算を保存しました。')}};
$('#copy').onclick=async()=>{if(!state.result)return;const d=data(),content=[configs[state.tool].title,d.note,'【入力条件】',...configs[state.tool].fields.filter(x=>x.key&&(state.tool!=='slope'||slopeActive(x.key,state.values.mode,state.values.unit))&&(state.tool!=='frame'||frameActive(x.key,state.values.adjMode,state.values.heightMode,state.values.topAdjMode))).map(x=>x.label+': '+(x.options?x.options.find(o=>o[0]===String(state.values[x.key]))?.[1]:state.values[x.key]+' '+x.unit)),'【結果】',...d.metrics.map(m=>m.label+': '+(typeof m.val==='number'?fmt(m.val,3):m.val)+' '+m.unit),...d.rows.map(r=>r.join(': ')),...(state.tool==='winder'?state.result.parts.map((p,i)=>'踏板'+(i+1)+' 素材 '+mm(p.w)+' × '+mm(p.d)+' ／ 頂点 '+p.local.map(x=>'('+fmt(x[0])+','+fmt(x[1])+')').join(' ')):[]),'【前提】',configs[state.tool].warn].join('\n');try{await navigator.clipboard.writeText(content);toast('計算結果をコピーしました。')}catch(e){const ta=document.createElement('textarea');ta.value=content;document.body.appendChild(ta);ta.select();const ok=document.execCommand('copy');ta.remove();toast(ok?'計算結果をコピーしました。':'コピーできませんでした。')}};
$('#exportBtn').onclick=()=>{const blob=new Blob([JSON.stringify({app:'jun-field-desk',version:1,records},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='jun-field-desk-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);toast('バックアップを作成しました。')};
$('#importBtn').onclick=()=>$('#importFile').click();
function validateRecord(r){
 if(!r||!Object.hasOwn(configs,r.tool)||typeof r.name!=='string'||!r.name.trim()||!r.values||!Number.isFinite(Date.parse(r.time)))throw new Error('記録の形式が正しくありません。');
 const values={};for(const f of configs[r.tool].fields){if(!f.key)continue;const v=r.tool==='frame'&&['adjMode','adjLeft','adjRight','targetGap','adjSplit',...frameHeightKeys].includes(f.key)&&!Object.hasOwn(r.values,f.key)?(f.key==='heightMode'?'off':f.value):r.values[f.key];if(f.options){if(!f.options.some(o=>o[0]===String(v)))throw new Error('選択条件が不正です。');values[f.key]=f.number?Number(v):String(v);}else{if(typeof v!=='number'||!Number.isFinite(v)||v<(f.min??(f.integer?1:.01))||v>(f.max??10000000)||f.integer&&!Number.isSafeInteger(v))throw new Error('寸法が不正です。');values[f.key]=v;}}
 const result=C[r.tool](values);
 return {id:typeof r.id==='string'?r.id.slice(0,100):crypto.randomUUID(),name:r.name.trim().slice(0,80),memo:String(r.memo??'').slice(0,500),time:new Date(r.time).toISOString(),tool:r.tool,values,result,summary:String(r.summary??'').slice(0,300)};
}
$('#importFile').onchange=async e=>{const file=e.target.files?.[0];if(!file)return;try{if(file.size>5e6)throw new Error('ファイルが大きすぎます。');const parsed=JSON.parse(await file.text());if(parsed.app!=='jun-field-desk'||parsed.version!==1||!Array.isArray(parsed.records)||parsed.records.length>2000)throw new Error('FIELD DESKのバックアップを選んでください。');const incoming=parsed.records.map(validateRecord);if(!confirm(incoming.length+'件を読み込み、現在の記録に追加しますか？（同じIDの記録は重複しません）'))return;const map=new Map(records.map(r=>[r.id,r]));for(const r of incoming)if(!map.has(r.id))map.set(r.id,r);if(persist([...map.values()].sort((a,b)=>Date.parse(b.time)-Date.parse(a.time)))){renderSaved();toast('バックアップを読み込みました。')}}catch(err){toast('読み込み失敗：'+err.message)}finally{e.target.value=''}};
nav();updateCount();openTool('frame',null,false);if(!storageOk)toast('端末保存が利用できない場合があります。');
