const fs=require('fs'),path=require('path');
const E=require('../site/js/engine.js');
const rules=JSON.parse(fs.readFileSync(path.join(__dirname,'../site/data/rules.json')));
const T=JSON.parse(fs.readFileSync(path.join(__dirname,'cases.json')));
let fail=0;
for(const t of T.cases){
  const exp=[].concat(...t.expect.map(x=>x==='@NDA'?T.NDA:[x])).sort();
  const got=E.evaluate(rules,t.p).flatMap(e=>e.results.filter(r=>r.eligible).map(r=>r.id)).sort();
  if(JSON.stringify(exp)!==JSON.stringify(got)){fail++;console.log('FAIL #'+t.n,JSON.stringify(t.p),'\n  expected',exp.join(','),'\n  got     ',got.join(','));}
}
console.log(`${T.cases.length-fail}/${T.cases.length} passed`);process.exit(fail?1:0);
