// Tests for site/js/soldier.js. Expected results worked out by hand from
// site/data/soldiers.json and the notices quoted in text/web/*.txt.
const fs=require('fs'),path=require('path');
const S=require('../site/js/soldier.js');
const SOL=JSON.parse(fs.readFileSync(path.join(__dirname,'../site/data/soldiers.json')));
let pass=0,fail=0;
function t(n,f){try{f();pass++;}catch(e){fail++;console.log('FAIL',n,'\n  ',e.message);}}
function eq(a,b,m){if(JSON.stringify(a)!==JSON.stringify(b))throw new Error((m||'')+' expected '+JSON.stringify(b)+' got '+JSON.stringify(a));}
const base={dob:'2006-05-10',sex:'M',level:'12',stream:'pcm',agg10:60,min10:40,agg12:72,min12:55,eng12:65,height:171,region:'wp',married:false};
const P=o=>Object.assign({},base,o);
const st=(p,id)=>{const r=S.evaluate(p,SOL).find(x=>x.id===id);if(!r)throw new Error('no entry '+id);return r.status;};
const why=(p,id)=>S.evaluate(p,SOL).find(x=>x.id===id).reasons.map(r=>r.ok+':'+r.t).join(' | ');

/* P1: plains man, 12th PCM, tall enough */
t('P1 statuses',()=>{const r={};S.evaluate(base,SOL).forEach(x=>r[x.id]=x.status);
  eq([r['A-GD'],r['A-TECH'],r['A-CLK'],r['A-TDN10'],r['A-TDN8'],r['A-WMP']],['yes','yes','yes','yes','yes','no'],'army');
  eq([r['N-SSR'],r['N-MR'],r['N-MED']],['check','check','no'],'navy');
  eq([r['V-SCI'],r['V-OTH']],['yes','yes'],'iaf');
  eq([r['R-NA'],r['R-SAC'],r['R-CAT']],['no','no','check'],'regular');});
/* heights */
t('GD height short by 2 is check (sports relaxation), by 3 is no',()=>{eq(st(P({height:168}),'A-GD'),'check');eq(st(P({height:167}),'A-GD'),'no');eq(st(P({height:167}),'A-CLK'),'yes');});
t('southern region GD 166, tech 165',()=>{eq(st(P({region:'so',height:166}),'A-GD'),'yes');eq(st(P({region:'so',height:165}),'A-TECH'),'yes');eq(st(P({region:'so',height:165}),'A-GD'),'check');});
t('gorkha 157 for GD',()=>{eq(st(P({region:'gorkha',height:157}),'A-GD'),'yes');});
t('navy NE 152, iaf NE 147',()=>{eq(why(P({region:'ne',height:152}),'N-SSR').includes('yes:Height 152 cm'),true);eq(st(P({region:'ne',height:147}),'V-SCI'),'yes');eq(st(P({region:'ne',height:144}),'V-SCI'),'no');});
t('iaf islands 151 is check',()=>{eq(st(P({region:'anl',height:151}),'V-OTH'),'check');});
/* women MP */
const W={dob:'2007-01-15',sex:'F',level:'10',agg10:55,min10:38,height:159,region:'ne',married:false};
t('women MP NE 159 yes; GD no for women',()=>{eq(st(W,'A-WMP'),'yes');eq(st(W,'A-GD'),'no');});
t('women MP plains 159 no, Uttarakhand check',()=>{eq(st(Object.assign({},W,{region:'wp'}),'A-WMP'),'no');eq(st(Object.assign({},W,{region:'uk',height:160}),'A-WMP'),'check');});
t('women 10th: Navy MR check (age block), Agniveervayu needs 12th',()=>{eq(st(W,'N-MR'),'check');eq(st(W,'V-OTH'),'no');eq(st(W,'N-SSR'),'no');});
/* dates */
t('army DOB window inclusive',()=>{eq(st(P({dob:'2005-06-30'}),'A-GD'),'no');eq(st(P({dob:'2005-07-01'}),'A-GD'),'yes');eq(st(P({dob:'2009-07-01'}),'A-GD'),'yes');eq(st(P({dob:'2009-07-02'}),'A-GD'),'later');});
t('iaf DOB window to 1 Jan 2010',()=>{eq(st(P({dob:'2009-07-02'}),'V-SCI'),'yes');eq(st(P({dob:'2010-01-02'}),'V-SCI'),'later');eq(st(P({dob:'2005-06-30'}),'V-SCI'),'no');});
t('navy too old',()=>{eq(st(P({dob:'2003-01-01'}),'N-MR'),'no');});
/* marital */
t('married rules out Agniveer, not regular-cadre checks',()=>{eq(st(P({married:true}),'A-GD'),'no');eq(st(P({married:true,stream:'pcb',dob:'2005-01-01'}),'R-NA'),'check');});
/* clerk */
t('clerk needs maths or accounts',()=>{eq(st(P({stream:'arts'}),'A-CLK'),'check');eq(st(P({stream:'commerce'}),'A-CLK'),'yes');eq(st(P({min12:48}),'A-CLK'),'no');eq(st(P({agg12:59}),'A-CLK'),'no');});
/* technical */
t('technical needs PCM, diploma is check',()=>{eq(st(P({stream:'pcb'}),'A-TECH'),'no');eq(st(P({level:'diploma'}),'A-TECH'),'check');eq(st(P({min12:39}),'A-TECH'),'no');});
/* iaf english */
t('agniveervayu English 50',()=>{eq(st(P({eng12:49}),'V-OTH'),'no');eq(st(P({stream:'commerce'}),'V-SCI'),'no');eq(st(P({stream:'commerce'}),'V-OTH'),'yes');});
/* GD marks */
t('GD needs 45/33',()=>{eq(st(P({agg10:44}),'A-GD'),'no');eq(st(P({min10:32}),'A-GD'),'no');eq(st(P({agg10:44}),'A-TDN10'),'yes');});
t('missing marks give check',()=>{eq(st(P({agg10:null}),'A-GD'),'check');});
/* Agniveervayu Non-Combatant 01/2027 (brochure) and Musician (iafrecruitment.edcil.co.in) */
t('NC: men only, Class 10, height 152 for all regions, DOB 1 Jan 2005 - 1 Jul 2009',()=>{eq(st(P({}),'V-NC'),'yes');eq(st(P({height:151}),'V-NC'),'no');eq(st(P({region:'ne',height:152}),'V-NC'),'yes');
  eq(st(P({dob:'2004-12-31'}),'V-NC'),'no');eq(st(P({dob:'2005-01-01'}),'V-NC'),'yes');eq(st(W,'V-NC'),'no');eq(st(P({level:'8'}),'V-NC'),'no');});
t('Musician: age block unpublished so check; men need 162 cm',()=>{eq(st(P({}),'V-MUS'),'check');eq(st(P({height:161}),'V-MUS'),'no');});
t('Musician women: 152, NE 147',()=>{eq(st(Object.assign({},W,{region:'wp',height:152}),'V-MUS'),'check');eq(st(Object.assign({},W,{region:'wp',height:150}),'V-MUS'),'no');eq(st(Object.assign({},W,{region:'ne',height:147}),'V-MUS'),'check');});
t('Musician too old',()=>{eq(st(P({dob:'2003-01-01'}),'V-MUS'),'no');});
/* pension: 50% of basic + MSP after 20 years (officers) / 15 (PBOR) / 20 (NC(E)); family 30%, minimum 9,000 */
t('service pension',()=>{const R=JSON.parse(require('fs').readFileSync(require('path').join(__dirname,'../site/data/ranks.json'))).pension;
  eq(S.pension(121200,15500,20,'officer',R),{ok:true,amount:68350});eq(S.pension(121200,15500,19,'officer',R).ok,false);
  eq(S.pension(35400,5200,15,'pbor',R),{ok:true,amount:20300});eq(S.pension(35400,5200,15,'nce',R).ok,false);
  eq(S.familyPension(21700,5200,R),9000);eq(S.familyPension(121200,15500,R),41010);});
/* career: annual 3% increments; on promotion, one increment then the first cell at or above it in the new level */
t('officer time-scale career',()=>{const C=S.career({steps:[[0,"10","Lieutenant"],[2,"10B","Captain"],[6,"11","Major"],[13,"12A","Lieutenant Colonel"]],end:16});
  eq([0,1,2,5,6,12,13].map(y=>C[y].basic),[56100,57800,61300,67000,69400,82800,121200]);eq(C[13].rank,"Lieutenant Colonel");eq(C[2].cell,1);eq(C.length,17);});
t('soldier career with promotion to Naik at 8',()=>{const C=S.career({steps:[[0,"3","Sepoy"],[8,"4","Naik"]],end:9});eq(C[7].basic,26800);eq([C[8].basic,C[8].lv,C[8].cell],[27900,"4",4]);});
/* PFT */
t('army men run marks',()=>{eq([330,331,345,346,360,361,375,376].map(S.runMarks.bind(null,'army_m',SOL)),[60,48,48,36,36,24,24,0]);});
t('army men pull-up marks',()=>{eq([12,10,9,8,7,6,5].map(S.pullMarks.bind(null,'army_m',SOL)),[40,40,33,27,21,16,0]);});
t('army women run and pull-ups',()=>{eq([450,451,480,481].map(S.runMarks.bind(null,'army_f',SOL)),[60,48,48,0]);eq([5,1,0].map(S.pullMarks.bind(null,'army_f',SOL)),[40,16,0]);});
/* Agnipath money */
t('corpus and seva nidhi',()=>{const m=S.agnipath(SOL);eq(m.corpusOwn,502200);eq(m.sevaNidhi,1004400);eq(m.inHand4,28000);});
/* pay */
t('pay matrix cells',()=>{eq(S.cell('10',1),56100);eq(S.cell('10',40),177500);eq(S.cell('3',2),22400);eq(S.cell('8',2),49000);eq(S.cell('12A',1),121200);eq(S.cell('5',2),30100);});
t('monthly basic+MSP+DA',()=>{eq(S.monthly(56100,15500,0.63),116708);eq(S.monthly(21700,5200,0.63),43847);});
/* Recheck against joinindianarmy.nic.in eligibility pages (Agniveer and regular cadre), read 15 Dec 2026 */
const EE=id=>SOL.entries.find(e=>e.id===id);
t('JIA: Tradesmen 10th needs 33% in each subject, not just five basic',()=>{if(!/33% in each subject/.test(EE('A-TDN10').edu))throw new Error(EE('A-TDN10').edu);});
t('JIA: WMP 45% aggregate and 33% in each subject',()=>{if(!/45% aggregate and at least 33% in each subject/.test(EE('A-WMP').edu))throw new Error(EE('A-WMP').edu);});
t('JIA: Technical lists the two-year vocational route',()=>{if(!/vocational/.test(EE('A-TECH').edu))throw new Error(EE('A-TECH').edu);});
t('JIA: Clerk is also called Office Assistant',()=>{if(!/Office Assistant/.test(EE('A-CLK').name))throw new Error(EE('A-CLK').name);});
t('JIA: Tradesmen chest is 1 cm and weight 2 kg below the regional standard',()=>{if(!/76 cm/.test(EE('A-TDN10').phys||'')||!/2 kg/.test(EE('A-TDN8').phys||''))throw new Error('phys missing');});
t('JIA: Guards, CMP 173 cm and Medium Artillery 170 cm on GD',()=>{const f=EE('A-GD').phys||'';if(!/173/.test(f)||!/170/.test(f))throw new Error(f);});
t('JIA: every Army entry states its physical standard',()=>{const miss=SOL.entries.filter(e=>e.svc==='army'&&!e.phys).map(e=>e.id);eq(miss,[]);});
t('JIA: bonus table has ITI/diploma rows for Technical and NIELIT for Office Assistant',()=>{const L=SOL.army_bonus.map(r=>r[0]+'='+r[1]).join('|');['Class 12 + diploma=50','Class 10 + two-year ITI=20','NIELIT'].forEach(k=>{if(!L.includes(k))throw new Error('missing '+k);});});
t('JIA: regular cadre, 2 cm short mentions sons of serving soldiers',()=>{const w=why(P({level:'12',stream:'pcb',height:168,region:'wp',dob:'2004-01-01'}),'R-NA');if(!/sons of serving soldiers/.test(w))throw new Error(w);});
t('JIA: Agniveer, 2 cm short does not offer the SOS relaxation',()=>{const w=why(P({height:168}),'A-GD');if(/sons of serving soldiers/.test(w))throw new Error(w);});
/* Navy SSR (Medical): official advert Advt_SSR_Med_02_2025 (sailornavy.cdac.in): unmarried men only, regular sailor (20-year engagement), not Agnipath */
t('N-MED is a regular, men-only, unmarried entry',()=>{const e=SOL.entries.find(x=>x.id==='N-MED');eq([e.scheme,e.sex,!!e.unmarried],['regular','M',true]);});
t('N-MED: women are not eligible',()=>{eq(st(P({sex:'F',stream:'pcb'}),'N-MED'),'no');});
t('N-MED: married men are not eligible',()=>{eq(st(P({married:true,stream:'pcb'}),'N-MED'),'no');});
console.log(`${pass}/${pass+fail} soldier tests passed`);process.exit(fail?1:0);
