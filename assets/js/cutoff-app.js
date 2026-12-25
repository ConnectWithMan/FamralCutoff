(function () {
  'use strict';

  var pageCfg = window.CUTOFF_PAGE;
  if (!pageCfg || !window.FAMRAL_CONFIG) return;

  var cCfg = window.FAMRAL_CONFIG[pageCfg.counselling];
  var dsCfg = cCfg.datasets[pageCfg.year];
  var fmt = new Intl.NumberFormat('en-IN');
  var cache = {};

  function slugify(name) {
    return String(name)
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function genLabel(g) {
    return g === 'Gender-Neutral' ? 'Gender-neutral' : g;
  }

  function normalizeDataset(raw, dsMeta) {
    if (raw && Array.isArray(raw.seats)) {
      var D = { inst: [], prog: [], quota: [], cat: [], gen: [], rows: [], rounds: dsMeta.rounds.slice() };
      var maps = { inst: new Map(), prog: new Map(), quota: new Map(), cat: new Map(), gen: new Map() };
      function ix(key, val) {
        var m = maps[key];
        var k = Array.isArray(val) ? val.join('\u0000') : val;
        if (m.has(k)) return m.get(k);
        var idx = D[key].length;
        D[key].push(val);
        m.set(k, idx);
        return idx;
      }
      for (var i = 0; i < raw.seats.length; i++) {
        var s = raw.seats[i];
        var r1 = s.round1 || {};
        var r2 = s['round' + dsMeta.rounds[1]] || s.round6 || {};
        D.rows.push([
          ix('inst', [s.institute, s.type || 'CFI']),
          ix('prog', [s.program, '']),
          ix('quota', s.quota),
          ix('cat', s.category),
          ix('gen', s.gender),
          r1.opening == null ? -1 : r1.opening,
          r1.closing == null ? -1 : r1.closing,
          r2.opening == null ? -1 : r2.opening,
          r2.closing == null ? -1 : r2.closing
        ]);
      }
      return D;
    }

    if (raw && raw.prelims && raw.mains && raw.final) {
      var stages = [
        { key: 'prelims', label: 'Prelims' },
        { key: 'mains', label: 'Mains' },
        { key: 'final', label: 'Final' }
      ];
      var uRows = [];
      stages.forEach(function (st) {
        var block = raw[st.key];
        if (!block || !block.cutoff) return;
        var mx = block.max;
        Object.keys(block.cutoff).forEach(function (cat) {
          var val = block.cutoff[cat];
          var isNum = typeof val === 'number';
          uRows.push({
            stageKey: st.key,
            stage: st.label,
            category: cat,
            marks: val,
            numMarks: isNum ? val : null,
            max: mx,
            pct: isNum && mx ? (val / mx) * 100 : null,
            note: block.note || ''
          });
        });
      });
      return {
        schema: 'upsc',
        exam: raw.exam || 'UPSC Civil Services Examination',
        year: raw.year || dsMeta.year,
        source: raw.source || '',
        stages: stages,
        rows: uRows,
        notes: Array.isArray(raw.notes) ? raw.notes : []
      };
    }

    if (raw && Array.isArray(raw.groups) && Array.isArray(raw.rows) && raw.exam && raw.rows[0] && typeof raw.rows[0] === 'object' && !Array.isArray(raw.rows[0])) {
      return {
        schema: 'ras',
        groups: raw.groups,
        rows: raw.rows,
        maxMarks: raw.max_marks || dsMeta.maxMarks || 200,
        examDate: raw.exam_date || '',
        resultDate: raw.result_date || '',
        totalQualified: raw.total_candidates_qualified || 0,
        notes: raw.notes || {},
        source: raw.source || ''
      };
    }

    if (raw && Array.isArray(raw.campus) && Array.isArray(raw.prog) && Array.isArray(raw.rows)) {
      return {
        schema: 'bitsat',
        campus: raw.campus,
        prog: raw.prog,
        rows: raw.rows,
        maxMarks: raw.max_marks || dsMeta.maxMarks || 390,
        academicYear: raw.year || dsMeta.academicYear || String(dsMeta.year),
        note: raw.note || '',
        source: raw.source || ''
      };
    }

    if (raw && Array.isArray(raw.rounds) && Array.isArray(raw.cat) && Array.isArray(raw.rows) && Array.isArray(raw.inst) && Array.isArray(raw.inst[0])) {
      return {
        schema: 'acpc',
        inst: raw.inst,
        prog: raw.prog,
        cat: raw.cat,
        roundsMeta: raw.rounds,
        rounds: raw.rounds.map(function (r, idx) { return idx + 1; }),
        rows: raw.rows,
        hasPrepFlag: false
      };
    }

    if (raw && Array.isArray(raw.stream) && Array.isArray(raw.seat)) {
      return {
        schema: 'wbjee',
        inst: raw.inst,
        prog: raw.prog,
        stream: raw.stream,
        seat: raw.seat,
        quota: raw.quota,
        cat: raw.cat,
        rows: raw.rows,
        rounds: dsMeta.rounds.slice(),
        hasPrepFlag: false
      };
    }

    return {
      schema: 'compact',
      inst: raw.inst,
      prog: raw.prog,
      quota: raw.quota,
      cat: raw.cat,
      gen: raw.gen,
      rows: raw.rows,
      rounds: dsMeta.rounds.slice(),
      hasPrepFlag: !!dsMeta.hasPrepFlag
    };
  }

  function fetchDataset(year) {
    var key = pageCfg.counselling + ':' + year;
    if (cache[key]) return Promise.resolve(cache[key]);
    var meta = cCfg.datasets[year];
    return fetch(meta.jsonUrl)
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (raw) {
        var norm = normalizeDataset(raw, meta);
        cache[key] = norm;
        return norm;
      });
  }

  var SEARCH_ALIASES = {
    cse: ['computer science', 'computer engineering'],
    cs: ['computer science', 'computer engineering'],
    ece: ['electronics & communication', 'electronics and communication'],
    eee: ['electrical and electronics'],
    ee: ['electrical engineering'],
    me: ['mechanical engineering'],
    mech: ['mechanical engineering'],
    ce: ['civil engineering', 'computer engineering'],
    che: ['chemical engineering'],
    it: ['information technology'],
    ai: ['artificial intelligence'],
    ds: ['data science'],
    ml: ['machine learning'],
    ict: ['information & communication technology'],
    iitb: ['bombay'],
    iitd: ['delhi'],
    iitm: ['madras'],
    iitk: ['kanpur'],
    iitkgp: ['kharagpur'],
    iitr: ['roorkee'],
    iitg: ['guwahati'],
    iith: ['hyderabad'],
    nitt: ['tiruchirappalli'],
    nitk: ['surathkal', 'karnataka'],
    nitw: ['warangal'],
    nitr: ['rourkela'],
    mnnit: ['allahabad'],
    mnit: ['jaipur'],
    vnit: ['nagpur'],
    svnit: ['surat'],
    ju: ['jadavpur'],
    jgec: ['jalpaiguri'],
    kgec: ['kalyani'],
    ldce: ['l.d.college', 'l.d. college'],
    vgec: ['vishwakarma'],
    bvm: ['birla vishvakarma'],
    msu: ['msu', 'vadodara'],
    ddu: ['dharmsinh desai'],
    daiict: ['dhirubhai ambani'],
    pdeu: ['pandit deendayal'],
    nirma: ['nirma university'],
    tfw: ['tuition fee waiver', 'tfws']
  };

  function expandSearchTokens(rawQuery) {
    return rawQuery.toLowerCase().split(/\s+/).filter(Boolean).map(function (tok) {
      return SEARCH_ALIASES[tok] ? [tok].concat(SEARCH_ALIASES[tok]) : [tok];
    });
  }

  function downloadBlob(content, mime, filename) {
    var blob = content instanceof Blob ? content : new Blob([content], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function csvCell(v) {
    var s = String(v == null ? '' : v);
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }

  function buildXlsxBlob(headers, dataRows) {
    var crcTable = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      crcTable[n] = c >>> 0;
    }
    function crc32(bytes) {
      var crc = 0xffffffff;
      for (var i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
      return (crc ^ 0xffffffff) >>> 0;
    }
    function colName(idx) {
      var s = '';
      idx += 1;
      while (idx > 0) {
        var m = (idx - 1) % 26;
        s = String.fromCharCode(65 + m) + s;
        idx = Math.floor((idx - 1) / 26);
      }
      return s;
    }
    function xmlEsc(s) {
      return String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/[&<>"]/g, function (ch) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch];
      });
    }

    var sheetParts = [
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'
    ];
    sheetParts.push('<row r="1">' + headers.map(function (h, ci) {
      return '<c r="' + colName(ci) + '1" t="inlineStr"><is><t>' + xmlEsc(h) + '</t></is></c>';
    }).join('') + '</row>');

    for (var ri = 0; ri < dataRows.length; ri++) {
      var rowNum = ri + 2;
      var vals = dataRows[ri];
      var cells = '';
      for (var ci = 0; ci < vals.length; ci++) {
        var v = vals[ci];
        if (v === '' || v === null || v === undefined) continue;
        var ref = colName(ci) + rowNum;
        if (typeof v === 'number') {
          cells += '<c r="' + ref + '" t="n"><v>' + v + '</v></c>';
        } else {
          cells += '<c r="' + ref + '" t="inlineStr"><is><t>' + xmlEsc(v) + '</t></is></c>';
        }
      }
      sheetParts.push('<row r="' + rowNum + '">' + cells + '</row>');
    }
    sheetParts.push('</sheetData></worksheet>');

    var files = [
      {
        name: '[Content_Types].xml',
        data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'
      },
      {
        name: '_rels/.rels',
        data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'
      },
      {
        name: 'xl/workbook.xml',
        data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Cutoffs" sheetId="1" r:id="rId1"/></sheets></workbook>'
      },
      {
        name: 'xl/_rels/workbook.xml.rels',
        data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'
      },
      {
        name: 'xl/worksheets/sheet1.xml',
        data: sheetParts.join('')
      }
    ];

    var enc = new TextEncoder();
    var localChunks = [];
    var centralChunks = [];
    var offset = 0;

    files.forEach(function (f) {
      var nameBytes = enc.encode(f.name);
      var dataBytes = enc.encode(f.data);
      var crc = crc32(dataBytes);
      var lh = new Uint8Array(30 + nameBytes.length);
      var lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true);
      lv.setUint16(8, 0, true);
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, dataBytes.length, true);
      lv.setUint32(22, dataBytes.length, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      lh.set(nameBytes, 30);

      localChunks.push(lh, dataBytes);

      var ch = new Uint8Array(46 + nameBytes.length);
      var cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, dataBytes.length, true);
      cv.setUint32(24, dataBytes.length, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);

      centralChunks.push(ch);
      offset += lh.length + dataBytes.length;
    });

    var cdSize = centralChunks.reduce(function (s, b) { return s + b.length; }, 0);
    var eocd = new Uint8Array(22);
    var ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    return new Blob(localChunks.concat(centralChunks, [eocd]), {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
  }

  function bindDropdownAndShare(syncUrl) {
    var dlToggle = document.getElementById('dl-toggle');
    var dlMenu = document.getElementById('dl-menu');
    if (dlToggle && dlMenu) {
      dlToggle.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = dlMenu.hidden;
        dlMenu.hidden = !open;
        dlToggle.setAttribute('aria-expanded', String(open));
      });
      document.addEventListener('click', function (e) {
        if (!dlMenu.hidden && !dlMenu.contains(e.target) && e.target !== dlToggle) {
          dlMenu.hidden = true;
          dlToggle.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !dlMenu.hidden) {
          dlMenu.hidden = true;
          dlToggle.setAttribute('aria-expanded', 'false');
        }
      });
    }

    var shareBtn = document.getElementById('share-btn');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        syncUrl();
        var url = window.location.href;
        var done = function () {
          var orig = shareBtn.textContent;
          shareBtn.textContent = 'Link copied!';
          setTimeout(function () { shareBtn.textContent = orig; }, 2000);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(done).catch(function () {
            window.prompt('Copy link:', url);
          });
        } else {
          window.prompt('Copy link:', url);
        }
      });
    }
    return { dlToggle: dlToggle, dlMenu: dlMenu };
  }

  function initAcpc(D) {
    var INST = D.inst, PROG = D.prog, CAT = D.cat, ROUNDS = D.roundsMeta, ROWS = D.rows;
    var nCat = CAT.length;
    var nRounds = ROUNDS.length;
    var instL = INST.map(function (x) { return (x[1] + ' ' + x[0]).toLowerCase(); });
    var progL = PROG.map(function (x) { return x.toLowerCase(); });

    var S = {
      q: '',
      inst: '',
      prog: '',
      cat: '',
      round: 0,
      key: null,
      dir: 1,
      page: 0,
      pageSize: 50
    };

    var params = new URLSearchParams(window.location.search);
    if (params.get('q')) S.q = params.get('q');
    if (params.get('inst')) S.inst = params.get('inst');
    if (params.get('prog')) S.prog = params.get('prog');
    if (params.get('cat')) S.cat = params.get('cat');
    if (params.get('round') !== null) {
      var rIdx = Number(params.get('round'));
      if (!isNaN(rIdx) && rIdx >= 0 && rIdx < nRounds) S.round = rIdx;
    }

    var view = [];

    function fillSelect(id, allLabel, opts) {
      var el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = (allLabel ? '<option value="">' + esc(allLabel) + '</option>' : '') +
        opts.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join('');
    }

    var instOpts = INST.map(function (x, idx) { return [String(idx), x[1]]; })
      .sort(function (a, b) { return a[1].localeCompare(b[1]); });
    var progOpts = PROG.map(function (p, idx) { return [String(idx), p]; })
      .sort(function (a, b) { return a[1].localeCompare(b[1]); });
    var roundOpts = ROUNDS.map(function (r, idx) {
      return [String(idx), r.label + (r.note ? ' (' + r.note.replace(/^Cutoff Rank as per\s*/i, '') + ')' : '')];
    });

    fillSelect('f-round', null, roundOpts);
    fillSelect('f-inst', 'All institutes', instOpts);
    fillSelect('f-prog', 'All branches', progOpts);
    fillSelect('f-cat', 'All categories', CAT.map(function (c, idx) { return [String(idx), c]; }));

    document.getElementById('q').value = S.q;
    document.getElementById('f-round').value = String(S.round);
    document.getElementById('f-inst').value = S.inst;
    document.getElementById('f-prog').value = S.prog;
    document.getElementById('f-cat').value = S.cat;

    function getCatRank(r, roundIdx, catIdx) {
      var idx = 2 + roundIdx * nCat + catIdx;
      return idx < r.length && r[idx] != null && r[idx] >= 0 ? r[idx] : -1;
    }

    var COLS = [
      { k: 'inst', label: 'Institute' },
      { k: 'prog', label: 'Program' }
    ].concat(CAT.map(function (c, idx) {
      return { k: 'c' + idx, label: c, num: 1, sep: idx === 0 ? 1 : 0 };
    }));

    var KEY = {
      inst: function (r) { return INST[r[0]][1]; },
      prog: function (r) { return PROG[r[1]]; }
    };
    CAT.forEach(function (c, idx) {
      KEY['c' + idx] = function (r) {
        var v = getCatRank(r, S.round, idx);
        return v < 0 ? null : v;
      };
    });

    var colsEl = document.getElementById('cols');
    var grpRound = document.getElementById('grp-round');

    function renderHead() {
      var rm = ROUNDS[S.round];
      if (grpRound) grpRound.textContent = rm.label + (rm.note ? ' — ' + rm.note : '');
      colsEl.innerHTML = COLS.map(function (c) {
        var active = S.key === c.k;
        var arrow = active ? (S.dir > 0 ? '▲' : '▼') : '';
        var aria = active ? (S.dir > 0 ? 'ascending' : 'descending') : 'none';
        return '<th scope="col" class="' + (c.num ? 'num ' : '') + (c.sep ? 'sep' : '') + '" aria-sort="' + aria + '">' +
          '<button type="button" class="sort" data-k="' + c.k + '">' + esc(c.label) + '<span class="arrow" aria-hidden="true">' + arrow + '</span></button></th>';
      }).join('');
    }

    colsEl.addEventListener('click', function (e) {
      var b = e.target.closest('.sort');
      if (!b) return;
      var k = b.getAttribute('data-k');
      if (S.key !== k) { S.key = k; S.dir = 1; }
      else if (S.dir === 1) { S.dir = -1; }
      else { S.key = null; S.dir = 1; }
      S.page = 0;
      renderHead();
      update();
    });

    function syncUrl() {
      var p = new URLSearchParams();
      if (S.q) p.set('q', S.q);
      if (S.inst !== '') p.set('inst', S.inst);
      if (S.prog !== '') p.set('prog', S.prog);
      if (S.cat !== '') p.set('cat', S.cat);
      if (S.round !== 0) p.set('round', String(S.round));
      var qs = p.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
    }

    function applyFilters() {
      var tokenGroups = expandSearchTokens(S.q);
      var out = [];
      for (var n = 0; n < ROWS.length; n++) {
        var r = ROWS[n];
        if (S.inst !== '' && r[0] !== Number(S.inst)) continue;
        if (S.prog !== '' && r[1] !== Number(S.prog)) continue;
        if (S.cat !== '' && getCatRank(r, S.round, Number(S.cat)) < 0) continue;
        if (tokenGroups.length) {
          var hay = instL[r[0]] + ' ' + progL[r[1]];
          var ok = true;
          for (var t = 0; t < tokenGroups.length; t++) {
            var alts = tokenGroups[t];
            var matched = false;
            for (var a = 0; a < alts.length; a++) {
              if (hay.indexOf(alts[a]) >= 0) { matched = true; break; }
            }
            if (!matched) { ok = false; break; }
          }
          if (!ok) continue;
        }
        out.push(n);
      }
      if (S.key && KEY[S.key]) {
        var f = KEY[S.key], d = S.dir;
        out.sort(function (a, b) {
          var x = f(ROWS[a]), y = f(ROWS[b]);
          if (x === null && y === null) return a - b;
          if (x === null) return 1;
          if (y === null) return -1;
          var c = typeof x === 'string' ? x.localeCompare(y) : x - y;
          return c ? c * d : a - b;
        });
      }
      return out;
    }

    function render() {
      var total = view.length;
      var pages = Math.max(1, Math.ceil(total / S.pageSize));
      if (S.page >= pages) S.page = pages - 1;
      var start = S.page * S.pageSize, end = Math.min(total, start + S.pageSize);
      var html = '';
      for (var i = start; i < end; i++) {
        var r = ROWS[view[i]];
        var inst = INST[r[0]];
        var cells = '';
        for (var ci = 0; ci < nCat; ci++) {
          var v = getCatRank(r, S.round, ci);
          cells += '<td class="num' + (ci === 0 ? ' sep' : '') + '" data-label="' + esc(CAT[ci]) + '">' +
            (v < 0 ? '<span class="dash">—</span>' : fmt.format(v)) + '</td>';
        }
        html += '<tr>' +
          '<td class="inst"><span class="name">' + esc(inst[1]) + '</span><span class="sub">Code: ' + esc(inst[0]) + '</span></td>' +
          '<td class="prog"><span class="name">' + esc(PROG[r[1]]) + '</span></td>' +
          cells + '</tr>';
      }
      document.getElementById('body').innerHTML = html;
      var empty = document.getElementById('empty');
      if (total === 0) {
        empty.hidden = false;
        empty.textContent = 'No seats match these filters. Clear a filter or shorten the search to see more.';
        document.getElementById('count').textContent = '0 of ' + fmt.format(ROWS.length) + ' programmes';
      } else {
        empty.hidden = true;
        document.getElementById('count').textContent = 'Showing ' + fmt.format(start + 1) + '–' + fmt.format(end) + ' of ' + fmt.format(total) + ' programmes';
      }
      document.getElementById('pageinfo').textContent = 'Page ' + (S.page + 1) + ' of ' + pages;
      document.getElementById('prev').disabled = S.page === 0;
      document.getElementById('next').disabled = S.page >= pages - 1;
    }

    function update() {
      syncUrl();
      view = applyFilters();
      render();
    }

    var ui = bindDropdownAndShare(syncUrl);

    var csvBtn = document.getElementById('dl-csv');
    if (csvBtn) {
      csvBtn.addEventListener('click', function () {
        if (ui.dlMenu) { ui.dlMenu.hidden = true; ui.dlToggle.setAttribute('aria-expanded', 'false'); }
        var rLabel = ROUNDS[S.round].label;
        var headers = ['Institute Code', 'Institute', 'Program'].concat(CAT.map(function (c) { return rLabel + ' ' + c; }));
        var lines = [headers.map(csvCell).join(',')];
        for (var i = 0; i < view.length; i++) {
          var r = ROWS[view[i]];
          var rowVals = [INST[r[0]][0], INST[r[0]][1], PROG[r[1]]];
          for (var ci = 0; ci < nCat; ci++) {
            var v = getCatRank(r, S.round, ci);
            rowVals.push(v < 0 ? '' : v);
          }
          lines.push(rowVals.map(csvCell).join(','));
        }
        downloadBlob('\uFEFF' + lines.join('\r\n'), 'text/csv;charset=utf-8;', 'acpc-' + pageCfg.year + '-round' + (S.round + 1) + '-cutoffs.csv');
      });
    }

    var xlsBtn = document.getElementById('dl-xls');
    if (xlsBtn) {
      xlsBtn.addEventListener('click', function () {
        if (ui.dlMenu) { ui.dlMenu.hidden = true; ui.dlToggle.setAttribute('aria-expanded', 'false'); }
        var rLabel = ROUNDS[S.round].label;
        var headers = ['Institute Code', 'Institute', 'Program'].concat(CAT.map(function (c) { return rLabel + ' ' + c; }));
        var dataRows = [];
        for (var i = 0; i < view.length; i++) {
          var r = ROWS[view[i]];
          var rowVals = [INST[r[0]][0], INST[r[0]][1], PROG[r[1]]];
          for (var ci = 0; ci < nCat; ci++) {
            var v = getCatRank(r, S.round, ci);
            rowVals.push(v < 0 ? '' : v);
          }
          dataRows.push(rowVals);
        }
        var blob = buildXlsxBlob(headers, dataRows);
        downloadBlob(blob, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'acpc-' + pageCfg.year + '-round' + (S.round + 1) + '-cutoffs.xlsx');
      });
    }

    var pdfBtn = document.getElementById('dl-pdf');
    if (pdfBtn && window.FAMRAL_PDF) {
      pdfBtn.addEventListener('click', function () {
        if (ui.dlMenu) { ui.dlMenu.hidden = true; ui.dlToggle.setAttribute('aria-expanded', 'false'); }
        var headers = ['Institute', 'Program'].concat(CAT);
        var dataRows = [];
        var limit = Math.min(view.length, 1500);
        for (var i = 0; i < limit; i++) {
          var r = ROWS[view[i]];
          var rowVals = [INST[r[0]][1], PROG[r[1]]];
          for (var ci = 0; ci < nCat; ci++) {
            var v = getCatRank(r, S.round, ci);
            rowVals.push(v < 0 ? '-' : fmt.format(v));
          }
          dataRows.push(rowVals);
        }
        var title = 'ACPC ' + pageCfg.year + ' Closing Ranks (' + ROUNDS[S.round].label + ')';
        var subtitle = 'Exported ' + dataRows.length + ' of ' + view.length + ' matching programmes · Source: cutoff.famral.com';
        var blob = window.FAMRAL_PDF.buildPdfBlob(title, subtitle, headers, dataRows);
        downloadBlob(blob, 'application/pdf', 'acpc-' + pageCfg.year + '-round' + (S.round + 1) + '-cutoffs.pdf');
      });
    }

    var timer;
    document.getElementById('q').addEventListener('input', function (e) {
      clearTimeout(timer);
      var v = e.target.value;
      timer = setTimeout(function () { S.q = v; S.page = 0; update(); }, 150);
    });
    [['f-inst', 'inst'], ['f-prog', 'prog'], ['f-cat', 'cat']].forEach(function (p) {
      var el = document.getElementById(p[0]);
      if (el) el.addEventListener('change', function (e) { S[p[1]] = e.target.value; S.page = 0; update(); });
    });
    document.getElementById('f-round').addEventListener('change', function (e) {
      S.round = Number(e.target.value);
      S.page = 0;
      renderHead();
      update();
    });
    var pageSizeEl = document.getElementById('f-pagesize');
    if (pageSizeEl) {
      pageSizeEl.addEventListener('change', function (e) { S.pageSize = Number(e.target.value) || 50; S.page = 0; render(); });
    }
    document.getElementById('clear').addEventListener('click', function () {
      S.q = S.inst = S.prog = S.cat = '';
      S.round = 0;
      S.page = 0;
      document.getElementById('q').value = '';
      ['f-inst', 'f-prog', 'f-cat'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.value = '';
      });
      document.getElementById('f-round').value = '0';
      renderHead();
      update();
    });
    function go(delta) {
      S.page += delta;
      render();
      document.getElementById('tablewrap').scrollIntoView({ block: 'start' });
    }
    document.getElementById('prev').addEventListener('click', function () { go(-1); });
    document.getElementById('next').addEventListener('click', function () { go(1); });

    renderHead();
    update();
  }

  function initBitsat(D) {
    var CAMPUS = D.campus, PROG = D.prog, ROWS = D.rows, MAX_MARKS = D.maxMarks || 390;
    var campusL = CAMPUS.map(function (x) { return x.toLowerCase(); });
    var progL = PROG.map(function (x) { return x.toLowerCase(); });

    function getDegree(p) {
      if (p.indexOf('M.Sc.') === 0) return 'M.Sc.';
      if (p.indexOf('B. Pharm') === 0) return 'B. Pharm';
      return 'B.E.';
    }

    var S = {
      q: '',
      campus: '',
      deg: '',
      prog: '',
      key: null,
      dir: 1,
      page: 0,
      pageSize: 50
    };

    var params = new URLSearchParams(window.location.search);
    if (params.get('q')) S.q = params.get('q');
    if (params.get('campus')) S.campus = params.get('campus');
    if (params.get('deg')) S.deg = params.get('deg');
    if (params.get('prog')) S.prog = params.get('prog');

    var view = [];

    function fillSelect(id, allLabel, opts) {
      var el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = (allLabel ? '<option value="">' + esc(allLabel) + '</option>' : '') +
        opts.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join('');
    }

    var campusOpts = CAMPUS.map(function (c, idx) { return [String(idx), 'BITS ' + c]; });
    var degSet = [];
    PROG.forEach(function (p) {
      var d = getDegree(p);
      if (degSet.indexOf(d) === -1) degSet.push(d);
    });
    var degOpts = degSet.map(function (d) { return [d, d]; });
    var progOpts = PROG.map(function (p, idx) { return [String(idx), p]; })
      .sort(function (a, b) { return a[1].localeCompare(b[1]); });

    fillSelect('f-campus', 'All campuses', campusOpts);
    fillSelect('f-deg', 'All degrees', degOpts);
    fillSelect('f-prog', 'All programmes', progOpts);

    document.getElementById('q').value = S.q;
    document.getElementById('f-campus').value = S.campus;
    document.getElementById('f-deg').value = S.deg;
    document.getElementById('f-prog').value = S.prog;

    var COLS = [
      { k: 'campus', label: 'Campus' },
      { k: 'prog', label: 'Program' },
      { k: 'score', label: 'Cutoff Score', num: 1, sep: 1 },
      { k: 'max', label: 'Max Marks', num: 1 }
    ];

    var KEY = {
      campus: function (r) { return CAMPUS[r[0]]; },
      prog: function (r) { return PROG[r[1]]; },
      score: function (r) { return r[2] == null || r[2] < 0 ? null : r[2]; },
      max: function () { return MAX_MARKS; }
    };

    var colsEl = document.getElementById('cols');

    function renderHead() {
      colsEl.innerHTML = COLS.map(function (c) {
        var active = S.key === c.k;
        var arrow = active ? (S.dir > 0 ? '▲' : '▼') : '';
        var aria = active ? (S.dir > 0 ? 'ascending' : 'descending') : 'none';
        return '<th scope="col" class="' + (c.num ? 'num ' : '') + (c.sep ? 'sep' : '') + '" aria-sort="' + aria + '">' +
          '<button type="button" class="sort" data-k="' + c.k + '">' + esc(c.label) + '<span class="arrow" aria-hidden="true">' + arrow + '</span></button></th>';
      }).join('');
    }

    colsEl.addEventListener('click', function (e) {
      var b = e.target.closest('button.sort');
      if (!b) return;
      var k = b.getAttribute('data-k');
      if (S.key === k) S.dir *= -1;
      else { S.key = k; S.dir = (k === 'score') ? -1 : 1; }
      S.page = 0;
      renderHead();
      sortView();
      render();
    });

    function sortView() {
      if (!S.key) return;
      var fn = KEY[S.key];
      var d = S.dir;
      view.sort(function (ia, ib) {
        var va = fn(ROWS[ia]);
        var vb = fn(ROWS[ib]);
        if (va === null && vb === null) return 0;
        if (va === null) return 1;
        if (vb === null) return -1;
        if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * d;
        return String(va).localeCompare(String(vb)) * d;
      });
    }

    function syncUrl() {
      var p = new URLSearchParams();
      if (S.q) p.set('q', S.q);
      if (S.campus !== '') p.set('campus', S.campus);
      if (S.deg) p.set('deg', S.deg);
      if (S.prog !== '') p.set('prog', S.prog);
      var qs = p.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
    }

    function update() {
      var tokenGroups = expandSearchTokens(S.q);
      var cIdxFilter = S.campus === '' ? -1 : Number(S.campus);
      var pIdxFilter = S.prog === '' ? -1 : Number(S.prog);
      view = [];
      for (var i = 0; i < ROWS.length; i++) {
        var r = ROWS[i];
        if (cIdxFilter >= 0 && r[0] !== cIdxFilter) continue;
        if (pIdxFilter >= 0 && r[1] !== pIdxFilter) continue;
        if (S.deg && getDegree(PROG[r[1]]) !== S.deg) continue;
        if (tokenGroups.length) {
          var cStr = campusL[r[0]];
          var pStr = progL[r[1]];
          var ok = true;
          for (var t = 0; t < tokenGroups.length; t++) {
            var alts = tokenGroups[t];
            var hit = false;
            for (var a = 0; a < alts.length; a++) {
              if (cStr.indexOf(alts[a]) !== -1 || pStr.indexOf(alts[a]) !== -1) {
                hit = true;
                break;
              }
            }
            if (!hit) { ok = false; break; }
          }
          if (!ok) continue;
        }
        view.push(i);
      }
      sortView();
      syncUrl();
      render();
    }

    var tbody = document.getElementById('body');
    var empty = document.getElementById('empty');
    var countEl = document.getElementById('count');
    var prevBtn = document.getElementById('prev');
    var nextBtn = document.getElementById('next');
    var pageInfo = document.getElementById('pageinfo');

    function render() {
      var total = view.length;
      var pages = Math.max(1, Math.ceil(total / S.pageSize));
      if (S.page >= pages) S.page = pages - 1;
      var start = S.page * S.pageSize;
      var end = Math.min(total, start + S.pageSize);

      countEl.textContent = total
        ? 'Showing ' + fmt.format(start + 1) + '–' + fmt.format(end) + ' of ' + fmt.format(total) + ' programmes (out of ' + fmt.format(ROWS.length) + ')'
        : 'Showing 0 of ' + fmt.format(ROWS.length) + ' programmes';
      pageInfo.textContent = 'Page ' + (S.page + 1) + ' of ' + pages;
      prevBtn.disabled = S.page <= 0;
      nextBtn.disabled = S.page >= pages - 1;

      if (!total) {
        tbody.innerHTML = '';
        empty.hidden = false;
        empty.textContent = 'No programmes match the active filters.';
        return;
      }
      empty.hidden = true;

      var html = [];
      for (var i = start; i < end; i++) {
        var r = ROWS[view[i]];
        var cname = 'BITS ' + CAMPUS[r[0]];
        var pname = PROG[r[1]];
        var scoreHtml = (r[2] == null || r[2] < 0) ? '<span class="dash">—</span>' : fmt.format(r[2]);
        html.push(
          '<tr>' +
          '<td class="inst"><span class="name">' + esc(cname) + '</span></td>' +
          '<td class="prog"><span class="name">' + esc(pname) + '</span></td>' +
          '<td class="num sep" data-label="Cutoff Score">' + scoreHtml + '</td>' +
          '<td class="num" data-label="Max Marks">' + fmt.format(MAX_MARKS) + '</td>' +
          '</tr>'
        );
      }
      tbody.innerHTML = html.join('');
    }

    var ui = bindDropdownAndShare(syncUrl);

    var csvBtn = document.getElementById('dl-csv');
    if (csvBtn) {
      csvBtn.addEventListener('click', function () {
        if (ui.dlMenu) { ui.dlMenu.hidden = true; ui.dlToggle.setAttribute('aria-expanded', 'false'); }
        var lines = [['Campus', 'Program', 'Cutoff Score', 'Max Marks'].map(csvCell).join(',')];
        for (var i = 0; i < view.length; i++) {
          var r = ROWS[view[i]];
          lines.push([
            'BITS ' + CAMPUS[r[0]],
            PROG[r[1]],
            r[2] == null || r[2] < 0 ? '' : r[2],
            MAX_MARKS
          ].map(csvCell).join(','));
        }
        downloadBlob('\ufeff' + lines.join('\r\n'), 'text/csv;charset=utf-8', 'bitsat-' + pageCfg.year + '-cutoffs.csv');
      });
    }

    var xlsBtn = document.getElementById('dl-xls');
    if (xlsBtn) {
      xlsBtn.addEventListener('click', function () {
        if (ui.dlMenu) { ui.dlMenu.hidden = true; ui.dlToggle.setAttribute('aria-expanded', 'false'); }
        var headers = ['Campus', 'Program', 'Cutoff Score', 'Max Marks'];
        var dataRows = [];
        for (var i = 0; i < view.length; i++) {
          var r = ROWS[view[i]];
          dataRows.push([
            'BITS ' + CAMPUS[r[0]],
            PROG[r[1]],
            r[2] == null || r[2] < 0 ? '' : r[2],
            MAX_MARKS
          ]);
        }
        var blob = buildXlsxBlob(headers, dataRows);
        downloadBlob(blob, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'bitsat-' + pageCfg.year + '-cutoffs.xlsx');
      });
    }

    var pdfBtn = document.getElementById('dl-pdf');
    if (pdfBtn && window.FAMRAL_PDF) {
      pdfBtn.addEventListener('click', function () {
        if (ui.dlMenu) { ui.dlMenu.hidden = true; ui.dlToggle.setAttribute('aria-expanded', 'false'); }
        var headers = ['Campus', 'Program', 'Cutoff Score', 'Max Marks'];
        var dataRows = [];
        var limit = Math.min(view.length, 1500);
        for (var i = 0; i < limit; i++) {
          var r = ROWS[view[i]];
          dataRows.push([
            'BITS ' + CAMPUS[r[0]],
            PROG[r[1]],
            r[2] == null || r[2] < 0 ? '-' : fmt.format(r[2]),
            fmt.format(MAX_MARKS)
          ]);
        }
        var title = 'BITSAT ' + D.academicYear + ' Cutoff Scores';
        var subtitle = 'Exported ' + dataRows.length + ' of ' + view.length + ' matching programmes · Source: cutoff.famral.com';
        var blob = window.FAMRAL_PDF.buildPdfBlob(title, subtitle, headers, dataRows);
        downloadBlob(blob, 'application/pdf', 'bitsat-' + pageCfg.year + '-cutoffs.pdf');
      });
    }

    var timer;
    document.getElementById('q').addEventListener('input', function (e) {
      clearTimeout(timer);
      var v = e.target.value;
      timer = setTimeout(function () { S.q = v; S.page = 0; update(); }, 150);
    });
    [['f-campus', 'campus'], ['f-deg', 'deg'], ['f-prog', 'prog']].forEach(function (p) {
      var el = document.getElementById(p[0]);
      if (el) el.addEventListener('change', function (e) { S[p[1]] = e.target.value; S.page = 0; update(); });
    });
    var pageSizeEl = document.getElementById('f-pagesize');
    if (pageSizeEl) {
      pageSizeEl.addEventListener('change', function (e) { S.pageSize = Number(e.target.value) || 50; S.page = 0; render(); });
    }
    document.getElementById('clear').addEventListener('click', function () {
      S.q = S.campus = S.deg = S.prog = '';
      S.page = 0;
      document.getElementById('q').value = '';
      ['f-campus', 'f-deg', 'f-prog'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.value = '';
      });
      renderHead();
      update();
    });
    function go(delta) {
      S.page += delta;
      render();
      document.getElementById('tablewrap').scrollIntoView({ block: 'start' });
    }
    document.getElementById('prev').addEventListener('click', function () { go(-1); });
    document.getElementById('next').addEventListener('click', function () { go(1); });

    renderHead();
    update();
  }

  function initRas(D) {
    var GROUPS = D.groups, ROWS = D.rows, MAX_MARKS = D.maxMarks || 200;

    function fmtMarks(m) {
      if (m === null || m === undefined) return null;
      return Number(m).toFixed(2);
    }

    var S = {
      q: '',
      group: '',
      sub: '',
      key: null,
      dir: 1,
      page: 0,
      pageSize: 100
    };

    var params = new URLSearchParams(window.location.search);
    if (params.get('q')) S.q = params.get('q');
    if (params.get('group')) S.group = params.get('group');
    if (params.get('sub')) S.sub = params.get('sub');

    var view = [];

    function fillSelect(id, allLabel, opts) {
      var el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = (allLabel ? '<option value="">' + esc(allLabel) + '</option>' : '') +
        opts.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join('');
    }

    var groupOpts = GROUPS.map(function (g, idx) { return [String(idx), g]; });
    var subSet = [];
    ROWS.forEach(function (r) {
      if (r.sub_category && subSet.indexOf(r.sub_category) === -1) subSet.push(r.sub_category);
    });
    var subOpts = subSet.map(function (s) { return [s, s]; });

    fillSelect('f-group', 'All reservation groups', groupOpts);
    fillSelect('f-sub', 'All sub-categories', subOpts);

    document.getElementById('q').value = S.q;
    var fGroupEl = document.getElementById('f-group');
    if (fGroupEl) fGroupEl.value = S.group;
    var fSubEl = document.getElementById('f-sub');
    if (fSubEl) fSubEl.value = S.sub;

    var COLS = [
      { k: 'group', label: 'Reservation Group' },
      { k: 'cat', label: 'Category / Post' },
      { k: 'sub', label: 'Sub-Category' },
      { k: 'marks', label: 'Cutoff Marks', num: 1, sep: 1 },
      { k: 'max', label: 'Max Marks', num: 1 }
    ];

    var KEY = {
      group: function (r) { return GROUPS[r.group] || ''; },
      cat: function (r) { return r.category || ''; },
      sub: function (r) { return r.sub_category || ''; },
      marks: function (r) { return (r.marks === null || r.marks === undefined) ? null : Number(r.marks); },
      max: function () { return MAX_MARKS; }
    };

    var colsEl = document.getElementById('cols');

    function renderHead() {
      colsEl.innerHTML = COLS.map(function (c) {
        var active = S.key === c.k;
        var arrow = active ? (S.dir > 0 ? '▲' : '▼') : '';
        var aria = active ? (S.dir > 0 ? 'ascending' : 'descending') : 'none';
        return '<th scope="col" class="' + (c.num ? 'num ' : '') + (c.sep ? 'sep' : '') + '" aria-sort="' + aria + '">' +
          '<button type="button" class="sort" data-k="' + c.k + '">' + esc(c.label) + '<span class="arrow" aria-hidden="true">' + arrow + '</span></button></th>';
      }).join('');
    }

    colsEl.addEventListener('click', function (e) {
      var b = e.target.closest('button.sort');
      if (!b) return;
      var k = b.getAttribute('data-k');
      if (S.key === k) S.dir *= -1;
      else { S.key = k; S.dir = (k === 'marks') ? -1 : 1; }
      S.page = 0;
      renderHead();
      sortView();
      render();
    });

    function sortView() {
      if (!S.key) return;
      var fn = KEY[S.key];
      var d = S.dir;
      view.sort(function (ia, ib) {
        var va = fn(ROWS[ia]);
        var vb = fn(ROWS[ib]);
        if (va === null && vb === null) return 0;
        if (va === null) return 1;
        if (vb === null) return -1;
        if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * d;
        return String(va).localeCompare(String(vb)) * d;
      });
    }

    function syncUrl() {
      var p = new URLSearchParams();
      if (S.q) p.set('q', S.q);
      if (S.group !== '') p.set('group', S.group);
      if (S.sub) p.set('sub', S.sub);
      var qs = p.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
    }

    function update() {
      var tokenGroups = expandSearchTokens(S.q);
      var gIdxFilter = S.group === '' ? -1 : Number(S.group);
      view = [];
      for (var i = 0; i < ROWS.length; i++) {
        var r = ROWS[i];
        if (gIdxFilter >= 0 && r.group !== gIdxFilter) continue;
        if (S.sub && r.sub_category !== S.sub) continue;
        if (tokenGroups.length) {
          var hay = ((GROUPS[r.group] || '') + ' ' + r.category + ' ' + r.sub_category + ' ' + (r.note || '')).toLowerCase();
          var ok = true;
          for (var t = 0; t < tokenGroups.length; t++) {
            var alts = tokenGroups[t];
            var hit = false;
            for (var a = 0; a < alts.length; a++) {
              if (hay.indexOf(alts[a]) !== -1) { hit = true; break; }
            }
            if (!hit) { ok = false; break; }
          }
          if (!ok) continue;
        }
        view.push(i);
      }
      sortView();
      syncUrl();
      render();
    }

    var tbody = document.getElementById('body');
    var empty = document.getElementById('empty');
    var countEl = document.getElementById('count');
    var prevBtn = document.getElementById('prev');
    var nextBtn = document.getElementById('next');
    var pageInfo = document.getElementById('pageinfo');

    function render() {
      var total = view.length;
      var pages = Math.max(1, Math.ceil(total / S.pageSize));
      if (S.page >= pages) S.page = pages - 1;
      var start = S.page * S.pageSize;
      var end = Math.min(total, start + S.pageSize);

      countEl.textContent = total
        ? 'Showing ' + fmt.format(start + 1) + '–' + fmt.format(end) + ' of ' + fmt.format(total) + ' categories (out of ' + fmt.format(ROWS.length) + ')'
        : 'Showing 0 of ' + fmt.format(ROWS.length) + ' categories';
      pageInfo.textContent = 'Page ' + (S.page + 1) + ' of ' + pages;
      prevBtn.disabled = S.page <= 0;
      nextBtn.disabled = S.page >= pages - 1;

      if (!total) {
        tbody.innerHTML = '';
        empty.hidden = false;
        empty.textContent = 'No categories match the active filters.';
        return;
      }
      empty.hidden = true;

      var html = [];
      for (var i = start; i < end; i++) {
        var r = ROWS[view[i]];
        var gname = GROUPS[r.group] || '';
        var mStr = fmtMarks(r.marks);
        var scoreHtml = mStr === null
          ? '<span class="dash">' + esc(r.note || '—') + '</span>'
          : esc(mStr);
        html.push(
          '<tr>' +
          '<td class="inst"><span class="name">' + esc(gname) + '</span></td>' +
          '<td class="prog"><span class="name">' + esc(r.category) + '</span></td>' +
          '<td class="nowrap" data-label="Sub-Category">' + esc(r.sub_category) + '</td>' +
          '<td class="num sep" data-label="Cutoff Marks">' + scoreHtml + '</td>' +
          '<td class="num" data-label="Max Marks">' + fmt.format(MAX_MARKS) + '</td>' +
          '</tr>'
        );
      }
      tbody.innerHTML = html.join('');
    }

    var ui = bindDropdownAndShare(syncUrl);

    var csvBtn = document.getElementById('dl-csv');
    if (csvBtn) {
      csvBtn.addEventListener('click', function () {
        if (ui.dlMenu) { ui.dlMenu.hidden = true; ui.dlToggle.setAttribute('aria-expanded', 'false'); }
        var lines = [['Reservation Group', 'Category / Post', 'Sub-Category', 'Cutoff Marks', 'Max Marks'].map(csvCell).join(',')];
        for (var i = 0; i < view.length; i++) {
          var r = ROWS[view[i]];
          var mStr = fmtMarks(r.marks);
          lines.push([
            GROUPS[r.group] || '',
            r.category,
            r.sub_category,
            mStr === null ? (r.note || '') : mStr,
            MAX_MARKS
          ].map(csvCell).join(','));
        }
        downloadBlob('\ufeff' + lines.join('\r\n'), 'text/csv;charset=utf-8', pageCfg.counselling + '-' + pageCfg.year + '-cutoffs.csv');
      });
    }

    var xlsBtn = document.getElementById('dl-xls');
    if (xlsBtn) {
      xlsBtn.addEventListener('click', function () {
        if (ui.dlMenu) { ui.dlMenu.hidden = true; ui.dlToggle.setAttribute('aria-expanded', 'false'); }
        var headers = ['Reservation Group', 'Category / Post', 'Sub-Category', 'Cutoff Marks', 'Max Marks'];
        var dataRows = [];
        for (var i = 0; i < view.length; i++) {
          var r = ROWS[view[i]];
          var mStr = fmtMarks(r.marks);
          dataRows.push([
            GROUPS[r.group] || '',
            r.category,
            r.sub_category,
            mStr === null ? (r.note || '') : mStr,
            MAX_MARKS
          ]);
        }
        var blob = buildXlsxBlob(headers, dataRows);
        downloadBlob(blob, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', pageCfg.counselling + '-' + pageCfg.year + '-cutoffs.xlsx');
      });
    }

    var pdfBtn = document.getElementById('dl-pdf');
    if (pdfBtn && window.FAMRAL_PDF) {
      pdfBtn.addEventListener('click', function () {
        if (ui.dlMenu) { ui.dlMenu.hidden = true; ui.dlToggle.setAttribute('aria-expanded', 'false'); }
        var headers = ['Reservation Group', 'Category / Post', 'Sub-Category', 'Cutoff Marks', 'Max Marks'];
        var dataRows = [];
        for (var i = 0; i < view.length; i++) {
          var r = ROWS[view[i]];
          var mStr = fmtMarks(r.marks);
          dataRows.push([
            GROUPS[r.group] || '',
            r.category,
            r.sub_category,
            mStr === null ? (r.note || '-') : mStr,
            fmt.format(MAX_MARKS)
          ]);
        }
        var title = 'RAS Pre ' + pageCfg.year + ' Cutoff Marks';
        var subtitle = 'Exported ' + dataRows.length + ' of ' + view.length + ' matching categories · Source: cutoff.famral.com';
        var blob = window.FAMRAL_PDF.buildPdfBlob(title, subtitle, headers, dataRows);
        downloadBlob(blob, 'application/pdf', pageCfg.counselling + '-' + pageCfg.year + '-cutoffs.pdf');
      });
    }

    var timer;
    document.getElementById('q').addEventListener('input', function (e) {
      clearTimeout(timer);
      var v = e.target.value;
      timer = setTimeout(function () { S.q = v; S.page = 0; update(); }, 150);
    });
    [['f-group', 'group'], ['f-sub', 'sub']].forEach(function (p) {
      var el = document.getElementById(p[0]);
      if (el) el.addEventListener('change', function (e) { S[p[1]] = e.target.value; S.page = 0; update(); });
    });
    var pageSizeEl = document.getElementById('f-pagesize');
    if (pageSizeEl) {
      pageSizeEl.addEventListener('change', function (e) { S.pageSize = Number(e.target.value) || 100; S.page = 0; render(); });
    }
    document.getElementById('clear').addEventListener('click', function () {
      S.q = S.group = S.sub = '';
      S.page = 0;
      document.getElementById('q').value = '';
      ['f-group', 'f-sub'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.value = '';
      });
      renderHead();
      update();
    });
    function go(delta) {
      S.page += delta;
      render();
      document.getElementById('tablewrap').scrollIntoView({ block: 'start' });
    }
    document.getElementById('prev').addEventListener('click', function () { go(-1); });
    document.getElementById('next').addEventListener('click', function () { go(1); });

    renderHead();
    update();
  }

  function initUpsc(D) {
    var ROWS = D.rows;
    var stageOrder = { prelims: 0, mains: 1, final: 2 };

    function fmtMarks(v) {
      if (v === null || v === undefined) return '—';
      if (typeof v === 'number') {
        return Number.isInteger(v) ? fmt.format(v) : v.toFixed(2);
      }
      return String(v);
    }

    function fmtPct(p) {
      return p === null || p === undefined ? '—' : p.toFixed(2) + '%';
    }

    var S = {
      q: '',
      stage: '',
      cat: '',
      key: null,
      dir: 1,
      page: 0,
      pageSize: 50
    };

    var params = new URLSearchParams(window.location.search);
    if (params.get('q')) S.q = params.get('q');
    if (params.get('stage')) S.stage = params.get('stage');
    if (params.get('cat')) S.cat = params.get('cat');

    var view = [];

    function fillSelect(id, allLabel, opts) {
      var el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = (allLabel ? '<option value="">' + esc(allLabel) + '</option>' : '') +
        opts.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join('');
    }

    var stageOpts = D.stages.map(function (st) { return [st.key, st.label]; });
    var catSet = [];
    ROWS.forEach(function (r) {
      if (r.category && catSet.indexOf(r.category) === -1) catSet.push(r.category);
    });
    var catOpts = catSet.map(function (c) { return [c, c]; });

    fillSelect('f-stage', 'All stages', stageOpts);
    fillSelect('f-cat', 'All categories', catOpts);

    document.getElementById('q').value = S.q;
    var fStageEl = document.getElementById('f-stage');
    if (fStageEl) fStageEl.value = S.stage;
    var fCatEl = document.getElementById('f-cat');
    if (fCatEl) fCatEl.value = S.cat;

    var COLS = [
      { k: 'stage', label: 'Stage' },
      { k: 'cat', label: 'Category' },
      { k: 'marks', label: 'Cutoff Marks', num: 1, sep: 1 },
      { k: 'max', label: 'Max Marks', num: 1 },
      { k: 'pct', label: '% of Max', num: 1 }
    ];

    var KEY = {
      stage: function (r) { return stageOrder[r.stageKey] != null ? stageOrder[r.stageKey] : 9; },
      cat: function (r) { return r.category || ''; },
      marks: function (r) { return r.numMarks; },
      max: function (r) { return r.max == null ? null : Number(r.max); },
      pct: function (r) { return r.pct; }
    };

    var colsEl = document.getElementById('cols');

    function renderHead() {
      colsEl.innerHTML = COLS.map(function (c) {
        var active = S.key === c.k;
        var arrow = active ? (S.dir > 0 ? '▲' : '▼') : '';
        var aria = active ? (S.dir > 0 ? 'ascending' : 'descending') : 'none';
        return '<th scope="col" class="' + (c.num ? 'num ' : '') + (c.sep ? 'sep' : '') + '" aria-sort="' + aria + '">' +
          '<button type="button" class="sort" data-k="' + c.k + '">' + esc(c.label) + '<span class="arrow" aria-hidden="true">' + arrow + '</span></button></th>';
      }).join('');
    }

    colsEl.addEventListener('click', function (e) {
      var b = e.target.closest('button.sort');
      if (!b) return;
      var k = b.getAttribute('data-k');
      if (S.key === k) S.dir *= -1;
      else { S.key = k; S.dir = (k === 'marks' || k === 'pct') ? -1 : 1; }
      S.page = 0;
      renderHead();
      sortView();
      render();
    });

    function sortView() {
      if (!S.key) return;
      var fn = KEY[S.key];
      var d = S.dir;
      view.sort(function (ia, ib) {
        var va = fn(ROWS[ia]);
        var vb = fn(ROWS[ib]);
        if (va === null && vb === null) return ia - ib;
        if (va === null) return 1;
        if (vb === null) return -1;
        if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * d || (ia - ib);
        return String(va).localeCompare(String(vb)) * d || (ia - ib);
      });
    }

    function syncUrl() {
      var p = new URLSearchParams();
      if (S.q) p.set('q', S.q);
      if (S.stage) p.set('stage', S.stage);
      if (S.cat) p.set('cat', S.cat);
      var qs = p.toString();
      window.history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
    }

    function update() {
      var tokenGroups = expandSearchTokens(S.q);
      view = [];
      for (var i = 0; i < ROWS.length; i++) {
        var r = ROWS[i];
        if (S.stage && r.stageKey !== S.stage) continue;
        if (S.cat && r.category !== S.cat) continue;
        if (tokenGroups.length) {
          var hay = (r.stage + ' ' + r.category + ' ' + String(r.marks) + ' ' + (r.note || '')).toLowerCase();
          var ok = true;
          for (var t = 0; t < tokenGroups.length; t++) {
            var alts = tokenGroups[t];
            var hit = false;
            for (var a = 0; a < alts.length; a++) {
              if (hay.indexOf(alts[a]) !== -1) { hit = true; break; }
            }
            if (!hit) { ok = false; break; }
          }
          if (!ok) continue;
        }
        view.push(i);
      }
      sortView();
      syncUrl();
      render();
    }

    var tbody = document.getElementById('body');
    var empty = document.getElementById('empty');
    var countEl = document.getElementById('count');
    var prevBtn = document.getElementById('prev');
    var nextBtn = document.getElementById('next');
    var pageInfo = document.getElementById('pageinfo');

    function render() {
      var total = view.length;
      var pages = Math.max(1, Math.ceil(total / S.pageSize));
      if (S.page >= pages) S.page = pages - 1;
      var start = S.page * S.pageSize;
      var end = Math.min(total, start + S.pageSize);

      countEl.textContent = total
        ? 'Showing ' + fmt.format(start + 1) + '–' + fmt.format(end) + ' of ' + fmt.format(total) + ' entries (out of ' + fmt.format(ROWS.length) + ')'
        : 'Showing 0 of ' + fmt.format(ROWS.length) + ' entries';
      pageInfo.textContent = 'Page ' + (S.page + 1) + ' of ' + pages;
      prevBtn.disabled = S.page <= 0;
      nextBtn.disabled = S.page >= pages - 1;

      if (!total) {
        tbody.innerHTML = '';
        empty.hidden = false;
        empty.textContent = 'No cutoff entries match the active filters.';
        return;
      }
      empty.hidden = true;

      var html = [];
      for (var i = start; i < end; i++) {
        var r = ROWS[view[i]];
        var pillCls = r.stageKey === 'mains' ? 'stage-pill mains' : r.stageKey === 'final' ? 'stage-pill final' : 'stage-pill';
        html.push(
          '<tr>' +
          '<td class="inst"><span class="' + pillCls + '">' + esc(r.stage) + '</span></td>' +
          '<td class="prog"><span class="name">' + esc(r.category) + '</span></td>' +
          '<td class="num sep" data-label="Cutoff Marks">' + esc(fmtMarks(r.marks)) + '</td>' +
          '<td class="num" data-label="Max Marks">' + fmt.format(r.max) + '</td>' +
          '<td class="num" data-label="% of Max">' + (r.pct === null ? '<span class="dash">—</span>' : esc(fmtPct(r.pct))) + '</td>' +
          '</tr>'
        );
      }
      tbody.innerHTML = html.join('');
    }

    var ui = bindDropdownAndShare(syncUrl);

    var csvBtn = document.getElementById('dl-csv');
    if (csvBtn) {
      csvBtn.addEventListener('click', function () {
        if (ui.dlMenu) { ui.dlMenu.hidden = true; ui.dlToggle.setAttribute('aria-expanded', 'false'); }
        var lines = [['Stage', 'Category', 'Cutoff Marks', 'Max Marks', '% of Max'].map(csvCell).join(',')];
        for (var i = 0; i < view.length; i++) {
          var r = ROWS[view[i]];
          lines.push([
            r.stage,
            r.category,
            r.marks,
            r.max,
            r.pct === null ? '' : r.pct.toFixed(2) + '%'
          ].map(csvCell).join(','));
        }
        downloadBlob('\ufeff' + lines.join('\r\n'), 'text/csv;charset=utf-8', 'upsc-cse-' + pageCfg.year + '-cutoffs.csv');
      });
    }

    var xlsBtn = document.getElementById('dl-xls');
    if (xlsBtn) {
      xlsBtn.addEventListener('click', function () {
        if (ui.dlMenu) { ui.dlMenu.hidden = true; ui.dlToggle.setAttribute('aria-expanded', 'false'); }
        var headers = ['Stage', 'Category', 'Cutoff Marks', 'Max Marks', '% of Max'];
        var dataRows = [];
        for (var i = 0; i < view.length; i++) {
          var r = ROWS[view[i]];
          dataRows.push([
            r.stage,
            r.category,
            r.marks,
            r.max,
            r.pct === null ? '' : Number(r.pct.toFixed(2))
          ]);
        }
        var blob = buildXlsxBlob(headers, dataRows);
        downloadBlob(blob, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'upsc-cse-' + pageCfg.year + '-cutoffs.xlsx');
      });
    }

    var pdfBtn = document.getElementById('dl-pdf');
    if (pdfBtn && window.FAMRAL_PDF) {
      pdfBtn.addEventListener('click', function () {
        if (ui.dlMenu) { ui.dlMenu.hidden = true; ui.dlToggle.setAttribute('aria-expanded', 'false'); }
        var headers = ['Stage', 'Category', 'Cutoff Marks', 'Max Marks', '% of Max'];
        var dataRows = [];
        for (var i = 0; i < view.length; i++) {
          var r = ROWS[view[i]];
          dataRows.push([
            r.stage,
            r.category,
            fmtMarks(r.marks),
            fmt.format(r.max),
            r.pct === null ? '-' : fmtPct(r.pct)
          ]);
        }
        var title = 'UPSC CSE ' + pageCfg.year + ' Cutoff Marks';
        var subtitle = 'Exported ' + dataRows.length + ' of ' + view.length + ' matching entries · Source: cutoff.famral.com';
        var blob = window.FAMRAL_PDF.buildPdfBlob(title, subtitle, headers, dataRows);
        downloadBlob(blob, 'application/pdf', 'upsc-cse-' + pageCfg.year + '-cutoffs.pdf');
      });
    }

    var timer;
    document.getElementById('q').addEventListener('input', function (e) {
      clearTimeout(timer);
      var v = e.target.value;
      timer = setTimeout(function () { S.q = v; S.page = 0; update(); }, 150);
    });
    [['f-stage', 'stage'], ['f-cat', 'cat']].forEach(function (p) {
      var el = document.getElementById(p[0]);
      if (el) el.addEventListener('change', function (e) { S[p[1]] = e.target.value; S.page = 0; update(); });
    });
    var pageSizeEl = document.getElementById('f-pagesize');
    if (pageSizeEl) {
      pageSizeEl.addEventListener('change', function (e) { S.pageSize = Number(e.target.value) || 50; S.page = 0; render(); });
    }
    document.getElementById('clear').addEventListener('click', function () {
      S.q = S.stage = S.cat = '';
      S.page = 0;
      document.getElementById('q').value = '';
      ['f-stage', 'f-cat'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.value = '';
      });
      renderHead();
      update();
    });
    function go(delta) {
      S.page += delta;
      render();
      document.getElementById('tablewrap').scrollIntoView({ block: 'start' });
    }
    document.getElementById('prev').addEventListener('click', function () { go(-1); });
    document.getElementById('next').addEventListener('click', function () { go(1); });

    renderHead();
    update();
  }

  function init(D) {
    if (D.schema === 'upsc') return initUpsc(D);
    if (D.schema === 'ras') return initRas(D);
    if (D.schema === 'bitsat') return initBitsat(D);
    if (D.schema === 'acpc') return initAcpc(D);
    var isWbjee = D.schema === 'wbjee';
    var INST = D.inst, PROG = D.prog, QUOTA = D.quota, CAT = D.cat, GEN = D.gen || [];
    var STREAM = D.stream || [], SEAT = D.seat || [];
    function wbjeeSeat(r, fallback) {
      return (r[3] >= 0 && SEAT[r[3]]) ? SEAT[r[3]] : (fallback === undefined ? '—' : fallback);
    }
    var ROWS = D.rows;
    var rounds = D.rounds;
    var numRounds = rounds.length;
    var rankOffset = isWbjee ? 6 : 5;
    var instL = INST.map(function (x) { return (isWbjee ? x : x[0]).toLowerCase(); });
    var progL = PROG.map(function (x) { return (isWbjee ? x : (x[0] + ' ' + x[1])).toLowerCase(); });

    var S = {
      q: '',
      type: '',
      stream: '',
      seat: '',
      quota: '',
      cat: '',
      gen: '',
      rA: 0,
      rB: numRounds - 1,
      key: null,
      dir: 1,
      page: 0,
      pageSize: 50
    };

    // Hydrate filters from URL query string
    var params = new URLSearchParams(window.location.search);
    if (params.get('q')) S.q = params.get('q');
    if (params.get('type')) S.type = params.get('type');
    if (params.get('stream')) S.stream = params.get('stream');
    if (params.get('seat')) S.seat = params.get('seat');
    if (params.get('quota')) S.quota = params.get('quota');
    if (params.get('cat')) S.cat = params.get('cat');
    if (params.get('gen')) S.gen = params.get('gen');
    if (params.get('ra') !== null) {
      var raIdx = Number(params.get('ra'));
      if (!isNaN(raIdx) && raIdx >= 0 && raIdx < numRounds) S.rA = raIdx;
    }
    if (params.get('rb') !== null) {
      var rbIdx = Number(params.get('rb'));
      if (!isNaN(rbIdx) && rbIdx >= 0 && rbIdx < numRounds) S.rB = rbIdx;
    }

    var view = [];

    function fillSelect(id, allLabel, opts) {
      var el = document.getElementById(id);
      if (!el) return;
      el.innerHTML = (allLabel ? '<option value="">' + esc(allLabel) + '</option>' : '') +
        opts.map(function (o) { return '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>'; }).join('');
    }

    if (isWbjee) {
      fillSelect('f-stream', 'All streams', STREAM.map(function (s, idx) { return [String(idx), s]; }));
      if (SEAT.length) {
        fillSelect('f-seat', 'All seat types', SEAT.map(function (s, idx) { return [String(idx), s]; }));
      } else {
        var seatEl = document.getElementById('f-seat');
        if (seatEl && seatEl.closest('.field')) seatEl.closest('.field').hidden = true;
      }
      fillSelect('f-quota', 'All quotas', QUOTA.map(function (q) { return [q, q]; }));
      fillSelect('f-cat', 'All categories', CAT.map(function (c) { return [c, c]; }));
    } else {
      var typesPresent = [];
      INST.forEach(function (x) { if (typesPresent.indexOf(x[1]) < 0) typesPresent.push(x[1]); });
      fillSelect('f-type', 'All types', typesPresent.map(function (t) { return [t, cCfg.typeLabels[t] || t]; }));
      fillSelect('f-quota', 'All quotas', QUOTA.map(function (q) { return [q, cCfg.quotaLabels[q] ? cCfg.quotaLabels[q] + ' (' + q + ')' : q]; }));
      fillSelect('f-cat', 'All categories', CAT.map(function (c) { return [c, c]; }));
      fillSelect('f-gen', 'All genders', GEN.map(function (g) { return [g, genLabel(g)]; }));
    }

    // Round comparison selectors
    var rAEl = document.getElementById('f-ra');
    var rBEl = document.getElementById('f-rb');
    if (rAEl && rBEl) {
      var rOpts = rounds.map(function (r, idx) { return [String(idx), 'Round ' + r]; });
      fillSelect('f-ra', null, rOpts);
      fillSelect('f-rb', null, rOpts);
      rAEl.value = String(S.rA);
      rBEl.value = String(S.rB);
    }

    // Apply hydrated state to inputs
    document.getElementById('q').value = S.q;
    if (document.getElementById('f-type')) document.getElementById('f-type').value = S.type;
    if (document.getElementById('f-stream')) document.getElementById('f-stream').value = S.stream;
    if (document.getElementById('f-seat')) document.getElementById('f-seat').value = S.seat;
    document.getElementById('f-quota').value = S.quota;
    document.getElementById('f-cat').value = S.cat;
    if (document.getElementById('f-gen')) document.getElementById('f-gen').value = S.gen;

    function getRoundPair(r, roundIdx) {
      var oIdx = rankOffset + roundIdx * 2;
      var cIdx = rankOffset + 1 + roundIdx * 2;
      var prepMask = D.hasPrepFlag ? (r[rankOffset + numRounds * 2] || 0) : 0;
      return {
        o: r[oIdx],
        c: r[cIdx],
        oPrep: !!(prepMask & (1 << (roundIdx * 2))),
        cPrep: !!(prepMask & (1 << (roundIdx * 2 + 1)))
      };
    }

    function shiftOf(r) {
      var a = getRoundPair(r, S.rA);
      var b = getRoundPair(r, S.rB);
      if (a.c < 0 || b.c < 0) return null;
      if (D.hasPrepFlag && a.cPrep !== b.cPrep) return null;
      return b.c - a.c;
    }

    var COLS = isWbjee ? [
      { k: 'inst', label: 'Institute' },
      { k: 'prog', label: 'Program' },
      { k: 'seat', label: 'Seat' },
      { k: 'quota', label: 'Quota' },
      { k: 'cat', label: 'Category' },
      { k: 'oA', label: 'Opening', num: 1, sep: 1 },
      { k: 'cA', label: 'Closing', num: 1 },
      { k: 'oB', label: 'Opening', num: 1, sep: 1 },
      { k: 'cB', label: 'Closing', num: 1 },
      { k: 'shift', label: 'Closing shift', num: 1, sep: 1 }
    ] : [
      { k: 'inst', label: 'Institute' },
      { k: 'prog', label: 'Program' },
      { k: 'quota', label: 'Quota' },
      { k: 'cat', label: 'Category' },
      { k: 'gen', label: 'Gender' },
      { k: 'oA', label: 'Opening', num: 1, sep: 1 },
      { k: 'cA', label: 'Closing', num: 1 },
      { k: 'oB', label: 'Opening', num: 1, sep: 1 },
      { k: 'cB', label: 'Closing', num: 1 },
      { k: 'shift', label: 'Closing shift', num: 1, sep: 1 }
    ];

    var KEY = {
      inst: function (r) { return isWbjee ? INST[r[0]] : INST[r[0]][0]; },
      prog: function (r) { return isWbjee ? PROG[r[1]] : (PROG[r[1]][0] + ' ' + PROG[r[1]][1]); },
      seat: function (r) { return wbjeeSeat(r, ''); },
      quota: function (r) { return QUOTA[isWbjee ? r[4] : r[2]]; },
      cat: function (r) { return CAT[isWbjee ? r[5] : r[3]]; },
      gen: function (r) { return GEN[r[4]]; },
      oA: function (r) { var v = getRoundPair(r, S.rA).o; return v < 0 ? null : v; },
      cA: function (r) { var v = getRoundPair(r, S.rA).c; return v < 0 ? null : v; },
      oB: function (r) { var v = getRoundPair(r, S.rB).o; return v < 0 ? null : v; },
      cB: function (r) { var v = getRoundPair(r, S.rB).c; return v < 0 ? null : v; },
      shift: function (r) { return shiftOf(r); }
    };

    var colsEl = document.getElementById('cols');
    var grpA = document.getElementById('grp-ra');
    var grpB = document.getElementById('grp-rb');

    function renderHead() {
      if (grpA) grpA.textContent = 'Round ' + rounds[S.rA];
      if (grpB) grpB.textContent = 'Round ' + rounds[S.rB];
      colsEl.innerHTML = COLS.map(function (c) {
        if (c.nosort) {
          return '<th scope="col" class="' + (c.sep ? 'sep' : '') + '">' + esc(c.label) + '</th>';
        }
        var active = S.key === c.k;
        var arrow = active ? (S.dir > 0 ? '▲' : '▼') : '';
        var aria = active ? (S.dir > 0 ? 'ascending' : 'descending') : 'none';
        return '<th scope="col" class="' + (c.num ? 'num ' : '') + (c.sep ? 'sep' : '') + '" aria-sort="' + aria + '">' +
          '<button type="button" class="sort" data-k="' + c.k + '">' + esc(c.label) + '<span class="arrow" aria-hidden="true">' + arrow + '</span></button></th>';
      }).join('');
    }

    colsEl.addEventListener('click', function (e) {
      var b = e.target.closest('.sort');
      if (!b) return;
      var k = b.getAttribute('data-k');
      if (S.key !== k) { S.key = k; S.dir = 1; }
      else if (S.dir === 1) { S.dir = -1; }
      else { S.key = null; S.dir = 1; }
      S.page = 0;
      renderHead();
      update();
    });

    function syncUrl() {
      var p = new URLSearchParams();
      if (S.q) p.set('q', S.q);
      if (S.type) p.set('type', S.type);
      if (S.stream) p.set('stream', S.stream);
      if (S.seat) p.set('seat', S.seat);
      if (S.quota) p.set('quota', S.quota);
      if (S.cat) p.set('cat', S.cat);
      if (S.gen) p.set('gen', S.gen);
      if (S.rA !== 0) p.set('ra', String(S.rA));
      if (S.rB !== numRounds - 1) p.set('rb', String(S.rB));
      var qs = p.toString();
      var nextUrl = window.location.pathname + (qs ? '?' + qs : '');
      window.history.replaceState(null, '', nextUrl);
    }

    function applyFilters() {
      var tokenGroups = expandSearchTokens(S.q);
      var out = [];
      for (var n = 0; n < ROWS.length; n++) {
        var r = ROWS[n];
        if (isWbjee) {
          if (S.stream !== '' && r[2] !== Number(S.stream)) continue;
          if (S.seat !== '' && r[3] !== Number(S.seat)) continue;
          if (S.quota && QUOTA[r[4]] !== S.quota) continue;
          if (S.cat && CAT[r[5]] !== S.cat) continue;
        } else {
          if (S.type && INST[r[0]][1] !== S.type) continue;
          if (S.quota && QUOTA[r[2]] !== S.quota) continue;
          if (S.cat && CAT[r[3]] !== S.cat) continue;
          if (S.gen && GEN[r[4]] !== S.gen) continue;
        }
        if (tokenGroups.length) {
          var hay = isWbjee
            ? (instL[r[0]] + ' ' + progL[r[1]] + ' ' + STREAM[r[2]].toLowerCase() + ' ' + wbjeeSeat(r, '').toLowerCase() + ' ' + QUOTA[r[4]].toLowerCase() + ' ' + CAT[r[5]].toLowerCase())
            : (instL[r[0]] + ' ' + progL[r[1]] + ' ' + (cCfg.typeLabels[INST[r[0]][1]] || '').toLowerCase() + ' ' + QUOTA[r[2]].toLowerCase() + ' ' + CAT[r[3]].toLowerCase());
          var ok = true;
          for (var t = 0; t < tokenGroups.length; t++) {
            var alts = tokenGroups[t];
            var matched = false;
            for (var a = 0; a < alts.length; a++) {
              if (hay.indexOf(alts[a]) >= 0) { matched = true; break; }
            }
            if (!matched) { ok = false; break; }
          }
          if (!ok) continue;
        }
        out.push(n);
      }
      if (S.key && KEY[S.key]) {
        var f = KEY[S.key], d = S.dir;
        out.sort(function (a, b) {
          var x = f(ROWS[a]), y = f(ROWS[b]);
          if (x === null && y === null) return a - b;
          if (x === null) return 1;
          if (y === null) return -1;
          var c = typeof x === 'string' ? x.localeCompare(y) : x - y;
          return c ? c * d : a - b;
        });
      }
      return out;
    }

    function shiftHtml(v) {
      if (v === null) return '<span class="dash">—</span>';
      if (v > 0) return '<span class="pos">+' + fmt.format(v) + '</span>';
      if (v < 0) return '<span class="neg">−' + fmt.format(-v) + '</span>';
      return '0';
    }

    function rankHtml(v, p) {
      return v < 0 ? '<span class="dash">—</span>' : fmt.format(v) + (p ? '<span class="prep" title="Preparatory-course rank">P</span>' : '');
    }

    function render() {
      var total = view.length;
      var pages = Math.max(1, Math.ceil(total / S.pageSize));
      if (S.page >= pages) S.page = pages - 1;
      var start = S.page * S.pageSize, end = Math.min(total, start + S.pageSize);
      var html = '';
      for (var i = start; i < end; i++) {
        var rowIdx = view[i];
        var r = ROWS[rowIdx];
        var a = getRoundPair(r, S.rA);
        var b = getRoundPair(r, S.rB);
        var sh = shiftOf(r);
        var rALabel = 'R' + rounds[S.rA];
        var rBLabel = 'R' + rounds[S.rB];
        if (isWbjee) {
          html += '<tr>' +
            '<td class="inst"><span class="name">' + esc(INST[r[0]]) + '</span></td>' +
            '<td class="prog"><span class="name">' + esc(PROG[r[1]]) + '</span><span class="sub">' + esc(STREAM[r[2]]) + '</span></td>' +
            '<td class="nowrap" data-label="Seat">' + esc(wbjeeSeat(r, '—')) + '</td>' +
            '<td class="nowrap" data-label="Quota">' + esc(QUOTA[r[4]]) + '</td>' +
            '<td class="nowrap" data-label="Category">' + esc(CAT[r[5]]) + '</td>' +
            '<td class="num sep" data-label="' + rALabel + ' Opening">' + rankHtml(a.o, a.oPrep) + '</td>' +
            '<td class="num" data-label="' + rALabel + ' Closing">' + rankHtml(a.c, a.cPrep) + '</td>' +
            '<td class="num sep" data-label="' + rBLabel + ' Opening">' + rankHtml(b.o, b.oPrep) + '</td>' +
            '<td class="num" data-label="' + rBLabel + ' Closing">' + rankHtml(b.c, b.cPrep) + '</td>' +
            '<td class="num sep" data-label="Closing Shift">' + shiftHtml(sh) + '</td>' +
            '</tr>';
        } else {
          var inst = INST[r[0]], prog = PROG[r[1]], q = QUOTA[r[2]];
          html += '<tr>' +
            '<td class="inst"><span class="name">' + esc(inst[0]) + '</span><span class="sub">' + esc(cCfg.typeLabels[inst[1]] || inst[1]) + '</span></td>' +
            '<td class="prog"><span class="name">' + esc(prog[0]) + '</span>' + (prog[1] ? '<span class="sub">' + esc(prog[1]) + '</span>' : '') + '</td>' +
            '<td class="nowrap" data-label="Quota" title="' + esc(cCfg.quotaLabels[q] || q) + '">' + esc(q) + '</td>' +
            '<td class="nowrap" data-label="Category">' + esc(CAT[r[3]]) + '</td>' +
            '<td class="nowrap" data-label="Gender">' + esc(genLabel(GEN[r[4]])) + '</td>' +
            '<td class="num sep" data-label="' + rALabel + ' Opening">' + rankHtml(a.o, a.oPrep) + '</td>' +
            '<td class="num" data-label="' + rALabel + ' Closing">' + rankHtml(a.c, a.cPrep) + '</td>' +
            '<td class="num sep" data-label="' + rBLabel + ' Opening">' + rankHtml(b.o, b.oPrep) + '</td>' +
            '<td class="num" data-label="' + rBLabel + ' Closing">' + rankHtml(b.c, b.cPrep) + '</td>' +
            '<td class="num sep" data-label="Closing Shift">' + shiftHtml(sh) + '</td>' +
            '</tr>';
        }
      }
      document.getElementById('body').innerHTML = html;
      var empty = document.getElementById('empty');
      if (total === 0) {
        empty.hidden = false;
        empty.textContent = 'No seats match these filters. Clear a filter or shorten the search to see more.';
        document.getElementById('count').textContent = '0 of ' + fmt.format(ROWS.length) + ' seats';
      } else {
        empty.hidden = true;
        document.getElementById('count').textContent = 'Showing ' + fmt.format(start + 1) + '–' + fmt.format(end) + ' of ' + fmt.format(total) + ' seats';
      }
      document.getElementById('pageinfo').textContent = 'Page ' + (S.page + 1) + ' of ' + pages;
      document.getElementById('prev').disabled = S.page === 0;
      document.getElementById('next').disabled = S.page >= pages - 1;
    }

    function update() {
      syncUrl();
      view = applyFilters();
      render();
    }

    var ui = bindDropdownAndShare(syncUrl);
    var dlToggle = ui.dlToggle, dlMenu = ui.dlMenu;

    var csvBtn = document.getElementById('dl-csv');
    if (csvBtn) {
      csvBtn.addEventListener('click', function () {
        if (dlMenu) { dlMenu.hidden = true; dlToggle.setAttribute('aria-expanded', 'false'); }
        var rAName = 'Round ' + rounds[S.rA];
        var rBName = 'Round ' + rounds[S.rB];
        var headers = isWbjee ? [
          'Institute', 'Program', 'Stream', 'Seat', 'Quota', 'Category',
          rAName + ' Opening', rAName + ' Closing', rBName + ' Opening', rBName + ' Closing', 'Closing Shift'
        ] : [
          'Institute', 'Type', 'Program', 'Duration/Degree', 'Quota', 'Category', 'Gender',
          rAName + ' Opening', rAName + ' Closing', rBName + ' Opening', rBName + ' Closing', 'Closing Shift'
        ];
        var lines = [headers.map(csvCell).join(',')];

        for (var i = 0; i < view.length; i++) {
          var r = ROWS[view[i]];
          var a = getRoundPair(r, S.rA);
          var b = getRoundPair(r, S.rB);
          var sh = shiftOf(r);
          var rowVals = isWbjee ? [
            INST[r[0]], PROG[r[1]], STREAM[r[2]], wbjeeSeat(r, ''), QUOTA[r[4]], CAT[r[5]],
            a.o < 0 ? '' : a.o, a.c < 0 ? '' : a.c,
            b.o < 0 ? '' : b.o, b.c < 0 ? '' : b.c,
            sh === null ? '' : sh
          ] : [
            INST[r[0]][0], cCfg.typeLabels[INST[r[0]][1]] || INST[r[0]][1],
            PROG[r[1]][0], PROG[r[1]][1],
            QUOTA[r[2]], CAT[r[3]], genLabel(GEN[r[4]]),
            a.o < 0 ? '' : a.o, a.c < 0 ? '' : a.c,
            b.o < 0 ? '' : b.o, b.c < 0 ? '' : b.c,
            sh === null ? '' : sh
          ];
          lines.push(rowVals.map(csvCell).join(','));
        }
        downloadBlob('\uFEFF' + lines.join('\r\n'), 'text/csv;charset=utf-8;', pageCfg.counselling + '-' + pageCfg.year + '-cutoffs.csv');
      });
    }

    // Minimal uncompressed ZIP + OOXML (.xlsx) builder so Excel/Numbers/Sheets open cleanly
    function buildXlsxBlob(headers, dataRows) {
      var crcTable = new Uint32Array(256);
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
        crcTable[n] = c >>> 0;
      }
      function crc32(bytes) {
        var crc = 0xffffffff;
        for (var i = 0; i < bytes.length; i++) crc = crcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
        return (crc ^ 0xffffffff) >>> 0;
      }
      function colName(idx) {
        var s = '';
        idx += 1;
        while (idx > 0) {
          var m = (idx - 1) % 26;
          s = String.fromCharCode(65 + m) + s;
          idx = Math.floor((idx - 1) / 26);
        }
        return s;
      }
      function xmlEsc(s) {
        return String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, '').replace(/[&<>"]/g, function (c) {
          return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
        });
      }

      var sheetParts = [
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
        '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'
      ];
      sheetParts.push('<row r="1">' + headers.map(function (h, ci) {
        return '<c r="' + colName(ci) + '1" t="inlineStr"><is><t>' + xmlEsc(h) + '</t></is></c>';
      }).join('') + '</row>');

      for (var ri = 0; ri < dataRows.length; ri++) {
        var rowNum = ri + 2;
        var vals = dataRows[ri];
        var cells = '';
        for (var ci = 0; ci < vals.length; ci++) {
          var v = vals[ci];
          if (v === '' || v === null || v === undefined) continue;
          var ref = colName(ci) + rowNum;
          if (typeof v === 'number') {
            cells += '<c r="' + ref + '" t="n"><v>' + v + '</v></c>';
          } else {
            cells += '<c r="' + ref + '" t="inlineStr"><is><t>' + xmlEsc(v) + '</t></is></c>';
          }
        }
        sheetParts.push('<row r="' + rowNum + '">' + cells + '</row>');
      }
      sheetParts.push('</sheetData></worksheet>');

      var files = [
        {
          name: '[Content_Types].xml',
          data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'
        },
        {
          name: '_rels/.rels',
          data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'
        },
        {
          name: 'xl/workbook.xml',
          data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Cutoffs" sheetId="1" r:id="rId1"/></sheets></workbook>'
        },
        {
          name: 'xl/_rels/workbook.xml.rels',
          data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'
        },
        {
          name: 'xl/worksheets/sheet1.xml',
          data: sheetParts.join('')
        }
      ];

      var enc = new TextEncoder();
      var localChunks = [];
      var centralChunks = [];
      var offset = 0;

      files.forEach(function (f) {
        var nameBytes = enc.encode(f.name);
        var dataBytes = enc.encode(f.data);
        var crc = crc32(dataBytes);
        var lh = new Uint8Array(30 + nameBytes.length);
        var lv = new DataView(lh.buffer);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true);
        lv.setUint16(6, 0x0800, true);
        lv.setUint16(8, 0, true);
        lv.setUint16(10, 0, true);
        lv.setUint16(12, 0, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, dataBytes.length, true);
        lv.setUint32(22, dataBytes.length, true);
        lv.setUint16(26, nameBytes.length, true);
        lv.setUint16(28, 0, true);
        lh.set(nameBytes, 30);

        localChunks.push(lh, dataBytes);

        var ch = new Uint8Array(46 + nameBytes.length);
        var cv = new DataView(ch.buffer);
        cv.setUint32(0, 0x02014b50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint16(8, 0x0800, true);
        cv.setUint16(10, 0, true);
        cv.setUint16(12, 0, true);
        cv.setUint16(14, 0, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, dataBytes.length, true);
        cv.setUint32(24, dataBytes.length, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint16(30, 0, true);
        cv.setUint16(32, 0, true);
        cv.setUint16(34, 0, true);
        cv.setUint16(36, 0, true);
        cv.setUint32(38, 0, true);
        cv.setUint32(42, offset, true);
        ch.set(nameBytes, 46);

        centralChunks.push(ch);
        offset += lh.length + dataBytes.length;
      });

      var cdSize = centralChunks.reduce(function (s, b) { return s + b.length; }, 0);
      var eocd = new Uint8Array(22);
      var ev = new DataView(eocd.buffer);
      ev.setUint32(0, 0x06054b50, true);
      ev.setUint16(4, 0, true);
      ev.setUint16(6, 0, true);
      ev.setUint16(8, files.length, true);
      ev.setUint16(10, files.length, true);
      ev.setUint32(12, cdSize, true);
      ev.setUint32(16, offset, true);
      ev.setUint16(20, 0, true);

      return new Blob(localChunks.concat(centralChunks, [eocd]), {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
    }

    var xlsBtn = document.getElementById('dl-xls');
    if (xlsBtn) {
      xlsBtn.addEventListener('click', function () {
        if (dlMenu) { dlMenu.hidden = true; dlToggle.setAttribute('aria-expanded', 'false'); }
        var rAName = 'Round ' + rounds[S.rA];
        var rBName = 'Round ' + rounds[S.rB];
        var headers = isWbjee ? [
          'Institute', 'Program', 'Stream', 'Seat', 'Quota', 'Category',
          rAName + ' Opening', rAName + ' Closing', rBName + ' Opening', rBName + ' Closing', 'Closing Shift'
        ] : [
          'Institute', 'Type', 'Program', 'Degree', 'Quota', 'Category', 'Gender',
          rAName + ' Opening', rAName + ' Closing', rBName + ' Opening', rBName + ' Closing', 'Closing Shift'
        ];
        var dataRows = [];
        for (var i = 0; i < view.length; i++) {
          var r = ROWS[view[i]];
          var a = getRoundPair(r, S.rA);
          var b = getRoundPair(r, S.rB);
          var sh = shiftOf(r);
          dataRows.push(isWbjee ? [
            INST[r[0]], PROG[r[1]], STREAM[r[2]], wbjeeSeat(r, ''), QUOTA[r[4]], CAT[r[5]],
            a.o < 0 ? '' : a.o, a.c < 0 ? '' : a.c,
            b.o < 0 ? '' : b.o, b.c < 0 ? '' : b.c,
            sh === null ? '' : sh
          ] : [
            INST[r[0]][0], cCfg.typeLabels[INST[r[0]][1]] || INST[r[0]][1],
            PROG[r[1]][0], PROG[r[1]][1],
            QUOTA[r[2]], CAT[r[3]], genLabel(GEN[r[4]]),
            a.o < 0 ? '' : a.o, a.c < 0 ? '' : a.c,
            b.o < 0 ? '' : b.o, b.c < 0 ? '' : b.c,
            sh === null ? '' : sh
          ]);
        }
        var blob = buildXlsxBlob(headers, dataRows);
        downloadBlob(blob, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', pageCfg.counselling + '-' + pageCfg.year + '-cutoffs.xlsx');
      });
    }

    var pdfBtn = document.getElementById('dl-pdf');
    if (pdfBtn && window.FAMRAL_PDF) {
      pdfBtn.addEventListener('click', function () {
        if (dlMenu) { dlMenu.hidden = true; dlToggle.setAttribute('aria-expanded', 'false'); }
        var rALabel = 'R' + rounds[S.rA];
        var rBLabel = 'R' + rounds[S.rB];
        var headers = isWbjee
          ? ['Institute', 'Program', 'Seat', 'Quota', 'Category', rALabel + ' Open', rALabel + ' Close', rBLabel + ' Open', rBLabel + ' Close']
          : ['Institute', 'Program', 'Quota', 'Category', 'Gender', rALabel + ' Open', rALabel + ' Close', rBLabel + ' Open', rBLabel + ' Close'];
        var dataRows = [];
        var limit = Math.min(view.length, 1500);
        for (var i = 0; i < limit; i++) {
          var r = ROWS[view[i]];
          var a = getRoundPair(r, S.rA);
          var b = getRoundPair(r, S.rB);
          dataRows.push(isWbjee ? [
            INST[r[0]],
            PROG[r[1]],
            wbjeeSeat(r, '-'),
            QUOTA[r[4]],
            CAT[r[5]],
            a.o < 0 ? '-' : fmt.format(a.o),
            a.c < 0 ? '-' : fmt.format(a.c),
            b.o < 0 ? '-' : fmt.format(b.o),
            b.c < 0 ? '-' : fmt.format(b.c)
          ] : [
            INST[r[0]][0],
            PROG[r[1]][0],
            QUOTA[r[2]],
            CAT[r[3]],
            genLabel(GEN[r[4]]),
            a.o < 0 ? '-' : fmt.format(a.o),
            a.c < 0 ? '-' : fmt.format(a.c),
            b.o < 0 ? '-' : fmt.format(b.o),
            b.c < 0 ? '-' : fmt.format(b.c)
          ]);
        }
        var title = cCfg.shortName + ' ' + pageCfg.year + ' Opening & Closing Ranks';
        var subtitle = 'Exported ' + dataRows.length + ' of ' + view.length + ' matching seats · Source: cutoff.famral.com';
        var blob = window.FAMRAL_PDF.buildPdfBlob(title, subtitle, headers, dataRows);
        downloadBlob(blob, 'application/pdf', pageCfg.counselling + '-' + pageCfg.year + '-cutoffs.pdf');
      });
    }

    // Event listeners
    var timer;
    document.getElementById('q').addEventListener('input', function (e) {
      clearTimeout(timer);
      var v = e.target.value;
      timer = setTimeout(function () { S.q = v; S.page = 0; update(); }, 150);
    });
    [['f-type', 'type'], ['f-stream', 'stream'], ['f-seat', 'seat'], ['f-quota', 'quota'], ['f-cat', 'cat'], ['f-gen', 'gen']].forEach(function (p) {
      var el = document.getElementById(p[0]);
      if (el) el.addEventListener('change', function (e) { S[p[1]] = e.target.value; S.page = 0; update(); });
    });
    if (rAEl && rBEl) {
      rAEl.addEventListener('change', function (e) { S.rA = Number(e.target.value); renderHead(); update(); });
      rBEl.addEventListener('change', function (e) { S.rB = Number(e.target.value); renderHead(); update(); });
    }
    var pageSizeEl = document.getElementById('f-pagesize');
    if (pageSizeEl) {
      pageSizeEl.addEventListener('change', function (e) { S.pageSize = Number(e.target.value) || 50; S.page = 0; render(); });
    }
    document.getElementById('clear').addEventListener('click', function () {
      S.q = S.type = S.stream = S.seat = S.quota = S.cat = S.gen = '';
      S.rA = 0;
      S.rB = numRounds - 1;
      S.page = 0;
      document.getElementById('q').value = '';
      ['f-type', 'f-stream', 'f-seat', 'f-quota', 'f-cat', 'f-gen'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.value = '';
      });
      if (rAEl) rAEl.value = '0';
      if (rBEl) rBEl.value = String(numRounds - 1);
      renderHead();
      update();
    });
    function go(delta) {
      S.page += delta;
      render();
      document.getElementById('tablewrap').scrollIntoView({ block: 'start' });
    }
    document.getElementById('prev').addEventListener('click', function () { go(-1); });
    document.getElementById('next').addEventListener('click', function () { go(1); });

    renderHead();
    update();
  }

  var countEl = document.getElementById('count');
  countEl.textContent = 'Loading dataset…';
  fetchDataset(pageCfg.year)
    .then(init)
    .catch(function (err) {
      console.error(err);
      countEl.textContent = '';
      var e = document.getElementById('empty');
      e.hidden = false;
      e.textContent = 'Could not load ' + dsCfg.jsonUrl + '. Open this site through a web server rather than a local file:// URL.';
    });
})();
