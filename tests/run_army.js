const fs=require('fs'),path=require('path');
const E=require('../site/js/engine.js');
const army=JSON.parse(fs.readFileSync(path.join(__dirname,'../site/data/army.json')));
const T=JSON.parse(fs.readFileSync(path.join(__dirname,'army_cases.json')));
let fail=0;
for(const t of T.cases){
  const got={};E.evaluateArmy(army,t.p).forEach(r=>{if(r.status!=='no')got[r.id]=r.status;});
  const exp={};T.ids.forEach(i=>{if(t.expect[i])exp[i]=t.expect[i];});
  const a=JSON.stringify(Object.keys(exp).sort().map(k=>k+':'+exp[k])),b=JSON.stringify(Object.keys(got).sort().map(k=>k+':'+got[k]));
  if(a!==b){fail++;console.log('FAIL #'+t.n,'\n  expected',a,'\n  got     ',b);}
}
console.log(`${T.cases.length-fail}/${T.cases.length} army cases passed`);process.exit(fail?1:0);
