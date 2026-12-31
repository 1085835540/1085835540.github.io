/* 人教版电子课本阅读器：挂在语文课堂 / 数学课堂顶部 */
(function () {
  var TB = { subject: null, grade: null, sem: 'up', semBy: {}, view: 'toc', entry: -1, page: 0, flat: [] };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function bookKey() {
    return (TB.subject === 'chinese' ? 'yw_' : 'sx_') + TB.grade + (TB.sem === 'down' ? 'b' : 'a');
  }

  function getBook() {
    var all = window.TEXTBOOKS || {};
    return all[bookKey()] || null;
  }

  function gradeLabel(g) {
    var names = { '1': '一年级', '2': '二年级', '3': '三年级', '4': '四年级', '5': '五年级', '6': '六年级' };
    return names[String(g)] || String(g) + '年级';
  }

  function renderToc(book) {
    var flat = [];
    var html = '';
    var showUnit = book.units.length > 1 || book.units[0].name !== '目录';
    for (var ui = 0; ui < book.units.length; ui++) {
      var u = book.units[ui];
      html += '<div class="tb-unit">';
      if (showUnit) html += '<div class="tb-unit-name">' + esc(u.name) + '</div>';
      html += '<div class="tb-list">';
      for (var ei = 0; ei < u.entries.length; ei++) {
        var e = u.entries[ei];
        var idx = flat.length;
        flat.push({ unit: u.name, entry: e });
        var subs = e.subs && e.subs.length ? '<small>含：' + esc(e.subs.join('、')) + '</small>' : '';
        html += '<button class="tb-item" type="button" data-tb="entry" data-idx="' + idx + '">' +
          '<span class="tb-no">' + esc(e.no || '·') + '</span>' +
          '<span class="tb-name">' + esc(e.title) + subs + '</span>' +
          '<span class="tb-page">第 ' + esc(e.page) + ' 页</span>' +
          '<span class="tb-go">›</span>' +
          '</button>';
      }
      html += '</div></div>';
    }
    TB.flat = flat;
    return html;
  }

  function renderRead(book) {
    var item = TB.flat[TB.entry];
    if (!item) { TB.view = 'toc'; return renderToc(book); }
    var e = item.entry;
    var pages = e.pages || [];
    if (TB.page < 0) TB.page = 0;
    if (TB.page >= pages.length) TB.page = pages.length - 1;
    var pg = pages[TB.page] || [e.page, ''];
    var lines = String(pg[1] || '').split('\n');
    var body = lines.map(function (l) {
      if (!l.trim()) return '<div class="tb-line empty">&nbsp;</div>';
      return '<div class="tb-line">' + esc(l) + '</div>';
    }).join('');
    var paperKind = TB.subject === 'chinese' ? 'yw' : 'sx';
    return '<div class="tb-readbar">' +
        '<button class="btn btn-secondary btn-sm" type="button" data-tb="toc">‹ 目录</button>' +
        '<div class="tb-readtitle">' + esc((e.no ? e.no + ' ' : '') + e.title) +
          '<span class="tb-readmeta">' + (item.unit && item.unit !== '目录' ? esc(item.unit) + ' · ' : '') + '课本第 ' + esc(pg[0]) + ' 页</span>' +
        '</div>' +
        '<span class="tb-pos">' + (TB.page + 1) + ' / ' + pages.length + '</span>' +
      '</div>' +
      '<div class="tb-paper ' + paperKind + '" id="tbPaper">' +
        body +
        '<div class="tb-pgmark">— 第 ' + esc(pg[0]) + ' 页 —</div>' +
      '</div>' +
      '<div class="tb-nav">' +
        '<button class="btn btn-secondary" type="button" data-tb="prev"' + (TB.page <= 0 ? ' disabled' : '') + '>‹ 上一页</button>' +
        '<span class="tb-pos">第 ' + (TB.page + 1) + ' 页 / 共 ' + pages.length + ' 页</span>' +
        '<button class="btn btn-primary" type="button" data-tb="next"' + (TB.page >= pages.length - 1 ? ' disabled' : '') + '>下一页 ›</button>' +
      '</div>';
  }

  function renderRoot(root) {
    var book = getBook();
    if (!book) {
      root.innerHTML = '';
      return;
    }
    var subjName = TB.subject === 'chinese' ? '语文' : '数学';
    var title = '人教版 · ' + subjName + ' ' + gradeLabel(TB.grade) + (TB.sem === 'down' ? '下册' : '上册');
    var toc = TB.view === 'toc';
    var inner = toc ? renderToc(book) : renderRead(book);
    root.innerHTML = '<div class="tb-card">' +
      '<div class="tb-top">' +
        '<div><div class="tb-title">电子课本</div><div class="tb-sub">' + esc(title) + ' · 点目录里的课文就能像翻书一样看</div></div>' +
        '<div class="tb-sem" role="tablist" aria-label="册别">' +
          '<button type="button" class="' + (TB.sem === 'up' ? 'active' : '') + '" data-tb="sem" data-sem="up">上册</button>' +
          '<button type="button" class="' + (TB.sem === 'down' ? 'active' : '') + '" data-tb="sem" data-sem="down">下册</button>' +
        '</div>' +
      '</div>' + inner + '</div>';
    if (!toc) {
      var p = root.querySelector('#tbPaper');
      if (p) p.scrollTop = 0;
    }
  }

  function rerender(scrollToRoot) {
    var root = document.getElementById('tbRoot');
    if (!root) return;
    renderRoot(root);
    if (scrollToRoot) {
      var y = root.getBoundingClientRect().top + window.pageYOffset - 12;
      try { window.scrollTo({ top: y, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, y); }
    }
  }

  window.__tbAfterRender = function (moduleId) {
    var mv = document.getElementById('moduleView');
    if (!mv) return;
    if (moduleId !== 'chinese' && moduleId !== 'math') return;
    var subject = moduleId === 'chinese' ? 'chinese' : 'math';
    var gradeEl = document.querySelector('#gradeTabs .grade-tab.active');
    var grade = gradeEl ? gradeEl.getAttribute('data-grade') : '2';
    if (TB.subject !== subject) {
      TB.subject = subject;
      TB.view = 'toc';
      TB.entry = -1;
      TB.page = 0;
    }
    if (TB.grade !== grade) {
      TB.grade = grade;
      TB.view = 'toc';
      TB.entry = -1;
      TB.page = 0;
    }
    var semKey = TB.grade + subject;
    TB.sem = TB.semBy[semKey] || 'up';
    var old = document.getElementById('tbRoot');
    if (old) old.remove();
    var root = document.createElement('div');
    root.id = 'tbRoot';
    var head = mv.querySelector('.mv-head');
    if (head && head.parentNode === mv) {
      mv.insertBefore(root, head.nextSibling);
    } else {
      mv.insertBefore(root, mv.firstChild);
    }
    renderRoot(root);
  };

  document.addEventListener('click', function (ev) {
    var t = ev.target instanceof Element ? ev.target.closest('[data-tb]') : null;
    if (!t) return;
    var act = t.getAttribute('data-tb');
    if (act === 'sem') {
      var sem = t.getAttribute('data-sem');
      if (sem === TB.sem) return;
      TB.sem = sem;
      TB.semBy[TB.grade + TB.subject] = sem;
      TB.view = 'toc';
      TB.entry = -1;
      TB.page = 0;
      rerender(true);
    } else if (act === 'entry') {
      TB.entry = Number(t.getAttribute('data-idx'));
      TB.page = 0;
      TB.view = 'read';
      rerender(true);
    } else if (act === 'toc') {
      TB.view = 'toc';
      rerender(true);
    } else if (act === 'prev') {
      if (TB.page > 0) { TB.page -= 1; rerender(true); }
    } else if (act === 'next') {
      var item = TB.flat[TB.entry];
      var total = item && item.entry.pages ? item.entry.pages.length : 0;
      if (TB.page < total - 1) { TB.page += 1; rerender(true); }
    }
  });

  document.addEventListener('keydown', function (ev) {
    if (TB.view !== 'read') return;
    var mv = document.getElementById('moduleView');
    if (!mv || mv.hidden) return;
    var ae = document.activeElement;
    if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT')) return;
    if (ev.key === 'ArrowLeft') {
      if (TB.page > 0) { TB.page -= 1; rerender(true); }
    } else if (ev.key === 'ArrowRight') {
      var item = TB.flat[TB.entry];
      var total = item && item.entry.pages ? item.entry.pages.length : 0;
      if (TB.page < total - 1) { TB.page += 1; rerender(true); }
    }
  });
})();