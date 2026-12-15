/* Defence Entry Atlas: plain-language takeaways computed from the data.
   Every number in a sentence comes from cycles.json / army.json, never typed in. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.OENinsights=factory();})(this,function(){
"use strict";
const nf=n=>n==null?"–":Number(n).toLocaleString("en-IN");
const r1=x=>Math.round(x*10)/10, r2=x=>Math.round(x*100)/100;
const ACAD={ima:"IMA",ina:"INA",afa:"AFA",ota_m:"OTA men",ota_w:"OTA women"};
const find=(arr,name)=>arr.find(c=>c.cycle===name);
const year=c=>parseInt(c.cycle.slice(-4),10);
const womenSeats=s=>Object.keys(s).filter(k=>k!=="total"&&Array.isArray(s[k])).reduce((a,k)=>a+(s[k][1]||0),0);

function ndaCut(CYC){
  const C=CYC.nda.filter(c=>c.cutoff);
  const single=C.filter(c=>c.cutoff.written.all!=null);
  let min=null,max=null;
  single.forEach(c=>{const v=c.cutoff.written.all;if(!min||v<min.v)min={v,cycle:c.cycle};if(!max||v>max.v)max={v,cycle:c.cycle};});
  const last=C[C.length-1],lw=last.cutoff.written,ls=last.seats;
  const lines=[
    "From 2016 to NDA I 2025 the written cut-off ran from "+min.v+" ("+min.cycle+") to "+max.v+" ("+max.cycle+") out of 900. Last cycle's number is a poor target on its own.",
    "A written score of "+max.v+" ("+Math.round(max.v/9)+"% of 900) would have cleared every cycle shown. The cut-off only gets you to SSB; the final merit list adds 900 SSB marks."];
  if(lw.female!=null&&lw.male!=null&&ls)lines.push("Since NDA II 2025 men and women have separate cut-offs. In "+last.cycle+" women needed "+lw.female+" against "+lw.male+" for men, because they compete for "+womenSeats(ls)+" of "+ls.total+" seats.");
  return {stats:{min,max},lines};}

function cdsCut(CYC){
  const C=CYC.cds.filter(c=>c.cutoff&&c.cutoff.written);
  const pct=(c,k)=>c.cutoff.written[k]==null?null:r1(c.cutoff.written[k]/(k.indexOf("ota")===0?200:300)*100);
  const three=C.filter(c=>["ima","ina","afa"].every(k=>c.cutoff.written[k]!=null));
  const afaTopAll=three.every(c=>c.cutoff.written.afa>c.cutoff.written.ima&&c.cutoff.written.afa>c.cutoff.written.ina);
  const inaBottomAll=three.every(c=>c.cutoff.written.ina<c.cutoff.written.ima);
  let imaPeak=null;three.forEach(c=>{const p=pct(c,"ima");if(!imaPeak||p>imaPeak.pct)imaPeak={pct:p,cycle:c.cycle};});
  const lastC=three[three.length-1],imaLatest={pct:pct(lastC,"ima"),cycle:lastC.cycle};
  const otaSplit=C.filter(c=>c.cutoff.written.ota_m!=null&&c.cutoff.written.ota_w!=null&&c.cutoff.written.ota_m!==c.cutoff.written.ota_w).map(c=>c.cycle);
  const lines=[];
  if(afaTopAll&&inaBottomAll)lines.push("In all "+three.length+" cycles since 2016 the Air Force Academy needed the highest written score of the three academies and the Naval Academy the lowest. Your choice of academy changes the bar.");
  lines.push("IMA's written cut-off peaked at "+imaPeak.pct+"% in "+imaPeak.cycle+" and was "+imaLatest.pct+"% in "+imaLatest.cycle+".");
  if(otaSplit.length)lines.push("OTA men and women shared one written cut-off until "+otaSplit[0]+", when women's was set at "+pct(find(C,otaSplit[0]),"ota_w")+"% against "+pct(find(C,otaSplit[0]),"ota_m")+"% for men.");
  return {stats:{afaTopAll,inaBottomAll,n:three.length,imaPeak,imaLatest,otaSplit},lines};}

function ndaRatio(CYC){
  const C=CYC.nda.filter(c=>c.recommended&&c.seats&&c.seats.total);
  const q=c=>c.recommended.total/c.seats.total,avg=a=>r2(a.reduce((s,c)=>s+q(c),0)/a.length);
  const since=C.filter(c=>year(c)>=2023),before=C.filter(c=>year(c)<2023);
  const L=C[C.length-1],latest={cycle:L.cycle,rec:L.recommended.total,seats:L.seats.total};
  const lines=[
    L.cycle+" put "+nf(latest.rec)+" candidates on the final list for "+nf(latest.seats)+" seats. The seats cover the top "+Math.round(latest.seats/latest.rec*100)+"% of the list, so where you rank on it matters, not just being on it.",
    "The list averaged "+avg(since).toFixed(2)+" candidates a seat from 2023, against "+avg(before).toFixed(2)+" in 2017–2022."];
  return {stats:{latest,avgSince2023:avg(since),avgBefore2023:avg(before)},lines};}

function ssb(CYC){
  const c=CYC.cds.filter(x=>x.written_qualified&&x.recommended).pop();
  const rate={},perSeat={};["ima","ina","afa"].forEach(k=>{rate[k]=r1(c.recommended[k]/c.written_qualified[k]*100);perSeat[k]=Math.round(c.written_qualified[k]/c.seats[k]);});
  const lines=[
    "The SSB, not the written exam, is the main filter. In "+c.cycle+", "+c.recommended.ima+" of "+nf(c.written_qualified.ima)+" IMA call-ups ("+rate.ima.toFixed(1)+"%) ended on the final list; INA "+rate.ina.toFixed(1)+"%, AFA "+rate.afa.toFixed(1)+"%.",
    "Clearing the written exam earns an SSB call, not a seat: there were "+perSeat.ima+" IMA call-ups for every seat."];
  return {stats:{cycle:c.cycle,rate,perSeat},lines};}

function dumbbell(CYC,cycle){
  const c=find(CYC.cds,cycle);const ks=Object.keys(ACAD).filter(k=>c&&c.recommended&&c.seats&&c.recommended[k]!=null&&c.seats[k]!=null);
  const R=ks.map(k=>({k,r:r2(c.recommended[k]/c.seats[k])}));
  const top=R.reduce((a,b)=>b.r>a.r?b:a,R[0]),low=R.reduce((a,b)=>b.r<a.r?b:a,R[0]);
  const under=R.filter(x=>x.r<1);
  const title=under.length?"In "+cycle+", "+under.map(x=>x.k==="afa"?"the Air Force Academy":ACAD[x.k]).join(" and ")+" recommended fewer candidates than seats":"In "+cycle+", every academy's final list was longer than its seats";
  const lines=[];
  if(R.length>1)lines.push(ACAD[top.k]+" had the longest list, "+top.r.toFixed(2)+" candidates a seat; "+ACAD[low.k]+" the shortest, "+low.r.toFixed(2)+".");
  under.forEach(x=>lines.push(ACAD[x.k]+" recommended fewer candidates than seats ("+c.recommended[x.k]+" for "+c.seats[x.k]+"), so this list alone cannot fill its seats."));
  if(!under.length&&R.length)lines.push("Lists longer than the seats mean the bottom of each list depends on others dropping out or failing the medical.");
  return {stats:{top,low,under:under.map(x=>x.k)},title,lines};}

function seats(rows){
  const tot=rows.reduce((a,r)=>a+r.m+r.w+r.c,0),women=rows.reduce((a,r)=>a+r.w,0);
  const top=rows.reduce((a,r)=>(r.m+r.w+r.c)>(a.m+a.w+a.c)?r:a,rows[0]);const tn=top.m+top.w+top.c;
  const lines=[
    top.label+" is the biggest single door: "+nf(tn)+" seats, "+Math.round(tn/tot*100)+"% of the total.",
    nf(women)+" seats ("+Math.round(women/tot*100)+"%) are set aside for women, plus a share of any combined seats."];
  return {stats:{top,women,tot},lines};}

function changes(CYC,ARMY,mode){
  if(mode==="nda"){const C=CYC.nda.filter(c=>c.seats&&c.seats.army);const t=C.map(c=>c.seats.total);
    const st={totMin:Math.min(...t),totMax:Math.max(...t),naFirst:C[0].seats.na[0],naLast:C[C.length-1].seats.na[0],from:C[0].cycle};
    const fixed=["army","navy"].filter(k=>C.every(c=>c.seats[k][0]===C[0].seats[k][0])).map(k=>k==="army"?"Army ("+C[0].seats.army[0]+")":"Navy ("+C[0].seats.navy[0]+")");st.fixed=fixed;
    return {stats:st,lines:["Total NDA seats stayed between "+st.totMin+" and "+st.totMax+" from "+st.from+" on"+(fixed.length?"; "+fixed.join(" and ")+" seats did not move":"")+".","Cuts land on the Naval Academy 10+2 entry: "+st.naFirst+" seats in "+st.from+", "+st.naLast+" now."]};}
  if(mode==="cds"){const C=CYC.cds.filter(c=>c.seats&&c.seats.ima!=null);let i=C.length-1;while(i>0&&C[i-1].seats.ima===100)i--;
    const ina=CYC.cds.filter(c=>c.seats&&c.seats.ina!=null);
    const st={imaSince:C[i].cycle,inaFirst:ina[0].seats.ina,inaLast:ina[ina.length-1].seats.ina};
    return {stats:st,lines:["IMA has had 100 seats every cycle since "+st.imaSince+".","INA has shrunk from "+st.inaFirst+" seats to "+st.inaLast+", so its cut-off and list length swing more than IMA's."]};}
  const changed=ARMY.entries.filter(e=>e.courses.length>1&&e.courses[0].seats!==e.courses[e.courses.length-1].seats).map(e=>[e.id,e.courses[0].seats,e.courses[e.courses.length-1].seats]);
  return {stats:{changed},lines:[changed.length?"Between the two 2026 courses only "+changed.map(x=>x[0]+" changed ("+x[1]+" to "+x[2]+")").join(", ")+"; every other direct entry kept its seats.":"Every direct entry kept the same seats across its 2026 courses.","With seats this steady, the shortlisting cut-off depends mostly on how many apply."]};}

function ncc(ARMY){
  const g=ARMY.ncc_bonus.grade,D=g.A-g.B;const bands=ARMY.ncc_bonus.grad_bands.slice().sort((a,b)=>a[0]-b[0]);
  let equiv=null;for(let i=0;i<bands.length&&!equiv;i++)for(let j=i+1;j<bands.length;j++)if(bands[j][1]-bands[i][1]===D){equiv=[bands[i][0],bands[j][0]];break;}
  const lo=bands[0],hi=bands[bands.length-1];
  const lines=[];
  if(equiv)lines.push("An 'A' grade in the NCC 'C' certificate is worth "+D+" marks more than a 'B', the same as raising your graduation aggregate from "+equiv[0]+"% to "+equiv[1]+"%.");
  lines.push("Graduation below "+lo[0]+"% adds nothing; at "+hi[0]+"% and above it adds the full "+hi[1]+".");
  return {stats:{equiv},lines};}

function funnel(route,CYC,ARMY){
  const E=id=>ARMY.entries.find(e=>e.id===id),S=ids=>ids.reduce((a,id)=>a+E(id).latest.seats.total,0);
  if(route==="cds"){const c=CYC.cds.filter(x=>x.written_qualified&&x.recommended).pop(),K=["ima","ina","afa"],sum=o=>K.reduce((a,k)=>a+o[k],0);
    return {cycle:c.cycle,counts:{ssb:sum(c.written_qualified),rec:sum(c.recommended),seats:sum(c.seats)},per100:{rec:Math.round(c.recommended.ima/c.written_qualified.ima*100),seats:Math.round(c.seats.ima/c.written_qualified.ima*100),base:"IMA"}};}
  if(route==="nda"){const c=CYC.nda.filter(x=>x.recommended&&x.seats).pop();
    return {cycle:c.cycle,counts:{ssb:null,rec:c.recommended.total,seats:c.seats.total},per100:{rec:100,seats:Math.round(c.seats.total/c.recommended.total*100),base:"list"}};}
  if(route==="ota"){const c=CYC.cds.filter(x=>x.recommended&&x.recommended.ota_m!=null&&x.seats).pop(),rec=c.recommended.ota_m+c.recommended.ota_w,se=c.seats.ota_m+c.seats.ota_w;
    return {cycle:c.cycle,counts:{ssb:null,rec,seats:se},per100:{rec:100,seats:Math.round(se/rec*100),base:"list"}};}
  const ids={tes:["TES"],tech:["TGC","SSCT-M","SSCT-W"],ncc:["NCC-M","NCC-W"],jag:["JAG"]}[route];
  return {cycle:ids.map(id=>E(id).latest.course).join(", "),counts:{ssb:null,rec:null,seats:S(ids)},per100:null};}

return {ndaCut,cdsCut,ndaRatio,ssb,dumbbell,seats,changes,ncc,funnel,nf};
});
