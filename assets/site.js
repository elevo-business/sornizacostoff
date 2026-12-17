(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header: mobile menu, scrolled state ---------- */
  const top = document.getElementById("top");
  const menuBtn = document.getElementById("menu-btn");
  const nav = document.getElementById("main-nav");
  if (menuBtn && nav) {
    menuBtn.addEventListener("click", () => {
      const open = menuBtn.getAttribute("aria-expanded") !== "true";
      menuBtn.setAttribute("aria-expanded", open);
      nav.classList.toggle("open", open);
    });
    nav.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
      menuBtn.setAttribute("aria-expanded", "false");
      nav.classList.remove("open");
    }));
  }

  /* ---------- Mobile CTA bar (hidden while a contact block is on screen) ---------- */
  const mcta = document.getElementById("mcta");
  const contact = document.getElementById("kontakt") || document.getElementById("anfrage");
  const onScroll = () => {
    if (top) top.classList.toggle("scrolled", scrollY > 8);
    if (!mcta) return;
    let hide = false;
    if (contact) { const r = contact.getBoundingClientRect(); hide = r.top < innerHeight && r.bottom > 0; }
    mcta.classList.toggle("show", scrollY > 600 && !hide);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Reveal on scroll ---------- */
  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.remove("pre"); io.unobserve(en.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".reveal").forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("pre"); io.observe(el); }
    });
  }

  /* ---------- Four stations: the logo arc is the tab bar ---------- */
  const stops = [...document.querySelectorAll(".stop")];
  const panels = [...document.querySelectorAll(".panel")];
  const prog = document.getElementById("arc-prog");
  if (stops.length && prog) {
    const len = prog.getTotalLength();
    const reach = stops.map(s => +s.dataset.reach);
    prog.style.strokeDasharray = len;
    const select = (i, focus) => {
      stops.forEach((s, j) => { s.setAttribute("aria-selected", j === i); s.tabIndex = j === i ? 0 : -1; });
      panels.forEach((p, j) => p.classList.toggle("on", j === i));
      prog.style.strokeDashoffset = len * (1 - reach[i]);
      if (focus) stops[i].focus();
    };
    stops.forEach((s, i) => {
      s.addEventListener("click", () => select(i));
      s.addEventListener("keydown", e => {
        if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); select((i + 1) % stops.length, true); }
        if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); select((i + stops.length - 1) % stops.length, true); }
      });
    });
    select(0);
  }

  /* ---------- Practice examples slider ---------- */
  document.querySelectorAll("[data-slider]").forEach(sl => {
    const track = sl.querySelector(".ex-track");
    const btns = sl.querySelectorAll(".ex-btn");
    if (!track) return;
    const step = () => { const c = track.querySelector(".chat"); return c ? c.getBoundingClientRect().width + 24 : track.clientWidth; };
    const sync = () => {
      const max = track.scrollWidth - track.clientWidth - 4;
      btns.forEach(b => { b.disabled = (+b.dataset.dir < 0) ? track.scrollLeft <= 4 : track.scrollLeft >= max; });
    };
    btns.forEach(b => b.addEventListener("click", () => track.scrollBy({ left: +b.dataset.dir * step(), behavior: reduced ? "auto" : "smooth" })));
    track.addEventListener("scroll", sync, { passive: true });
    addEventListener("resize", sync);
    sync();
  });

  /* ---------- Self-test (Kapitel 6) ----------
     Fragen, Punkte, Auswertung und Ergebnistexte wörtlich aus dem Prototyp von
     Sorniza Costoff (Selbsttest_costoff.html). Es wird nichts gespeichert.
     Themen: K = Karriere-Coaching, B = Bewerbungstraining & Outplacement, O = Onboarding,
     X = Executive Coaching. Q = Punkte für das Thema aus Frage 1. "OTHER" in Frage 1
     führt direkt zum Hinweis für Unternehmen und nahestehende Personen. */
  const quiz = document.getElementById("quiz");
  if (!quiz) return;
  const CAL = quiz.dataset.cal;
  const ROOT = quiz.dataset.root || "./";
  const Q = [
    { t: "Was beschreibt Ihre Situation am besten?", o: [
      ["Ich will mich verändern, weiß aber noch nicht wohin.", { K: 3 }],
      ["Mein Job endet, oder eine Trennung steht im Raum.", { B: 3 }],
      ["Ich habe eine neue Rolle zugesagt oder starte bald.", { O: 3 }],
      ["Ich bin in meiner Führungsrolle und will wirksamer führen.", { X: 3 }],
      ["Ich suche Unterstützung für jemand anderen: für Mitarbeitende oder eine nahestehende Person.", "OTHER"] ] },
    { t: "Wie klar ist Ihr Ziel?", o: [
      ["Ich habe noch keine klare Richtung.", { K: 2 }],
      ["Ich habe zwei oder drei Optionen und kann mich nicht entscheiden.", { K: 2 }],
      ["Das Ziel ist klar, mir fehlt der Weg dorthin.", { B: 1, Q: 1 }],
      ["Ziel und Weg sind klar, mir fehlt die Umsetzungskraft.", { Q: 2 }],
      ["Ich setze um, aber die Ergebnisse sind nicht so, wie ich sie mir wünsche.", { Q: 2 }] ] },
    { t: "Was wünschen Sie sich von Ihrem Coach?", o: [
      ["Klare Orientierung, wohin die Reise geht.", { K: 2 }],
      ["Eine Strategie und konkretes Know-how für die Umsetzung.", { B: 1, Q: 1 }],
      ["Jemanden, der mich in der neuen Rolle begleitet und mir den Rücken stärkt.", { O: 2 }],
      ["Einen ehrlichen Spiegel für meine Wirkung und meine Muster.", { X: 2 }],
      ["Schnelle, praktische Hilfe, wenn es im Alltag brennt.", { Q: 1 }],
      ["Von allem etwas.", { Q: 1 }] ] },
    { t: "Was hält Sie am meisten auf?", o: [
      ["Ich weiß nicht genau, was ich wirklich will.", { K: 2 }],
      ["Ich weiß nicht, wie ich am Markt ankomme.", { B: 2 }],
      ["Ich weiß nicht, wie ich strategisch am besten vorgehe.", { B: 1, K: 1 }],
      ["Ein Muster, das sich immer wiederholt.", { X: 2 }],
      ["Vor allem fehlen mir Zeit und Energie.", { Q: 1 }],
      ["Ich weiß noch nicht, wie ich in der neuen Rolle meinen Platz finde.", { O: 2 }],
      ["Ich weiß es nicht genau.", { Q: 1 }] ] },
    { t: "Wie sicher fühlen Sie sich in Ihrer aktuellen Rolle?", o: [
      ["Sicher, aber es gibt Spannungen.", { X: 1, K: 1 }],
      ["Meine Position ist unsicher.", { K: 1, B: 1 }],
      ["Ich habe meine Position verloren.", { B: 3 }],
      ["Ich bin gerade neu in der Position und fühle mich noch unsicher.", { O: 3 }] ] },
    { t: "Was soll nach der Begleitung anders sein?", o: [
      ["Ich habe Klarheit gewonnen.", { K: 2 }],
      ["Ich habe eine Entscheidung getroffen, hinter der ich stehe.", { K: 2 }],
      ["Ich habe einen neuen Vertrag.", { B: 2 }],
      ["Ich bin in der neuen Rolle sicher angekommen.", { O: 2 }],
      ["Ich führe wirksamer, ohne mehr Stunden zu arbeiten.", { X: 2 }] ] }
  ];
  const R = {
    K: ["Karriere-Coaching", "Sie spüren, dass sich etwas ändern muss, und suchen Ihre Richtung. Im Karriere-Coaching klären wir, was Sie wirklich antreibt, welche Optionen zu Ihnen passen und welche am Markt funktionieren. Am Ende steht eine Entscheidung, hinter der Sie stehen, und ein Plan, um sie umzusetzen.",
      "So arbeiten wir im Programm „Auf der Suche nach Richtung“: mit gründlicher Analyse, auf Wunsch mit Hogan-Persönlichkeitsdiagnostik, und mit einer Strategie für die Umsetzung."],
    B: ["Bewerbungstraining & Outplacement", "Sie wissen, wohin Sie wollen, oder müssen schnell wieder Fuß fassen. Wir schärfen Ihr Profil, entwickeln eine Strategie für Ihre Bewerbung und bereiten Sie auf Gespräche und Verhandlungen vor. Wenn Ihr Arbeitgeber ein Outplacement anbietet, kann er die Kosten übernehmen.",
      "So arbeiten wir im Programm „Rund um die Trennung“: von der Standortbestimmung und Positionierung über Unterlagen und LinkedIn bis zur Vorbereitung auf Gespräche und Verhandlungen, auf Wunsch mit Hogan-Persönlichkeitsdiagnostik."],
    O: ["Onboarding", "Die neue Rolle steht an oder hat gerade begonnen. In den ersten Monaten entscheidet sich viel: wie Sie wahrgenommen werden, welche Allianzen entstehen und wo Sie wirksam werden.",
      "So arbeiten wir im Programm „Start in die neue Rolle“: Ich begleite Sie über die ersten 100 Tage und durch die Probezeit."],
    X: ["Executive Coaching", "Sie wollen bewusster Einfluss nehmen, Ihre Ressourcen gezielter einsetzen und nachhaltige Ergebnisse erzielen, ohne mehr Stunden zu arbeiten. Wir setzen bei Ihren Stärken an und bauen sie aus: in Kommunikation, Präsenz, Selbst- und Stressmanagement. Muster, die Sie Kraft kosten, machen wir sichtbar und entwickeln neue Handlungsoptionen. So erweitern Sie Ihr Verhaltensrepertoire.",
      "So arbeiten wir im Programm „Mitten in der Führung“: an Ihren konkreten Führungssituationen, auf Wunsch mit Hogan-Persönlichkeitsdiagnostik als Grundlage."]
  };
  const T = { K: ["Auf der Suche nach Richtung", "„Ich will etwas ändern, weiß aber nicht, was.“"], B: ["Rund um die Trennung", "„Mein Job endet.“"], O: ["Start in die neue Rolle", "„Die Zusage ist da.“"], X: ["Mitten in der Führung", "„Ich will wirksamer führen.“"] };
  const W = "Zwischen den Sitzungen erreichen Sie mich per WhatsApp oder einen anderen Messenger, nach jeder Sitzung erhalten Sie eine schriftliche Zusammenfassung.";
  const WISH = ["Sie wünschen sich Orientierung. Im Erstgespräch schauen wir als Erstes, wohin Ihre Reise gehen kann.", "Sie wünschen sich Strategie und Know-how für die Umsetzung. Ich kenne die Auswahl von Führungskräften von der anderen Seite des Tisches und weiß, was wirkt.", "Sie wünschen sich Rückhalt in der neuen Rolle. Zwischen den Sitzungen erreichen Sie mich per WhatsApp oder einen anderen Messenger.", "Sie wünschen sich einen ehrlichen Spiegel. Den bekommen Sie, direkt und wertschätzend.", "Sie wünschen sich schnelle Hilfe im Alltag. Genau dafür gibt es die Begleitung per WhatsApp oder einen anderen Messenger zwischen den Sitzungen.", "Sie wünschen sich von allem etwas. Genau so arbeite ich: Ich verbinde psychologische Tiefe mit Strategie und begleite Sie bis in den Alltag."];
  const L = "ABCDEFG", ORDER = ["K", "B", "O", "X"], Q1C = ["K", "B", "O", "X"];
  const HREF = { K: "karriere-coaching/", B: "karriere-coaching/bewerbungstraining-akut/", O: "onboarding-coaching/", X: "fuehrungskraeftecoaching/" };

  let step = 0;
  const a = Array(Q.length).fill(null);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const head = (label, pct) => `<div class="quiz-top"><span>${label}</span><b>${pct}&nbsp;%</b></div><div class="bar"><i style="width:${pct}%"></i></div>`;
  const toTop = () => { if (quiz.getBoundingClientRect().top < 0) quiz.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" }); };
  const restart = () => { a.fill(null); step = 0; render(); toTop(); };

  function score() {
    const s = { K: 0, B: 0, O: 0, X: 0 }; const q1 = Q1C[a[0]];
    Q.forEach((q, n) => { const v = q.o[a[n]][1]; for (const k in v) s[k === "Q" ? q1 : k] += v[k]; });
    const best = Math.max(...ORDER.map(c => s[c])); const tied = ORDER.filter(c => s[c] === best);
    return { s, main: tied.includes(q1) ? q1 : tied[0] };
  }

  function render() {
    const item = Q[step];
    quiz.innerHTML = `${head(`Frage ${step + 1} von ${Q.length}`, Math.round(step / Q.length * 100))}
      <h3>${esc(item.t)}</h3>
      <div class="answers" role="group" aria-label="Antworten">
        ${item.o.map((o, k) => `<button type="button" class="answer" data-k="${k}" aria-pressed="${a[step] === k}">${esc(o[0])}</button>`).join("")}
      </div>
      <div class="quiz-nav"><button type="button" class="linkbtn" id="q-back" ${step === 0 ? "disabled" : ""}>← Zurück</button><button type="button" class="linkbtn" id="q-reset">Neu beginnen</button></div>`;
    quiz.querySelectorAll(".answer").forEach(b => b.onclick = () => {
      a[step] = +b.dataset.k;
      quiz.querySelectorAll(".answer").forEach(x => x.setAttribute("aria-pressed", x === b));
      setTimeout(() => {
        if (step === 0 && Q[0].o[a[0]][1] === "OTHER") other();
        else if (step < Q.length - 1) { step++; render(); }
        else result();
        toTop();
      }, 240);
    });
    quiz.querySelector("#q-back").onclick = () => { if (step > 0) { step--; render(); } };
    quiz.querySelector("#q-reset").onclick = restart;
  }

  function result() {
    const { main } = score(); const r = R[main];
    const calUrl = `${CAL}?a1=${encodeURIComponent("Selbsttest: " + T[main][0] + " · Wunsch " + L[a[2]])}`;
    quiz.innerHTML = `${head("Ihr Ergebnis", 100)}
      <div class="result">
        <p class="micro strong">Vielen Dank fürs Ausfüllen. Hier ist Ihr Ergebnis:</p>
        <p class="label">${esc(T[main][0])}</p>
        <h3>${esc(T[main][1])}</h3>
        <p>${esc(r[1])}</p>
        <p class="q-box">${esc(WISH[a[2]])}</p>
        ${a[1] === 3 ? `<p class="q-box">Sie scheinen nah an Ihrem Ziel zu sein. Vielleicht braucht es bis dahin gar nicht mehr viel.</p>` : ""}
        <p class="fit"><b>${esc(r[2])}</b> ${esc(W)}</p>
        <p>Im kostenfreien und vertraulichen Erstgespräch erhalten Sie erste Impulse und ein erstes Sparring zu Ihrer Situation.</p>
        <div class="cta">
          <a class="btn" href="${esc(calUrl)}" target="_blank" rel="noopener">Erstgespräch zu Ihrem Ergebnis vereinbaren <span class="arrow" aria-hidden="true">→</span></a>
          <a class="tlink" href="${ROOT}${HREF[main]}">Mehr zu ${esc(r[0])}</a>
        </div>
        <p class="micro strong">30 Minuten · kostenfrei · vertraulich</p>
        <div class="quiz-nav"><button type="button" class="linkbtn" id="q-back">← Letzte Frage ändern</button><button type="button" class="linkbtn" id="q-reset">Test neu starten</button></div>
      </div>`;
    quiz.querySelector("#q-back").onclick = () => { step = Q.length - 1; render(); };
    quiz.querySelector("#q-reset").onclick = restart;
  }

  function other() {
    quiz.innerHTML = `${head("Ihr Ergebnis", 100)}
      <div class="result">
        <p class="micro strong">Vielen Dank fürs Ausfüllen.</p>
        <h3>Schön, dass Sie an andere denken</h3>
        <p>Für Unternehmen begleite ich Führungskräfte sowie Expertinnen und Experten in Veränderung: im Outplacement, beim Onboarding in eine neue Rolle und im Executive Coaching. Professionell, vertraulich und exklusiv im Einzelmandat.</p>
        <p class="q-box">Sie denken an eine nahestehende Person? Geben Sie diese Seite gern weiter. Das Erstgespräch ist kostenfrei und vertraulich, und die Person entscheidet selbst.</p>
        <div class="cta"><a class="btn" href="${ROOT}outplacement-unternehmen/">Angebote für Unternehmen <span class="arrow" aria-hidden="true">→</span></a></div>
        <div class="quiz-nav"><button type="button" class="linkbtn" id="q-back">← Zurück</button><button type="button" class="linkbtn" id="q-reset">Test neu starten</button></div>
      </div>`;
    quiz.querySelector("#q-back").onclick = () => { step = 0; render(); };
    quiz.querySelector("#q-reset").onclick = restart;
  }

  render();
})();
