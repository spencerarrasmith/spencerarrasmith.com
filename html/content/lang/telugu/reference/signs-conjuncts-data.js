/* ═════════════════════════════════════════════════════════
   signs-conjuncts-data.js — what the Signs & Conjuncts page adds
   to telugu-data.js: the order of the sign columns, the letters with
   no conjunct form, which consonant pairs Telugu words use, and the
   notes on combinations that are not drawn the usual way.
   Needs ../telugu-data.js loaded first.

   HOW THE NOTES WERE FOUND
     They describe the shapes in Noto Sans Telugu, the app's default
     font. Each consonant + sign and each conjunct was shaped with the
     font and looked at in a browser, then grouped by how it is drawn.
     Handwriting, printed books, and other fonts differ in detail, so read
     these as "the letters to look at twice", not as spelling rules.

   A SIGN NOTE   { id, title, text, letters, signs, usual }
     letters × signs   every combination the note covers (so the page
                       can mark those cells in the chart)
     usual             an ordinary combination to compare against
   A CONJUNCT NOTE   { id, title, text, examples, usual, other }
     other             (optional) examples drawn in OTHER_FONT, to show a
                       shape this app's font does not use

   THE FIRST LETTER
     The Conjunct Forms chart puts every consonant after a first letter
     the reader picks (HOST is the one it opens on). FUSED and TA_WIDTH
     say which pairs the notes single out, so the page can number them
     for whichever first letter is chosen.

   USED: WHICH PAIRS TELUGU WRITES
     First letter → the second letters found after it (letter + ్ +
     letter) in at least three different words of two word lists: the
     Hunspell Telugu dictionary (formal and literary Telugu) and the
     OpenSubtitles Telugu frequency list (spoken Telugu, loanwords). The
     page dims every other pair and tags it "unused". Written by
     tools/build-conjunct-usage.py (at the top of the website repo),
     which says how it counts: do not edit the lines by hand. "Found in
     these lists" is not a rule of the language: a real pair can be
     missing, and some pairs pass on English loanwords alone.
═════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';
  const TD = root.TeluguData || (typeof require === 'function' ? require('../telugu-data.js') : null);
  if (!TD) throw new Error('signs-conjuncts-data: load telugu-data.js first');

  /* Columns of the chart, in the order a textbook chart lists them.
     The last two are the rarest and only shown with "Include rare and extra letters". */
  const SIGN_ORDER = ['ా', 'ి', 'ీ', 'ు', 'ూ', 'ృ', 'ౄ', 'ె', 'ే', 'ై', 'ొ', 'ో', 'ౌ', 'ం', 'ః', 'ౢ', 'ౣ'];

  const NONE   = 'ౘౙ';                          // old letters with no conjunct (second-letter) form of their own
  const OTHER_FONT = 'Suranna';                   // a second font for notes on shapes Noto Sans Telugu does not draw (base.css loads it)
  const HOST = 'క';                              // the first letter the Conjunct Forms chart opens on

  /* First letter → second letters that fuse with it into a letter of their own (note "kssa"),
     each with an ordinary pair that shows the second letter's usual below-form */
  const FUSED = { 'క': { 'ష': 'త్ష' } };

  /* The three widths of ్త (note "ta"), by the first letter; after any other letter it is ordinary */
  const TA_WIDTH = { narrow: 'కగఠరశ', wide: 'ఘఝఞణమయఱహ', low: 'ష' };

  /* First letter → second letters that Telugu words use after it (see USED above) */
  const USED = {
    /* USED:BEGIN (tools/build-conjunct-usage.py writes these lines) */
    'క': 'కఖగచటడతథనపబమయరలవషసహ',
    'ఖ': 'ఖతయర',
    'గ': 'గఘజటడదధనబభమయరలవస',
    'ఘ': 'నయర',
    'ఙ': 'తమ',
    'చ': 'చఛడయరల',
    'ఛ': 'ర',
    'జ': 'ఙజఝఞడఢతనమయరలవ',
    'ఝ': '',
    'ఞ': 'త',
    'ౘ': '',
    'ౙ': '',
    'ట': 'కగచజటఠడణనపఫబమయరలవసహ',
    'ఠ': 'య',
    'డ': 'కగచజడఢతదనపఫబమయరలవషసహ',
    'ఢ': 'యర',
    'ణ': 'డణనమయవ',
    'ళ': 'ళతయలవ',
    'ఱ': 'ఱ',
    'త': 'కతథదధనపఫమయరవస',
    'థ': 'యరవ',
    'ద': 'గఘజథదధనబభమయరవష',
    'ధ': 'దధనమయరవ',
    'న': 'కగచజటడణతదధనపఫబమయరలవషసహ',
    'ప': 'చటడతనపఫమయరలషస',
    'ఫ': 'కటతపఫయరలస',
    'బ': 'జడదధనబభయరలవషస',
    'భ': 'బభయర',
    'మ': 'చడనపబమయరలవస',
    'య': 'నయరలవస',
    'ర': 'కఖగఘచఛజఝటడఢణతథదధనపఫబభమయరలవశషసహ',
    'ల': 'కగచజటడళతదనపఫబభమయరలవషసహ',
    'వ': 'కటడపబమయరలవస',
    'శ': 'చఛనమయరలవశ',
    'ష': 'కటఠణపఫమయరవషహ',
    'స': 'కఖచటఠడతథధనపఫబమయరలవశసహ',
    'హ': 'నపమయరలవ',
    /* USED:END */
  };

  const signNotes = [
    { id: 'o-flat', title: 'ొ ో ౌ on ఘ ఝ మ య',
      text: 'These four letters draw the o-signs as one flat stroke across the top, with the tail running off to the right. On other letters (కో నో లో) the top is a looped mark. So మొ, మో, and మౌ are close in shape: tell them apart by the small marks at the right-hand end.',
      letters: 'ఘఝమయ', signs: 'ొోౌ', usual: ['కొ', 'కో', 'కౌ'] },
    { id: 'u-own', title: 'ు ూ on జ ఞ ప ఫ వ ళ హ',
      text: 'These seven letters have their own hand-drawn forms for ు and ూ. The sign is worked into the letter instead of simply hanging below it as on కు and కూ.',
      letters: 'జఞపఫవళహ', signs: 'ుూ', usual: ['కు', 'కూ'] },
    { id: 'ya-i', title: 'ి ీ on య',
      text: 'య is the odd one out for ి and ీ. Its top is two hooks, so the sign cannot sit on a head stroke as it does elsewhere: యి comes out shorter than య itself, and యీ is wider than other ీ forms.',
      letters: 'య', signs: 'ిీ', usual: ['కి', 'కీ'] },
    { id: 'ha-aa', title: 'ా on హ',
      text: 'హా is drawn more compactly than other ా forms: the stroke tucks over the letter instead of adding width to it.',
      letters: 'హ', signs: 'ా', usual: ['కా'] },
    { id: 'ai-two', title: 'ై is two parts',
      text: 'ై is ె plus a second mark ౖ. Typing ె then ౖ gives the same shape as the single sign ై, so you may see it written either way.',
      letters: '', signs: '', usual: [] },
    { id: 'vocalic', title: 'ృ and ౄ',
      text: 'ృ hangs below the letter at the lower right. ౄ is the long version, the same with an extra stroke. ృ comes in Sanskrit loanwords, many of them everyday words (కృషి, దృష్టి, హృదయం); ౄ is rare.',
      letters: '', signs: '', usual: [] },
    { id: 'nasal', title: 'ం and ః are not vowel signs',
      text: 'ం (a small circle) is a nasal said after the vowel: m on its own or at the end of a word, and inside a word the nasal of the next consonant (ng in అంగడి, n in చందమామ). ః (two dots) adds a puff of breath after the vowel. They are listed here because they attach to the letter in the same way.',
      letters: '', signs: '', usual: [] },
    { id: 'ardha', title: 'ఁ is an old mark',
      text: 'ఁ (a half circle, the ardhanusvara; ISO m̐) once marked a nasal vowel. It is found in older and classical texts and is silent in modern Telugu, so it is not in the chart and no game asks for it.',
      letters: '', signs: '', usual: [] },
  ];

  const conjNotes = [
    { id: 'first-full', title: 'Only the second letter shrinks',
      text: 'The first letter of a conjunct keeps its full form; the second becomes the reduced form shown on its card. ర్క is a full ర followed by a small క.',
      examples: ['ర్క', 'ల్ప', 'మ్మ'], usual: [] },
    { id: 'kssa', title: 'క్ష is a fused letter',
      text: 'After క, ష fuses into the single letter క్ష (counted as a letter in the alphabet). After any other letter ష has its ordinary below-form.',
      examples: ['క్ష'], usual: ['త్ష'] },
    { id: 'ra', title: '్ర (ర as the second letter)',
      text: 'ర as the second letter is a curved stroke under the first letter. In Noto Sans Telugu, the default font of this app, it sweeps under the letter and is redrawn to fit each one, wider under ప్ర and మ్ర than under క్ర. Many other fonts, and much handwriting, draw it instead as a hook shaped like a hockey stick: it starts to the left of the first letter and runs under it to the right, so in క్ర the stroke begins before the క does. Both are the same pair of letters; the last examples are drawn that way, in Suranna.',
      examples: ['క్ర', 'గ్ర', 'ప్ర', 'మ్ర'], usual: [], other: ['క్ర', 'ప్ర', 'మ్ర'] },
    { id: 'ta', title: '్త comes in three widths',
      text: 'The below-form of త is narrow after క గ ఠ ర శ, wide after ఘ ఝ ఞ ణ మ య ఱ హ, and sits low after ష. After any other letter it takes its ordinary form.',
      examples: ['క్త', 'గ్త', 'ఘ్త', 'మ్త', 'ష్త'], usual: ['ద్త'] },
  ];

  /* Guard: everything named here must exist in telugu-data.js */
  (function check() {
    const bad = [];
    const have = new Set(TD.signs.map(s => s.sign));
    SIGN_ORDER.forEach(s => { if (!have.has(s)) bad.push('sign ' + s); });
    const cons = TD.letters.filter(l => l.cat !== 'Vowel' && l.cat !== 'Conjunct').map(l => l.ch);
    [...NONE].forEach(c => { if (!cons.includes(c)) bad.push('unknown conjunct letter ' + c); });
    signNotes.forEach(n => { [...n.letters].forEach(c => { if (!cons.includes(c)) bad.push(n.id + ': ' + c); }); [...n.signs].forEach(s => { if (!have.has(s)) bad.push(n.id + ': sign ' + s); }); });
    if (!cons.includes(HOST) || NONE.includes(HOST)) bad.push('HOST ' + HOST);
    Object.entries(FUSED).forEach(([a, m]) => [a, ...Object.keys(m)].forEach(c => { if (!cons.includes(c)) bad.push('FUSED ' + c); }));
    Object.values(TA_WIDTH).forEach(s => [...s].forEach(c => { if (!cons.includes(c)) bad.push('TA_WIDTH ' + c); }));
    cons.forEach(c => { if (typeof USED[c] !== 'string') bad.push('USED has no line for ' + c); });
    Object.entries(USED).forEach(([a, s]) => [a, ...s].forEach(c => { if (!cons.includes(c)) bad.push('USED ' + c); }));
    if (bad.length) throw new Error('signs-conjuncts-data: ' + bad.join(', '));
  })();

  const data = Object.freeze({ SIGN_ORDER, NONE, HOST, FUSED, TA_WIDTH, USED, OTHER_FONT, signNotes, conjNotes });
  root.SignsConjunctsData = data;
  if (typeof module !== 'undefined' && module.exports) module.exports = data;
})(typeof window !== 'undefined' ? window : globalThis);
