/* ---- Agniveer & soldiers, Ranks & pay (runs inside the app closure; uses h, $, $$, s, hover, rstamp, means, fmt, nf, esc) ---- */
const SE=window.OENsoldier;
const SVC={army:"Army",navy:"Navy",iaf:"Air Force"};
const SVCC={army:"var(--c-tgc)",navy:"var(--c-ssc)",iaf:"var(--c-cds)"};
const rs=n=>"₹"+Math.round(n).toLocaleString("en-IN");
const lakh=n=>"₹"+(n/1e5).toLocaleString("en-IN",{maximumFractionDigits:2})+" lakh";
const mmss=t=>Math.floor(t/60)+":"+String(t%60).padStart(2,"0");
let sTab="overview",eSvc="all",pftSex="m",runT=340,pulls=8;
const SPDEF={dob:"",sex:"M",level:"12",stream:"pcm",agg10:"",min10:"",agg12:"",min12:"",eng12:"",height:"",region:"wp",married:false};
let SP=Object.assign({},SPDEF);
try{const v=JSON.parse(localStorage.getItem("oen-sol")||"null");if(v)SP=Object.assign(SP,v);}catch(e){}
let phSolT=0,phSolK="";
function phSol(){clearTimeout(phSolT);phSolT=setTimeout(()=>{if(!SP.dob)return;const c={yes:0,check:0,later:0,no:0};SE.evaluate(SP,SOL,TODAY>"2027-01-01"?TODAY:"2027-01-01",TODAY).forEach(r=>c[r.status]++);const k=JSON.stringify(c);if(k!==phSolK){phSolK=k;phEv("soldier_checked",c);}},3000);}
const saveSP=()=>{try{localStorage.setItem("oen-sol",JSON.stringify(SP));}catch(e){}phSol();};
function segB(id,get,set,re){$$("#"+id+" button").forEach(b=>{b.setAttribute("aria-pressed",String(b.dataset.v===get()));b.onclick=()=>{set(b.dataset.v);re();};});}
const ENT=id=>SOL.entries.find(e=>e.id===id);

$$("#stabs .ntab").forEach(b=>b.addEventListener("click",()=>{sTab=b.dataset.s;renderSoldiers();}));
function renderSoldiers(){$$("#stabs .ntab").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.s===sTab)));$$("#spanels [data-sp]").forEach(p=>p.hidden=p.dataset.sp!==sTab);
  renderIntakes();
  if(sTab==="overview")solOverview();
  if(sTab==="check"){solForm();solResults();}
  if(sTab==="entries")solEntries();
  if(sTab==="pft")solPft();
  if(sTab==="money")solMoney();
}

function intakeState(I){if(!I.open)return {t:"Dates not published",cls:""};
  if(TODAY>=I.open&&TODAY<=I.close)return {t:"Open until "+fmt(I.close),cls:"live"};
  if(TODAY<I.open)return {t:"Opens "+fmt(I.open),cls:""};
  return {t:"Closed "+fmt(I.close),cls:""};}
function renderIntakes(){const box=$("#intakes");box.innerHTML="";
  [["army_ry2027","army"],["navy_inet2026","navy"],["iaf_022027","iaf"]].forEach(([k,sv])=>{const I=SOL.intakes[k],st=intakeState(I);
    box.append(h("div",{class:"intake",style:"--sc:"+SVCC[sv]},h("span",{class:"svc"},SVC[sv]),h("b",null,I.name+(I.flag?" "+I.flag:"")),
      h("span",{class:"win"+(st.cls?" live":"")},st.t),h("span",{class:"m"},"Window "+fmt(I.open)+" – "+fmt(I.close)+(I.exam?". "+I.exam:""))));});
  const shut=[["army_ry2027"],["navy_inet2026"],["iaf_022027"]].every(([k])=>SOL.intakes[k].close<TODAY);
  box.append(h("p",{class:"note",style:"grid-column:1/-1;margin:4px 0 0"},(shut?"All three of these windows have closed. ":"")+"New notices appear on joinindianarmy.nic.in, joinindiannavy.gov.in and agnipathvayu.cdac.in. * Navy dates are from news reports of the notice."));}

/* ---------- overview: jawan to JCO ---------- */
const LADDER={army:{title:"Army",rows:[["3","Sepoy","Soldier",["A-GD","A-TECH","A-CLK","A-TDN10","A-TDN8","A-WMP","R-NA","R-PHA"]],["4","Lance Naik / Naik","NCO",[]],["5","Havildar","NCO",["R-SAC","R-HED"]],["6","Naib Subedar","JCO",["R-RT","R-CAT"]],["7","Subedar","JCO",[]],["8","Subedar Major","JCO",[]]]},
  navy:{title:"Navy",rows:[["3","Seaman","Sailor",["N-SSR","N-MR","N-APP","N-MED"]],["4","Leading Seaman","Sailor",[]],["5","Petty Officer","Sailor",[]],["6","Chief Petty Officer","Senior sailor",[]],["7","Master Chief Petty Officer II","Senior sailor",[]],["8","Master Chief Petty Officer I","Senior sailor",[]]]},
  iaf:{title:"Air Force",rows:[["3","Aircraftsman / Leading Aircraftsman","Airman",["V-SCI","V-OTH","V-MUS","V-NC"]],["4","Corporal","Airman",[]],["5","Sergeant","Airman",[]],["6","Junior Warrant Officer","Warrant officer",[]],["7","Warrant Officer","Warrant officer",[]],["8","Master Warrant Officer","Warrant officer",[]]]}};
function solOverview(){const b=$("#solOverview");if(b.dataset.done)return;b.dataset.done=1;
  b.append(h("div",{class:"sec-h"},h("div",null,h("h3",null,"From jawan to JCO: where you can join"),h("p",null,"Soldiers, sailors and airmen now join as Agniveers for four years; up to a quarter of each batch then moves into the regular cadre. NCO and JCO ranks (or their Navy and Air Force equals) are reached by promotion, except for the few direct entries marked below. Tap an entry for its rules."))),
    h("div",{class:"ladders"},Object.entries(LADDER).map(([sv,L])=>h("div",{class:"lad",style:"--sc:"+SVCC[sv]},h("h4",null,L.title),
      h("ol",null,L.rows.slice().reverse().map(([lv,rank,grp,ids])=>h("li",{class:ids.length?"entry":""},h("span",{class:"lvl"},"L"+lv),h("span",{class:"rk"},h("b",null,rank),h("small",null,grp)),
        ids.length?h("span",{class:"ins"},ids.map(id=>{const e=ENT(id);return h("button",{type:"button",class:"echip"+(e.scheme==="agnipath"?" agv":""),onclick:()=>{sTab="entries";eSvc=e.svc;renderSoldiers();const c=$("#solEntries [data-id='"+id+"']");if(c){c.scrollIntoView({behavior:SMOOTH(),block:"center"});c.classList.add("flash");setTimeout(()=>c.classList.remove("flash"),1600);}}},e.short.replace(/^(Army|IAF) /,""));})):h("span",{class:"ins none"},"By promotion"))))))),
    h("div",{class:"legend",style:"margin-top:14px"},h("span",null,h("i",{style:"background:var(--ink)"}),"Agniveer entry (4 years, then up to 25% kept)"),h("span",null,h("i",{style:"background:#fff;border:1.5px solid var(--ink)"}),"Direct entry into the regular cadre")),
    h("p",{class:"note"},"Army: the Agniveer rally notification says soldiers join the regular cadre only through Agnipath, except the technical cadres of the Medical Branch (Nursing Assistant, Pharma). Havildar Education and Surveyor Automated Cartographer, and JCO Religious Teacher and Catering, are still direct entries. Ranks and pay levels: Pay Rules 2017; promotion timings are on the Ranks & pay tab."));}

/* ---------- checker ---------- */
function fld(lbl,ctl,hint){return h("label",{class:"sf"},h("span",null,lbl),ctl,hint?h("small",null,hint):null);}
function sel(key,opts){const e=h("select",{"data-k":key},opts.map(o=>h("option",{value:o[0],selected:String(SP[key])===String(o[0])||null},o[1])));e.addEventListener("change",()=>{SP[key]=e.value;saveSP();solForm();solResults();});return e;}
function numIn(key,ph,min,max){const e=h("input",{type:"number",inputmode:"decimal","data-k":key,min:min,max:max,step:"any",placeholder:ph,value:SP[key]});
  e.addEventListener("input",()=>{SP[key]=e.value;saveSP();solResults();});return e;}
function solForm(){const f=$("#solForm");const keep=document.activeElement&&document.activeElement.dataset?document.activeElement.dataset.k:null;f.innerHTML="";
  const dob=h("input",{type:"date","data-k":"dob",value:SP.dob,min:"1985-01-01",max:"2014-12-31"});dob.addEventListener("change",()=>{SP.dob=dob.value;saveSP();solResults();});
  const sx=h("div",{class:"seg",role:"group","aria-label":"Sex"},[["M","Man"],["F","Woman"]].map(([v,t])=>h("button",{type:"button","aria-pressed":String(SP.sex===v),onclick:()=>{SP.sex=v;saveSP();solForm();solResults();}},t)));
  const mar=h("div",{class:"seg",role:"group","aria-label":"Marital status"},[[false,"Unmarried"],[true,"Married"]].map(([v,t])=>h("button",{type:"button","aria-pressed":String(SP.married===v),onclick:()=>{SP.married=v;saveSP();solForm();solResults();}},t)));
  const L=SP.level;
  f.append(h("div",{class:"sfrow"},fld("Date of birth",dob),fld("Height (cm)",numIn("height","e.g. 170",120,220))),
    h("div",{class:"sfrow segs"},h("div",{class:"sf"},h("span",null,"You are"),sx),h("div",{class:"sf"},h("span",null,"Marital status"),mar)),
    fld("Where you are from",sel("region",SOL.regions.map(r=>[r.k,r.label])),"Height minimums depend on region"),
    fld("Highest education passed",sel("level",[["8","Class 8"],["10","Class 10"],["12","Class 12"],["diploma","Class 10 + diploma"],["grad","Graduate or more"]])));
  if(L==="12"||L==="grad")f.append(fld("Class 12 subjects",sel("stream",[["pcm","Physics, Chemistry, Maths"],["pcb","Physics, Chemistry, Biology"],["pcmb","Physics, Chemistry, Maths, Biology"],["commerce","Commerce (with Maths or Accounts)"],["arts","Arts / other"]])));
  if(L!=="8")f.append(h("div",{class:"sfrow"},fld("Class 10 aggregate %",numIn("agg10","%",0,100)),fld("Lowest Class 10 subject %",numIn("min10","%",0,100))));
  if(L==="12"||L==="grad")f.append(h("div",{class:"sfrow three"},fld("Class 12 total %",numIn("agg12","%",0,100)),fld("Lowest subject %",numIn("min12","%",0,100)),fld("English %",numIn("eng12","%",0,100))));
  f.append(h("button",{type:"button",class:"tblbtn",onclick:()=>{SP=Object.assign({},SPDEF);saveSP();solForm();solResults();}},"Clear answers"));
  if(keep){const k=f.querySelector("[data-k='"+keep+"']");if(k)k.focus();}}
function solResults(){const out=$("#solOut");out.innerHTML="";
  if(!SP.dob){out.append(h("div",{class:"solempty"},h("b",null,"Start with your date of birth."),h("p",null,"Every Agniveer intake is fixed by a birth-date window, so that decides most of the list. Add your marks and height to narrow it down; anything you leave blank is shown as 'confirm one thing'.")));return;}
  const R=SE.evaluate(SP,SOL,TODAY>"2027-01-01"?TODAY:"2027-01-01",TODAY),cnt={yes:0,check:0,later:0,no:0};R.forEach(r=>cnt[r.status]++);
  out.append(h("div",{class:"soltally"},h("span",{class:"big"},String(cnt.yes+cnt.check)),h("div",null,h("b",null,"of "+R.length+" entries are open to you"+(cnt.check?", "+cnt.check+" of them once you confirm a detail":"")),h("p",null,"Where an intake has closed, you are checked against the next one, which is not notified yet: its birth-date window is assumed to move on a year."+(cnt.later?" "+cnt.later+" more open up when you are older.":"")))));
  const groups=[["Agniveer: Army",r=>ENT(r.id).svc==="army"&&ENT(r.id).scheme==="agnipath"],["Agniveer: Navy",r=>ENT(r.id).svc==="navy"&&ENT(r.id).scheme==="agnipath"],["Agniveer: Air Force",r=>ENT(r.id).svc==="iaf"],["Army direct entries to the regular cadre: soldiers, NCOs and JCOs",r=>ENT(r.id).svc==="army"&&ENT(r.id).scheme==="regular"],["Navy regular sailor entry",r=>ENT(r.id).svc==="navy"&&ENT(r.id).scheme==="regular"]];
  const ord={yes:0,check:1,later:2,no:3};
  groups.forEach(([g,f])=>{const rows=R.filter(f).sort((a,b)=>ord[a.status]-ord[b.status]);
    out.append(h("h4",{class:"solg"},g),h("ul",{class:"sledger"},rows.map(r=>{const e=ENT(r.id),first=r.reasons.find(x=>x.ok==="no")||r.reasons.find(x=>x.ok==="check");
      return h("li",{class:"srow "+r.status},h("details",null,h("summary",null,rstamp(r.status),h("span",{class:"sn"},h("b",null,e.name),h("small",null,first?first.t:"Meets every rule checked")),h("span",{class:"more"},"Why")),
        h("ul",{class:"why"},r.reasons.map(x=>h("li",{class:x.ok},icon(x.ok),x.t))),e.extra?h("p",{class:"note",style:"margin:6px 0 0"},e.extra):null,e.phys?h("p",{class:"note",style:"margin:6px 0 0"},h("b",null,"Physical: "),e.phys):null));})));});
  out.append(h("p",{class:"note"},"Not checked: medical standards, chest expansion, weight, NCC and sports bonus marks, domicile rules for regimental vacancies, and the Navy's exact birth-date block (not yet in an official copy we could read)."));}

/* ---------- entries ---------- */
const PCOL=["var(--l1)","var(--l2)","var(--l3)","var(--s4)","var(--s5)"];
function examBar(x){const tot=x.parts.reduce((a,p)=>a+p[1],0);
  return h("div",{class:"exam"},h("div",{class:"ebar",role:"img","aria-label":x.parts.map(p=>p[0]+" "+p[1]).join(", ")},x.parts.map((p,i)=>{const seg=h("i",{style:"flex:"+p[1]+";background:"+PCOL[i%5]});hover(seg,"<b>"+esc(p[0])+"</b><br>"+p[1]+" of "+tot+" "+(x.unit||"questions"));return seg;})),
    h("div",{class:"elab"},x.parts.map((p,i)=>h("span",null,h("i",{style:"background:"+PCOL[i%5]}),p[0]+" "+p[1]))),
    h("small",null,x.q+" "+(x.unit||"questions")+(x.mins?" in "+x.mins+" minutes":"")));}
function heightFor(e){const r=SP.region;let v;
  if(e.hfix){if(e.sex==="M")return e.hfix.M+" cm (all regions)";const w=SOL.iaf_heights[r],lb=(SOL.regions.find(x=>x.k===r)||{}).army;return "men "+e.hfix.M+" cm; women "+(w==null?"see notice":w+" cm")+" ("+lb+")";}if(e.hcol)v=SOL.army_heights[e.hcol][r];else if(e.navy)v=SOL.navy_heights[r];else if(e.iaf)v=SOL.iaf_heights[r];
  const lbl=(SOL.regions.find(x=>x.k===r)||{}).army;return v==null?"See notice ("+lbl+")":v+" cm ("+lbl+")";}
function solEntries(){segB("eSvc",()=>eSvc,v=>eSvc=v,solEntries);const g=$("#solEntries");g.innerHTML="";
  SOL.entries.filter(e=>eSvc==="all"||e.svc===eSvc).forEach(e=>{const I=e.intake&&SOL.intakes[e.intake];
    const age=I&&I.dob_from?"Born "+fmt(I.dob_from)+" – "+fmt(I.dob_to):e.agemin?"Age "+String(e.agemin).replace(".5","½")+"–"+e.agemax:e.agerange?"Age "+String(e.agerange[0]).replace(".5","½")+"–"+e.agerange[1]:"";
    g.append(h("article",{class:"scard","data-id":e.id,style:"--sc:"+SVCC[e.svc]},h("div",{class:"top"},h("span",{class:"svc"},SVC[e.svc]),h("span",{class:"sch"},e.scheme==="agnipath"?"Agnipath, 4 years":"Regular cadre")),
      h("h4",null,e.name),h("p",null,e.edu),
      h("div",{class:"kv"},age?h("span",null,h("b",null,age)):null,h("span",null,"Height ",h("b",null,heightFor(e))),h("span",null,h("b",null,e.sex==="M"?"Men":e.sex==="F"?"Women":"Men and women"))),
      e.exam?examBar(e.exam):null,e.extra?h("p",{class:"note",style:"margin:10px 0 0"},e.extra):null,e.phys?h("p",{class:"note",style:"margin:8px 0 0"},h("b",null,"Physical: "),e.phys):null));});
  $("#entRegion").textContent=(SOL.regions.find(x=>x.k===SP.region)||{}).label||"";}

/* ---------- fitness ---------- */
function solPft(){const key=pftSex==="m"?"army_m":"army_f",P=SOL.pft[key];segB("pftSex",()=>pftSex,v=>{pftSex=v;runT=v==="m"?340:460;pulls=v==="m"?8:3;},solPft);
  const lo=pftSex==="m"?300:400,hi=pftSex==="m"?420:540;runT=Math.min(hi,Math.max(lo,runT));
  const rm=SE.runMarks(key,SOL,runT),pm=SE.pullMarks(key,SOL,pulls),box=$("#pftBox");box.innerHTML="";
  const rIn=h("input",{type:"range",min:lo,max:hi,step:1,value:runT,"aria-label":"1.6 km run time"}),pIn=h("input",{type:"range",min:0,max:pftSex==="m"?14:8,step:1,value:pulls,"aria-label":"Pull-ups"});
  rIn.addEventListener("input",()=>{runT=+rIn.value;solPft();setTimeout(()=>{const x=$("#pftBox input[type=range]");x&&x.focus();});});
  pIn.addEventListener("input",()=>{pulls=+pIn.value;solPft();setTimeout(()=>{const x=$$("#pftBox input[type=range]")[1];x&&x.focus();});});
  // run band strip
  const bands=[];let prev=lo;P.run.forEach(([lim,m])=>{bands.push([prev,lim,m]);prev=lim+1;});bands.push([prev,hi,0]);
  const strip=h("div",{class:"bands"},bands.map(([a,b,m])=>h("i",{class:m?"":"fail",style:"flex:"+Math.max(1,b-a+1)},h("span",null,m?m+" marks":"Fail"),h("small",null,m?"up to "+mmss(b):"over "+mmss(a-1)))));
  const mk=h("b",{class:"mk",style:"left:"+((runT-lo)/(hi-lo)*100)+"%"});strip.append(mk);
  const fail=rm===0||pm===0;
  box.append(h("div",{class:"pftgrid"},
    h("div",null,h("div",{class:"pq"},h("span",null,"1.6 km run"),h("b",null,mmss(runT))),rIn,strip,
      h("div",{class:"pq",style:"margin-top:26px"},h("span",null,"Pull-ups (beam)"),h("b",null,String(pulls))),pIn,
      h("div",{class:"pulls"},P.pull.slice().reverse().map(([c,m])=>h("i",{class:pulls>=c?"on":""},h("b",null,c+(c===P.pull[0][0]?"+":"")),h("small",null,m))))),
    h("div",{class:"pscore"+(fail?" fail":"")},h("span",null,"Physical test score"),h("b",{class:"bignum"},fail?"Fail":String(rm+pm)),h("small",null,fail?(rm===0?"The run is over "+mmss(P.run[P.run.length-1][0])+", which fails the test.":"Below "+P.pull[P.pull.length-1][0]+" pull-ups fails the test."):"Run "+rm+" of 60 + pull-ups "+pm+" of 40"),
      h("p",null,"Also qualify-only: "+P.ditch+" ditch and the zig-zag balance. These marks are added to the online exam score for the merit list."))));
  means("pftMeans",[pftSex==="m"?"For General Duty men, each 15 seconds saved on the run is worth 12 marks: 5:30 gets the full 60, 6:15 is the slowest pass.":"For women Military Police, 7:30 for the run gets the full 60 and 8:00 is the slowest pass.",
    pftSex==="m"?"Pull-ups are worth up to 40: six is the minimum, and each extra pull-up up to ten adds 5 to 7 marks.":"Pull-ups are worth up to 40: one is the minimum, five gets the full 40.",
    "Technical and Clerk/Store Keeper candidates only have to qualify: a pass in each event, no marks. The Army can change these timings before a rally, so check joinindianarmy.nic.in first."]);
  const t=$("#pftOther");t.innerHTML="";const N=SOL.pft.navy,V=SOL.pft.iaf;
  const row=(lbl,f)=>h("tr",null,h("td",{class:"l"},lbl),[N.m,N.f,V.m,V.f].map(x=>h("td",null,f(x))));
  t.append(h("table",null,h("thead",null,h("tr",null,h("th",{class:"l"},""),h("th",null,"Navy men"),h("th",null,"Navy women"),h("th",null,"Air Force men"),h("th",null,"Air Force women"))),
    h("tbody",null,row("1.6 km run",x=>x.run?mmss(x.run):"–"),row("Squats",x=>x.squats||"–"),row("Push-ups",x=>x.pushups||"–"),row("Sit-ups",x=>x.situps||"–"))));
  t.append(h("p",{class:"note"},"Navy and Air Force tests are pass or fail. Air Force: "+V.m.each+" for men; "+V.f.each+" for women."));
  const b=$("#bonus");b.innerHTML="";b.append(h("table",null,h("thead",null,h("tr",null,h("th",{class:"l"},"Bonus for (Army Agniveer)"),h("th",null,"Marks"))),h("tbody",null,SOL.army_bonus.map(r=>h("tr",null,h("td",{class:"l"},r[0]),h("td",null,"+"+r[1]))))),
    h("p",{class:"note"},"Only one bonus counts, the highest you qualify for: capped at 25 (50 for Technical with an ITI or diploma). Bonus is added only after you pass the written exam. Regular-cadre entries (Nursing Assistant, Sepoy Pharma) differ: NCC 'C' 15, 'C' plus Republic Day Parade 20, capped at 20; Havildar Education Priority-I degrees add 30. Source: Join Indian Army eligibility pages, read 15 Dec 2026, and the ARO Cuttack notification."));}

/* ---------- pay and after four years ---------- */
function solMoney(){const A=SOL.agnipath,m=SE.agnipath(SOL),box=$("#apay");box.innerHTML="";const max=A.package[3][0];
  box.append(h("div",{class:"yrs"},A.package.map((r,i)=>{const col=h("div",{class:"yr"},h("div",{class:"stack",style:"height:"+Math.round(r[0]/max*190)+"px"},h("i",{class:"hand",style:"flex:"+r[1]}),h("i",{class:"corp",style:"flex:"+r[2]})),h("b",null,"Year "+(i+1)),h("small",null,rs(r[0])));
    hover(col,"<b>Year "+(i+1)+"</b><br>Package "+rs(r[0])+" a month<br>In hand "+rs(r[1])+"<br>Into Seva Nidhi "+rs(r[2])+" (matched by the Government)");return col;})),
    h("div",{class:"legend",style:"margin-top:12px"},h("span",null,h("i",{style:"background:var(--l1)"}),"In hand"),h("span",null,h("i",{style:"background:var(--s4)"}),"Your 30% into the Seva Nidhi corpus")));
  $("#apayK").innerHTML="";$("#apayK").append(
    kfig(lakh(m.sevaNidhi),"Seva Nidhi after 4 years","Your "+lakh(m.corpusOwn)+" plus the same from the Government, tax-free, before interest (PIB quoted about "+lakh(A.seva_nidhi_pib)+" with interest)."),
    kfig(lakh(A.insurance),"Life cover","Non-contributory insurance during the engagement."),
    kfig(A.leave+" days","Leave a year","Plus sick leave as advised."),
    kfig(rs(m.inHand4),"In hand in year 4","Out of a "+rs(A.package[3][0])+" package."));
  const sep=SE.monthly(21700,5200,RANKS.da.rate);
  means("apayMeans",["The package is fixed by year and carries no dearness allowance; the 30% deduction is returned as the Seva Nidhi.",
    "A regular Sepoy on pay level 3 gets basic "+rs(21700)+" plus "+rs(5200)+" Military Service Pay plus "+Math.round(RANKS.da.rate*100)+"% DA: "+rs(sep)+" a month before other allowances, against "+rs(A.package[0][0])+" for a first-year Agniveer.",
    "The four Agniveer years carry no pension or gratuity. Up to "+A.retain_pct+"% of each batch can be taken into the regular cadre, on merit, to serve a further "+A.regular_years+" years on the terms of other soldiers and JCOs."]);
  const p=$("#after");p.innerHTML="";
  p.append(h("div",{class:"paths"},
    h("div",{class:"pstart"},h("b",null,"100"),h("span",null,"Agniveers finish 4 years")),
    h("div",{class:"pbranch"},
      h("div",{class:"pnode reg"},h("b",null,"Up to "+A.retain_pct),h("span",null,"selected for the regular cadre: a further "+A.regular_years+" years on the same terms as other soldiers and JCOs, with promotion up the ranks")),
      h("div",{class:"pnode out"},h("b",null,"The rest ("+(100-A.retain_pct)+" or more)"),h("span",null,"leave with the Seva Nidhi and a skill certificate. Routes they can take:"),
        h("ul",null,h("li",null,A.capf.pct+"% of Constable (GD) posts in the CAPFs and of Rifleman posts in the Assam Rifles are reserved for ex-Agniveers, with "+A.capf.age_relax+" years' age relaxation ("+A.capf.first_batch_relax+" for the first batch)."),
          h("li",null,"* A two-year Second Tour of Duty after the four years has been approved; see the note below.")))),
    h("p",{class:"note"},"* "+A.extension.note+" Reported pay: "+rs(A.extension.y5)+" a month in year 5 and "+rs(A.extension.y6)+" in year 6. Source for the reservation: "+A.capf.note)));}
function kfig(v,l,s){return h("div",{class:"kfig"},h("b",null,v),h("span",null,l),h("small",null,s));}

/* ---------- RR and AR ---------- */
function rrarBlock(){const R=RANKS.rr,A=RANKS.ar;
  return h("div",{class:"two"},
    h("article",{class:"force",style:"--sc:var(--c-tgc)"},h("span",{class:"svc"},"Indian Army · Ministry of Defence"),h("h3",null,"Rashtriya Rifles"),
      h("p",null,R.what),h("h4",null,"How you get there"),h("ol",{class:"route"},h("li",null,"Join the Army as an officer or an Agniveer/soldier."),h("li",null,"Serve with your own regiment or corps."),h("li",null,"Get posted to an RR battalion on deputation for a tenure, then return.")),
      h("p",null,R.how),h("p",{class:"note"},"Source: "+R.src+".")),
    h("article",{class:"force",style:"--sc:var(--c-jag)"},h("span",{class:"svc"},"Ministry of Home Affairs · Army operational control"),h("h3",null,"Assam Rifles"),
      h("p",null,A.what+" "+A.control),h("h4",null,"How you get there"),h("ol",{class:"route"},h("li",null,"Rifleman/Riflewoman (GD): the SSC Constable (GD) exam, choosing Assam Rifles."),h("li",null,"Technical and tradesman posts: Assam Rifles' own recruitment rally."),h("li",null,"Officers: mostly Army officers on deputation (*).")),
      h("p",null,A.join+" "+A.agniveer),h("p",{class:"note"},"Source: "+A.src)));}

/* ---------- Services ---------- */
let svTab="army",svSub="about",rgQ="";
const SUBS=[["about","Overview"],["structure","Chain of command"],["arms","Arms & branches"],["regiments","Regiments & mottos"],["sf","Special forces"],["rrar","RR & Assam Rifles"]];
function renderServices(){const top=$("#svTop");if(!top.dataset.done){top.dataset.done=1;
    top.append(...SVC_DATA.top.map(x=>h("div",{class:"lead2"},h("span",{class:"role"},x.role),h("b",null,x.name),h("small",null,x.note))));
    $("#svSrc").textContent="Sources: "+SVC_DATA.src+" "+SVC_DATA.sf_src;}
  $$("#svtabs .ntab").forEach(b=>{b.setAttribute("aria-pressed",String(b.dataset.v===svTab));b.onclick=()=>{svTab=b.dataset.v;if(svTab!=="army"&&(svSub==="regiments"||svSub==="rrar"))svSub="about";renderServices();};});
  const S=SVC_DATA.services.find(x=>x.id===svTab),box=$("#svBody");box.innerHTML="";box.style.setProperty("--sc",S.col);
  const subs=SUBS.filter(x=>svTab==="army"||(x[0]!=="regiments"&&x[0]!=="rrar"));
  box.append(h("div",{class:"svhead"},h("div",null,h("span",{class:"svc"},S.name),h("h3",null,S.chief),h("p",null,S.chiefRole)),
      h("div",{class:"svrank"},h("small",null,"Officer ranks, junior to senior"),h("span",null,RANKS.officers.filter(r=>["17","18"].indexOf(r.lv)<0).map(r=>r[svTab]).filter(Boolean).map(x=>x.replace(/ \(.*\)$/,"")).concat([{army:"General",navy:"Admiral",iaf:"Air Chief Marshal"}[svTab]]).filter((x,i,a)=>a.indexOf(x)===i).join(" → ")))),
    h("div",{class:"svnav",role:"tablist","aria-label":"Sections"},subs.map(([k,t])=>h("button",{type:"button",role:"tab","aria-selected":String(k===svSub),onclick:()=>{svSub=k;renderServices();}},t))));
  const body=h("div",{class:"svpane"});box.append(body);
  if(svSub==="about")body.append(h("div",{class:"svgrid"},h("div",null,h("h4",null,"In brief"),h("p",null,S.history)),h("dl",{class:"facts"},S.facts.map(([k,v])=>[h("dt",null,k),h("dd",null,v)]).flat())));
  if(svSub==="structure"){
    body.append(h("div",{class:"svgrid"},h("div",null,h("h4",null,"Chain of command, top to bottom"),
      h("ol",{class:"chain"},S.chain.map(([u,c,rk],i)=>h("li",{style:"--i:"+i},h("span",{class:"cu"},u),h("span",{class:"cc"},c),h("span",{class:"cr"},rk)))),
      h("p",{class:"note"},S.chain_side+" Source: "+S.chain_src)),
      h("div",null,h("h4",null,"Commands"),h("div",{class:"cmds"},S.commands.map(([n,hq])=>h("div",{class:"cmd"},h("b",null,n),h("span",null,hq)))),h("p",{class:"note"},"Source: "+S.commands_src))));}
  if(svSub==="arms"){body.append(h("div",{class:"arms"},S.arms.map(([t,sub,items])=>h("div",{class:"armg"},h("h4",null,t),sub?h("small",null,sub):null,h("ul",null,items.map(x=>h("li",null,x)))))),h("p",{class:"note"},S.arms_note));}
  if(svSub==="regiments"){const q=h("input",{class:"search",placeholder:"Filter, e.g. Gorkha, Rifles, Shillong",value:rgQ,"aria-label":"Filter regiments"});
    const grid=h("div",{class:"regs"});const draw=()=>{grid.innerHTML="";const k=rgQ.toLowerCase();
      const card=(r,mech)=>h("article",{class:"reg"+(mech?" mech":"")},h("div",{class:"rtop"},h("b",null,r.name),h("small",null,(mech?"Mechanised · ":"")+r.raised)),
        r.motto?h("p",{class:"motto"},"“"+r.motto+"”"):h("p",{class:"motto none"},"No motto listed"),r.meaning?h("p",{class:"mean"},r.meaning):null,h("p",{class:"rc"},r.centre));
      S.regiments.filter(r=>!k||(r.name+r.centre+r.motto+r.meaning).toLowerCase().indexOf(k)>=0).forEach(r=>grid.append(card(r)));
      S.mech.filter(r=>!k||(r.name+r.centre+r.motto).toLowerCase().indexOf(k)>=0).forEach(r=>grid.append(card(r,1)));
      if(!grid.children.length)grid.append(h("p",{class:"note"},"No regiment matches."));};
    q.addEventListener("input",()=>{rgQ=q.value;draw();});draw();
    body.append(h("div",{class:"sec-h",style:"margin-bottom:12px"},h("div",null,h("h4",null,"Infantry regiments, oldest first"),h("p",null,S.arms_note)),q),grid,h("p",{class:"note"},S.regiments_src));}
  if(svSub==="sf")body.append(h("div",{class:"sfs"},S.sf.map(x=>h("article",{class:"sf1"},h("span",{class:"svc"},x.parent),h("h3",null,x.name),x.motto?h("p",{class:"motto"},"“"+x.motto+"”"):null,
    h("dl",{class:"facts"},h("dt",null,"Raised"),h("dd",null,x.raised),h("dt",null,"Marks"),h("dd",null,x.id)),h("p",null,x.more)))),h("p",{class:"note"},SVC_DATA.sf_src));
  if(svSub==="rrar")body.append(rrarBlock());}

/* ---------- Ranks & pay ---------- */
let rkMode="officers",rkLv="10",rkYear=null,rkTab="ladder",cvMode="officers",cvPath="brig",cvYear=10;
const MAXC={"15":8,"16":4,"17":1,"18":1};
const maxCell=lv=>Math.min(15,MAXC[lv]||15);
const OFF_MSP=["10","10B","11","12A","13","13A"];
const mspFor=(lv,off)=>off?(OFF_MSP.indexOf(lv)>=0?RANKS.msp.officer:0):RANKS.msp.jco_or;
const CAREER={};const careerOf=(mode,k)=>{const key=mode+k;if(!CAREER[key])CAREER[key]=SE.career(RANKS.careers[mode].find(x=>x.k===k));return CAREER[key];};
const rowOf=(mode,lv)=>RANKS[mode].find(x=>x.lv===lv)||{};
// the path that holds a level longest, and the years of service spent in it
function windowFor(mode,lv){let best=null;RANKS.careers[mode].forEach(P=>{const C=careerOf(mode,P.k),ys=C.filter(c=>c.lv===lv&&c.rank.indexOf("MACP")<0).map(c=>c.year);if(ys.length&&(!best||ys.length>best.ys.length))best={k:P.k,ys};});return best;}
$$("#rktabs .ntab").forEach(b=>b.addEventListener("click",()=>{rkTab=b.dataset.v;renderRanks();}));
function renderRanks(){$$("#rktabs .ntab").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.v===rkTab)));$$("#rkpanels [data-rp]").forEach(x=>x.hidden=x.dataset.rp!==rkTab);
  if(rkTab==="ladder")renderLadder();if(rkTab==="career")renderCareer();if(rkTab==="retire")renderRetire();}
function renderLadder(){segB("rkMode",()=>rkMode,v=>{rkMode=v;rkLv=v==="officers"?"10":"3";rkYear=null;},renderLadder);
  const rows=RANKS[rkMode],lad=$("#ladder");lad.innerHTML="";
  lad.append(h("div",{class:"lhead"},h("span",null,"Pay level"),h("span",{style:"--sc:var(--c-tgc)"},"Army"),h("span",{style:"--sc:var(--c-ssc)"},"Navy"),h("span",{style:"--sc:var(--c-cds)"},"Air Force")));
  rows.slice().reverse().forEach(r=>{const w=windowFor(rkMode,r.lv);const b=h("button",{type:"button",class:"lrung","aria-pressed":String(r.lv===rkLv),onclick:()=>{rkLv=r.lv;rkYear=null;renderLadder();if(innerWidth<860)$("#paycalc").scrollIntoView({behavior:SMOOTH(),block:"start"});}},
    h("span",{class:"lv"},h("b",null,r.lv),h("small",null,rs(SE.cell(r.lv,1)))),h("span",null,r.army||"–"),h("span",null,r.navy||"–"),h("span",null,r.iaf||"–"),
    h("small",{class:"promo"},w?"Years "+w.ys[0]+"–"+w.ys[w.ys.length-1]+" of service on a typical path":"",r.promo?(w?" · ":"")+r.promo:""));lad.append(b);});
  if(rkMode==="ors")lad.append(h("p",{class:"note"},"Agniveers are not on the pay matrix: they get the fixed Agnipath package. Each service's equivalent rank is on the same row."));
  payCalc();}
function payCalc(){const P=$("#paycalc");P.innerHTML="";const off=rkMode==="officers",r=rowOf(rkMode,rkLv),w=windowFor(rkMode,rkLv);let basic,label,ctl=null,cellN;
  if(w){const C=careerOf(rkMode,w.k);const y0=w.ys[0],y1=w.ys[w.ys.length-1];if(rkYear==null||rkYear<y0||rkYear>y1)rkYear=y0;const c=C[rkYear];basic=c.basic;cellN=c.cell;
    label="Year "+rkYear+" of service";ctl=h("input",{type:"range",min:y0,max:y1,step:1,value:rkYear,"aria-label":"Year of service in this rank"});
    ctl.addEventListener("input",()=>{rkYear=+ctl.value;payCalc();setTimeout(()=>{const x=$("#paycalc input");x&&x.focus();});});}
  else{const mx=maxCell(rkLv);if(rkYear==null||rkYear>mx)rkYear=1;basic=SE.cell(rkLv,rkYear);cellN=rkYear;label=mx===1?"Fixed pay":"Year "+rkYear+" in this rank";
    if(mx>1){ctl=h("input",{type:"range",min:1,max:mx,step:1,value:rkYear,"aria-label":"Years in this rank"});ctl.addEventListener("input",()=>{rkYear=+ctl.value;payCalc();setTimeout(()=>{const x=$("#paycalc input");x&&x.focus();});});}}
  const msp=mspFor(rkLv,off),da=Math.round((basic+msp)*RANKS.da.rate),tot=basic+msp+da;
  const parts=[[basic,"Basic pay","var(--l1)"],[msp,"Military Service Pay","var(--l3)"],[da,"Dearness allowance "+Math.round(RANKS.da.rate*100)+"%","var(--s4)"]].filter(x=>x[0]);
  const pn=SE.pension(basic,msp,99,off?"officer":"pbor",RANKS.pension);
  P.append(h("span",{class:"svc"},"Level "+rkLv+" · cell "+cellN),h("h3",null,[r.army,r.navy,r.iaf].filter(Boolean).join(" · ")),
    h("div",{class:"pq",style:"margin-top:14px"},h("span",null,label),h("b",null,rs(basic))),ctl,
    w?h("div",{class:"yrscale"},h("span",null,"Year "+w.ys[0]),h("span",null,"Year "+w.ys[w.ys.length-1])):null,
    h("div",{class:"paybar"},parts.map(p=>{const i=h("i",{style:"flex:"+p[0]+";background:"+p[2]});hover(i,"<b>"+p[1]+"</b><br>"+rs(p[0]));return i;})),
    h("div",{class:"legend",style:"margin-top:10px"},parts.map(p=>h("span",null,h("i",{style:"background:"+p[2]}),p[1]+" "+rs(p[0])))),
    h("div",{class:"paytot"},h("span",null,"A month, before other allowances"),h("b",null,rs(tot))),
    h("dl",{class:"pfacts"},h("dt",null,"How you get here"),h("dd",null,(r.promo||"")+" *"),r.retire?[h("dt",null,"Retires at (Army)"),h("dd",null,r.retire+" *")]:null,
      h("dt",null,"Pension at this pay"),h("dd",null,rs(pn.amount)+" a month, if you retire from here with "+(off?RANKS.pension.min_officer:RANKS.pension.min_pbor)+"+ years' service, plus dearness relief")),
    h("p",{class:"note"},w?"The slider covers only the years a person usually holds this rank. Pay rises one cell (3%) a year and is re-fixed on promotion. Not included: posting allowances and deductions.":"This rank is reached by selection at no fixed point, so the slider counts years in the rank. Not included: posting allowances and deductions."));
  means("payMeans",off?["A new Lieutenant, Sub Lieutenant or Flying Officer starts at "+rs(SE.monthly(56100,15500,RANKS.da.rate))+" a month in basic, MSP and DA.","The biggest jump comes on promotion to Lieutenant Colonel at 13 years: basic pay goes from "+rs(careerOf("officers","ts")[12].basic)+" to "+rs(careerOf("officers","ts")[13].basic)+".","The three services share one pay matrix, so equal ranks get the same basic pay and MSP; allowances differ with the posting and the job."]
    :["A new Sepoy, Seaman or Aircraftsman on level 3 starts at "+rs(SE.monthly(21700,5200,RANKS.da.rate))+" a month in basic, MSP and DA.","JCO ranks in the Army (Naib Subedar, Subedar, Subedar Major) sit on levels 6 to 8, the same as the Navy's Chief Petty Officers and the Air Force's Warrant Officers.","Military Service Pay for JCOs and other ranks is a flat "+rs(RANKS.msp.jco_or)+" a month; it counts towards DA."]);}

/* career simulator: pay across a whole career */
const LVCOL={"10":"#c3cd94","10B":"#a9b972","11":"#8fa656","12A":"#76903f","13":"#5f7a2e","13A":"#4b6223","14":"#384a19","15":"#273511","3":"#e6cf8c","4":"#d6b660","5":"#c29a3a","6":"#a67f24","7":"#87661a","8":"#694f12"};
function renderCareer(){const ps=RANKS.careers[cvMode];if(!ps.find(x=>x.k===cvPath))cvPath=ps[ps.length>2?2:0].k;
  segB("cvMode",()=>cvMode,v=>{cvMode=v;cvPath=v==="officers"?"brig":"prom";cvYear=v==="officers"?10:8;},renderCareer);
  const pk=$("#cvPath");pk.innerHTML="";ps.forEach(P=>pk.append(h("button",{type:"button","aria-pressed":String(P.k===cvPath),onclick:()=>{cvPath=P.k;renderCareer();}},P.label)));
  const P=ps.find(x=>x.k===cvPath),C=careerOf(cvMode,cvPath),off=cvMode==="officers";cvYear=Math.min(cvYear,P.end);
  const tot=c=>{const m=mspFor(c.lv,off);return Math.round((c.basic+m)*(1+RANKS.da.rate));};
  const el=$("#cvChart");el.innerHTML="";const W=Math.max(300,el.clientWidth||900),H=W<560?250:300,L=W<560?44:62,R=12,T=34,B=34;
  const maxY=Math.max(...C.map(tot))*1.08,X=y=>L+(y/(P.end+1))*(W-L-R),Y=v=>T+(1-v/maxY)*(H-T-B);
  const svg=s("svg",{viewBox:"0 0 "+W+" "+H,role:"img","aria-label":"Monthly pay by year of service, "+P.label+" path"});
  const stp=[25000,50000,100000,200000].find(x=>maxY/x<=5)||200000;for(let v=stp;v<maxY;v+=stp){const yy=Y(v);svg.append(s("line",{x1:L,x2:W-R,y1:yy,y2:yy,stroke:"#ebe5d2"}),s("text",{x:L-8,y:yy+4,"text-anchor":"end",class:"lab"},v>=100000?"₹"+(v/100000)+"L":"₹"+(v/1000)+"k"));}
  C.forEach(c=>{const x0=X(c.year),x1=X(c.year+1),v=tot(c);const bar=s("rect",{x:x0+1,y:Y(v),width:Math.max(2,x1-x0-2),height:H-B-Y(v),rx:3,fill:LVCOL[c.lv]||"#8fa656",opacity:c.year===cvYear?1:.78,class:"cvb"});
    hover(bar,()=>"<b>Year "+c.year+": "+esc(c.rank)+"</b><br>Level "+c.lv+", cell "+c.cell+"<br>Basic "+rs(c.basic)+"<br>Basic + MSP + DA "+rs(v));bar.addEventListener("click",()=>{cvYear=c.year;renderCareer();});svg.append(bar);});
  P.steps.forEach(st=>{const x=X(st[0]);svg.append(s("line",{x1:x,x2:x,y1:T-6,y2:H-B,stroke:"var(--ink)","stroke-width":1,"stroke-dasharray":"3 3",opacity:.5}));
    if(W>=560||st[0]===0)svg.append(s("text",{x:x+4,y:T-12,class:"lab b ink"},st[2].replace(/ \(.*\)$/,"").replace("Lieutenant Colonel","Lt Col").replace("Lieutenant General","Lt Gen").replace("Major General","Maj Gen").replace("Lieutenant","Lt").replace("Naib Subedar","Nb Sub")));});
  const sx=X(cvYear)+(X(cvYear+1)-X(cvYear))/2;svg.append(s("path",{d:"M"+(sx-6)+" "+(H-B+12)+" L"+sx+" "+(H-B+4)+" L"+(sx+6)+" "+(H-B+12)+"Z",fill:"var(--red)"}));
  for(let y=0;y<=P.end;y+=W<560?8:4)svg.append(s("text",{x:X(y)+(X(y+1)-X(y))/2,y:H-B+26,"text-anchor":"middle",class:"lab"},String(y)));
  el.append(svg);
  const c=C[cvYear],m=mspFor(c.lv,off),r=rowOf(cvMode,c.lv),pn=SE.pension(C[P.end].basic,mspFor(C[P.end].lv,off),P.end,off?"officer":"pbor",RANKS.pension);
  const sl=$("#cvYear");sl.max=P.end;sl.value=cvYear;sl.oninput=()=>{cvYear=+sl.value;renderCareer();setTimeout(()=>$("#cvYear").focus());};
  $("#cvYearLab").textContent="Year "+cvYear+" of "+P.end;
  const out=$("#cvOut");out.innerHTML="";
  out.append(h("div",{class:"cvnow"},h("span",{class:"svc",style:"--sc:"+(LVCOL[c.lv]||"var(--ink)")},"Year "+cvYear),h("h3",null,c.rank),h("p",null,[r.navy,r.iaf].filter(Boolean).length&&c.rank.indexOf("MACP")<0?"Navy: "+(r.navy||"–")+" · Air Force: "+(r.iaf||"–"):"Level "+c.lv+" pay"),
      h("div",{class:"paytot"},h("span",null,"Basic "+rs(c.basic)+(m?" + MSP "+rs(m):"")+" + DA"),h("b",null,rs(tot(c))))),
    h("div",{class:"kfigs"},kfig(rs(C[P.end].basic),"Last basic pay","At "+P.end+" years, level "+C[P.end].lv+"."),
      kfig(pn.ok?rs(pn.amount):"No pension","Pension on retiring",pn.ok?"50% of last basic pay and MSP, plus dearness relief.":"Needs "+pn.min+" years' service.")),
    h("p",{class:"note"},P.note+" "+RANKS.careers_note));}
function renderRetire(){const t=$("#retTable");if(t.dataset.done)return;t.dataset.done=1;
  const rows=RANKS.officers.filter(r=>r.retire&&r.lv!=="17").map(r=>[r.army,r.retire]).reverse().concat(RANKS.ors.filter(r=>r.retire&&r.army).map(r=>[r.army,r.retire]).reverse());
  const seen={};t.append(h("table",null,h("thead",null,h("tr",null,h("th",{class:"l"},"Rank"),h("th",{class:"l"},"Retires at age, or after"))),h("tbody",null,rows.filter(r=>{const k=r[0].replace(/ \(.*\)$/,"");if(seen[k])return false;seen[k]=1;return true;}).map(r=>h("tr",null,h("td",{class:"l",style:"font-weight:700"},r[0].replace(/ \(HAG\+?\)$/,"")),h("td",{class:"l"},r[1]))))));
  const P=RANKS.pension;$("#penK").innerHTML="";
  $("#penK").append(kfig(P.min_officer+" years","Officers' minimum for pension","Commissioned officers need 20 years' qualifying service (Short Service officers usually leave before this)."),
    kfig(P.min_pbor+" years","JCOs and other ranks","Personnel below officer rank qualify after 15 years; Non-Combatants (Enrolled) after 20."),
    kfig(Math.round(P.rate*100)+"%","Of last pay","Service pension is half of the last reckonable pay (basic pay plus Military Service Pay), plus dearness relief."),
    kfig(Math.round(P.family_rate*100)+"% *","Family pension","Of last pay, at least "+rs(P.family_min)+" a month, after the death of a serving soldier or pensioner from natural causes."),
    kfig("None","Agniveers","The four Agniveer years carry no pension or gratuity: the Seva Nidhi is paid instead."),
    kfig("Up to 50% *","Commutation","Part of the pension can be taken as a lump sum on retirement."));
  $("#penSrc").textContent="Official: "+P.official+" "+P.unofficial;}

/* ---------- Home: hero, deadline radar, service scene, ticker ---------- */
const SVC_OF={NDA:"tri","CDS-IMA":"army","CDS-INA":"navy","CDS-AFA":"iaf","CDS-OTA":"army",TES:"army",TGC:"army","SSCT-M":"army","SSCT-W":"army","NCC-M":"army","NCC-W":"army",JAG:"army",AFCAT:"iaf"};
function radarItems(){const out=[];
  const item=(k,label,svc,st,en,est,go,sol)=>{const open=!est&&TODAY>=st&&TODAY<=en;const now=est&&st<=TODAY;
    out.push({k,label,svc,open,now,start:open||now?TODAY:st,end:en,est,days:open?0:Math.max(0,days(TODAY,st)),go,soldier:sol});};
  ENTRIES.forEach(e=>{let w=null,est=false;
    if(isOpen(e)||e.window[0]>TODAY)w=e.window;
    else if(e.route==="upsc"){const u=upcomingUPSC();if(u){w=[u[0],u[1]];est=u[2];}}
    else{w=nextExpected(e);est=true;}
    if(w)item("o:"+e.id,e.short,SVC_OF[e.id]||"army",w[0],w[1],est,()=>openEntry(e.id));});
  const I=SOL.intakes;[["army_ry2027","Army Agniveer","army"],["navy_inet2026","Navy Agniveer *","navy"],["iaf_012027","Agniveervayu","iaf"],["iaf_022027","Agniveervayu","iaf"]].forEach(([k,l,sv])=>{const x=I[k];
    if(!x||!x.open||!x.close)return;let st=x.open,en=x.close,n=0;while(en<TODAY&&n<6){st=shiftY(st,1);en=shiftY(en,1);n++;}
    item("s:"+k,l,sv,st,en,n>0,()=>go("soldiers"),1);});
  // one dot per entry: keep only its most immediate window
  const best={};out.forEach(it=>{const b=best[it.label];if(!b||it.days<b.days||(it.days===b.days&&it.end<b.end))best[it.label]=it;});
  return Object.values(best);}
const VEH_SVC={army:["tank","Army"],navy:["sub","Navy"],iaf:["jet","Air Force"]};
const goSvc=id=>{svTab=id;svSub="about";go("services");};
const keyGo=(el,fn)=>{el.addEventListener("click",fn);el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();fn();}});};
function vehG(k,x,y,sc,rot,cls){const v=VEH[k],g=s("g",{class:cls,"data-k":k,transform:"translate("+x+" "+y+")"+(rot?" rotate("+rot+")":"")+" scale("+sc+") translate("+(-v.w/2)+" "+(-v.h/2)+")"});
  g.innerHTML='<rect class="vhit" x="-6" y="-6" width="'+(v.w+12)+'" height="'+(v.h+12)+'" fill="transparent"/><g class="vb">'+v.body+'</g><g class="vd">'+v.det+'</g>';return g;}
function svcCounts(id){const o=ENTRIES.filter(e=>SVC_OF[e.id]===id||SVC_OF[e.id]==="tri").length,so=SOL.entries.filter(e=>e.svc===id).length;return o+" officer entries and "+so+" soldier entries";}
let radarRAF=null;
function renderRadar(){const el=$("#radar");if(!el)return;el.innerHTML="";const S=440,C=S/2,R=172,r0=30,RIM=200;
  const items=radarItems(),sect={army:[-90,30],navy:[30,150],iaf:[150,270],tri:[-90,-90]};
  const rad=d=>d<=0?r0*.55:r0+(R-r0)*Math.sqrt(Math.min(d,400)/400);
  const P=(r,a)=>[C+r*Math.cos(a*Math.PI/180),C+r*Math.sin(a*Math.PI/180)];
  const svg=s("svg",{viewBox:"0 0 "+S+" "+S,class:"radar",role:"group","aria-label":"Deadline radar: each entry's next application window. Dots nearer the centre open sooner; red dots are open now."});
  svg.append(s("defs",null,s("linearGradient",{id:"swp",x1:0,y1:0,x2:1,y2:0},s("stop",{offset:"0%","stop-color":"#a8d46a","stop-opacity":0}),s("stop",{offset:"100%","stop-color":"#a8d46a","stop-opacity":.32})),
    s("radialGradient",{id:"rdFace"},s("stop",{offset:"0%","stop-color":"#1c2611"}),s("stop",{offset:"100%","stop-color":"#10160a"}))));
  // bezel: dashed arcs broken where the service silhouettes sit
  [[-10,70],[110,190],[230,310]].forEach(([a0,a1])=>{const p0=P(RIM,a0),p1=P(RIM,a1);svg.append(s("path",{d:"M"+p0+" A"+RIM+","+RIM+" 0 0,1 "+p1,class:"rd-rim"}));});
  svg.append(s("circle",{cx:C,cy:C,r:R,class:"rd-face"}));
  [30,90,182,365].forEach(d=>svg.append(s("circle",{cx:C,cy:C,r:rad(d),class:"rd-ring"})));
  [-90,30,150].forEach(a=>{const p0=P(r0,a),p1=P(R,a);svg.append(s("line",{x1:p0[0],y1:p0[1],x2:p1[0],y2:p1[1],class:"rd-sec"}));});
  // the three services, drawn on the bezel at the middle of their sector
  [["army",-30,.34,0],["navy",90,.33,0],["iaf",210,.3,-20]].forEach(([id,a,sc,rot])=>{const[k,name]=VEH_SVC[id],p=P(RIM,a);
    const g=vehG(k,p[0],p[1],sc,rot,"rd-veh");g.setAttribute("tabindex","0");g.setAttribute("role","link");g.setAttribute("aria-label",name+" sector: "+svcCounts(id)+". Open the "+name+" page.");
    hover(g,()=>"<b>"+name+"</b><br>"+svcCounts(id)+"<br><span class=m>Tap for the "+name+" page</span>");keyGo(g,()=>goSvc(id));svg.append(g);});
  const sweep=s("g",{class:"rd-sweep"});sweep.append(s("path",{d:"M"+C+","+C+" L"+(C+R)+","+C+" A"+R+","+R+" 0 0,0 "+(C+R*Math.cos(-.75))+","+(C+R*Math.sin(-.75))+"Z",fill:"url(#swp)"}),s("line",{x1:C,y1:C,x2:C+R,y2:C,class:"rd-arm"}));svg.append(sweep);
  svg.append(s("circle",{cx:C,cy:C,r:r0,class:"rd-core"}),s("text",{x:C,y:C-2,"text-anchor":"middle",class:"rd-now"},"OPEN"),s("text",{x:C,y:C+11,"text-anchor":"middle",class:"rd-now2"},"NOW"));
  const bySec={};items.forEach(it=>(bySec[it.svc]=bySec[it.svc]||[]).push(it));
  const blips=[];
  Object.entries(bySec).forEach(([sv,arr])=>{const[a0,a1]=sect[sv];arr.sort((x,y)=>x.days-y.days);const opens=arr.filter(x=>x.open),shut=arr.filter(x=>!x.open);
    arr.forEach(it=>{const a=sv==="tri"?-90:it.open?(a0+a1)/2+(opens.indexOf(it)-(opens.length-1)/2)*24:a0+(a1-a0)*(shut.indexOf(it)+.5)/shut.length;
      const[x,y]=P(it.open?r0:rad(Math.max(it.days,1)),a);
      const g=s("g",{class:"blip"+(it.open?" open":"")+(it.soldier?" sol":""),tabindex:"0",role:"button","aria-label":it.label+(it.open?", open until "+fmt(it.end):it.now?", expected about now, not notified yet":", next window around "+fmt(it.start))+(it.soldier?", soldier entry":", officer entry")});
      g.append(s("circle",{cx:x,cy:y,r:14,class:"b-hit"}),s("circle",{cx:x,cy:y,r:it.open?7:5.5,class:"b-dot"}));
      if(it.open)g.append(s("circle",{cx:x,cy:y,r:7,class:"b-ping"}));
      hover(g,()=>"<b>"+esc(it.label)+"</b> <span class=m>"+(it.soldier?"soldier entry":"officer entry")+"</span><br>"+(it.open?"Open now, until "+fmt(it.end)+" ("+days(TODAY,it.end)+" days left)":it.now?"Expected about now; not notified yet":(it.est?"Expected around ":"Opens ")+fmt(it.start)+" ("+it.days+" days)")+"<br><span class=m>"+(it.soldier?"Tap for the Soldiers &amp; JCOs tab":"Tap for rules and dates")+"</span>");
      keyGo(g,it.go);svg.append(g);blips.push({g,a:((a%360)+360)%360});});});
  el.append(svg);
  cancelAnimationFrame(radarRAF);
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const t0=performance.now(),PER=6000;const tick=now=>{if(!document.body.contains(svg))return;const ang=((now-t0)%PER)/PER*360;sweep.setAttribute("transform","rotate("+ang+" "+C+" "+C+")");
    blips.forEach(b=>{const d=((ang-b.a)%360+360)%360;b.g.classList.toggle("lit",d<28);});radarRAF=requestAnimationFrame(tick);};radarRAF=requestAnimationFrame(tick);}
/* the three services as one scene: tank on land, submarine at sea, jet in the sky. No frames, no captions. */
function renderPano(){const el=$("#pano");if(!el||el.dataset.done)return;el.dataset.done=1;
  const W=720,H=190,svg=s("svg",{viewBox:"0 0 "+W+" "+H,class:"pano",role:"group","aria-label":"The three services"});
  svg.append(s("defs",null,s("linearGradient",{id:"trail",x1:0,y1:1,x2:1,y2:0},s("stop",{offset:"0%","stop-color":"#e9dfbf","stop-opacity":0}),s("stop",{offset:"100%","stop-color":"#e9dfbf","stop-opacity":.55}))));
  svg.append(s("path",{d:"M420 118 C480 104 530 90 574 76",class:"pn-trail"}));
  const land=s("path",{d:"M0 160 C40 152 90 156 130 154 S210 150 246 156 S274 164 290 170 L304 190 H0Z",class:"pn-land"});
  const tank=vehG("tank",122,118.4,.92,0,"veh");
  const sub=vehG("sub",430,149,1,0,"veh");
  const sea=s("path",{d:"M290 170 C310 162 330 160 720 160 V190 H290Z",class:"pn-sea"});
  const waves=s("path",{d:"M318 174h40M392 182h70M500 172h30M590 180h60M672 170h36",class:"pn-wave"});
  const bow=s("path",{d:"M548 159c6-4 12-4 18-1M554 164c8-2 14-1 20 2",class:"pn-wave"});
  const jet=vehG("jet",636,60,.78,-14,"veh");
  svg.append(land,tank,sub,sea,waves,bow,jet);
  [[tank,"army"],[sub,"navy"],[jet,"iaf"]].forEach(([g,id])=>{const name=VEH_SVC[id][1];g.setAttribute("tabindex","0");g.setAttribute("role","link");g.setAttribute("aria-label",name+": "+svcCounts(id)+". Open the "+name+" page.");
    hover(g,()=>"<b>"+name+"</b><br>"+svcCounts(id)+"<br><span class=m>Tap for the "+name+" page</span>");keyGo(g,()=>goSvc(id));});
  el.append(svg);}
function renderHero(){const h1=$("#heroCount");if(!h1)return;
  const sold=SOL.entries.length;$("#heroLede").textContent=ENTRIES.length+" officer entries and "+sold+" soldier, sailor and airman entries, each read off its official notice: who can apply, when the window opens, how many get picked, and what the job pays.";
  renderPano();renderRadar();}
function renderTicker(){const t=$("#ticker");if(!t)return;t.innerHTML="";const items=radarItems().filter((x,i,a)=>a.findIndex(y=>y.label===x.label&&y.start===x.start)===i).sort((a,b)=>a.days-b.days).slice(0,14);
  const row=()=>h("div",{class:"tk-row"},items.map(it=>h("button",{type:"button",class:"tk"+(it.open?" live":""),onclick:it.go},h("b",null,it.label),
    h("span",null,it.open?"closes "+fmtS(it.end)+" · "+(days(TODAY,it.end)===0?"last day":days(TODAY,it.end)+" days left"):it.now?"expected now, not notified yet":(it.est?"expected ":"opens ")+(it.days<60?fmtS(it.start):MON[+it.start.slice(5,7)-1]+" "+it.start.slice(0,4))))));
  const track=h("div",{class:"tk-track"},row());
  t.append(h("span",{class:"tk-lab"},"Windows"),h("div",{class:"tk-view"},track));}

/* ---------- Compare entries and the personal tracker ---------- */
let CMP=[];const CMPMAX=3;
let TRK={};try{TRK=JSON.parse(localStorage.getItem("dea-track")||"{}")||{};}catch(e){TRK={};}
const saveTRK=()=>{try{localStorage.setItem("dea-track",JSON.stringify(TRK));}catch(e){}};
const TSTEPS=e=>["Notice out","Applied",e.route==="direct"?"Shortlisted":"Written exam","SSB","Medical","Merit list","Joining letter"];
function toggleCmp(id){const i=CMP.indexOf(id);if(i>=0)CMP.splice(i,1);else if(CMP.length<CMPMAX)CMP.push(id);renderCmpTray();$$(".cmpbtn").forEach(b=>{const on=CMP.indexOf(b.dataset.id)>=0;b.setAttribute("aria-pressed",String(on));b.querySelector("span").textContent=on?"Comparing":"Compare";b.disabled=!on&&CMP.length>=CMPMAX;});}
function renderCmpTray(){let t=$("#cmptray");if(!t){t=h("div",{id:"cmptray",class:"cmptray",role:"region","aria-label":"Entries to compare"});document.body.append(t);}
  t.innerHTML="";t.classList.toggle("on",CMP.length>0&&cur==="entries");if(!CMP.length)return;
  t.append(h("div",{class:"wrap ct"},h("div",{class:"ctl"},CMP.map(id=>h("span",{class:"cchip",style:"--c:var("+FAM[id][1]+")"},EN(id).short,h("button",{type:"button","aria-label":"Remove "+EN(id).short,onclick:()=>toggleCmp(id)},icon("no"))))),
    h("span",{class:"note",style:"margin:0"},CMP.length<2?"Pick one more to compare":"Up to "+CMPMAX),
    h("div",{class:"ctr"},h("button",{type:"button",class:"btn line sm",onclick:()=>{CMP=[];toggleCmp("__none");}},"Clear"),h("button",{type:"button",class:"btn sm",disabled:CMP.length<2||null,onclick:openCompare},"Compare "+CMP.length))));}
function openCompare(){lastFocus=document.activeElement;$(".panel",drawer).classList.add("wide");const b=$("#dBody");b.innerHTML="";const E=CMP.map(EN);
  const first=id=>allCourses().find(c=>c.entry===id);
  const rows=[["Route",e=>routeLabel(e)],["Who can apply",e=>sexText(e.sexes)],["Stage",e=>e.level==="12th"?"After Class 12":"Graduates"],["Age",e=>{const c=first(e.id);return c?"Born "+fmtS(c.dob_from)+" "+c.dob_from.slice(0,4)+" to "+fmtS(c.dob_to)+" "+c.dob_to.slice(0,4):"";}],
    ["Education",e=>{const c=first(e.id);return c?eduText(c):"";}],["Commission",e=>e.commissionLong||e.commission],["Seats",e=>nf(e.seats.total)+" in "+(e.seatsCourse||e.course)],
    ["Window",e=>windowLine(e).t],["Training starts",e=>e.starts],["Shortlisting",e=>e.shortlist],["Final merit",e=>e.merit],["Academy and training",e=>e.academy]];
  b.append(h("div",{class:"dhead",style:"--c:var(--ink)"},h("div",null,h("h3",{id:"dTitle"},"Comparing "+E.map(e=>e.short).join(", ")),h("p",null,"Side by side, from each entry's latest notice."))));
  const t=h("table",{class:"cmpt"},h("thead",null,h("tr",null,h("th",null,""),E.map(e=>h("th",null,h("span",{class:"cdot",style:"background:var("+FAM[e.id][1]+")"}),e.short)))),h("tbody",null,rows.map(([l,f])=>h("tr",null,h("th",{scope:"row"},l),E.map(e=>h("td",null,f(e)))))));
  b.append(h("div",{class:"dbody"},h("div",{class:"tblwrap"},t),h("p",{class:"note"},"Tap an entry on the Entries tab for its full rules, sources and seat breakdown.")));
  drawerOn();drawer.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";$(".x",drawer).focus();$(".panel",drawer).scrollTop=0;}
function trackBtn(id){const on=!!TRK[id];return h("button",{type:"button",class:"btn line sm trk"+(on?" on":""),"aria-pressed":String(on),onclick:ev=>{if(TRK[id]){delete TRK[id];phEv("tracker_removed",{entry:id});}else{TRK[id]={done:[]};phEv("tracker_added",{entry:id});}saveTRK();ev.currentTarget.replaceWith(trackBtn(id));renderTracker();}},
  s("svg",{viewBox:"0 0 24 24",class:"i","aria-hidden":"true"},s("path",{d:"M6 4h12v17l-6-4-6 4z",fill:on?"currentColor":"none"})),on?"In my tracker":"Add to my tracker");}
function renderTracker(){const box=$("#tracker");if(!box)return;box.innerHTML="";const ids=Object.keys(TRK).filter(id=>EN(id));
  if(!ids.length){box.hidden=true;return;}box.hidden=false;
  box.append(h("div",{class:"sec-h",style:"margin-bottom:12px"},h("div",null,h("h3",null,"My tracker"),h("p",null,"Tick each stage as you clear it. Saved on this device only."))));
  ids.forEach(id=>{const e=EN(id),st=TSTEPS(e),done=TRK[id].done||[];const n=done.length;
    box.append(h("div",{class:"trow",style:"--c:var("+FAM[id][1]+")"},h("div",{class:"tname"},h("b",null,e.short),h("span",null,n+" of "+st.length+" · "+windowLine(e).t)),
      h("ol",{class:"tsteps"},st.map((x,i)=>{const on=done.indexOf(i)>=0;return h("li",null,h("button",{type:"button","aria-pressed":String(on),onclick:()=>{const d=TRK[id].done;const k=d.indexOf(i);if(k>=0)d.splice(k,1);else d.push(i);saveTRK();renderTracker();}},h("i",null,on?icon("yes"):String(i+1)),h("span",null,x)));})),
      h("button",{type:"button",class:"tdel","aria-label":"Remove "+e.short+" from my tracker",onclick:()=>{delete TRK[id];saveTRK();renderTracker();}},icon("no"))));});}

/* ---------- Feedback: one form, opened from the footer or from an entry ---------- */
// Where feedback goes. endpoint: a form service that accepts a JSON POST (e.g. Formspree, Web3Forms).
// Without one, the form opens the visitor's email app addressed to `email` (a stand-in until the owner gives a real address).
const FEEDBACK={endpoint:"https://formspree.io/f/xjyrrjoa",email:"feedback@defenceentryatlas.example"};
function openFeedback(about){lastFocus=document.activeElement;$(".panel",drawer).classList.remove("wide");const b=$("#dBody");b.innerHTML="";
  b.append(h("div",{class:"dhead",style:"--c:var(--olive)"},h("div",null,h("h3",{id:"dTitle"},"Tell us what to fix or add"),h("p",null,"A wrong date, a missing entry, something hard to find: we read every message and use it to correct the atlas."))));
  const err=id=>h("p",{class:"ferr",id:id+"Err"});
  const role=h("select",{id:"fbRole",name:"role"},["Preparing to apply","A parent or family member","A teacher or coach","Serving or retired","Something else"].map(o=>h("option",null,o)));
  const msg=h("textarea",{id:"fbMsg",name:"message","aria-describedby":"fbMsgHelp"});if(about)msg.value="About "+about+": ";
  const mail=h("input",{id:"fbEmail",name:"email",type:"email",autocomplete:"email","aria-describedby":"fbEmailHelp"});
  const helped=h("fieldset",null,h("legend",null,"Did the site help you?"),h("div",{class:"opts"},["Yes","Partly","No"].map(x=>h("label",null,h("input",{type:"radio",name:"helped",value:x}),x))));
  const status=h("p",{class:"fst",role:"status","data-form-status":""});
  const btn=h("button",{type:"submit",class:"btn"},"Send feedback");
  const form=h("form",{id:"fbForm",class:"fbf ph-no-capture",novalidate:""},
    h("div",{class:"f"},h("label",{for:"fbRole"},"I am"),role),
    helped,
    h("div",{class:"f"},h("label",{for:"fbMsg"},"Your feedback"),h("small",{id:"fbMsgHelp"},"What was missing, wrong or hard to find? Name the entry or tab if you can."),msg,err("fbMsg")),
    h("div",{class:"f"},h("label",{for:"fbEmail"},"Email, if you want a reply"),h("small",{id:"fbEmailHelp"},"Optional. We use it only to answer you."),mail,err("fbEmail")),
    h("div",null,btn),status);
  const setErr=(el,txt)=>{const e=$("#"+el.id+"Err");e.textContent=txt;if(txt){el.setAttribute("aria-invalid","true");el.setAttribute("aria-describedby",el.id+"Help "+el.id+"Err");}else{el.removeAttribute("aria-invalid");el.setAttribute("aria-describedby",el.id+"Help");}};
  form.addEventListener("submit",async ev=>{ev.preventDefault();status.className="fst";
    const bad=[];const m=msg.value.trim(),em=mail.value.trim();
    if(m.replace(/^About [^:]*:\s*/,"").length<10){setErr(msg,"Write a few words of feedback, at least 10 characters.");bad.push(msg);}else setErr(msg,"");
    if(em&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){setErr(mail,"Write an email address with an @ and a domain, or leave it empty.");bad.push(mail);}else setErr(mail,"");
    if(bad.length){status.textContent=bad.length===1?"One field needs a fix.":bad.length+" fields need a fix.";status.classList.add("bad");bad[0].focus();return;}
    const hv=(form.querySelector("input[name=helped]:checked")||{}).value||"";
    const data={role:role.value,helped:hv,message:m,email:em,page:cur,sent:new Date().toISOString()};
    if(FEEDBACK.endpoint){btn.disabled=true;const tmr=setTimeout(()=>{status.textContent="Sending";},300);
      // Formspree's AJAX guide: post FormData with Accept: application/json. FormData needs no CORS preflight.
      const fd=new FormData();Object.entries(Object.assign({_subject:"Defence Entry Atlas feedback"},data)).forEach(([k,x])=>fd.append(k,x));
      let r=null;try{r=await fetch(FEEDBACK.endpoint,{method:"POST",body:fd,headers:{Accept:"application/json"}});}catch(x){r=null;}
      clearTimeout(tmr);btn.disabled=false;
      if(r&&r.ok){phEv("feedback_sent",{role:role.value,helped:hv});status.textContent="Your feedback is in. Thank you for helping us fix the atlas.";status.classList.add("okd");status.setAttribute("data-sent","");btn.hidden=true;return;}
      if(r){let why="";try{const j=await r.json();why=(j.errors||[]).map(x=>x.message).filter(Boolean).join("; ")||j.error||"";}catch(x){}
        status.textContent="Formspree did not accept it"+(why?": "+why:" (error "+r.status+")")+". What you typed is still here.";status.classList.add("bad");return;}
      // The request never reached Formspree in the background (a page opened as a file, or a blocked request).
      // Offer Formspree's own page (its basic HTML method); a click opens it, so popup blockers allow it.
      const old=$("#fbFinish");if(old)old.remove();
      const fin=h("button",{type:"button",id:"fbFinish",class:"btn line",onclick:()=>{const f=document.createElement("form");f.method="POST";f.action=FEEDBACK.endpoint;f.target="_blank";f.hidden=true;
        Object.entries(Object.assign({_subject:"Defence Entry Atlas feedback"},data)).forEach(([k,x])=>{const i=document.createElement("input");i.type="hidden";i.name=k;i.value=x;f.append(i);});
        document.body.append(f);f.submit();f.remove();status.textContent="Formspree's page has opened in a new tab. Finish sending there.";fin.remove();}},"Finish sending on Formspree");
      status.textContent="Your browser could not reach Formspree in the background. Use the button below to send it through Formspree's own page.";status.classList.add("bad");
      status.after(fin);fin.focus();
      return;}
    const body="I am: "+data.role+"\nDid the site help: "+(hv||"(not answered)")+"\nTab: "+data.page+"\n\n"+m+(em?"\n\nReply to: "+em:"");
    location.href="mailto:"+FEEDBACK.email+"?subject="+encodeURIComponent("Defence Entry Atlas feedback")+"&body="+encodeURIComponent(body);
    status.textContent="Your email app should open with this filled in. Press send there to reach us.";});
  b.append(h("div",{class:"dbody"},h("div",{style:"margin-top:22px"},form)));
  drawerOn();drawer.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";$(".panel",drawer).scrollTop=0;(about?msg:role).focus();}
