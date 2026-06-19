/* ============================================================
   SEO Audit Tool — Frontend JS
   Developed by Yash Jain · June 2026
   ============================================================ */

// ---- TAB NAVIGATION ----
document.querySelectorAll(".nav-tab").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-tab").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach(t => {
      t.classList.remove("active");
      t.classList.add("hidden");
    });
    btn.classList.add("active");
    const tabId = "tab-" + btn.dataset.tab;
    const tab = document.getElementById(tabId);
    tab.classList.remove("hidden");
    tab.classList.add("active");
  });
});

// ---- DEMO URL SETTER ----
function setDemo(url, keyword) {
  document.getElementById("audit-url").value = url;
  document.getElementById("audit-keyword").value = keyword;
}

// ============================================================
// FULL AUDIT
// ============================================================
async function runAudit() {
  const url = document.getElementById("audit-url").value.trim();
  const keyword = document.getElementById("audit-keyword").value.trim();

  if (!url) {
    showError("audit-error", "Please enter a URL to audit.");
    return;
  }

  hideEl("audit-results");
  hideEl("audit-error");
  showEl("audit-loading");
  document.getElementById("run-audit-btn").disabled = true;

  // Animate loading steps
  const steps = ["step-fetch", "step-meta", "step-content", "step-technical"];
  let stepIdx = 0;
  const stepTimer = setInterval(() => {
    if (stepIdx > 0) {
      document.getElementById(steps[stepIdx - 1]).classList.remove("active");
      document.getElementById(steps[stepIdx - 1]).classList.add("done");
    }
    if (stepIdx < steps.length) {
      document.getElementById(steps[stepIdx]).classList.add("active");
      stepIdx++;
    } else {
      clearInterval(stepTimer);
    }
  }, 1200);

  try {
    const res = await fetch("/api/audit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, keyword }),
    });
    clearInterval(stepTimer);
    const data = await res.json();
    hideEl("audit-loading");
    document.getElementById("run-audit-btn").disabled = false;

    if (data.error) {
      showError("audit-error", `❌ ${data.error}`);
      return;
    }
    renderAuditResults(data);
  } catch (e) {
    clearInterval(stepTimer);
    hideEl("audit-loading");
    document.getElementById("run-audit-btn").disabled = false;
    showError("audit-error", `Network error: ${e.message}`);
  }
}

function renderAuditResults(d) {
  showEl("audit-results");

  // Score ring
  const score = d.overall_score || 0;
  const circle = document.getElementById("score-circle");
  const circumference = 326.7;
  const offset = circumference - (score / 100) * circumference;
  circle.style.strokeDashoffset = offset;
  circle.style.stroke = score >= 70 ? "#22c55e" : score >= 45 ? "#eab308" : "#ef4444";
  animateNumber("score-number", score);

  // URL & meta info
  document.getElementById("results-url-display").textContent = d.final_url || d.url;
  document.getElementById("results-meta-info").textContent =
    `HTTP ${d.http_status} · ${d.load_time_ms}ms · ${d.content_size_kb}KB · Audited ${d.audited_at}`;

  // Sub scores
  const subEl = document.getElementById("sub-scores");
  subEl.innerHTML = "";
  const scoreLabels = {
    meta_tags: "Meta Tags",
    headings: "Headings",
    images: "Images",
    links: "Links",
    page_speed: "Page Speed",
  };
  Object.entries(d.scores || {}).forEach(([k, v]) => {
    const label = scoreLabels[k] || k;
    const cls = v >= 70 ? "pill-green" : v >= 45 ? "pill-yellow" : "pill-red";
    subEl.innerHTML += `<div class="sub-score-pill"><span>${label}</span><span class="pill-val ${cls}">${v}</span></div>`;
  });

  // Issues
  renderIssues(d.all_issues || []);

  // Sections
  renderMetaTags(d.sections?.meta_tags || {});
  renderHeadings(d.sections?.headings || {});
  renderKeyword(d.sections?.keyword_density || {}, d.keyword);
  renderLinks(d.sections?.links || {});
  renderImages(d.sections?.images || []);
  renderTechnical(d);
  renderSchema(d.sections?.structured_data || {});
}

function renderIssues(issues) {
  const el = document.getElementById("issues-list");
  if (!issues.length) {
    el.innerHTML = `<p class="text-green">✅ No issues found!</p>`;
    return;
  }
  const errors = issues.filter(i => i.type === "error");
  const warnings = issues.filter(i => i.type === "warning");
  const good = issues.filter(i => i.type === "good");

  el.innerHTML = [...errors, ...warnings, ...good].map(issue => `
    <div class="issue-item">
      <div class="issue-dot ${issue.type}"></div>
      <div class="issue-msg">${issue.msg}</div>
    </div>
  `).join("");
}

function renderMetaTags(meta) {
  const el = document.getElementById("meta-tags-content");
  const row = (key, val, cls = "") => `
    <tr><td class="meta-key">${key}</td>
    <td class="meta-val ${cls || (val ? "" : "missing")}">${val || "Not set"}</td></tr>`;

  const titleLen = meta.title_length || 0;
  const titleBadge = titleLen >= 50 && titleLen <= 60 ? `<span class="badge badge-green">Optimal</span>`
    : titleLen > 0 ? `<span class="badge badge-yellow">${titleLen} chars</span>`
    : "";
  const descLen = meta.meta_description_length || 0;
  const descBadge = descLen >= 150 && descLen <= 160 ? `<span class="badge badge-green">Optimal</span>`
    : descLen > 0 ? `<span class="badge badge-yellow">${descLen} chars</span>`
    : "";

  el.innerHTML = `<table class="meta-table">
    <tr><td class="meta-key">Title</td><td class="meta-val ${meta.title ? "" : "missing"}">${meta.title || "Missing"} ${titleBadge}</td></tr>
    <tr><td class="meta-key">Meta Description</td><td class="meta-val ${meta.meta_description ? "" : "missing"}">${meta.meta_description || "Missing"} ${descBadge}</td></tr>
    <tr><td class="meta-key">Canonical URL</td><td class="meta-val ${meta.canonical ? "" : "missing"}">${meta.canonical || "Not set"}</td></tr>
    <tr><td class="meta-key">Robots Meta</td><td class="meta-val">${meta.robots_meta || "index, follow (default)"}</td></tr>
    <tr><td class="meta-key">Viewport</td><td class="meta-val ${meta.viewport ? "good" : "missing"}">${meta.viewport || "Missing"}</td></tr>
    <tr><td class="meta-key">Open Graph Tags</td><td class="meta-val">${renderOG(meta.open_graph)}</td></tr>
    <tr><td class="meta-key">Twitter Card</td><td class="meta-val">${renderOG(meta.twitter_card)}</td></tr>
    <tr><td class="meta-key">Hreflang</td><td class="meta-val">${(meta.hreflang || []).length ? meta.hreflang.map(h => h.lang).join(", ") : "None"}</td></tr>
  </table>`;
}

function renderOG(tags) {
  if (!tags || !Object.keys(tags).length) return `<span class="missing">Not found</span>`;
  return Object.entries(tags).map(([k, v]) => `<div><code style="color:#818cf8;font-size:11px">${k}</code>: ${(v || "").substring(0, 80)}</div>`).join("");
}

function renderHeadings(headings) {
  const el = document.getElementById("headings-content");
  let html = `<div class="heading-tree">`;
  for (let i = 1; i <= 6; i++) {
    const tags = headings[`h${i}`] || [];
    if (tags.length) {
      tags.forEach(t => {
        html += `<div class="heading-row">
          <span class="heading-tag">H${i}</span>
          <span class="heading-text">${escHtml(t)}</span>
        </div>`;
      });
    } else if (i <= 2) {
      html += `<div class="heading-row"><span class="heading-tag">H${i}</span><span class="heading-none">Not found</span></div>`;
    }
  }
  html += `</div>`;
  el.innerHTML = html;
}

function renderKeyword(kw, keyword) {
  const el = document.getElementById("keyword-content");
  if (!keyword) {
    el.innerHTML = `<p class="text-muted">No focus keyword provided. Enter a keyword in the audit form for density analysis.</p>`;
    return;
  }
  const statusColor = kw.density_status === "optimal" ? "text-green" : kw.density_status === "low" ? "text-yellow" : "text-red";
  el.innerHTML = `
    <div style="display:flex;gap:24px;flex-wrap:wrap;margin-bottom:20px;">
      <div class="kw-stat-card" style="min-width:150px;">
        <div class="kw-stat-val">${kw.count || 0}</div>
        <div class="kw-stat-key">Keyword Occurrences</div>
      </div>
      <div class="kw-stat-card" style="min-width:150px;">
        <div class="kw-stat-val ${statusColor}">${kw.density || 0}%</div>
        <div class="kw-stat-key">Keyword Density</div>
      </div>
      <div class="kw-stat-card" style="min-width:150px;">
        <div class="kw-stat-val">${kw.total_words || 0}</div>
        <div class="kw-stat-key">Total Words</div>
      </div>
    </div>
    <p style="font-size:13px;color:var(--text-2);margin-bottom:8px;">
      Keyword: <strong style="color:var(--accent-2)">"${escHtml(keyword)}"</strong> — 
      Status: <span class="${statusColor}">${kw.density_status || "—"}</span>
      (Ideal range: 0.5%–2.5%)
    </p>
  `;
}

function renderLinks(links) {
  const el = document.getElementById("links-content");
  el.innerHTML = `
    <div style="display:flex;gap:16px;margin-bottom:16px;flex-wrap:wrap;">
      <div class="kw-stat-card" style="min-width:140px;"><div class="kw-stat-val">${links.internal_count || 0}</div><div class="kw-stat-key">Internal Links</div></div>
      <div class="kw-stat-card" style="min-width:140px;"><div class="kw-stat-val">${links.external_count || 0}</div><div class="kw-stat-key">External Links</div></div>
    </div>
    <div class="links-tabs">
      <button class="links-tab active" onclick="switchLinksTab(this,'internal-links')">Internal (${(links.internal||[]).length} shown)</button>
      <button class="links-tab" onclick="switchLinksTab(this,'external-links')">External (${(links.external||[]).length} shown)</button>
    </div>
    <div id="internal-links" class="links-list">
      ${renderLinksList(links.internal || [])}
    </div>
    <div id="external-links" class="links-list hidden">
      ${renderLinksList(links.external || [])}
    </div>`;
}

function renderLinksList(list) {
  if (!list.length) return `<p class="text-muted">No links found.</p>`;
  return list.map(l => `
    <div class="link-item">
      <div class="link-text">${escHtml(l.text)}</div>
      <div class="link-url">${escHtml(l.url)}</div>
      <div class="link-rel ${l.nofollow ? "link-nofollow" : ""}">rel: ${l.rel || "follow"}</div>
    </div>`).join("");
}

function switchLinksTab(btn, tabId) {
  document.querySelectorAll(".links-tab").forEach(b => b.classList.remove("active"));
  document.querySelectorAll(".links-list").forEach(el => el.classList.add("hidden"));
  btn.classList.add("active");
  document.getElementById(tabId).classList.remove("hidden");
}

function renderImages(images) {
  const el = document.getElementById("images-content");
  if (!images.length) { el.innerHTML = `<p class="text-muted">No images found.</p>`; return; }
  const missingAlt = images.filter(i => i.alt === "MISSING").length;
  el.innerHTML = `
    <p style="margin-bottom:12px;font-size:13px;color:var(--text-2)">
      Showing ${images.length} images · 
      <span class="${missingAlt > 0 ? 'text-red' : 'text-green'}">${missingAlt} missing alt text</span>
    </p>
    <div class="images-grid">
      ${images.map(img => `
        <div class="image-item">
          <div class="image-src">${escHtml(img.src)}</div>
          <div class="image-row">
            <span class="image-tag ${img.alt === "MISSING" ? "missing" : "ok"}">alt: ${img.alt === "MISSING" ? "❌ Missing" : "✅ Set"}</span>
            <span class="image-tag ${img.lazy_loading ? "ok" : ""}">lazy: ${img.lazy_loading ? "✅" : "❌"}</span>
            <span class="image-tag ${img.has_dimensions ? "ok" : ""}">dims: ${img.has_dimensions ? "✅" : "❌"}</span>
          </div>
        </div>`).join("")}
    </div>`;
}

function renderTechnical(d) {
  const el = document.getElementById("technical-content");
  const ssl = d.sections?.ssl || {};
  const robots = d.sections?.robots_txt || {};
  const sitemap = d.sections?.sitemap || {};
  const speed = d.sections?.page_speed || {};
  const sec = d.sections?.security_headers || {};

  const yesNo = (v) => v ? `<span class="ok">✅ Yes</span>` : `<span class="bad">❌ No</span>`;

  el.innerHTML = `
    <div class="tech-grid">
      <div class="tech-item"><div class="tech-key">HTTPS / SSL</div><div class="tech-val ${ssl.uses_https ? "ok" : "bad"}">${ssl.uses_https ? "✅ Secure" : "❌ Not Secure"}</div></div>
      <div class="tech-item"><div class="tech-key">HTTP Status</div><div class="tech-val ${d.http_status === 200 ? "ok" : "warn"}">${d.http_status}</div></div>
      <div class="tech-item"><div class="tech-key">Load Time</div><div class="tech-val ${d.load_time_ms < 1500 ? "ok" : d.load_time_ms < 3000 ? "warn" : "bad"}">${d.load_time_ms}ms</div></div>
      <div class="tech-item"><div class="tech-key">Page Size</div><div class="tech-val">${d.content_size_kb}KB</div></div>
      <div class="tech-item"><div class="tech-key">Robots.txt</div><div class="tech-val ${robots.exists ? "ok" : "bad"}">${robots.exists ? "✅ Found" : "❌ Missing"}</div></div>
      <div class="tech-item"><div class="tech-key">Sitemap in Robots?</div><div class="tech-val">${yesNo(robots.sitemap_declared)}</div></div>
      <div class="tech-item"><div class="tech-key">XML Sitemap</div><div class="tech-val ${sitemap.exists ? "ok" : "warn"}">${sitemap.exists ? `✅ Found (${sitemap.url_count} URLs)` : "❌ Not found"}</div></div>
      <div class="tech-item"><div class="tech-key">Structured Data</div><div class="tech-val ${d.sections?.structured_data?.found > 0 ? "ok" : "warn"}">${d.sections?.structured_data?.found > 0 ? `✅ ${d.sections.structured_data.found} schema(s)` : "❌ None"}</div></div>
    </div>
    <div style="margin-top:20px;">
      <h4 style="font-size:13px;font-weight:600;color:var(--text-2);margin-bottom:12px;">🔒 Security Headers</h4>
      <div class="tech-grid">
        ${Object.entries(sec).map(([k,v]) => `
          <div class="tech-item">
            <div class="tech-key">${k}</div>
            <div class="tech-val ${v === "MISSING" ? "bad" : "ok"} " style="font-size:11px">${v === "MISSING" ? "❌ Missing" : "✅ Set"}</div>
          </div>`).join("")}
      </div>
    </div>
    <div style="margin-top:20px;">
      <h4 style="font-size:13px;font-weight:600;color:var(--text-2);margin-bottom:12px;">⚡ Page Speed Signals</h4>
      ${(speed.issues || []).map(i => `
        <div class="issue-item">
          <div class="issue-dot ${i.type}"></div>
          <div class="issue-msg">${i.msg}</div>
        </div>`).join("")}
    </div>`;
}

function renderSchema(schema) {
  const el = document.getElementById("schema-content");
  if (!schema.found) {
    el.innerHTML = `<p class="no-schema">No structured data (Schema.org / JSON-LD) found on this page. Adding schema can enable rich snippets in Google results.</p>`;
    return;
  }
  el.innerHTML = `<p style="margin-bottom:12px;font-size:13px;color:var(--text-2)">Found ${schema.found} schema block(s):</p>` +
    (schema.schemas || []).map((s, i) => `
      <div class="schema-item">
        <div style="font-size:11px;color:var(--text-3);margin-bottom:6px;">Schema #${i + 1}</div>
        <div class="schema-code">${escHtml(s)}${s.length >= 200 ? "…" : ""}</div>
      </div>`).join("");
}

// ============================================================
// KEYWORD CHECKER TAB
// ============================================================
async function runKeywordCheck() {
  const url = document.getElementById("kw-url").value.trim();
  const keyword = document.getElementById("kw-keyword").value.trim();

  if (!url || !keyword) {
    showError("kw-error", "Please enter both a URL and a keyword.");
    return;
  }

  hideEl("kw-results");
  hideEl("kw-error");
  showEl("kw-loading");

  try {
    const res = await fetch("/api/keyword-check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, keyword }),
    });
    const data = await res.json();
    hideEl("kw-loading");

    if (data.error) { showError("kw-error", data.error); return; }

    renderKeywordTab(data);
    showEl("kw-results");
  } catch (e) {
    hideEl("kw-loading");
    showError("kw-error", `Error: ${e.message}`);
  }
}

function renderKeywordTab(kw) {
  const statusColor = kw.density_status === "optimal" ? "#22c55e" : kw.density_status === "low" ? "#eab308" : "#ef4444";
  document.getElementById("kw-stats").innerHTML = `
    <div class="kw-stat-card"><div class="kw-stat-val">${kw.count}</div><div class="kw-stat-key">Occurrences</div></div>
    <div class="kw-stat-card"><div class="kw-stat-val" style="color:${statusColor}">${kw.density}%</div><div class="kw-stat-key">Keyword Density</div></div>
    <div class="kw-stat-card"><div class="kw-stat-val">${kw.total_words}</div><div class="kw-stat-key">Total Words</div></div>
    <div class="kw-stat-card"><div class="kw-stat-val" style="color:${statusColor};font-size:16px;">${kw.density_status || "N/A"}</div><div class="kw-stat-key">Status</div></div>
  `;

  const topWords = kw.top_words || [];
  const max = topWords[0]?.count || 1;
  document.getElementById("kw-chart").innerHTML = `
    <div class="bar-chart">
      ${topWords.map(w => `
        <div class="bar-row">
          <div class="bar-label">${escHtml(w.word)}</div>
          <div class="bar-track"><div class="bar-fill" style="width:${Math.round((w.count / max) * 100)}%"></div></div>
          <div class="bar-count">${w.count}</div>
        </div>`).join("")}
    </div>`;
}

// ============================================================
// SITEMAP GENERATOR TAB
// ============================================================
async function generateSitemap() {
  const rawUrls = document.getElementById("sm-urls").value.trim();
  const baseUrl = document.getElementById("sm-base-url").value.trim();

  if (!rawUrls) { showError("sm-error", "Please enter at least one URL."); return; }

  const urls = rawUrls.split("\n").map(u => u.trim()).filter(Boolean);

  try {
    const res = await fetch("/api/generate-sitemap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ urls, base_url: baseUrl }),
    });
    const data = await res.json();
    hideEl("sm-error");

    if (data.error) { showError("sm-error", data.error); return; }

    document.getElementById("sitemap-output").textContent = data.sitemap_xml;
    document.getElementById("sm-url-count").textContent = data.url_count;
    showEl("sm-results");
  } catch (e) {
    showError("sm-error", `Error: ${e.message}`);
  }
}

function copySitemap() {
  const text = document.getElementById("sitemap-output").textContent;
  navigator.clipboard.writeText(text).then(() => {
    const btn = document.querySelector(".btn-secondary");
    const orig = btn.textContent;
    btn.textContent = "✅ Copied!";
    setTimeout(() => { btn.textContent = orig; }, 2000);
  });
}

// ============================================================
// UTILS
// ============================================================
function showEl(id) { document.getElementById(id)?.classList.remove("hidden"); }
function hideEl(id) { document.getElementById(id)?.classList.add("hidden"); }

function showError(id, msg) {
  const el = document.getElementById(id);
  if (el) { el.textContent = msg; el.classList.remove("hidden"); }
}

function escHtml(str) {
  return String(str || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function animateNumber(id, target) {
  const el = document.getElementById(id);
  let cur = 0;
  const step = Math.ceil(target / 40);
  const timer = setInterval(() => {
    cur = Math.min(cur + step, target);
    el.textContent = cur;
    if (cur >= target) clearInterval(timer);
  }, 20);
}

// Enter key support
document.getElementById("audit-url").addEventListener("keydown", e => { if (e.key === "Enter") runAudit(); });
document.getElementById("audit-keyword").addEventListener("keydown", e => { if (e.key === "Enter") runAudit(); });
document.getElementById("kw-url").addEventListener("keydown", e => { if (e.key === "Enter") runKeywordCheck(); });
document.getElementById("kw-keyword").addEventListener("keydown", e => { if (e.key === "Enter") runKeywordCheck(); });
