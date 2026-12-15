// Defence Entry Atlas – eligibility engine (runs in the browser; also used by the test runner)
(function (root) {
  function cmp(a, b) { return a < b ? -1 : a > b ? 1 : 0; } // ISO date strings compare correctly
  function ageOn(dob, ref) {
    const d = new Date(dob + "T00:00:00Z"), r = new Date(ref + "T00:00:00Z");
    let a = r.getUTCFullYear() - d.getUTCFullYear();
    if (r.getUTCMonth() < d.getUTCMonth() || (r.getUTCMonth() === d.getUTCMonth() && r.getUTCDate() < d.getUTCDate())) a--;
    return a;
  }
  // profile: {dob:'YYYY-MM-DD', sex:'male'|'female', marital:'unmarried'|'married'|'widow_issueless'|'divorcee_issueless'|'widowed_or_divorced_with_children',
  //           edu:'12_appearing'|'12_pass'|'degree_final'|'degree', stream12:'pcm'|'pm'|'other', degree:'engineering'|'bsc_physics'|'other'|null, cpl:bool}
  function checkCourse(c, p) {
    const reasons = [];
    // age
    let from = c.dob_from;
    if (c.dob_from_cpl && p.cpl) from = c.dob_from_cpl;
    if (cmp(p.dob, from) < 0) reasons.push("Born before " + from + " (too old)");
    if (cmp(p.dob, c.dob_to) > 0) reasons.push("Born after " + c.dob_to + " (too young)");
    // sex
    if (c.sexes.indexOf(p.sex) < 0) reasons.push(p.sex === "female" ? "Open to men only" : "Open to women only");
    // marital status
    const m = p.marital;
    if (m !== "unmarried") {
      let ok = false;
      if (m === "married" && c.marital.indexOf("married_25plus") >= 0 && ageOn(p.dob, "2028-01-01") >= 25) ok = true;
      if ((m === "widow_issueless" || m === "divorcee_issueless") && p.sex === "female" && c.marital.indexOf(m) >= 0) ok = true;
      if (!ok) reasons.push(
        (m === "married" && c.marital.indexOf("married_25plus") >= 0) ? "Married candidates are accepted only if aged 25 or above" :
        (p.sex === "male" && (m === "widow_issueless" || m === "divorcee_issueless")) ? "Male divorcees and widowers are not treated as unmarried" :
        "Only unmarried candidates" + (c.marital.length > 1 ? " (or the listed exceptions)" : "") + " are eligible");
    }
    // education
    const e = c.edu;
    if (e.min === "12th") {
      if (["12_appearing", "12_pass", "degree_final", "degree"].indexOf(p.edu) < 0) reasons.push("Needs Class 12 (or appearing)");
      if (e.stream === "pcm" && p.stream12 !== "pcm") reasons.push("Needs Physics, Chemistry and Mathematics in Class 12");
    } else if (e.min === "degree") {
      if (["degree_final", "degree"].indexOf(p.edu) < 0) reasons.push("Needs a degree (final-year students may apply)");
      else {
        if (e.stream === "ina" && !(p.degree === "engineering" || (p.degree === "bsc_physics" && (p.stream12 === "pcm" || p.stream12 === "pm"))))
          reasons.push("Needs an engineering degree, or a B.Sc. with Physics plus Physics and Maths in Class 12");
        if (e.stream === "afa" && !(p.degree === "engineering" || p.stream12 === "pcm" || p.stream12 === "pm"))
          reasons.push("Needs Physics and Maths in Class 12, or a Bachelor of Engineering");
      }
    }
    // Army direct entries and AFCAT
    const checks = [];
    const pm12 = p.stream12 === "pcm" || p.stream12 === "pm";
    const deg = ["degree_final", "degree"].indexOf(p.edu) >= 0;
    if (e.min === "afcat_fly") {
      if (!deg) reasons.push("Needs a degree (final-year students may apply)");
      if (!pm12) reasons.push("Needs Physics and Maths in Class 12");
    } else if (e.min === "afcat_tech") {
      if (!pm12) reasons.push("Needs Physics and Maths in Class 12");
      if (!deg) reasons.push("Needs an engineering degree (final-year students may apply)");
      else if (p.degree === "engineering") checks.push("Your engineering discipline must be on the notice's list for Aeronautical Engineer (Electronics) or (Mechanical)");
      else if (p.degree === "bsc_physics") checks.push("Open to B.Sc. Physics graduates only with an M.Sc. in Electronics (Electronics branch)");
      else reasons.push("Needs a four-year engineering degree (or B.Sc. Physics with M.Sc. Electronics)");
    }   // things the person must confirm (not failures)
    if (e.min === "tes") {
      if (["12_pass", "degree_final", "degree"].indexOf(p.edu) < 0) reasons.push("Needs Class 12 already passed (students still appearing cannot apply)");
      if (p.stream12 !== "pcm") reasons.push("Needs Physics, Chemistry and Mathematics in Class 12");
      else if (p.pcm_pct == null || p.pcm_pct === "") checks.push("Your PCM aggregate must be " + e.pcm_pct + "% or more");
      else if (+p.pcm_pct < e.pcm_pct) reasons.push("Needs at least " + e.pcm_pct + "% aggregate in Physics, Chemistry and Maths (you entered " + p.pcm_pct + "%)");
      if (p.jee === false) reasons.push("Must have appeared in " + e.jee);
      else if (p.jee == null) checks.push("You must have appeared in " + e.jee);
    } else if (e.min === "eng") {
      if (["degree_final", "degree"].indexOf(p.edu) < 0) reasons.push("Needs an engineering degree (final-year students may apply)");
      else if (p.degree !== "engineering") reasons.push("Needs a B.E. or B.Tech in a notified engineering stream");
      else if (!p.eng_branch || p.eng_branch === "other") checks.push("Your exact stream must appear in the notice's stream table");
      else if (e.branches.indexOf(p.eng_branch) < 0) reasons.push("Your stream has no seats in this course");
      if (e.final_year && p.edu === "degree_final") checks.push("Final-year students must show proof of passing by " + e.proof_by);
    } else if (e.min === "ncc") {
      if (["degree_final", "degree"].indexOf(p.edu) < 0) reasons.push("Needs a degree (final-year students may apply)");
      if (p.ncc_c === "A" || p.ncc_c === "B") { /* meets the grade */ }
      else if (p.ncc_c === "C") reasons.push("Needs at least a 'B' grade in the NCC 'C' certificate");
      else if (p.ncc_c === "none") reasons.push("Needs an NCC 'C' certificate with at least a 'B' grade (wards of Army battle casualties excepted)");
      else checks.push("Needs an NCC 'C' certificate with at least a 'B' grade");
      if (e.final_year && p.edu === "degree_final") checks.push("Final-year exams must finish, and proof of passing reach the Army, by " + e.proof_by);
    } else if (e.min === "law") {
      if (p.degree !== "law") reasons.push("Needs an LLB degree (3-year or 5-year)");
      else {
        if (p.edu !== "degree") reasons.push("Must already hold the LLB degree and marksheet; final-year students cannot apply");
        if (p.llb_pct == null || p.llb_pct === "") checks.push("Needs at least " + e.llb_pct + "% aggregate in the LLB");
        else if (+p.llb_pct < e.llb_pct) reasons.push("Needs at least " + e.llb_pct + "% aggregate in the LLB (you entered " + p.llb_pct + "%)");
        if (p.clat === false) reasons.push("Needs a " + e.clat + " score");
        else if (p.clat == null) checks.push("Needs a " + e.clat + " score");
      }
    }
    const onlyYoung = reasons.length === 1 && /too young/.test(reasons[0]);
    const status = reasons.length === 0 ? (checks.length ? "check" : "yes") : onlyYoung ? "later" : "no";
    return { id: c.id, name: c.name, eligible: reasons.length === 0, status: status, reasons: reasons, checks: checks, proof_by: c.proof_by || null };
  }

  // ---- the next course, once the notified one has closed ----
  // Each new course moves the birth-date window on by the gap between courses (6 months for
  // twice-yearly entries). The next course is not notified, so a fit is "check", never "yes".
  function addMonths(iso, n) {
    const y = +iso.slice(0, 4), m = +iso.slice(5, 7) - 1 + n, d = iso.slice(8, 10);
    const yy = y + Math.floor(m / 12), mm = ((m % 12) + 12) % 12 + 1;
    return yy + "-" + String(mm).padStart(2, "0") + "-" + d;
  }
  function projectCourse(c, months, opt) {
    opt = opt || {};
    const e = Object.assign({}, c.edu);
    if (e.proof_by) e.proof_by = addMonths(e.proof_by, months);
    if (e.jee && opt.jeeYear) e.jee = e.jee.replace(/\d{4}/, String(opt.jeeYear));
    return Object.assign({}, c, { dob_from: addMonths(c.dob_from, months), dob_to: addMonths(c.dob_to, months),
      dob_from_cpl: c.dob_from_cpl ? addMonths(c.dob_from_cpl, months) : null, edu: e, projected: true,
      proof_by: c.proof_by ? addMonths(c.proof_by, months) : (e.proof_by || null) });
  }
  function checkNext(c, p, months, opt) {
    const n = projectCourse(c, months, opt);
    let q = p, extra = [];
    if (n.edu.min === "tes" && p.edu === "12_appearing") {
      q = Object.assign({}, p, { edu: "12_pass" });
      extra.push("You can apply once your Class 12 result is out, if it is declared before the notice closes");
    }
    const r = checkCourse(n, q);
    const dates = "born " + n.dob_from + " to " + n.dob_to;
    if (r.status === "yes" || r.status === "check") {
      r.status = "check";
      r.checks = ["Next course not notified yet. If it follows the last one, it takes those " + dates].concat(extra, r.checks);
    } else if (r.status === "later") {
      r.reasons = r.reasons.map(function (x) { return /too young/.test(x) ? "Too young for the next course too (expected: " + dates + ")" : x; });
    } else {
      r.reasons = r.reasons.map(function (x) { return /too old/.test(x) ? "Too old for the next course (expected: " + dates + ")" : x; });
    }
    r.projected = { dob_from: n.dob_from, dob_to: n.dob_to, months: months };
    return r;
  }
  function armyCourses(army) {
    return army.entries.map(function (en) {
      const L = en.latest;
      return { id: en.id, name: en.name + " (" + L.course + ")", group: "army", sexes: en.sexes, marital: ["unmarried"],
               dob_from: L.dob_from, dob_to: L.dob_to, edu: L.edu, proof_by: L.edu.proof_by || null };
    });
  }
  function afcatCourses(af) {
    return af.courses.map(function (c) {
      return { id: c.id, name: "AFCAT " + c.short, group: "afcat", sexes: af.sexes, marital: ["unmarried"],
               dob_from: c.dob_from, dob_to: c.dob_to, dob_from_cpl: c.dob_from_cpl || null, edu: c.edu };
    });
  }
  function evaluateAfcat(af, p) { return afcatCourses(af).map(function (c) { return checkCourse(c, p); }); }
  function evaluateArmy(army, p) { return armyCourses(army).map(function (c) { return checkCourse(c, p); }); }
  function evaluate(rules, p) {
    return rules.exams.map(function (ex) {
      return { exam: ex.id, name: ex.name, last_date: ex.last_date, exam_date: ex.exam_date, results: ex.courses.map(function (c) { return checkCourse(c, p); }) };
    });
  }
  const api = { projectCourse: projectCourse, checkNext: checkNext, addMonths: addMonths, evaluate: evaluate, evaluateArmy: evaluateArmy, armyCourses: armyCourses, afcatCourses: afcatCourses, evaluateAfcat: evaluateAfcat, checkCourse: checkCourse, ageOn: ageOn };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.OEN = api;
})(this);
