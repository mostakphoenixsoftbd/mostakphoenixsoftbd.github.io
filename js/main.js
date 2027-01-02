// Builds each page from js/content.js. No need to edit this for content changes.
(function () {
  const S = window.SITE;
  const page = document.body.dataset.page;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ext = (label, url) => url ? `<a href="${esc(url)}"${url.startsWith("http") ? ' target="_blank" rel="noopener"' : ""}>${esc(label)}</a>` : esc(label);
  const tags = list => `<ul class="tags">${list.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`;
  const section = (title, body) => `<section class="band"><h2>${title}</h2><div>${body}</div></section>`;
  const band = section;
  const timeline = rows => `<ol class="timeline">${rows.map(([when, what, more]) =>
    `<li><span class="when">${esc(when)}</span><div><strong>${esc(what)}</strong><p>${esc(more)}</p></div></li>`).join("")}</ol>`;
  const projects = list => `<div class="projects">${list.map(p => `<article><p class="area">${esc(p.area)}</p>
    <h3>${esc(p.title)}</h3><p>${esc(p.text)}</p>${tags(p.tags)}${p.link ? `<p class="more">${ext("View code", p.link)}</p>` : ""}</article>`).join("")}</div>`;

  // Signature drawing: models travel between sites, patient data stays.
  const federation = `<figure class="federation">
    <svg viewBox="0 0 360 170" role="img" aria-label="Three hospitals send model updates to a shared model. Patient data stays at each hospital.">
      ${[[60, "Hospital A"], [180, "Hospital B"], [300, "Hospital C"]].map(([x, n]) => `
        <path class="wire" d="M${x} 112 C ${x} 75, 180 85, 180 46"/>
        <rect x="${x - 54}" y="112" width="108" height="48" rx="2"/>
        <text x="${x}" y="133">${n}</text><text class="small" x="${x}" y="149">data stays here</text>`).join("")}
      <rect class="hub" x="110" y="10" width="140" height="36" rx="2"/><text class="hubtext" x="180" y="33">Shared model</text>
    </svg>
    <figcaption>Federated learning: model updates move, patient records do not.</figcaption></figure>`;

  // Small method diagram for a project card: rows of boxes, top to bottom.
  const diagram = rows => {
    const h = 150 / (rows.length || 1);
    return `<svg viewBox="0 0 180 150" aria-hidden="true">${rows.map((row, i) => {
      const w = 172 / row.length;
      return (i ? `<path d="M90 ${i * h - 5}v10"/>` : "") + row.map((t, j) => `<rect x="${4 + j * w + 1.5}" y="${i * h + 5}" width="${w - 3}" height="${h - 10}" rx="4"/>
        <text x="${4 + j * w + w / 2}" y="${i * h + h / 2 + 3}"${row.length > 2 ? ' class="small"' : ""}>${esc(t)}</text>`).join("");
    }).join("")}</svg>`;
  };

  // Home page list: preprints (newest first), then peer-reviewed papers. Drafts without a venue are left out.
  const pubs = Object.entries(S.publications).sort(([a], [b]) => b.startsWith("Preprints") - a.startsWith("Preprints"))
    .flatMap(([group, list]) => list.filter(p => p.venue).map(p => [p, group.startsWith("Preprints")]));

  const views = {
    home: () => `
      <section class="jobs"><h2>Employment <span>${S.employment.length}</span></h2>${S.employment.map(j => `<article>
        <div class="job-head"><div><h3>${esc(j.title)}</h3><p class="org">${esc(j.org)}</p></div><p class="when">${esc(j.dates)}<br><span>${esc(j.place)}</span></p></div>
        <ul>${j.points.map(t => `<li>${esc(t)}</li>`).join("")}</ul></article>`).join("")}</section>
      <section class="jobs picks"><h2>Selected Projects <span>${S.projects.length}</span></h2>${S.projects.map(p => `<article>
        <div class="thumb">${p.image ? `<img src="${esc(p.image)}" alt="">` : diagram(p.diagram || [])}</div>
        <div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p>${tags(p.tags)}${p.link ? `<p class="more">${ext("View Code", p.link)}</p>` : ""}</div></article>`).join("")}</section>
      <section class="jobs pubs"><h2>Publications <span>${pubs.length}</span></h2>${pubs.map(([p, pre], i) => `<article>
        <p class="num">[${i + 1}]</p><div><h3>${p.links ? ext(p.title, p.links[0][1]) : esc(p.title)}</h3>
        <p class="authors">${esc(p.authors).replace("Mostak Ahmed", "<b>Mostak Ahmed</b>")}</p>
        <p class="venue">${esc(p.venue.replace(/\.$/, ""))}${pre ? " · Preprint, not peer reviewed" : ""}</p></div></article>`).join("")}</section>
      <section class="jobs awards"><h2>Awards &amp; Scholarships <span>${S.awards.length}</span></h2>${S.awards.map(([name, org, year]) => `<article>
        <p><b>${esc(name)}</b> — ${esc(org)} (${esc(year)})</p></article>`).join("")}</section>
      ${band("Research", `<p class="statement">${esc(S.agenda)}</p>${federation}
        <ul class="columns">${S.interests.map(t => `<li>${esc(t)}</li>`).join("")}</ul>`)}
      ${band("News", `<ol class="timeline">${S.news.map(([d, t, u]) => `<li><span class="when">${esc(d)}</span><div><p>${esc(t)} ${u ? ext("Read", u) : ""}</p></div></li>`).join("")}</ol>`)}`,
    publications: () => `` + Object.entries(S.publications).map(([group, list]) =>
      section(esc(group), list.map(p => `<article class="paper${p.venue ? "" : " draft"}"><h3>${esc(p.title)}</h3>
        ${p.authors ? `<p class="authors">${esc(p.authors).replace("Mostak Ahmed", "<b>Mostak Ahmed</b>")}</p>` : ""}
        ${p.venue ? `<p class="venue">${esc(p.venue)}</p>` : ""}
        ${p.links ? `<p class="paper-links">${p.links.map(l => ext(...l)).join("")}</p>` : ""}</article>`).join(""))).join(""),
    projects: () => `<h2 class="vh">All projects</h2>${projects(S.projects)}`,
    resume: () => `<p><button type="button" id="print">Print or save as PDF</button></p>
      ${section("Experience", timeline(S.experience))}
      ${section("Education", timeline(S.education))}
      ${section("Publications", `<ul>${Object.entries(S.publications).filter(([g]) => !g.startsWith("Manuscripts")).flatMap(([g, l]) => l.map(p => `<li>${esc(p.authors)}. ${esc(p.title)}. ${esc(p.venue)}${g.startsWith("Preprints") ? " (Preprint, not peer reviewed.)" : ""}${p.links ? " " + ext(p.links[0][1], p.links[0][1]) : ""}</li>`)).join("")}</ul>`)}
      ${section("Skills", `<dl>${Object.entries(S.skills).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>`)}
      ${section("Service and memberships", `<ul>${S.service.map(s => `<li>${esc(s)}</li>`).join("")}</ul>`)}
      <p><a href="publications.html">All publications</a></p>`,
    contact: () => section("Email", `<p>Write to me about research or collaboration.</p>
      <form id="contact">
        <label>Your name<input name="name" autocomplete="name" required></label>
        <label>Your email<input name="email" type="email" autocomplete="email" required></label>
        <label>Message<textarea name="message" rows="6" required></textarea></label>
        <button type="submit">${S.formEndpoint ? "Send message" : "Open in email app"}</button>
        <p id="status" role="status"></p>
      </form>
      <p>Or email <a href="mailto:${esc(S.email)}">${esc(S.email)}</a> directly.</p>`)
  };

  const nav = [["home", "index.html", "Home"], ["publications", "publications.html", "Publications"], ["projects", "projects.html", "Projects"], ["resume", "resume.html", "Resume"], ["contact", "contact.html", "Contact"]];
  const icons = { "Curriculum Vitae": "fa-solid fa-file-pdf", "Google Scholar": "fa-solid fa-graduation-cap", Email: "fa-solid fa-envelope", LinkedIn: "fa-brands fa-linkedin", ORCID: "fa-brands fa-orcid", GitHub: "fa-brands fa-github", "DU profile": "fa-solid fa-building-columns" };
  const profileLink = ([label, url]) => `<li><i class="${icons[label] || "fa-solid fa-link"}" aria-hidden="true"></i>${ext(label === "Email" ? S.email : label, url)}</li>`;
  const portrait = S.photo ? `<img class="portrait" src="${esc(S.photo)}" width="190" height="200" alt="Portrait of ${esc(S.name)}">` : "";
  const current = nav.find(n => n[0] === page);
  const intro = page === "home"
    ? `<h1>About</h1><p class="headline">${esc(S.headline)}</p>
      <div class="about-box">${S.about.map(t => `<p>${esc(t)}</p>`).join("")}${tags(S.keywords)}</div><p class="tagline">${esc(S.tagline)}</p>
      <dl class="figures">${S.figures.map(([n, l]) => `<div><dt>${esc(n)}</dt><dd>${esc(l)}</dd></div>`).join("")}</dl>`
    : `<h1>${current[2]}</h1>${page === "resume" ? `<p class="printname">${esc(S.name)} · ${esc(S.role.join(", "))} · ${esc(S.email)}</p>` : ""}`;
  document.body.innerHTML = `<a class="skip" href="#main">Skip to content</a>
    <header><div class="wrap"><a class="brand" href="index.html">${esc(S.name)}</a>
      <button type="button" id="menu" aria-expanded="false" aria-controls="nav">Menu</button>
      <nav id="nav">${nav.map(([id, url, label]) => `<a href="${url}"${id === page ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav></div></header>
    <div class="wrap shell">
      <aside>${portrait}<p class="name">${esc(S.name)}</p><p class="title">${S.role.map(esc).join("<br>")}</p>
        <ul>${[["Curriculum Vitae", "resume.html"], ...S.links].map(profileLink).join("")}</ul>
        <p class="place">${esc(S.location)}</p></aside>
      <main id="main" class="content">${intro}${views[page]()}</main>
    </div>
    <footer><div class="wrap"><p class="copy">© ${new Date().getFullYear()} ${esc(S.name)}</p></div></footer>`;

  const menu = document.getElementById("menu");
  menu.addEventListener("click", () => menu.setAttribute("aria-expanded", menu.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", e => { if (e.key === "Escape" && menu.getAttribute("aria-expanded") === "true") { menu.setAttribute("aria-expanded", "false"); menu.focus(); } });
  document.getElementById("print")?.addEventListener("click", () => window.print());

  document.getElementById("contact")?.addEventListener("submit", async e => {
    e.preventDefault();
    const form = e.target, status = document.getElementById("status"), data = new FormData(form);
    if (!S.formEndpoint) {
      const body = `${data.get("message")}\n\n${data.get("name")} (${data.get("email")})`;
      location.href = `mailto:${S.email}?subject=${encodeURIComponent("Website message from " + data.get("name"))}&body=${encodeURIComponent(body)}`;
      status.textContent = "Your email app should open with the message filled in. Send it from there.";
      return;
    }
    status.textContent = "Sending…";
    try {
      const res = await fetch(S.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = "Message sent.";
    } catch {
      status.textContent = `Message not sent. Please email ${S.email} instead.`;
    }
  });
})();
