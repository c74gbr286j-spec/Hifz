/* HIFZ — logique pure (aucune dépendance au DOM). Testée sous Node (test.js). */
(function (root) {
  'use strict';
  // [translittération, nom arabe, nombre de versets] — ordre du Mushaf (Hafs, 6236 versets)
  const RAW = `Al-Fatiha|الفاتحة|7;Al-Baqara|البقرة|286;Al-Imran|آل عمران|200;An-Nisa|النساء|176;Al-Ma'ida|المائدة|120;Al-An'am|الأنعام|165;Al-A'raf|الأعراف|206;Al-Anfal|الأنفال|75;At-Tawba|التوبة|129;Yunus|يونس|109;Hud|هود|123;Yusuf|يوسف|111;Ar-Ra'd|الرعد|43;Ibrahim|إبراهيم|52;Al-Hijr|الحجر|99;An-Nahl|النحل|128;Al-Isra|الإسراء|111;Al-Kahf|الكهف|110;Maryam|مريم|98;Ta-Ha|طه|135;Al-Anbiya|الأنبياء|112;Al-Hajj|الحج|78;Al-Mu'minun|المؤمنون|118;An-Nur|النور|64;Al-Furqan|الفرقان|77;Ash-Shu'ara|الشعراء|227;An-Naml|النمل|93;Al-Qasas|القصص|88;Al-'Ankabut|العنكبوت|69;Ar-Rum|الروم|60;Luqman|لقمان|34;As-Sajda|السجدة|30;Al-Ahzab|الأحزاب|73;Saba|سبأ|54;Fatir|فاطر|45;Ya-Sin|يس|83;As-Saffat|الصافات|182;Sad|ص|88;Az-Zumar|الزمر|75;Ghafir|غافر|85;Fussilat|فصلت|54;Ash-Shura|الشورى|53;Az-Zukhruf|الزخرف|89;Ad-Dukhan|الدخان|59;Al-Jathiya|الجاثية|37;Al-Ahqaf|الأحقاف|35;Muhammad|محمد|38;Al-Fath|الفتح|29;Al-Hujurat|الحجرات|18;Qaf|ق|45;Adh-Dhariyat|الذاريات|60;At-Tur|الطور|49;An-Najm|النجم|62;Al-Qamar|القمر|55;Ar-Rahman|الرحمن|78;Al-Waqi'a|الواقعة|96;Al-Hadid|الحديد|29;Al-Mujadila|المجادلة|22;Al-Hashr|الحشر|24;Al-Mumtahana|الممتحنة|13;As-Saff|الصف|14;Al-Jumu'a|الجمعة|11;Al-Munafiqun|المنافقون|11;At-Taghabun|التغابن|18;At-Talaq|الطلاق|12;At-Tahrim|التحريم|12;Al-Mulk|الملك|30;Al-Qalam|القلم|52;Al-Haqqa|الحاقة|52;Al-Ma'arij|المعارج|44;Nuh|نوح|28;Al-Jinn|الجن|28;Al-Muzzammil|المزمل|20;Al-Muddaththir|المدثر|56;Al-Qiyama|القيامة|40;Al-Insan|الإنسان|31;Al-Mursalat|المرسلات|50;An-Naba|النبأ|40;An-Nazi'at|النازعات|46;'Abasa|عبس|42;At-Takwir|التكوير|29;Al-Infitar|الانفطار|19;Al-Mutaffifin|المطففين|36;Al-Inshiqaq|الانشقاق|25;Al-Buruj|البروج|22;At-Tariq|الطارق|17;Al-A'la|الأعلى|19;Al-Ghashiya|الغاشية|26;Al-Fajr|الفجر|30;Al-Balad|البلد|20;Ash-Shams|الشمس|15;Al-Layl|الليل|21;Ad-Duha|الضحى|11;Ash-Sharh|الشرح|8;At-Tin|التين|8;Al-'Alaq|العلق|19;Al-Qadr|القدر|5;Al-Bayyina|البينة|8;Az-Zalzala|الزلزلة|8;Al-'Adiyat|العاديات|11;Al-Qari'a|القارعة|11;At-Takathur|التكاثر|8;Al-'Asr|العصر|3;Al-Humaza|الهمزة|9;Al-Fil|الفيل|5;Quraych|قريش|4;Al-Ma'un|الماعون|7;Al-Kawthar|الكوثر|3;Al-Kafirun|الكافرون|6;An-Nasr|النصر|3;Al-Masad|المسد|5;Al-Ikhlas|الإخلاص|4;Al-Falaq|الفلق|5;An-Nas|الناس|6`;
  const SURAHS = RAW.split(';').map((r, i) => { const [t, ar, n] = r.split('|'); return { n: i + 1, t, ar, v: +n }; });
  const TOTAL = SURAHS.reduce((s, x) => s + x.v, 0); // 6236

  // Début de chaque juz (sourate, verset)
  const JUZ = [[1,1],[2,142],[2,253],[3,93],[4,24],[4,148],[5,82],[6,111],[7,88],[8,41],[9,93],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[46,1],[51,31],[58,1],[67,1],[78,1]];
  function juzOf(s, a) {
    let j = 1;
    for (let i = 0; i < JUZ.length; i++) { const [js, ja] = JUZ[i]; if (s > js || (s === js && a >= ja)) j = i + 1; else break; }
    return j;
  }

  /* ---------- Plages ---------- */
  // Normalise une liste de plages [a,b] : tri, fusion des chevauchements ET des plages contiguës.
  function normalize(ranges) {
    const r = ranges.filter(x => Array.isArray(x) && x.length === 2).map(([a, b]) => [Math.min(a, b), Math.max(a, b)]).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    const out = [];
    for (const [a, b] of r) {
      const last = out[out.length - 1];
      if (last && a <= last[1] + 1) last[1] = Math.max(last[1], b); else out.push([a, b]);
    }
    return out;
  }
  const addRange = (ranges, a, b) => normalize([...ranges, [a, b]]);
  // Retire exactement la plage [a,b] (telle qu'affichée) puis renormalise
  const removeRange = (ranges, a, b) => normalize(ranges.filter(([x, y]) => !(x === a && y === b)));
  const editRange = (ranges, oldA, oldB, a, b) => addRange(removeRange(ranges, oldA, oldB), a, b);
  const countVerses = ranges => normalize(ranges).reduce((s, [a, b]) => s + b - a + 1, 0);

  function validate(sNum, a, b) {
    const s = SURAHS[sNum - 1];
    if (!Number.isInteger(sNum) || !s) return 'Choisissez une sourate valide.';
    if (!Number.isInteger(a) || a < 1) return 'Le premier verset doit être un nombre entier positif.';
    if (!Number.isInteger(b) || b < 1) return 'Le dernier verset doit être un nombre entier positif.';
    if (a > s.v) return `La sourate ${s.t} ne compte que ${s.v} versets (premier verset trop grand).`;
    if (b > s.v) return `La sourate ${s.t} ne compte que ${s.v} versets (dernier verset trop grand).`;
    if (a > b) return 'Le premier verset ne peut pas dépasser le dernier.';
    return null;
  }

  // state : { [numSourate]: [[a,b],...] }
  function surahStats(state, n) {
    const s = SURAHS[n - 1], ranges = normalize(state[n] || []), done = countVerses(ranges);
    return { ...s, ranges, done, left: s.v - done, pct: s.v ? done / s.v * 100 : 0, complete: done === s.v };
  }
  function globalStats(state) {
    let started = 0, complete = 0, verses = 0;
    for (const s of SURAHS) { const st = surahStats(state, s.n); if (st.done) started++; if (st.complete) complete++; verses += st.done; }
    return { started, complete, verses, pct: verses / TOTAL * 100 };
  }
  function fmtPct(p) {
    if (p === 0) return '0 %';
    if (p >= 100) return '100 %';
    if (p < 1) return p.toFixed(2).replace('.', ',') + ' %';
    return Math.min(99.9, Math.round(p * 10) / 10).toFixed(1).replace('.', ',').replace(',0', '') + ' %';
  }

  /* ---------- Recherche arabe ---------- */
  const DIAC = /[ؐ-ًؚ-ٟۖ-ۜ۟-۪ۨ-ۭ࣓-ࣿـ]/g;
  function norm(str, dagger) {
    return String(str)
      .replace(/ٰ/g, dagger ? 'ا' : '')       // alif suscrit (rasm uthmani)
      .replace(DIAC, '')
      .replace(/[ٱآأإٲٳ]/g, 'ا')
      .replace(/[ىیے]/g, 'ي')
      .replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ک/g, 'ك')
      .replace(/[ۥ]/g, 'و').replace(/[ۦ]/g, 'ي')
      .replace(/[^ء-ي\s]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  // Squelette : sans alif, hamza ni espaces — tolère les graphies uthmani (يَٰٓأَيُّهَا ↔ يا أيها)
  const skel = s => s.replace(/[اء\s]/g, '');

  function buildIndex(verses) { // verses : [{s, a, text}]
    return verses.map(v => {
      const n1 = norm(v.text, false), n2 = norm(v.text, true);
      return { ...v, n1, n2, k1: skel(n1) };
    });
  }
  function search(index, query, max = 40) {
    const q = norm(query, false);
    if (q.replace(/\s/g, '').length < 2) return [];
    const qk = skel(q), words = q.split(' ').filter(w => w.length > 1).map(skel).filter(Boolean);
    const out = [];
    for (const v of index) {
      let score = 0;
      if (v.n1.startsWith(q) || v.n2.startsWith(q)) score = 100;
      else if (v.n1.includes(q) || v.n2.includes(q)) score = 80;
      else if (qk.length >= 2 && v.k1.startsWith(qk)) score = 70;
      else if (qk.length >= 3 && v.k1.includes(qk)) score = 55;
      else if (words.length > 1 && words.every(w => v.k1.includes(w))) score = 30;
      if (score) out.push({ v, score: score - v.n1.length / 10000 });
    }
    out.sort((x, y) => y.score - x.score || x.v.s - y.v.s || x.v.a - y.v.a);
    return out.slice(0, max).map(o => o.v);
  }

  const api = { SURAHS, TOTAL, JUZ, juzOf, normalize, addRange, removeRange, editRange, countVerses, validate, surahStats, globalStats, fmtPct, norm, skel, buildIndex, search };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HifzCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
