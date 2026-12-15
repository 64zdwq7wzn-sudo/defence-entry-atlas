// Tests for site/js/insights.js. Expected numbers were worked out by hand from
// site/data/*.json (see the Python checks in the session), not from the module.
const fs=require('fs'),path=require('path');
const I=require('../site/js/insights.js');
const CYC=JSON.parse(fs.readFileSync(path.join(__dirname,'../site/data/cycles.json')));
const ARMY=JSON.parse(fs.readFileSync(path.join(__dirname,'../site/data/army.json')));
let pass=0,fail=0;
function t(name,fn){try{fn();pass++;}catch(e){fail++;console.log('FAIL',name,'\n  ',e.message);}}
function eq(a,b,m){if(JSON.stringify(a)!==JSON.stringify(b))throw new Error((m||'')+' expected '+JSON.stringify(b)+' got '+JSON.stringify(a));}
function has(list,re){const s=list.join(' | ');if(!re.test(s))throw new Error('no line matches '+re+' in: '+s);}
function hasnt(list,re){const s=list.join(' | ');if(re.test(s))throw new Error('unexpected '+re+' in: '+s);}

/* NDA cut-off story */
t('nda: range of the single written cut-off 2016 to I 2025',()=>{const r=I.ndaCut(CYC);eq(r.stats.min,{v:229,cycle:'NDA II 2016'});eq(r.stats.max,{v:360,cycle:'NDA I 2022'});});
t('nda: lines name the range and the safe score',()=>{const L=I.ndaCut(CYC).lines;has(L,/229/);has(L,/360/);has(L,/40%/);});
t('nda: women vs men in latest cycle, with women\'s seats',()=>{const L=I.ndaCut(CYC).lines;has(L,/287\.01/);has(L,/207\.83/);has(L,/24 of 394/);});

/* CDS cut-off story */
t('cds: AFA highest and INA lowest written % in every cycle with all three',()=>{const r=I.cdsCut(CYC);eq(r.stats.afaTopAll,true);eq(r.stats.inaBottomAll,true);eq(r.stats.n,20);});
t('cds: IMA written peak',()=>{const r=I.cdsCut(CYC);eq(r.stats.imaPeak,{pct:48.3,cycle:'CDS I 2021'});eq(r.stats.imaLatest,{pct:41.4,cycle:'CDS II 2025'});});
t('cds: OTA women split from men only in II 2025',()=>{const r=I.cdsCut(CYC);eq(r.stats.otaSplit,['CDS II 2025']);has(r.lines,/CDS II 2025/);});

/* Selection ratios */
t('nda ratio: latest list vs seats',()=>{const r=I.ndaRatio(CYC);eq(r.stats.latest,{cycle:'NDA I 2026',rec:617,seats:394});has(r.lines,/617/);has(r.lines,/394/);has(r.lines,/64%/);});
t('nda ratio: averages before and since 2023',()=>{const r=I.ndaRatio(CYC);eq(r.stats.avgSince2023,1.73);eq(r.stats.avgBefore2023,1.22);});
t('ssb: CDS I 2026 success rates',()=>{const r=I.ssb(CYC);eq(r.stats.rate,{ima:6.0,ina:8.2,afa:3.9});eq(r.stats.perSeat.ima,26);has(r.lines,/155 of 2,601 IMA call-ups \(6\.0%\)/);});
t('dumbbell: CDS I 2026 longest and shortest list, AFA under seats',()=>{const r=I.dumbbell(CYC,'CDS I 2026');eq(r.stats.top,{k:'ina',r:2.42});eq(r.stats.low,{k:'afa',r:0.78});has(r.lines,/fewer candidates than seats/);has(r.lines,/AFA/);});
t('dumbbell: CDS I 2025 has no academy under seats',()=>{const r=I.dumbbell(CYC,'CDS I 2025');hasnt(r.lines,/fewer candidates than seats/);});
t('dumbbell headline is true for the cycle shown',()=>{eq(/except at the Air Force Academy/.test(I.dumbbell(CYC,'CDS I 2025').title),false);eq(/Air Force Academy/.test(I.dumbbell(CYC,'CDS I 2026').title),true);});

/* Seats */
t('seats: biggest door and women share',()=>{const rows=[{id:'NDA',label:'NDA & NA',m:740,w:48,c:0},{id:'SSCT-M',label:'SSC Tech',m:700,w:60,c:0},{id:'JAG',label:'JAG',m:0,w:0,c:18}];
  const r=I.seats(rows);eq(r.stats.top.label,'NDA & NA');eq(r.stats.women,108);has(r.lines,/108/);});
t('seat changes: NDA total range since 2019 and NA swing',()=>{const r=I.changes(CYC,ARMY,'nda');eq(r.stats.totMin,392);eq(r.stats.totMax,418);eq(r.stats.naFirst,50);eq(r.stats.naLast,24);eq(r.stats.fixed,['Army (208)','Navy (42)']);});
t('seat changes: CDS IMA 100 every cycle since II 2017',()=>{const r=I.changes(CYC,ARMY,'cds');eq(r.stats.imaSince,'CDS II 2017');eq(r.stats.inaFirst,45);eq(r.stats.inaLast,26);});
t('seat changes: Army only JAG changed in 2026',()=>{const r=I.changes(CYC,ARMY,'army');eq(r.stats.changed,[['JAG',8,10]]);});

/* NCC */
t('ncc: grade A over B equals 60% to 75%',()=>{const r=I.ncc(ARMY);eq(r.stats.equiv,[60,75]);has(r.lines,/60%/);has(r.lines,/75%/);});

/* Funnel numbers per route */
t('funnel cds',()=>{const f=I.funnel('cds',CYC,ARMY);eq(f.cycle,'CDS I 2026');eq(f.counts,{ssb:4011,rec:243,seats:158});eq(f.per100,{rec:6,seats:4,base:'IMA'});});
t('funnel nda',()=>{const f=I.funnel('nda',CYC,ARMY);eq(f.cycle,'NDA I 2026');eq(f.counts,{ssb:null,rec:617,seats:394});eq(f.per100,{rec:100,seats:64,base:'list'});});
t('funnel ota',()=>{const f=I.funnel('ota',CYC,ARMY);eq(f.cycle,'CDS II 2025');eq(f.counts,{ssb:null,rec:483,seats:295});});
t('funnel army seats',()=>{eq(I.funnel('tes',CYC,ARMY).counts.seats,90);eq(I.funnel('tech',CYC,ARMY).counts.seats,410);eq(I.funnel('ncc',CYC,ARMY).counts.seats,76);eq(I.funnel('jag',CYC,ARMY).counts.seats,10);eq(I.funnel('jag',CYC,ARMY).counts.rec,null);});

console.log(`${pass}/${pass+fail} insight tests passed`);process.exit(fail?1:0);
