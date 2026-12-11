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

  /* ---------- Form "Anfrage für Unternehmen" (Web3Forms; key in data-access-key) ---------- */
  const form = document.getElementById("req");
  if (form) {
    const msg = document.getElementById("form-msg");
    const show = (title, text, err) => {
      msg.innerHTML = "";
      const b = document.createElement("b"); b.textContent = title;
      msg.append(b, document.createTextNode(text));
      msg.classList.toggle("err", !!err);
      msg.hidden = false;
    };
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const bad = [...form.querySelectorAll("[required]")].find(el => !el.checkValidity());
      if (bad) { bad.focus(); if (bad.reportValidity) bad.reportValidity(); return; }
      const key = form.dataset.accessKey;
      if (!key) {
        show("Das Formular wird gerade eingerichtet.", " Ihre Anfrage wurde noch nicht versendet. Bitte schreiben Sie mir direkt an contact@costoff.de.", true);
        return;
      }
      const data = Object.fromEntries(new FormData(form));
      if (data.botcheck) return;
      const btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ access_key: key, subject: `Anfrage für Unternehmen über costoff.de: ${data.anliegen}`, from_name: "costoff.de", ...data })
        });
        const out = await res.json();
        if (!res.ok || !out.success) throw new Error(out.message || res.status);
        form.reset();
        show("Vielen Dank für Ihre Anfrage.", " Sie erhalten eine persönliche Antwort.");
      } catch (err) {
        show("Das hat leider nicht geklappt.", " Bitte versuchen Sie es noch einmal oder schreiben Sie mir direkt an contact@costoff.de.", true);
      } finally {
        btn.disabled = false;
      }
    });
  }

  /* ---------- Self-test (Kapitel 6) ----------
     PLATZHALTER: Fragen, Punkte und Ergebnistexte werden durch den Prototyp von
     Sorniza Costoff ersetzt. Die Ergebnisse heißen wie die vier Stationen. */
  const quiz = document.getElementById("quiz");
  if (!quiz) return;
  const CAL = quiz.dataset.cal;
  const ROOT = quiz.dataset.root || "./";
  const P = {
    A: { name: "Auf der Suche nach Richtung", offer: "Karriere-Coaching", href: "karriere-coaching/",
         text: "Wir finden heraus, welcher nächste Schritt wirklich zu Ihnen passt und wie Sie ihn erreichen." },
    B: { name: "Rund um die Trennung", offer: "Bewerbungstraining & Outplacement", href: "karriere-coaching/bewerbungstraining-akut/",
         text: "Wir bringen Lebenslauf, LinkedIn, Vorstellungsgespräch und Gehaltsverhandlung auf den Punkt. Damit Sie zügig weiterkommen und nicht unter Wert unterschreiben." },
    C: { name: "Start in die neue Rolle", offer: "Onboarding", href: "onboarding-coaching/",
         text: "Wir bereiten die ersten 100 Tage gezielt vor, besprechen knifflige Situationen, erarbeiten Ziele und eine Netzwerkstrategie und begleiten Sie sicher durch die Probezeit." },
    D: { name: "Mitten in der Führung", offer: "Executive Coaching", href: "fuehrungskraeftecoaching/",
         text: "Wir setzen bei Ihren Stärken an und bauen sie aus: in Kommunikation, Präsenz, Selbst- und Stressmanagement." },
    N: { name: "Im Moment brauchen Sie kein Coaching",
         text: "Ihre Antworten klingen nach Klarheit und Tatkraft. Wenn sich das ändert, machen Sie den Test einfach noch einmal." }
  };
  const Q = [
    { q: "Wie würden Sie Ihre berufliche Situation gerade beschreiben?", a: [
      ["Ich bin im Job, aber zunehmend unzufrieden.", { A: 3 }],
      ["Mein Job endet oder ist bereits beendet.", { B: 3 }],
      ["Ich habe eine neue Position zugesagt oder starte bald.", { C: 3 }],
      ["Ich führe und will wirksamer führen.", { D: 3 }],
      ["Eigentlich läuft alles gut. Ich will mich nur orientieren.", { N: 3 }] ] },
    { q: "Wie lange beschäftigt Sie das Thema schon?", a: [
      ["Erst seit Kurzem.", { N: 1 }],
      ["Seit einigen Monaten.", { A: 1, D: 1 }],
      ["Es kommt immer wieder, egal was ich versuche.", { D: 2, A: 1 }],
      ["Es ist akut, jetzt muss etwas passieren.", { B: 2, C: 1 }] ] },
    { q: "Was passiert, wenn Sie an das Thema denken?", a: [
      ["Ich gehe es an, sobald ich Zeit habe.", { N: 2 }],
      ["Ich schiebe es vor mir her.", { A: 2, D: 1 }],
      ["Ich frage mich, ob es diesmal klappt.", { C: 2, B: 1 }],
      ["Ich weiß nicht, wo ich anfangen soll.", { A: 2, B: 1 }] ] },
    { q: "Wie gut setzen Sie Ihre Vorhaben gerade um?", a: [
      ["Gut, mir fehlt nur die Richtung.", { A: 2 }],
      ["Ich weiß, was zu tun wäre, komme aber nicht ins Tun.", { D: 2, A: 1 }],
      ["Mir fehlt das Handwerkszeug, etwa für Lebenslauf oder Gespräche.", { B: 2 }],
      ["Gut. Ich brauche eigentlich keine Unterstützung.", { N: 2 }] ] },
    { q: "Wie stark ist der Druck gerade?", a: [
      ["Kaum spürbar.", { N: 2 }],
      ["Spürbar, aber im Griff.", { A: 1, D: 1 }],
      ["Hoch. Er kostet mich Schlaf oder Energie.", { D: 2, B: 1 }],
      ["Sehr hoch. Es gibt eine Frist.", { B: 2, C: 1 }] ] },
    { q: "Welche Unterstützung wünschen Sie sich am meisten?", a: [
      ["Eine fundierte Analyse meiner Stärken und Motive.", { A: 2 }],
      ["Eine Strategie für Bewerbung, Profil und Netzwerk.", { B: 2, A: 1 }],
      ["Einen Sparringspartner für die ersten Monate.", { C: 2 }],
      ["Konkrete Arbeit an meinen Führungsthemen.", { D: 2 }],
      ["Eigentlich nur einen kurzen Impuls.", { N: 2 }] ] }
  ];
  let step = -1, picks = [];
  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const head = (label, pct) => `<div class="quiz-top"><span>${label}</span><b>${pct}&nbsp;%</b></div><div class="bar"><i style="width:${pct}%"></i></div>`;
  const calFor = r => `${CAL}?a1=${encodeURIComponent(`Selbsttest: ${r.name}`)}`;

  function intro() {
    quiz.innerHTML = `${head("Selbsttest", 0)}
      <h3>Sechs kurze Fragen zu Ihrer beruflichen Situation.</h3>
      <p class="muted">Antworten Sie aus dem Bauch heraus. Es gibt keine richtigen oder falschen Antworten. Ihre Antworten bleiben in Ihrem Browser.</p>
      <div><button class="btn" type="button" id="q-start">Test starten <span class="arrow" aria-hidden="true">→</span></button></div>`;
    quiz.querySelector("#q-start").onclick = () => { step = 0; render(); };
  }
  function render() {
    if (step >= Q.length) return result();
    const item = Q[step];
    quiz.innerHTML = `${head(`Frage ${step + 1} von ${Q.length}`, Math.round(step / Q.length * 100))}
      <h3>${esc(item.q)}</h3>
      <div class="answers" role="group" aria-label="Antworten">
        ${item.a.map((a, i) => `<button type="button" class="answer" data-i="${i}" aria-pressed="${picks[step] === i}">${esc(a[0])}</button>`).join("")}
      </div>
      <div class="quiz-nav"><button type="button" class="linkbtn" id="q-back" ${step === 0 ? "disabled" : ""}>← Zurück</button><button type="button" class="linkbtn" id="q-reset">Neu beginnen</button></div>`;
    quiz.querySelectorAll(".answer").forEach(b => b.onclick = () => {
      picks[step] = +b.dataset.i;
      quiz.querySelectorAll(".answer").forEach(x => x.setAttribute("aria-pressed", x === b));
      setTimeout(() => { step++; render(); }, 240);
    });
    quiz.querySelector("#q-back").onclick = () => { if (step > 0) { step--; render(); } };
    quiz.querySelector("#q-reset").onclick = () => { step = -1; picks = []; intro(); };
  }
  function result() {
    const score = { A: 0, B: 0, C: 0, D: 0, N: 0 };
    picks.forEach((p, i) => { const w = Q[i].a[p][1]; for (const k in w) score[k] += w[k]; });
    const order = ["A", "B", "C", "D"].sort((a, b) => score[b] - score[a]);
    const none = score.N >= 6 && score.N > score[order[0]];
    const best = none ? P.N : P[order[0]];
    quiz.innerHTML = `${head("Ihr Ergebnis", 100)}
      <div class="result">
        <p class="label">${none ? "Ehrliche Einschätzung" : "Ihre Station"}</p>
        <h3>${esc(best.name)}</h3>
        ${best.offer ? `<p class="micro strong">Passende Begleitung: ${esc(best.offer)}</p>` : ""}
        <p>${esc(best.text)}</p>
        <p class="micro">Ihr Ergebnis ist eine gute Grundlage für das Erstgespräch.</p>
        <div class="cta">
          <a class="btn" href="${calFor(best)}" target="_blank" rel="noopener">Erstgespräch vereinbaren <span class="arrow" aria-hidden="true">→</span></a>
          ${best.href ? `<a class="tlink" href="${ROOT}${best.href}">Mehr zu ${esc(best.offer)}</a>` : ""}
        </div>
        <div class="quiz-nav"><button type="button" class="linkbtn" id="q-back">← Letzte Frage ändern</button><button type="button" class="linkbtn" id="q-reset">Neu beginnen</button></div>
      </div>`;
    quiz.querySelector("#q-back").onclick = () => { step = Q.length - 1; render(); };
    quiz.querySelector("#q-reset").onclick = () => { step = -1; picks = []; intro(); };
  }
  intro();
})();
