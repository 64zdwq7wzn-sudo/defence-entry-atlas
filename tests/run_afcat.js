// AFCAT 01/2027 checks, worked out by hand from the AFCAT 02/2026 rules (para 5) shifted to the Jan 2028 course.
const fs=require('fs'),path=require('path');
const E=require('../site/js/engine.js');
const AFC=JSON.parse(fs.readFileSync(path.join(__dirname,'../site/data/afcat.json')));
let pass=0,fail=0;
const base={dob:'2005-03-01',sex:'male',marital:'unmarried',edu:'degree',stream12:'pcm',degree:'other',cpl:false};
function st(o){const p=Object.assign({},base,o);const r={};E.evaluateAfcat(AFC,p).forEach(x=>r[x.id]=x.status);return [r['AFCAT-F'],r['AFCAT-GT'],r['AFCAT-GN']].join(',');}
function t(n,o,exp){const g=st(o);if(g===exp)pass++;else{fail++;console.log('FAIL',n,'expected',exp,'got',g);}}
t('BA/BSc with PCM',{},'yes,no,yes');
t('no Maths/Physics at 12',{stream12:'other'},'no,no,yes');
t('PM at 12 counts',{stream12:'pm'},'yes,no,yes');
t('BE with PCM: tech needs discipline check',{degree:'engineering'},'yes,check,yes');
t('BE without PM at 12',{degree:'engineering',stream12:'other'},'no,no,yes');
t('BSc physics: MSc electronics route is a check',{degree:'bsc_physics'},'yes,check,yes');
t('final year allowed',{edu:'degree_final'},'yes,no,yes');
t('only Class 12',{edu:'12_pass'},'no,no,no');
t('born 1 Jan 2004: too old to fly',{dob:'2004-01-01'},'no,no,yes');
t('born 2 Jan 2004: can fly',{dob:'2004-01-02'},'yes,no,yes');
t('CPL holders to 26',{dob:'2003-01-01',cpl:true},'yes,no,yes');
t('born 1 Jan 2002: too old for ground duty',{dob:'2002-01-01'},'no,no,no');
t('born 2 Jan 2008: too young',{dob:'2008-01-02'},'later,no,later');
t('women eligible',{sex:'female'},'yes,no,yes');
t('married',{marital:'married',dob:'2002-06-01'},'no,no,no');
console.log(`${pass}/${pass+fail} afcat tests passed`);process.exit(fail?1:0);
