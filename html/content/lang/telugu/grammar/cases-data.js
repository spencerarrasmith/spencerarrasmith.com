/* ═════════════════════════════════════════════════════════
   cases-data.js — the sentences of the Cases game
   (grammar/01_cases.html). Exposes window.TeluguCases.

   CASES are the eight cases of the traditional Telugu grammars,
   in their order (the book's): the answer keys of the game, left
   to right. The Reference page Cases & Declension explains each.
     name   the book's name
     aka    the Malik doc's name, or what it means
     mark   its ending or postposition

   A SENTENCE is written in three strings:
     te   the Telugu words, separated by spaces. A word to be
          sorted carries its case after a colon (నాకు:dat).
          Neighboring words with the same case are one thing to
          sort (ఢిల్లీ:abl నుండి:abl, "from Delhi").
     gl   what each word means, one per word, separated by |
     en   the English sentence. {case:text} marks the English for
          each thing sorted; a case can mark more than one stretch
          ({loc:in} {pos:my} {loc:bag}).
   A word that is not sorted is context only: the subject is
   marked only now and then, so that Nominative does not crowd out
   the rest, and an object with no ending (పుస్తకం, "a book") is
   never asked about.

   Each thing to sort is a card (CARDS, below): its sentence, the
   words it covers, and its case.
═════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  const CASES = [
    { id: 'nom', name: 'Nominative',   aka: 'the subject',        mark: 'no ending' },
    { id: 'obj', name: 'Objective',    aka: 'accusative',         mark: '-ని / -ను' },
    { id: 'ins', name: 'Instrumental', aka: 'with, by',           mark: '-తో' },
    { id: 'dat', name: 'Dative',       aka: 'to, for',            mark: '-కి / -కు' },
    { id: 'abl', name: 'Ablative',     aka: 'from',               mark: 'నుండి' },
    { id: 'pos', name: 'Possessive',   aka: 'genitive / oblique', mark: 'the oblique form' },
    { id: 'loc', name: 'Locative',     aka: 'in, at',             mark: '-లో' },
    { id: 'voc', name: 'Vocative',     aka: 'calling',            mark: 'a long last vowel' },
  ];

  const SENTENCES = [
    // Nominative: the subject
    { te: 'నేను:nom వచ్చాను',                       gl: 'I|came',                         en: '{nom:I} came.' },
    { te: 'సీత:nom నన్ను:obj చూసింది',                gl: 'Sita|me|saw',                    en: '{nom:Sita} saw {obj:me}.' },
    { te: 'రాము:nom పుస్తకం చదివాడు',                 gl: 'Ramu|book|read',                 en: '{nom:Ramu} read a book.' },
    { te: 'అమ్మ:nom వంట చేస్తోంది',                   gl: 'mother|cooking|is doing',        en: '{nom:Mom} is cooking.' },
    { te: 'పిల్లలు:nom బడికి:dat వెళ్ళారు',            gl: 'children|school-to|went',        en: '{nom:The children} went {dat:to school}.' },
    { te: 'వాడు:nom ఇంట్లో:loc ఉన్నాడు',               gl: 'he|house-in|is',                 en: '{nom:He} is {loc:at home}.' },
    { te: 'ఆమె:nom నాకు:dat ఉత్తరం రాసింది',           gl: 'she|me-to|letter|wrote',         en: '{nom:She} wrote {dat:me} a letter.' },

    // Objective: the direct object (people and animals take -ని / -ను)
    { te: 'నేను నిన్ను:obj పిలిచాను',                  gl: 'I|you|called',                   en: 'I called {obj:you}.' },
    { te: 'రాము సీతను:obj చూశాడు',                    gl: 'Ramu|Sita|saw',                  en: 'Ramu saw {obj:Sita}.' },
    { te: 'అమ్మ పిల్లవాడిని:obj పిలిచింది',             gl: 'mother|boy|called',              en: 'Mom called {obj:the boy}.' },
    { te: 'వాళ్ళు:nom మమ్మల్ని:obj అడిగారు',           gl: 'they|us|asked',                  en: '{nom:They} asked {obj:us}.' },
    { te: 'పిల్లి ఎలుకను:obj పట్టుకుంది',              gl: 'cat|mouse|caught',               en: 'The cat caught {obj:the mouse}.' },

    // Instrumental: with what, with whom
    { te: 'వాడు కత్తితో:ins పండు కోశాడు',              gl: 'he|knife-with|fruit|cut',        en: 'He cut the fruit {ins:with a knife}.' },
    { te: 'నాతో:ins రా',                              gl: 'me-with|come',                   en: 'Come {ins:with me}.' },
    { te: 'నేను పెన్నుతో:ins రాశాను',                  gl: 'I|pen-with|wrote',               en: 'I wrote {ins:with a pen}.' },
    { te: 'సీత తన:pos అక్కతో:ins వచ్చింది',            gl: 'Sita|her|elder sister-with|came', en: 'Sita came {ins:with} {pos:her} {ins:sister}.' },
    { te: 'పిల్లలు చేతులతో:ins తిన్నారు',               gl: 'children|hands-with|ate',        en: 'The children ate {ins:with their hands}.' },

    // Dative: to, for; and the one who needs, likes, has, or feels
    { te: 'నాకు:dat ఇవ్వు',                           gl: 'me-to|give',                     en: 'Give it {dat:to me}.' },
    { te: 'నాకు:dat కాఫీ ఇష్టం',                       gl: 'me-to|coffee|liking',            en: '{dat:I} like coffee.' },
    { te: 'నేను ఇంటికి:dat వెళ్తున్నాను',               gl: 'I|house-to|am going',            en: 'I am going {dat:home}.' },
    { te: 'రాముకి:dat జ్వరం వచ్చింది',                  gl: 'Ramu-to|fever|came',             en: '{dat:Ramu} has a fever.' },
    { te: 'నాకు:dat ఆకలిగా ఉంది',                      gl: 'me-to|hungry|is',                en: '{dat:I} am hungry.' },
    { te: 'అమ్మ పిల్లలకు:dat అన్నం పెట్టింది',           gl: 'mother|children-to|rice|served', en: 'Mom served rice {dat:to the children}.' },

    // Ablative: from (also "than" and "because of")
    { te: 'వాడు ఢిల్లీ:abl నుండి:abl వచ్చాడు',          gl: 'he|Delhi|from|came',             en: 'He came {abl:from Delhi}.' },
    { te: 'వాడు నా:abl కంటే:abl పొడుగు',               gl: 'he|me|than|tall',                en: 'He is taller {abl:than me}.' },
    { te: 'నేను బడి:abl నుండి:abl వచ్చాను',             gl: 'I|school|from|came',             en: 'I came {abl:from school}.' },
    { te: 'చెట్టు:abl నుండి:abl పండు పడింది',           gl: 'tree|from|fruit|fell',           en: 'A fruit fell {abl:from the tree}.' },
    { te: 'వర్షం:abl వల్ల:abl బస్సు ఆలస్యం అయ్యింది',     gl: 'rain|because of|bus|late|became', en: 'The bus was late {abl:because of the rain}.' },
    { te: 'ఆమెకు:dat నా:abl నుండి:abl ఉత్తరం వచ్చింది',   gl: 'her-to|me|from|letter|came',     en: '{dat:She} got a letter {abl:from me}.' },

    // Possessive: whose (the oblique form, before what it owns)
    { te: 'ఇది నా:pos పుస్తకం',                       gl: 'this|my|book',                   en: 'This is {pos:my} book.' },
    { te: 'ఇంటి:pos తలుపు తెరిచి ఉంది',                gl: 'house-of|door|opened|is',        en: 'The door {pos:of the house} is open.' },
    { te: 'రాము:pos తమ్ముడు బడికి:dat వెళ్ళాడు',         gl: 'Ramu|younger brother|school-to|went', en: "{pos:Ramu's} younger brother went {dat:to school}." },
    { te: 'మీ:pos పేరు ఏమిటి',                        gl: 'your|name|what',                 en: 'What is {pos:your} name?' },
    { te: 'వాళ్ళ:pos ఇల్లు పెద్దది',                    gl: 'their|house|big one',            en: '{pos:Their} house is big.' },

    // Locative: in, at (and దగ్గర, "near", for at or with a person)
    { te: 'పుస్తకం నా:pos సంచిలో:loc ఉంది',             gl: 'book|my|bag-in|is',              en: 'The book is {loc:in} {pos:my} {loc:bag}.' },
    { te: 'డబ్బులు నా:loc దగ్గర:loc ఉన్నాయి',           gl: 'money|me|near|are',              en: 'The money is {loc:with me}.' },
    { te: 'పిల్లలు బడిలో:loc ఉన్నారు',                  gl: 'children|school-in|are',         en: 'The children are {loc:in school}.' },
    { te: 'నీళ్ళు గ్లాసులో:loc ఉన్నాయి',                gl: 'water|glass-in|are',             en: 'The water is {loc:in the glass}.' },
    { te: 'మేము హైదరాబాదులో:loc ఉంటాము',               gl: 'we|Hyderabad-in|live',           en: 'We live {loc:in Hyderabad}.' },

    // Vocative: calling someone (the last vowel drawn out)
    { te: 'రామూ:voc ఇక్కడికి:dat రా',                  gl: 'Ramu!|here-to|come',             en: '{voc:Ramu}, come {dat:here}!' },
    { te: 'అమ్మా:voc ఆకలిగా ఉంది',                    gl: 'Mom!|hungry|is',                 en: "{voc:Mom}, I'm hungry." },
    { te: 'సీతా:voc నువ్వు:nom ఎక్కడ ఉన్నావు',          gl: 'Sita!|you|where|are',            en: '{voc:Sita}, where are {nom:you}?' },
    { te: 'అన్నయ్యా:voc నాకు:dat సహాయం చెయ్యి',         gl: 'big brother!|me-to|help|do',     en: '{voc:Brother}, help {dat:me}!' },
    { te: 'నాన్నా:voc ఇటు రండి',                       gl: 'Dad!|this way|come',             en: '{voc:Dad}, come this way.' },
  ];

  /* ── parse ── */
  const ids = new Set(CASES.map(c => c.id));
  const sentences = SENTENCES.map((s, i) => {
    const words = s.te.split(' ').map(w => { const [t, kase = null] = w.split(':'); return { t, kase }; });
    const gl = s.gl.split('|');
    if (gl.length !== words.length) throw new Error(`cases-data.js, sentence ${i + 1}: ${words.length} words but ${gl.length} meanings`);
    words.forEach((w, k) => { w.gl = gl[k]; if (w.kase && !ids.has(w.kase)) throw new Error(`cases-data.js, sentence ${i + 1}: no case "${w.kase}"`); });
    const end = /[.?!]$/.test(s.en) ? s.en.slice(-1) : '';      // the Telugu takes the English sentence's last mark
    return { i, words, en: s.en, end };
  });

  // The English, as plain text, or as HTML with each case's stretches marked <b data-case="…">
  const enText = s => s.en.replace(/\{\w+:([^}]*)\}/g, '$1');
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const enHTML = s => esc(s.en).replace(/\{(\w+):([^}]*)\}/g, (m, k, t) => `<b data-case="${k}">${t}</b>`);

  /* Every thing to sort: { s (the sentence), from, to (its words, to exclusive), kase, text (its Telugu) } */
  const cards = [];
  sentences.forEach(s => s.words.forEach((w, k) => {
    if (!w.kase || (k > 0 && s.words[k - 1].kase === w.kase)) return;
    let to = k + 1; while (to < s.words.length && s.words[to].kase === w.kase) to++;
    cards.push({ s, from: k, to, kase: CASES.find(c => c.id === w.kase), text: s.words.slice(k, to).map(x => x.t).join(' ') });
  }));

  const api = Object.freeze({ CASES, sentences, cards, enText, enHTML });
  root.TeluguCases = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
