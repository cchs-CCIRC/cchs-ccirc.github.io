document.addEventListener("DOMContentLoaded", () => {
  "use strict";
  const code = document.getElementById("terminalCode");
  if (!code) return;

  const body = document.getElementById("ideBody");
  const gutter = document.getElementById("ideGutter");
  const status = document.getElementById("ideLn");
  const outLines = [...document.querySelectorAll("#ideOut .ol")];
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const tokens = [
    { text: "// CCIRC ｜ 精誠中學資訊讀書會\n", class: "token-comment" },
    { text: "#include ", class: "token-keyword" },
    { text: "<bits/stdc++.h>\n", class: "token-header" },
    { text: "using namespace ", class: "token-keyword" },
    { text: "std;\n", class: "token-keyword" },
    { text: "int ", class: "token-keyword" },
    { text: "main", class: "token-func" },
    { text: "() {\n" },
    { text: "    cout << ", class: "token-keyword" },
    { text: '"精誠中學資訊讀書會"', class: "token-string" },
    { text: " << endl;\n" },
    { text: "    // C++競技程式共學社群\n", class: "token-comment" },
    { text: "    return ", class: "token-keyword" },
    { text: "0;\n}" }
  ];

  /* Line-number gutter: at least 10 rows, like an editor */
  const totalLines = tokens.map(t => t.text).join("").split("\n").length;
  const rows = Math.max(10, totalLines);
  gutter.innerHTML = "";
  for (let i = 1; i <= rows; i++) {
    const d = document.createElement("div");
    d.textContent = i;
    gutter.appendChild(d);
  }

  function syncCursor() {
    const lines = code.textContent.split("\n");
    const ln = lines.length;
    const col = lines[lines.length - 1].length + 1;
    body.style.setProperty("--cur", ln);
    [...gutter.children].forEach((d, i) => d.classList.toggle("on", i === ln - 1));
    if (status) status.textContent = "Ln " + ln + ", Col " + col;
  }

  function showOutput(upTo) {
    outLines.forEach(l => {
      const step = Number(l.dataset.step);
      l.classList.toggle("show", upTo === 0 ? step === 0 : (step >= 1 && step <= upTo));
    });
  }

  if (reduce) {
    code.textContent = tokens.map(t => t.text).join("");
    syncCursor();
    showOutput(5);
    return;
  }

  let ti = 0, ci = 0, span = null;
  const timers = [];
  const later = (fn, ms) => { timers.push(setTimeout(fn, ms)); };

  function reset() {
    code.innerHTML = "";
    ti = 0; ci = 0; span = null;
    showOutput(0);
    syncCursor();
    type();
  }

  function compile() {
    /* once typing finishes, "compile" and run, step by step */
    [1, 2, 3, 4, 5].forEach((step, i) => later(() => showOutput(step), 500 + i * 650));
    later(reset, 500 + 5 * 650 + 5000);
  }

  function type() {
    if (ti >= tokens.length) { compile(); return; }
    const tk = tokens[ti];
    if (ci === 0) {
      span = document.createElement("span");
      if (tk.class) span.className = tk.class;
      code.appendChild(span);
    }
    span.textContent += tk.text[ci];
    ci++;
    if (ci >= tk.text.length) { ti++; ci = 0; }
    syncCursor();
    later(type, Math.floor(Math.random() * 28) + 18);
  }

  showOutput(0);
  syncCursor();
  type();
});
