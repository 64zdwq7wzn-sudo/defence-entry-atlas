/* Defence Entry Atlas: Agniveer and other-rank entries, PFT marks, Agnipath money, pay matrix.
   All limits come from site/data/soldiers.json; nothing is hard-coded here except the 7th CPC
   cell rule (each cell = previous x 1.03, rounded to the nearest 100) and the entry cells. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.OENsoldier=factory();})(this,function(){
"use strict";
const AS_OF="2027-01-01";
const LV={"8":1,"10":2,"12":3,"diploma":2.5,"grad":4};
const has10=p=>LV[p.level]>=2, has12=p=>LV[p.level]>=3;
const ageOn=(dob,on)=>{const a=new Date(dob+"T00:00:00Z"),b=new Date(on+"T00:00:00Z");let y=b.getUTCFullYear()-a.getUTCFullYear();const m=b.getUTCMonth()-a.getUTCMonth(),d=b.getUTCDate()-a.getUTCDate();if(m<0||(m===0&&d<0))y--;const last=new Date(Date.UTC(a.getUTCFullYear()+y,a.getUTCMonth(),a.getUTCDate()));return y+(b-last)/(365.25*864e5);};
const fmt=d=>{const[y,m,dd]=d.split("-");return +dd+" "+["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+m-1]+" "+y;};
const half=n=>String(n).replace(".5","½");
const num=v=>v===null||v===undefined||v===""||isNaN(+v)?null:+v;

function heightReq(e,p,SOL){
  if(e.hfix&&e.hfix[p.sex]!=null)return e.hfix[p.sex];
  if(e.hcol)return SOL.army_heights[e.hcol][p.region];
  if(e.navy)return SOL.navy_heights[p.region];
  if(e.iaf)return SOL.iaf_heights[p.region];
  return undefined;}

function eduCheck(e,p){
  const r=e.rule,out=[];const add=(ok,t)=>out.push({ok,t});
  const L=p.level;
  if(r.min===8){if(LV[L]>=1)add("yes","Class 8 or higher passed");else add("no","Needs Class 8");return out;}
  if(r.min==="diploma"){if(L==="diploma")add("check","Diploma: the stream must be on the notice's list");else add("no","Needs Class 10 plus a three-year engineering diploma");}
  else if(r.min==="pharma"){if(L==="diploma"||L==="grad")add("check","Needs a D Pharma (55%) or B Pharma (50%) and pharmacy council registration");else add("no","Needs a D Pharma or B Pharma");return out;}
  else if(r.min==="grad"){if(L==="grad")add("check","Graduation must be in a subject the notice lists");else add("no","Needs a graduate degree");return out;}
  else if(r.min==="catering"){if(has12(p))add("check","Also needs a one-year (or longer) diploma in cookery or hotel management");else add("no","Needs Class 12 and a catering diploma");return out;}
  else if(r.min===10){if(!has10(p)){add("no","Needs Class 10");return out;}}
  else if(r.min===12){
    if(L==="diploma"&&(r.pcm||r.pm)){add("check","Eligible through a diploma if its stream is listed in the notice");return out;}
    if(!has12(p)){add("no","Needs Class 12");return out;}
    const s=p.stream;
    if(r.pcm&&!(s==="pcm"||s==="pcmb")){add("no","Needs Physics, Chemistry and Maths in Class 12");return out;}
    if(r.pm&&!(s==="pcm"||s==="pcmb")){add("no","Needs Maths and Physics in Class 12");return out;}
    if(r.pcb&&!(s==="pcb"||s==="pcmb")){add("no","Needs Physics, Chemistry and Biology in Class 12");return out;}
  }
  const chk=(val,min,label)=>{const v=num(val);if(v===null)add("check","Enter your "+label+" (needs "+min+"%)");else if(v<min)add("no",label[0].toUpperCase()+label.slice(1)+" "+v+"% is below "+min+"%");else add("yes",label[0].toUpperCase()+label.slice(1)+" "+v+"% (needs "+min+"%)");};
  if(r.agg10)chk(p.agg10,r.agg10,"Class 10 aggregate");
  if(r.min10)chk(p.min10,r.min10,"lowest Class 10 subject");
  if(r.agg12)chk(p.agg12,r.agg12,"Class 12 aggregate");
  if(r.min12)chk(p.min12,r.min12,"lowest Class 12 subject");
  if(r.eng12)chk(p.eng12,r.eng12,"Class 12 English");
  if(r.maths_or_accts){const s=p.stream;if(s==="pcm"||s==="pcmb"||s==="commerce")add("yes","Maths or Accounts in Class 12");else add("check","Needs 50% in Maths, Accounts or Book Keeping in Class 12");}
  if(!out.length)add("yes",r.min===10?"Class 10 passed":"Education meets the minimum");
  return out;}

const MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const shY=(iso,n)=>(+iso.slice(0,4)+n)+iso.slice(4);
// The intake a person can still aim for on `today`: the notified one while it is open or ahead,
// otherwise the same intake a year on (dates and birth-date window moved by a year), soonest first.
function nextIntake(keys,SOL,today){let best=null;
  keys.forEach(k=>{const I=SOL.intakes[k];if(!I||!I.dob_from)return;let n=0;
    if(today&&I.close){while(shY(I.close,n)<today&&n<6)n++;}
    const c={I,n,open:I.open?shY(I.open,n):null,close:I.close?shY(I.close,n):null,dob_from:shY(I.dob_from,n),dob_to:shY(I.dob_to,n)};
    if(!best||(c.open||c.close)<(best.open||best.close))best=c;});
  return best;}
function evaluate(p,SOL,asOf,today){
  asOf=asOf||AS_OF;
  return SOL.entries.map(e=>{
    const R=[];const add=(ok,t)=>R.push({ok,t});
    if(e.sex==="M"&&p.sex!=="M")add("no","Open to men only");
    else if(e.sex==="F"&&p.sex!=="F")add("no","Open to women only");
    if(e.scheme==="agnipath"&&p.married)add("no","Agniveers must be unmarried and stay unmarried for the engagement");
    else if(e.unmarried&&p.married)add("no","Open to unmarried candidates only");
    const X=nextIntake(today&&e.intakes?e.intakes:(e.intake?[e.intake]:(e.intakes||[]).slice(0,1)),SOL,today),I=X&&X.I;
    if(X&&X.n>0){const when=X.open?MO[+X.open.slice(5,7)-1]+" "+X.open.slice(0,4):"",born="born "+fmt(X.dob_from)+" to "+fmt(X.dob_to);
      if(p.dob<X.dob_from)add("no","Too old for the next intake (expected "+when+": "+born+")");
      else if(p.dob>X.dob_to)add("later","Too young for the next intake (expected "+when+": "+born+"); a later one may fit");
      else add("check","Next intake not notified yet (expected "+when+"). If it keeps the last age rule, it takes those "+born);
    }else if(I){
      if(p.dob<I.dob_from)add("no","Born before "+fmt(I.dob_from)+" ("+I.name+")");
      else if(p.dob>I.dob_to)add("later","Born after "+fmt(I.dob_to)+" ("+I.name+"); a later intake may fit");
      else add("yes","Born between "+fmt(I.dob_from)+" and "+fmt(I.dob_to));
    }else if(e.agemin){
      const a=ageOn(p.dob,asOf);
      if(a>e.agemax)add("no","Already older than "+e.agemax+"; the limit is "+half(e.agemin)+"–"+e.agemax+" on the day of enrolment");
      else if(a<e.agemin-1.5)add("later","Too young for the next intakes (needs "+half(e.agemin)+" at enrolment)");
      else add("check","Age "+half(e.agemin)+"–"+e.agemax+" on the day of enrolment; the exact birth-date block is in each INET notice");
    }else if(e.agerange){
      const a=ageOn(p.dob,asOf),[lo,hi]=e.agerange;
      if(a<lo-1)add("later","Too young for now: the limit is "+half(lo)+"–"+hi);
      else if(a>hi+1)add("no","Too old: the limit is "+half(lo)+"–"+hi);
      else add("check","Age limit "+half(lo)+"–"+hi+", counted on the date set in the notice");
    }
    eduCheck(e,p).forEach(x=>R.push(x));
    const req=heightReq(e,p,SOL);
    if(req!==undefined){
      const h=num(p.height);
      if(h===null)add("check","Enter your height");
      else if(req===null)add("check","Height rule for your region is not a single figure in the notice");
      else if(h>=req)add("yes","Height "+h+" cm meets the "+req+" cm minimum");
      else if(req-h<=2&&e.svc==="army")add("check","Height "+h+" cm is "+(req-h)+" cm short of "+req+" cm; outstanding sportspersons get 2 cm relaxation"+(e.scheme==="regular"?", as do sons of serving soldiers or ex-servicemen":""));
      else add("no","Height "+h+" cm is below the "+req+" cm minimum");
    }
    const status=R.some(x=>x.ok==="no")?"no":R.some(x=>x.ok==="later")?"later":R.some(x=>x.ok==="check")?"check":"yes";
    return {id:e.id,status,reasons:R};});}

function runMarks(key,SOL,sec){const P=SOL.pft[key];for(const[lim,m]of P.run)if(sec<=lim)return m;return 0;}
function pullMarks(key,SOL,n){const P=SOL.pft[key];if(!P.pull)return n>=(P.pullmin||0)?1:0;for(const[c,m]of P.pull)if(n>=c)return m;return 0;}

function agnipath(SOL){const A=SOL.agnipath;const own=A.package.reduce((s,r)=>s+r[2]*12,0);return {corpusOwn:own,sevaNidhi:own*2,inHand4:A.package[3][1],rows:A.package};}

const START={"3":21700,"4":25500,"5":29200,"5A":33300,"6":35400,"7":44900,"8":47600,"9":53100,"10":56100,"10B":61300,"11":69400,"12A":121200,"13":130600,"13A":139600,"14":144200,"15":182200,"16":205400,"17":225000,"18":250000};
function cell(level,n){let v=START[level];for(let i=1;i<n;i++)v=Math.round(v*1.03/100)*100;return v;}
const r100=v=>Math.round(v/100)*100;
function career(path){const out=[];let lv=null,cell=0,basic=0,rank="";const at={};path.steps.forEach(st=>at[st[0]]=st);
  for(let y=0;y<=path.end;y++){const st=at[y];
    if(y===0){lv=st[1];rank=st[2];cell=1;basic=START[lv];}
    else if(st){const notional=r100(basic*1.03);lv=st[1];rank=st[2];cell=1;while(cell<60&&cell_(lv,cell)<notional)cell++;basic=cell_(lv,cell);}
    else{cell++;basic=cell_(lv,cell);}
    out.push({year:y,lv,cell,basic,rank});}
  return out;}
const CC={};function cell_(lv,n){const k=lv+"|"+n;if(CC[k]==null)CC[k]=cell(lv,n);return CC[k];}
function monthly(basic,msp,da){return Math.round((basic+msp)*(1+da));}
function pension(basic,msp,years,kind,P){const min=kind==="officer"?P.min_officer:kind==="nce"?P.min_nce:P.min_pbor;return years>=min?{ok:true,amount:Math.round((basic+msp)*P.rate)}:{ok:false,min:min};}
function familyPension(basic,msp,P){return Math.max(P.family_min,Math.round((basic+msp)*P.family_rate));}

return {evaluate,ageOn,runMarks,pullMarks,agnipath,cell,monthly,pension,familyPension,career,START,AS_OF};
});
