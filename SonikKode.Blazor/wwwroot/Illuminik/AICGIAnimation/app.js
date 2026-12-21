/* AI CGI Animation Advances - rendering, navigation and search (no build step, runs from file://). */
(function () {
  "use strict";
  var S = window.SOURCES, TREE = window.TREE, GLOSS = window.GLOSSARY, DICT = window.DICT;
  var PDF_DIR = "01NoteBookLM/";
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) { if (k === "class") e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (html != null) e.innerHTML = html;
    return e;
  }
  function slug(s) { return "d-" + s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- citations: "AAP:11|DAF:3-4" -> chips linking to the PDF page ---------- */
  function citeChips(src) {
    if (!src) return "";
    return src.split("|").map(function (part) {
      var m = part.trim().match(/^([A-Z0-9]+):([\d\-]+)$/);
      if (!m || !S[m[1]]) return "";
      var info = S[m[1]], first = m[2].split("-")[0];
      return '<a class="chip" href="' + PDF_DIR + encodeURI(info.file) + "#page=" + first + '" target="_blank" rel="noopener" title="' +
        esc(info.file + " - page " + m[2]) + '">' + m[1] + " " + m[2] + "</a>";
    }).join("");
  }
  function fillCites(root) { $$(".cite[data-src]", root).forEach(function (c) { c.innerHTML = citeChips(c.getAttribute("data-src")); }); }

  /* ---------- tree ---------- */
  var nodeIndex = {};
  function renderNode(n, depth) {
    nodeIndex[n.id] = n;
    var hasKids = n.c && n.c.length;
    var hasBody = n.d || (n.pts && n.pts.length);
    var det = el("details", { class: "node lvl" + depth, id: "node-" + n.id });
    var sum = el("summary", null, '<span class="ntitle">' + n.t + "</span>" + (n.src ? '<span class="cites">' + citeChips(n.src) + "</span>" : ""));
    det.appendChild(sum);
    var body = el("div", { class: "nbody" });
    if (n.d) body.appendChild(el("p", { class: "ndetail" }, n.d));
    if (n.pts && n.pts.length) {
      var ul = el("ul", { class: "npts" });
      n.pts.forEach(function (p) { ul.appendChild(el("li", null, p)); });
      body.appendChild(ul);
    }
    if (hasKids) n.c.forEach(function (k) { body.appendChild(renderNode(k, depth + 1)); });
    det.appendChild(body);
    if (!hasKids && !hasBody) det.classList.add("empty");
    if (!hasKids) det.classList.add("leaf");
    return det;
  }
  function renderTree() {
    var root = $("#treeRoot");
    TREE.forEach(function (area) { root.appendChild(renderNode(area, 0)); });
    setDefaultTreeState();
  }
  function setDefaultTreeState() { $$("#treeRoot details").forEach(function (d) { d.open = d.classList.contains("lvl0"); }); }

  function revealNode(id) {
    var d = document.getElementById("node-" + id);
    if (!d) return;
    var p = d;
    while (p && p !== document.body) { if (p.tagName === "DETAILS") p.open = true; p = p.parentElement; }
    d.open = true;
    flash(d.querySelector("summary"));
    d.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  function flash(e) { if (!e) return; e.classList.remove("flash"); void e.offsetWidth; e.classList.add("flash"); }

  /* ---------- glossary ---------- */
  var dictNames = {};
  DICT.forEach(function (d) { dictNames[d.n] = true; });
  function renderGlossary() {
    var root = $("#glossRoot");
    var items = GLOSS.slice().sort(function (a, b) { return a.term.localeCompare(b.term); });
    items.forEach(function (g) {
      var links = (g.see || []).filter(function (id) { return findNode(id); }).map(function (id) {
        return '<a href="#node-' + id + '" class="treelink" data-node="' + id + '">&rarr; ' + findNode(id).t + "</a>";
      }).join(" ");
      if (g.dict && dictNames[g.dict]) links += ' <a href="#' + slug(g.dict) + '" class="dictlink" data-dict="' + esc(g.dict) + '">Dictionary</a>';
      var row = el("div", { class: "gitem", id: "g-" + slug(g.term).slice(2) },
        '<dt>' + g.term + '</dt><dd><span class="gdef">' + g.def + '</span><span class="glinks">' + links + "</span></dd>");
      root.appendChild(row);
    });
    $("#glossCount").textContent = "(" + items.length + " terms)";
  }
  function findNode(id) {
    if (nodeIndex[id]) return nodeIndex[id];
    return null;
  }

  /* ---------- dictionary ---------- */
  var activeCat = "All";
  function renderDict() {
    var root = $("#dictRoot");
    var items = DICT.slice().sort(function (a, b) { return a.n.replace(/^[.\W]+/, "").localeCompare(b.n.replace(/^[.\W]+/, ""), undefined, { sensitivity: "base" }); });
    var letters = {};
    items.forEach(function (d) {
      var L = d.n.replace(/^[.\W]+/, "").charAt(0).toUpperCase();
      var anchor = "";
      if (!letters[L]) { letters[L] = true; anchor = ' data-letter="' + L + '"'; }
      var rel = (d.rel || []).map(function (r) {
        return dictNames[r] ? '<a href="#' + slug(r) + '" class="dictlink" data-dict="' + esc(r) + '">' + esc(r) + "</a>" : "<span>" + esc(r) + "</span>";
      }).join(", ");
      var srcHtml = d.src ? citeChips(d.src) : '<span class="tag gen">General</span>';
      var card = el("article", { class: "ditem", id: slug(d.n), "data-cat": d.cat },
        (anchor ? '<span class="letter-anchor" id="az-' + L + '"></span>' : "") +
        '<h3>' + esc(d.n) + ' <span class="cat cat-' + d.cat.replace(/\s/g, "") + '">' + d.cat + "</span></h3>" +
        '<p><b>What:</b> ' + d.what + "</p>" +
        '<p><b>Used for:</b> ' + d.use + "</p>" +
        (rel ? '<p class="rel"><b>Related:</b> ' + rel + "</p>" : "") +
        '<p class="dsrc"><b>Source:</b> ' + srcHtml + "</p>");
      root.appendChild(card);
    });
    $("#dictCount").textContent = "(" + items.length + " entries)";
    // A-Z bar
    var az = $("#azbar");
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(function (L) {
      var a = el(letters[L] ? "a" : "span", letters[L] ? { href: "#az-" + L } : { class: "off" }, L);
      az.appendChild(a);
    });
    // category filters
    var cats = ["All"].concat(Object.keys(items.reduce(function (o, d) { o[d.cat] = 1; return o; }, {})).sort());
    var f = $("#dictFilters");
    cats.forEach(function (c) {
      var b = el("button", { type: "button", class: "fbtn" + (c === "All" ? " on" : ""), "data-cat": c }, c);
      b.addEventListener("click", function () {
        activeCat = c;
        $$(".fbtn", f).forEach(function (x) { x.classList.toggle("on", x === b); });
        applyCatFilter();
      });
      f.appendChild(b);
    });
  }
  function applyCatFilter() {
    $$("#dictRoot .ditem").forEach(function (d) { d.classList.toggle("catoff", activeCat !== "All" && d.getAttribute("data-cat") !== activeCat); });
  }
  function revealDict(name) {
    var e = document.getElementById(slug(name));
    if (!e) return;
    if (e.classList.contains("catoff")) { activeCat = "All"; $$(".fbtn").forEach(function (x) { x.classList.toggle("on", x.getAttribute("data-cat") === "All"); }); applyCatFilter(); }
    e.classList.remove("nomatch");
    e.scrollIntoView({ behavior: "smooth", block: "center" });
    flash(e);
  }

  /* ---------- sources ---------- */
  function renderSources() {
    var root = $("#srcRoot");
    Object.keys(S).forEach(function (k) {
      var s = S[k];
      root.appendChild(el("article", { class: "src", id: "src-" + k },
        '<h3><span class="skey">' + k + '</span> <a href="' + PDF_DIR + encodeURI(s.file) + '" target="_blank" rel="noopener">' + esc(s.file) + "</a> <span class=\"pages\">" + s.pages + " pages</span></h3>" +
        '<p class="stitle">' + esc(s.title) + "</p><p>" + s.summary + "</p>"));
    });
  }

  /* ---------- search ---------- */
  var MARK = "hl";
  function clearMarks() {
    $$("mark." + MARK).forEach(function (m) {
      var p = m.parentNode; p.replaceChild(document.createTextNode(m.textContent), m); p.normalize();
    });
    $$(".nomatch").forEach(function (e) { e.classList.remove("nomatch"); });
  }
  function markIn(root, re) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        var p = n.parentNode;
        if (p && (p.tagName === "SCRIPT" || p.tagName === "STYLE" || p.tagName === "MARK")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    var marks = [];
    nodes.forEach(function (tn) {
      var txt = tn.nodeValue; re.lastIndex = 0;
      if (!re.test(txt)) return;
      re.lastIndex = 0;
      var frag = document.createDocumentFragment(), last = 0, m;
      while ((m = re.exec(txt))) {
        if (m.index > last) frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
        var mk = document.createElement("mark"); mk.className = MARK; mk.textContent = m[0];
        frag.appendChild(mk); marks.push(mk);
        last = m.index + m[0].length;
        if (m[0].length === 0) re.lastIndex++;
      }
      if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
      tn.parentNode.replaceChild(frag, tn);
    });
    return marks;
  }
  function openAncestors(e) {
    var p = e.parentElement;
    while (p && p !== document.body) { if (p.tagName === "DETAILS") p.open = true; p = p.parentElement; }
  }
  function runSearch(q) {
    clearMarks();
    var status = $("#qstatus"), results = $("#results");
    q = q.trim();
    if (q.length < 2) {
      status.textContent = ""; results.hidden = true; results.innerHTML = "";
      setDefaultTreeState();
      return;
    }
    var re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"), "gi");

    // tree: collapse all, mark, open ancestors of hits
    $$("#treeRoot details").forEach(function (d) { d.open = false; });
    var treeMarks = markIn($("#treeRoot"), re);
    treeMarks.forEach(openAncestors);
    var treeHits = {};
    treeMarks.forEach(function (m) {
      var d = m.closest("details.node"); if (d) treeHits[d.id] = d;
    });

    // glossary + dictionary: hide non-matching entries
    var gMarks = markIn($("#glossRoot"), re);
    $$("#glossRoot .gitem").forEach(function (g) { if (!g.querySelector("mark." + MARK)) g.classList.add("nomatch"); });
    var dMarks = markIn($("#dictRoot"), re);
    $$("#dictRoot .ditem").forEach(function (d) { if (!d.querySelector("mark." + MARK)) d.classList.add("nomatch"); });

    // other sections
    var other = [["overview", "Overview"], ["strategy", "Strategy plan"], ["webtools", "Web animation tools"], ["srcRoot", "Sources"]];
    var otherCounts = other.map(function (o) {
      var r = document.getElementById(o[0]); var ms = markIn(r, re);
      ms.forEach(openAncestors);
      return [o, ms];
    });

    var gHits = $$("#glossRoot .gitem:not(.nomatch)"), dHits = $$("#dictRoot .ditem:not(.nomatch)");
    var total = treeMarks.length + gMarks.length + dMarks.length + otherCounts.reduce(function (a, x) { return a + x[1].length; }, 0);
    status.textContent = total ? total + " matches" : "No matches";

    // results panel
    var html = '<div class="rhead"><b>' + total + ' matches for "' + esc(q) + '"</b> <button type="button" id="clearQ">Clear</button></div>';
    var tl = Object.keys(treeHits).slice(0, 40).map(function (id) {
      var nid = id.replace(/^node-/, ""); return '<a href="#' + id + '" class="treelink" data-node="' + nid + '">' + (nodeIndex[nid] ? nodeIndex[nid].t : nid) + "</a>";
    });
    html += '<div class="rrow"><span class="rlab">Tree (' + Object.keys(treeHits).length + ")</span>" + (tl.join("") || "<i>none</i>") + "</div>";
    html += '<div class="rrow"><span class="rlab">Glossary (' + gHits.length + ")</span>" +
      (gHits.slice(0, 30).map(function (g) { return '<a href="#' + g.id + '">' + esc(g.querySelector("dt").textContent) + "</a>"; }).join("") || "<i>none</i>") + "</div>";
    html += '<div class="rrow"><span class="rlab">Dictionary (' + dHits.length + ")</span>" +
      (dHits.slice(0, 30).map(function (d) { return '<a href="#' + d.id + '">' + esc(d.querySelector("h3").firstChild.textContent.trim()) + "</a>"; }).join("") || "<i>none</i>") + "</div>";
    var oth = otherCounts.filter(function (x) { return x[1].length; }).map(function (x) {
      var target = x[0][0] === "srcRoot" ? "sources" : x[0][0];
      return '<a href="#' + target + '">' + x[0][1] + " (" + x[1].length + ")</a>";
    });
    if (oth.length) html += '<div class="rrow"><span class="rlab">Other</span>' + oth.join("") + "</div>";
    results.innerHTML = html; results.hidden = false;
    $("#clearQ").addEventListener("click", function () { $("#q").value = ""; runSearch(""); $("#q").focus(); });
  }

  /* ---------- wiring ---------- */
  function wire() {
    document.addEventListener("click", function (ev) {
      var a = ev.target.closest("a.treelink");
      if (a) { ev.preventDefault(); revealNode(a.getAttribute("data-node")); return; }
      var d = ev.target.closest("a.dictlink");
      if (d) { ev.preventDefault(); revealDict(d.getAttribute("data-dict")); return; }
    });
    $("#expandAll").addEventListener("click", function () { $$("#treeRoot details").forEach(function (d) { d.open = true; }); });
    $("#collapseAll").addEventListener("click", function () { $$("#treeRoot details").forEach(function (d) { d.open = false; }); });
    var t = null;
    $("#q").addEventListener("input", function (e) { clearTimeout(t); var v = e.target.value; t = setTimeout(function () { runSearch(v); }, 180); });
    $("#q").addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.target.value = ""; runSearch(""); }
      if (e.key === "Enter") { var m = document.querySelector("mark." + MARK); if (m) m.scrollIntoView({ behavior: "smooth", block: "center" }); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && document.activeElement !== $("#q")) { e.preventDefault(); $("#q").focus(); }
    });
  }

  renderTree();
  renderGlossary();
  renderDict();
  renderSources();
  fillCites(document);
  wire();
  window.__report = { runSearch: runSearch, revealNode: revealNode, nodes: nodeIndex };
})();
