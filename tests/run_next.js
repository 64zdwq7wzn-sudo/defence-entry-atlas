// Verdicts after a course's window has closed: check the person against the NEXT course,
// whose birth-date window moves on (6 months for twice-yearly courses), never the closed one.
const E=require('../site/js/engine.js'),S=require('../site/js/soldier.js');
const fs=require('fs'),path=require('path');
const J=f=>JSON.parse(fs.readFileSync(path.join(__dirname,'../site/data/'+f)));
const ARMY=J('army.json'),AFC=J('afcat.json'),SOL=J('soldiers.json');
let pass=0,fail=0;const t=(n,f)=>{try{f();pass++;}catch(e){fail++;console.log('FAIL',n,'\n  ',e.message);}};
const eq=(a,b,m)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw new Error((m||'')+' expected '+JSON.stringify(b)+' got '+JSON.stringify(a));};
const course=id=>E.armyCourses(ARMY).find(c=>c.id===id), afc=id=>E.afcatCourses(AFC).find(c=>c.id===id);
const grad={sex:'male',marital:'unmarried',edu:'degree',stream12:'pcm',degree:'engineering',eng_branch:'computer',cpl:false,ncc_c:'none'};
t('projectCourse moves birth dates and the JEE year',()=>{const p=E.projectCourse(course('TES'),6,{jeeYear:2027});eq([p.dob_from,p.dob_to,p.edu.jee],['2008-07-01','2011-07-01','JEE Main 2027']);});
t('projectCourse moves proof-of-degree date',()=>{eq(E.projectCourse(course('SSCT-M'),6).edu.proof_by,'2027-10-01');});
t('SSC Tech men: born 1 May 2000 is too old for the next course',()=>{const r=E.checkNext(course('SSCT-M'),Object.assign({},grad,{dob:'2000-05-01'}),6);eq(r.status,'no');});
t('AFCAT Flying: born 1 Mar 2004 is too old for 02/2027',()=>{const r=E.checkNext(afc('AFCAT-F'),Object.assign({},grad,{dob:'2004-03-01'}),6);eq(r.status,'no');});
t('eligible for the next course is "check", saying it is not notified',()=>{const r=E.checkNext(afc('AFCAT-F'),Object.assign({},grad,{dob:'2005-03-01'}),6);eq(r.status,'check');if(!/not notified/i.test(r.checks[0]))throw new Error(r.checks[0]);});
t('TES: a Class 12 student now is a candidate for the next course, not "no"',()=>{const r=E.checkNext(course('TES'),{dob:'2009-05-01',sex:'male',marital:'unmarried',edu:'12_appearing',stream12:'pcm',pcm_pct:80,jee:null},6,{jeeYear:2027});eq(r.status,'check');if(!r.checks.some(c=>/result/i.test(c)))throw new Error(r.checks.join('|'));if(!r.checks.some(c=>/JEE Main 2027/.test(c)))throw new Error(r.checks.join('|'));});
t('too young for the next course is "later"',()=>{const r=E.checkNext(course('TES'),{dob:'2012-01-01',sex:'male',marital:'unmarried',edu:'12_pass',stream12:'pcm',pcm_pct:80,jee:true},6,{jeeYear:2027});eq(r.status,'later');});
// soldier engine: intake closed on `today` -> project to next intake, never "yes"
const base={dob:'2006-05-10',sex:'M',level:'12',stream:'pcm',agg10:60,min10:40,agg12:72,min12:55,eng12:65,height:171,region:'wp',married:false};
const P=o=>Object.assign({},base,o);
const st=(p,id,today)=>S.evaluate(p,SOL,undefined,today).find(x=>x.id===id);
t('born May 2006: fits the closed RY2027 intake but is too old for the next one',()=>{eq(st(base,'A-GD','2026-12-15').status,'no');});
t('Agniveer GD during the intake is "yes"',()=>{eq(st(base,'A-GD','2026-03-01').status,'yes');});
t('Agniveer GD after the intake closed is "check" with the next intake named',()=>{const r=st(P({dob:'2007-05-10'}),'A-GD','2026-12-15');eq(r.status,'check');if(!r.reasons.some(x=>/not notified/i.test(x.t)))throw new Error(JSON.stringify(r.reasons));});
t('Agniveer GD: born 1 Sep 2010 is "later", not "no"',()=>{eq(st(P({dob:'2010-09-01'}),'A-GD','2026-12-15').status,'later');});
t('Agniveer GD: born 1 Sep 2009 fits the next intake (check), not "no"',()=>{eq(st(P({dob:'2009-09-01'}),'A-GD','2026-12-15').status,'check');});
t('Agniveervayu uses the sooner of its two intakes (Jan 2027 window)',()=>{const r=st(P({level:'12',stream:'pcm'}),'V-SCI','2026-12-15');if(!r.reasons.some(x=>/Jan 2027/.test(x.t)))throw new Error(JSON.stringify(r.reasons));});
t('regular cadre: too young is "later"',()=>{eq(st(P({dob:'2011-01-01',stream:'pcb'}),'R-NA','2026-12-15').status,'later');});
console.log(`${pass}/${pass+fail} next-course tests passed`);process.exit(fail?1:0);
