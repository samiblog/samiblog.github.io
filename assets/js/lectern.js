/*
 * samiblog — Lectern 문서를 블로그에서 Lectern 과 같은 모양으로 보입니다.
 *
 * 글(.post-content) 안의 다음 표시를 읽어 바꿉니다.
 *   차트   ```vega-lite · ```vega · ```echarts · ```plotly
 *   도해   ```mermaid · ```dot · ```graphviz
 *   수식   $…$ · $$…$$ · ```math · ```latex
 *   강조글 > [!NOTE] · [!TIP] · [!IMPORTANT] · [!WARNING] · [!CAUTION]
 *   박스글 <!-- box --> … <!-- /box -->
 *   캡션   표·그림·차트 바로 위의 '표 1. 제목' 줄, 아래의 '주:'·'자료:' 줄
 *   목차   [목차] · [표 목차] · [그림 목차] 한 줄
 *   표     숫자 열은 오른쪽 맞춤
 *
 * 차트·도해·수식 라이브러리는 그 블록이 있는 글에서만 불러옵니다.
 * 차트에 색을 적지 않으면 블로그의 색 조합(밝은·어두운 화면)으로 칠합니다.
 */
(function () {
  'use strict';

  var roots = Array.prototype.slice.call(document.querySelectorAll('.post-content'));
  if (!roots.length) return;

  // ---------------------------------------------------------------- 라이브러리

  var CDN = 'https://cdn.jsdelivr.net/npm/';
  var LIB = {
    vega: [CDN + 'vega@6.4.3/build/vega.min.js', CDN + 'vega-lite@6.5.0/build/vega-lite.min.js'],
    echarts: [CDN + 'echarts@6.1.0/dist/echarts.min.js'],
    plotly: [CDN + 'plotly.js-dist-min@4.3.1/plotly.min.js'],
    mermaid: [CDN + 'mermaid@12.4.1/dist/mermaid.min.js'],
    viz: [CDN + '@viz-js/viz@3.32.0/dist/viz-global.js'],
    json5: [CDN + 'json5@2.2.3/dist/index.min.js'],
    katex: [CDN + 'katex@0.19.1/dist/katex.min.js']
  };
  var KATEX_CSS = CDN + 'katex@0.19.1/dist/katex.min.css';

  var scriptPromises = {};
  function loadScript(src) {
    if (!scriptPromises[src]) {
      scriptPromises[src] = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = src;
        s.async = false;
        s.onload = resolve;
        s.onerror = function () { reject(new Error('라이브러리를 불러오지 못했습니다 (' + src + ')')); };
        document.head.appendChild(s);
      });
    }
    return scriptPromises[src];
  }
  function load(name) {
    return LIB[name].reduce(function (p, src) {
      return p.then(function () { return loadScript(src); });
    }, Promise.resolve());
  }
  function loadCss(href) {
    if (document.querySelector('link[href="' + href + '"]')) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = href;
    document.head.appendChild(l);
  }

  // ---------------------------------------------------------------- 색

  // 범주 색 여덟 — 밝은·어두운 화면에서 색약 구분과 대비를 검사한 순서. 순서를 바꾸지 않습니다.
  var PALETTE = {
    light: ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'],
    dark: ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263']
  };
  var darkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function theme() {
    var cs = getComputedStyle(document.documentElement);
    function v(name, fallback) { return cs.getPropertyValue(name).trim() || fallback; }
    var dark = !!(darkQuery && darkQuery.matches);
    return {
      dark: dark,
      palette: dark ? PALETTE.dark : PALETTE.light,
      bg: v('--bg', dark ? '#16181b' : '#fbfbf9'),
      surface: v('--surface', dark ? '#1e2125' : '#f1f1ec'),
      text: v('--text', dark ? '#e6e6e3' : '#1f2328'),
      muted: v('--muted', dark ? '#9a9fa6' : '#6b7076'),
      border: v('--border', dark ? '#2c3036' : '#e2e2dc'),
      accent: v('--accent', dark ? '#7fc4ad' : '#2f5d50'),
      accentSoft: v('--accent-soft', dark ? '#1f3330' : '#e4eeea'),
      grid: dark ? '#2c3036' : '#e7e7e2',
      axis: dark ? '#474b52' : '#c2c2bc',
      font: v('--font', 'sans-serif')
    };
  }

  // ---------------------------------------------------------------- 공통

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  // Lectern 처럼 ECharts 예제 꼴(option = {…}, 따옴표 없는 키, 주석, 끝 쉼표)도 읽습니다.
  function parseSpec(text) {
    var src = text.trim().replace(/^(?:var\s+|let\s+|const\s+)?option\s*=\s*/, '').replace(/;\s*$/, '');
    try {
      return Promise.resolve(JSON.parse(src));
    } catch (e) {
      return load('json5').then(function () { return window.JSON5.parse(src); });
    }
  }

  function langOf(el) {
    var m = /(?:^|\s)language-([\w-]+)/.exec(el.className || '');
    return m ? m[1].toLowerCase() : '';
  }

  // kramdown 의 코드 블록: <div class="language-x highlighter-rouge"><div class="highlight"><pre><code>
  function codeBlocks(root) {
    var found = [];
    root.querySelectorAll('div.highlighter-rouge').forEach(function (div) {
      var code = div.querySelector('code');
      if (code) found.push({ block: div, lang: langOf(div), text: code.textContent });
    });
    root.querySelectorAll('pre > code').forEach(function (code) {
      var pre = code.parentNode;
      if (pre.closest('div.highlighter-rouge')) return;
      found.push({ block: pre, lang: langOf(code), text: code.textContent });
    });
    return found;
  }

  function makeFigure(item, kind) {
    var fig = document.createElement('figure');
    fig.className = 'lec-figure lec-' + kind;
    var box = document.createElement('div');
    box.className = 'lec-render';
    fig.appendChild(box);
    item.block.parentNode.insertBefore(fig, item.block);
    fig.appendChild(item.block);
    item.block.hidden = true;
    return { fig: fig, box: box, source: item.block, text: item.text };
  }

  function fail(f, err) {
    f.fig.classList.add('lec-failed');
    f.box.innerHTML = '';
    var p = document.createElement('p');
    p.className = 'lec-error';
    p.textContent = '그리지 못했습니다 — ' + (err && err.message ? err.message : String(err));
    f.box.appendChild(p);
    f.source.hidden = false;
    if (window.console) console.warn('[lectern]', err);
  }

  var rerenders = [];
  if (darkQuery) {
    var onScheme = function () { rerenders.forEach(function (r) { r(); }); };
    if (darkQuery.addEventListener) darkQuery.addEventListener('change', onScheme);
    else if (darkQuery.addListener) darkQuery.addListener(onScheme);
  }

  // ---------------------------------------------------------------- Vega-Lite · Vega

  function vlConfig(t) {
    return {
      background: null,
      font: t.font,
      padding: 4,
      view: { stroke: null },
      range: { category: t.palette },
      title: { color: t.text, subtitleColor: t.muted, anchor: 'start', fontSize: 14, fontWeight: 600, offset: 12 },
      axis: {
        labelColor: t.muted, titleColor: t.muted, gridColor: t.grid, domainColor: t.axis, tickColor: t.axis,
        labelFontSize: 12, titleFontSize: 12, titleFontWeight: 500
      },
      legend: { labelColor: t.text, titleColor: t.muted, labelFontSize: 12, titleFontSize: 12, orient: 'bottom' },
      header: { labelColor: t.text, titleColor: t.muted },
      mark: { color: t.palette[0] },
      line: { strokeWidth: 2 },
      point: { size: 48, filled: true },
      bar: { cornerRadiusEnd: 2 },
      rule: { color: t.muted },
      text: { color: t.text }
    };
  }

  // 축의 숫자·날짜를 한국어로 (1월, 2월 …)
  var MONTHS = ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'];
  var VEGA_LOCALE = {
    number: { decimal: '.', thousands: ',', grouping: [3], currency: ['₩', ''] },
    time: {
      dateTime: '%Y. %-m. %-d. %a %X', date: '%Y. %-m. %-d.', time: '%H:%M:%S', periods: ['오전', '오후'],
      days: ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'],
      shortDays: ['일', '월', '화', '수', '목', '금', '토'],
      months: MONTHS, shortMonths: MONTHS
    }
  };

  function dataTable(values) {
    var rows = values.slice(0, 500);
    var cols = [];
    rows.slice(0, 50).forEach(function (r) {
      Object.keys(r || {}).forEach(function (k) { if (cols.indexOf(k) < 0) cols.push(k); });
    });
    if (!cols.length) return null;
    var details = document.createElement('details');
    details.className = 'lec-data';
    var summary = document.createElement('summary');
    summary.textContent = '표로 보기';
    details.appendChild(summary);
    var table = document.createElement('table');
    var thead = table.createTHead().insertRow();
    cols.forEach(function (c) { var th = document.createElement('th'); th.textContent = c; thead.appendChild(th); });
    var tbody = table.createTBody();
    rows.forEach(function (r) {
      var tr = tbody.insertRow();
      cols.forEach(function (c) {
        var v = r ? r[c] : '';
        tr.insertCell().textContent = v === null || v === undefined ? '' : (typeof v === 'object' ? JSON.stringify(v) : String(v));
      });
    });
    details.appendChild(table);
    alignNumbers(table);
    return details;
  }

  function renderVega(f) {
    return parseSpec(f.text).then(function (spec) {
      f.spec = spec;
      if (spec && spec.data && Array.isArray(spec.data.values)) {
        var dt = dataTable(spec.data.values);
        if (dt) f.fig.insertBefore(dt, f.source);
      }
      var draw = function () {
        return load('vega').then(function () {
          var t = theme();
          var s = clone(f.spec);
          var isVega = typeof s.$schema === 'string' && /\/vega\/v\d/.test(s.$schema);
          var runtime = isVega
            ? window.vega.parse(s, vlConfig(t))
            : window.vega.parse(window.vegaLite.compile(s, { config: vlConfig(t) }).spec);
          if (f.view) f.view.finalize();
          f.box.innerHTML = '';
          f.view = new window.vega.View(runtime, { renderer: 'svg', container: f.box, hover: true, locale: VEGA_LOCALE });
          return f.view.runAsync();
        });
      };
      rerenders.push(function () { draw().catch(function (e) { fail(f, e); }); });
      return draw();
    });
  }

  // ---------------------------------------------------------------- ECharts

  function echartsTheme(t) {
    var axis = {
      axisLine: { lineStyle: { color: t.axis } },
      axisTick: { lineStyle: { color: t.axis } },
      axisLabel: { color: t.muted },
      splitLine: { lineStyle: { color: [t.grid] } },
      nameTextStyle: { color: t.muted }
    };
    return {
      color: t.palette,
      backgroundColor: 'transparent',
      textStyle: { color: t.text, fontFamily: t.font },
      title: { left: 0, textStyle: { color: t.text, fontSize: 14, fontWeight: 600 }, subtextStyle: { color: t.muted } },
      legend: { textStyle: { color: t.text } },
      categoryAxis: axis, valueAxis: axis, timeAxis: axis, logAxis: axis,
      line: { lineStyle: { width: 2 }, symbolSize: 6 }
    };
  }

  function renderECharts(f) {
    return parseSpec(f.text).then(function (spec) {
      f.spec = spec;
      var draw = function () {
        return load('echarts').then(function () {
          var o = clone(f.spec);
          var height = Number(o.height) || 360;
          delete o.height;
          if (!o.tooltip) {
            var axisChart = !!(o.xAxis || o.yAxis);
            o.tooltip = { trigger: axisChart ? 'axis' : 'item' };
          }
          f.box.style.height = height + 'px';
          if (f.chart) f.chart.dispose();
          f.chart = window.echarts.init(f.box, echartsTheme(theme()), { renderer: 'svg' });
          f.chart.setOption(o);
          if (!f.onResize) {
            f.onResize = function () { if (f.chart) f.chart.resize(); };
            window.addEventListener('resize', f.onResize);
          }
        });
      };
      rerenders.push(function () { draw().catch(function (e) { fail(f, e); }); });
      return draw();
    });
  }

  // ---------------------------------------------------------------- Plotly

  function titleObject(v) { return typeof v === 'string' ? { text: v } : v; }

  function renderPlotly(f) {
    return parseSpec(f.text).then(function (spec) {
      f.spec = spec;
      var draw = function () {
        return load('plotly').then(function () {
          var t = theme();
          var s = clone(f.spec);
          var data = Array.isArray(s) ? s : (s.data || []);
          var layout = (!Array.isArray(s) && s.layout) || {};
          if (layout.title) layout.title = titleObject(layout.title);
          layout.paper_bgcolor = 'rgba(0,0,0,0)';
          layout.plot_bgcolor = 'rgba(0,0,0,0)';
          layout.font = { family: t.font, color: t.text, size: 12 };
          layout.colorway = t.palette;
          layout.height = layout.height || 400;
          if (!layout.margin) layout.margin = { t: layout.title ? 48 : 16, r: 16, b: 48, l: 56 };
          if (!layout.xaxis) layout.xaxis = {};
          if (!layout.yaxis) layout.yaxis = {};
          Object.keys(layout).forEach(function (k) {
            if (!/^[xy]axis\d*$/.test(k)) return;
            var ax = layout[k];
            if (ax.title) ax.title = titleObject(ax.title);
            ax.gridcolor = t.grid;
            ax.linecolor = t.axis;
            ax.zerolinecolor = t.axis;
          });
          if (layout.legend === undefined) layout.legend = { orientation: 'h', y: -0.18 };
          return window.Plotly.react(f.box, data, layout, { displaylogo: false, responsive: true });
        });
      };
      rerenders.push(function () { draw().catch(function (e) { fail(f, e); }); });
      return draw();
    });
  }

  // ---------------------------------------------------------------- Mermaid

  var mermaidQueue = Promise.resolve();
  var mermaidSeq = 0;

  function mermaidConfig(t) {
    var vars = {
      darkMode: t.dark,
      background: t.bg,
      fontFamily: t.font,
      primaryColor: t.surface,
      primaryBorderColor: t.muted,
      primaryTextColor: t.text,
      secondaryColor: t.accentSoft,
      tertiaryColor: t.bg,
      lineColor: t.muted,
      textColor: t.text,
      mainBkg: t.surface,
      nodeBorder: t.muted,
      clusterBkg: t.bg,
      clusterBorder: t.border,
      edgeLabelBackground: t.bg,
      xyChart: { plotColorPalette: t.palette.join(','), backgroundColor: t.bg }
    };
    t.palette.forEach(function (c, i) { vars['pie' + (i + 1)] = c; });
    return { startOnLoad: false, securityLevel: 'strict', theme: 'base', fontFamily: t.font, themeVariables: vars };
  }

  function renderMermaid(f) {
    var draw = function () {
      mermaidQueue = mermaidQueue.then(function () {
        return load('mermaid').then(function () {
          var id = 'lec-mermaid-' + (++mermaidSeq);
          window.mermaid.initialize(mermaidConfig(theme()));
          return window.mermaid.render(id, f.text).then(function (r) {
            f.box.innerHTML = r.svg;
            if (r.bindFunctions) r.bindFunctions(f.box);
          }, function (e) {
            var stray = document.getElementById('d' + id);
            if (stray) stray.remove();
            throw e;
          });
        });
      });
      return mermaidQueue;
    };
    rerenders.push(function () { draw().catch(function (e) { fail(f, e); }); });
    return draw();
  }

  // ---------------------------------------------------------------- Graphviz

  function renderDot(f) {
    return load('viz').then(function () { return window.Viz.instance(); }).then(function (viz) {
      var svg = viz.renderSVGElement(f.text);
      f.box.innerHTML = '';
      f.box.appendChild(svg);
    });
  }

  // ---------------------------------------------------------------- 수식

  // Lectern 의 규칙: 여는 $ 바로 뒤나 닫는 $ 바로 앞이 빈칸이거나, 닫는 $ 바로 뒤가 숫자면 달러 금액으로 봅니다.
  var MATH_RE = /\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$\$([\s\S]+?)\$\$|\$(?!\s)([^$\n]*?[^\s\\$])\$(?!\d)/g;
  var MATH_SKIP = 'code, pre, script, style, textarea, svg, .katex, .lec-figure';

  function mathTextNodes(root) {
    var nodes = [];
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        if (!n.nodeValue || n.nodeValue.indexOf('$') < 0 && n.nodeValue.indexOf('\\') < 0) return NodeFilter.FILTER_REJECT;
        if (n.parentNode.closest && n.parentNode.closest(MATH_SKIP)) return NodeFilter.FILTER_REJECT;
        MATH_RE.lastIndex = 0;
        return MATH_RE.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    while (walker.nextNode()) nodes.push(walker.currentNode);
    return nodes;
  }

  function renderTex(tex, display) {
    var span = document.createElement('span');
    window.katex.render(tex, span, { displayMode: display, throwOnError: false });
    return span;
  }

  function renderMath(root, blocks) {
    var nodes = mathTextNodes(root);
    var scripts = root.querySelectorAll('script[type^="math/tex"]');
    if (!nodes.length && !blocks.length && !scripts.length) return Promise.resolve();
    loadCss(KATEX_CSS);
    return load('katex').then(function () {
      nodes.forEach(function (node) {
        var text = node.nodeValue;
        var frag = document.createDocumentFragment();
        var last = 0;
        MATH_RE.lastIndex = 0;
        var m;
        while ((m = MATH_RE.exec(text))) {
          if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
          var display = m[1] !== undefined || m[3] !== undefined;
          var tex = m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3] !== undefined ? m[3] : m[4];
          frag.appendChild(renderTex(tex.trim(), display));
          last = MATH_RE.lastIndex;
        }
        if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
        node.parentNode.replaceChild(frag, node);
      });
      scripts.forEach(function (s) {
        s.parentNode.replaceChild(renderTex(s.textContent, /mode=display/.test(s.type)), s);
      });
      blocks.forEach(function (item) {
        var div = document.createElement('div');
        div.className = 'lec-math';
        div.appendChild(renderTex(item.text.trim(), true));
        item.block.parentNode.replaceChild(div, item.block);
      });
    });
  }

  // ---------------------------------------------------------------- 강조글

  var CALLOUT = { NOTE: '참고', TIP: '팁', IMPORTANT: '중요', WARNING: '경고', CAUTION: '주의' };

  function callouts(root) {
    root.querySelectorAll('blockquote').forEach(function (bq) {
      var p = bq.firstElementChild;
      if (!p || p.tagName !== 'P') return;
      var first = p.firstChild;
      if (!first || first.nodeType !== 3) return;
      var m = /^\s*\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i.exec(first.nodeValue);
      if (!m) return;
      var kind = m[1].toUpperCase();
      first.nodeValue = first.nodeValue.slice(m[0].length).replace(/^[ \t]+/, '');
      if (!first.nodeValue.trim()) {
        var next = first.nextSibling;
        p.removeChild(first);
        if (next && next.nodeName === 'BR') p.removeChild(next);
        if (p.firstChild && p.firstChild.nodeType === 3) p.firstChild.nodeValue = p.firstChild.nodeValue.replace(/^\s+/, '');
      }
      if (!p.textContent.trim() && !p.querySelector('img')) bq.removeChild(p);
      bq.classList.add('callout', 'callout-' + kind.toLowerCase());
      bq.setAttribute('role', 'note');
      bq.setAttribute('aria-label', CALLOUT[kind]);
    });
  }

  // ---------------------------------------------------------------- 박스글

  function boxes(root) {
    var opens = [];
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_COMMENT);
    while (walker.nextNode()) {
      if (walker.currentNode.nodeValue.trim() === 'box') opens.push(walker.currentNode);
    }
    opens.forEach(function (open) {
      var take = [];
      var n = open.nextSibling;
      while (n) {
        if (n.nodeType === 8 && /^\/?box$/.test(n.nodeValue.trim())) break;
        if (n.nodeType === 1 && /^H[1-6]$/.test(n.tagName)) break;
        take.push(n);
        n = n.nextSibling;
      }
      var aside = document.createElement('aside');
      aside.className = 'box';
      open.parentNode.insertBefore(aside, open.nextSibling);
      take.forEach(function (node) { aside.appendChild(node); });
      var title = aside.firstElementChild;
      if (title && title.tagName === 'P' && title.children.length === 1 &&
          title.firstElementChild.tagName === 'STRONG' &&
          title.textContent.trim() === title.firstElementChild.textContent.trim()) {
        title.classList.add('box-title');
        var m = /^(박스)\s*(\d+)\./.exec(title.textContent.trim());
        if (m && !title.id) title.id = m[1] + '-' + m[2];
      }
    });
  }

  // ---------------------------------------------------------------- 캡션 · 주와 자료

  var CAPTION_RE = /^\s*[<〈\[［]?\s*(표|그림|차트)\s*([0-9ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩ]+(?:-[0-9]+)*)\s*(?:\.|[>〉\]］])\s*\S/;
  var NOTE_RE = /^\s*(주|자료|출처)\s*[:：]/;

  function isImageParagraph(el) {
    return el && el.tagName === 'P' && el.querySelector('img') && !el.textContent.trim();
  }
  function isFigureLike(el) {
    if (!el) return false;
    return el.tagName === 'TABLE' || el.classList.contains('lec-figure') || el.classList.contains('lec-math') ||
      el.classList.contains('lec-image');
  }

  function captions(root) {
    root.querySelectorAll('p').forEach(function (p) {
      if (isImageParagraph(p)) p.classList.add('lec-image');
    });
    root.querySelectorAll('p').forEach(function (p) {
      if (p.querySelector('br')) return;
      var m = CAPTION_RE.exec(p.textContent);
      if (!m || !isFigureLike(p.nextElementSibling)) return;
      p.classList.add('caption');
      if (!p.id) p.id = m[1] + '-' + m[2];
    });
    root.querySelectorAll('p').forEach(function (p) {
      if (!NOTE_RE.test(p.textContent)) return;
      var prev = p.previousElementSibling;
      if (isFigureLike(prev) || (prev && prev.classList.contains('fig-note'))) p.classList.add('fig-note');
    });
  }

  // ---------------------------------------------------------------- 표의 숫자 열

  var NUM_RE = /^[-+−▲▼△]?\s*[$₩€¥£]?\s*[-+]?\d[\d,]*(?:\.\d+)?\s*(?:%p|%|bp|x|배|조|억|만|천|원|달러|엔|위안|t|톤)?$/;

  function alignNumbers(table) {
    var body = table.tBodies[0];
    if (!body || !body.rows.length) return;
    var width = 0;
    Array.prototype.forEach.call(body.rows, function (r) { width = Math.max(width, r.cells.length); });
    for (var c = 0; c < width; c++) {
      var numeric = 0;
      var ok = true;
      Array.prototype.forEach.call(body.rows, function (r) {
        var cell = r.cells[c];
        if (!cell) return;
        var t = cell.textContent.trim();
        if (t === '' || t === '-' || t === '—') return;
        if (NUM_RE.test(t)) numeric++;
        else ok = false;
      });
      if (!ok || !numeric) continue;
      Array.prototype.forEach.call(table.rows, function (r) {
        var cell = r.cells[c];
        if (cell && !cell.getAttribute('style')) cell.classList.add('num');
      });
    }
  }

  // ---------------------------------------------------------------- 목차

  function tocs(root) {
    root.querySelectorAll('p').forEach(function (p) {
      var t = p.textContent.trim();
      var items = [];
      var label = '';
      if (t === '[목차]') {
        label = '차례';
        root.querySelectorAll('h2, h3').forEach(function (h) {
          if (!h.id) return;
          items.push({ id: h.id, text: h.textContent, sub: h.tagName === 'H3' });
        });
      } else if (t === '[표 목차]' || t === '[그림 목차]') {
        var kind = t === '[표 목차]' ? '표' : '그림';
        label = kind + ' 차례';
        root.querySelectorAll('p.caption').forEach(function (c) {
          if (c.id.indexOf(kind + '-') === 0) items.push({ id: c.id, text: c.textContent });
        });
      } else {
        return;
      }
      if (!items.length) { p.remove(); return; }
      var nav = document.createElement('nav');
      nav.className = 'lec-toc';
      nav.setAttribute('aria-label', label);
      var ul = document.createElement('ul');
      items.forEach(function (it) {
        var li = document.createElement('li');
        if (it.sub) li.className = 'sub';
        var a = document.createElement('a');
        a.href = '#' + encodeURIComponent(it.id);
        a.textContent = it.text;
        li.appendChild(a);
        ul.appendChild(li);
      });
      nav.appendChild(ul);
      p.parentNode.replaceChild(nav, p);
    });
  }

  // ---------------------------------------------------------------- 시작

  var RENDER = {
    'vega-lite': ['vega', renderVega],
    'vega': ['vega', renderVega],
    'echarts': ['echarts', renderECharts],
    'plotly': ['plotly', renderPlotly],
    'mermaid': ['diagram', renderMermaid],
    'dot': ['diagram lec-dot', renderDot],
    'graphviz': ['diagram lec-dot', renderDot]
  };

  roots.forEach(function (root) {
    boxes(root);
    callouts(root);

    var jobs = [];
    var mathBlocks = [];
    codeBlocks(root).forEach(function (item) {
      if (item.lang === 'math' || item.lang === 'latex') { mathBlocks.push(item); return; }
      var r = RENDER[item.lang];
      if (!r) return;
      var f = makeFigure(item, r[0]);
      jobs.push({ f: f, run: r[1] });
    });

    captions(root);
    root.querySelectorAll('table').forEach(alignNumbers);
    tocs(root);

    jobs.forEach(function (job) {
      job.run(job.f).catch(function (e) { fail(job.f, e); });
    });
    renderMath(root, mathBlocks).catch(function (e) { if (window.console) console.warn('[lectern]', e); });
  });

  // 캡션·박스글의 자리(#표-1 등)로 들어온 경우, 자리를 만든 뒤 그곳으로 갑니다.
  if (location.hash.length > 1) {
    var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView();
  }
})();
