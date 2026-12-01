/* ═════════════════════════════════════════════════════════
   glossary-data.js — the terms on the Glossary page
   (reference/02_glossary.html): the Telugu names for the parts of
   the script, the signs, the sound classes, grammar, and the cases.
   Exposes window.GlossaryData.

   EACH SECTION   { id, title, hint, terms: [...] }
     id      the anchor its "jump to" pill links to (#sec-<id>)
     title   its heading, in title case
     hint    one line under the heading, optional

   EACH TERM
     te      the term in Telugu, in modern spelling (-ం, not -ము).
             Its sound is written by telugu-data.js in the reader's
             notation, so every word in it has to be readable there.
     en      what it is in English: the card's heading, in title case
     lit     what the word means literally, optional
     what    what it is, in a sentence or two. Telugu in it is set
             in the Telugu font by the page.
     ex      examples, in Telugu, optional (◌ stands in for the
             letter a sign is written on)
     also    other Telugu forms or names (a plural, a synonym), optional

   The search box finds a term by its Telugu, its English, or its
   sound, however it is spelled out: achchulu, acculu, and acchulu
   all find అచ్చులు (see `fold` on the page).
═════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  const sections = [
    {
      id: 'script', title: 'The Script',
      hint: 'The parts of the writing system. -లు makes a plural: అచ్చు is a vowel, అచ్చులు vowels.',
      terms: [
        { te: 'లిపి', en: 'Script', lit: 'writing',
          what: 'The writing system itself: తెలుగు లిపి is the Telugu script.' },
        { te: 'వర్ణమాల', en: 'Alphabet', lit: 'garland of letters',
          what: 'All the letters in their traditional order: the vowels first, then the consonants row by row.' },
        { te: 'అక్షరం', en: 'Letter', lit: 'imperishable',
          what: 'A letter, or one written character: a consonant with its vowel sign (కా) or a whole conjunct (క్ష) is one అక్షరం.',
          also: ['అక్షరాలు'] },
        { te: 'అచ్చులు', en: 'Vowels', lit: 'from ac, Pāṇini’s name for all the vowels',
          what: 'The vowel letters. They are written in full at the start of a word; after a consonant, a vowel is written as a sign on it instead.',
          ex: 'అ ఆ ఇ ఈ ఉ ఊ ఋ ౠ ఎ ఏ ఐ ఒ ఓ ఔ', also: ['అచ్చు', 'స్వరాలు'] },
        { te: 'హల్లులు', en: 'Consonants', lit: 'from hal, Pāṇini’s name for all the consonants',
          what: 'The consonant letters. Each one, written alone, carries the vowel a.',
          ex: 'క ఖ గ ఘ ఙ చ ఛ జ ఝ ఞ …', also: ['హల్లు', 'వ్యంజనాలు'] },
        { te: 'ఉభయాక్షరాలు', en: 'Signs of Both Kinds', lit: 'both-letters',
          what: 'The three signs listed apart from the vowels and the consonants: సున్నా, విసర్గ, and అరసున్నా.',
          ex: '◌ం ◌ః ◌ఁ' },
        { te: 'గుణింతం', en: 'Consonant × Vowel Table', lit: 'multiplication',
          what: 'One consonant written with each vowel sign in turn, as children learn and recite them. గుణింతాలు is the whole set, for every consonant.',
          ex: 'క కా కి కీ కు కూ కృ కె కే కై కొ కో కౌ కం కః', also: ['గుణింతాలు'] },
        { te: 'ఒత్తు', en: 'Subscript Form', lit: 'a press',
          what: 'The small form a consonant takes when it is written under, or beside, another to join it in a conjunct: the ్య of క్య.',
          ex: 'క్క క్య ప్ర స్త', also: ['ఒత్తులు'] },
        { te: 'ద్విత్వాక్షరం', en: 'Doubled Consonant', lit: 'doubled letter',
          what: 'A consonant joined to itself, and held longer: the మ్మ of అమ్మ (mother).',
          ex: 'క్క మ్మ ల్ల ట్ట', also: ['ద్విత్వాక్షరాలు'] },
        { te: 'సంయుక్తాక్షరం', en: 'Conjunct', lit: 'joined letter',
          what: 'Two or more different consonants joined, with one vowel: the స్త of పుస్తకం (book).',
          ex: 'క్ష స్త ప్ర ద్య', also: ['సంయుక్తాక్షరాలు'] },
      ],
    },
    {
      id: 'signs', title: 'Signs & Marks',
      hint: 'Each sign has a name, used when spelling a word aloud: క with a దీర్ఘం is కా. A vowel sign is named after its vowel with -త్వం: ఎత్వం is the sign of ఎ.',
      terms: [
        { te: 'తలకట్టు', en: 'Head Tick', lit: 'head-tie',
          what: 'The tick on top of most consonants. It stands for the consonant’s own vowel, a, and gives way to any other vowel sign (కి) or to పొల్లు (క్).',
          ex: 'క గ చ జ' },
        { te: 'దీర్ఘం', en: 'Vowel Sign of ఆ', lit: 'long',
          what: 'Makes the long ā.', ex: '◌ా కా నా మా' },
        { te: 'గుడి', en: 'Vowel Sign of ఇ', lit: 'temple',
          what: 'Makes i: a loop in place of the head tick.', ex: '◌ి కి ని మి' },
        { te: 'గుడి దీర్ఘం', en: 'Vowel Sign of ఈ',
          what: 'Makes the long ī.', ex: '◌ీ కీ నీ మీ' },
        { te: 'కొమ్ము', en: 'Vowel Sign of ఉ', lit: 'horn',
          what: 'Makes u.', ex: '◌ు కు ను ము' },
        { te: 'కొమ్ము దీర్ఘం', en: 'Vowel Sign of ఊ',
          what: 'Makes the long ū.', ex: '◌ూ కూ నూ మూ' },
        { te: 'వట్రసుడి', en: 'Vowel Sign of ఋ', lit: 'round whirl',
          what: 'Makes ఋ after a consonant, said ru: కృ is said like క్రు. The sign of the long ౠ, ◌ౄ, is rarer still.', ex: '◌ృ కృ మృ' },
        { te: 'ఎత్వం', en: 'Vowel Sign of ఎ', what: 'Makes the short e.', ex: '◌ె కె నె మె' },
        { te: 'ఏత్వం', en: 'Vowel Sign of ఏ', what: 'Makes the long ē.', ex: '◌ే కే నే మే' },
        { te: 'ఐత్వం', en: 'Vowel Sign of ఐ', what: 'Makes ai.', ex: '◌ై కై నై మై' },
        { te: 'ఒత్వం', en: 'Vowel Sign of ఒ', what: 'Makes the short o.', ex: '◌ొ కొ నొ మొ' },
        { te: 'ఓత్వం', en: 'Vowel Sign of ఓ', what: 'Makes the long ō.', ex: '◌ో కో నో మో' },
        { te: 'ఔత్వం', en: 'Vowel Sign of ఔ', what: 'Makes au.', ex: '◌ౌ కౌ నౌ మౌ' },
        { te: 'పొల్లు', en: 'Vowel Killer (Virama)', lit: 'chaff; something hollow',
          what: 'Takes away the consonant’s vowel, leaving the consonant bare. Also the mark that joins two consonants in a conjunct, where the second is written as its ఒత్తు.',
          ex: '◌్ క్ న్ మ్' },
        { te: 'సున్నా', en: 'Anusvara', lit: 'zero',
          what: 'A small circle after a vowel: a nasal said like the next consonant’s own nasal (పండు, fruit), and m before any other letter or at the end of a word (పుస్తకం).',
          ex: '◌ం కం పండు', also: ['అనుస్వారం'] },
        { te: 'అరసున్నా', en: 'Half Anusvara', lit: 'half zero',
          what: 'A half circle for a nasal that older Telugu said and modern Telugu does not; silent today, and left out of modern spelling. See Reference → Bookish Telugu.',
          ex: '◌ఁ' },
        { te: 'విసర్గ', en: 'Visarga', lit: 'release',
          what: 'Two small circles: a breath, h, after a vowel, in words taken from Sanskrit: దుఃఖం (sorrow).',
          ex: '◌ః దుఃఖం' },
      ],
    },
    {
      id: 'sounds', title: 'Sound Classes',
      hint: 'How the grammars sort the letters by sound. The consonants of the alphabet come in five rows of five, each row made at one place in the mouth.',
      terms: [
        { te: 'హ్రస్వాలు', en: 'Short Vowels', lit: 'short ones',
          what: 'The vowels held for one beat.', ex: 'అ ఇ ఉ ఋ ఎ ఒ', also: ['హ్రస్వం'] },
        { te: 'దీర్ఘాలు', en: 'Long Vowels', lit: 'long ones',
          what: 'The vowels held for two beats, ఐ and ఔ among them.', ex: 'ఆ ఈ ఊ ౠ ఏ ఐ ఓ ఔ', also: ['దీర్ఘం'] },
        { te: 'వర్గం', en: 'Consonant Row', lit: 'group',
          what: 'One of the five rows of the alphabet, named after its first letter: క వర్గం (velar), చ వర్గం (palatal), ట వర్గం (retroflex), త వర్గం (dental), and ప వర్గం (labial).',
          ex: 'క ఖ గ ఘ ఙ', also: ['వర్గాలు'] },
        { te: 'వర్గాక్షరాలు', en: 'Row Consonants', lit: 'group letters',
          what: 'The 25 consonants of the five rows.', ex: 'క … ఙ  చ … ఞ  ట … ణ  త … న  ప … మ' },
        { te: 'అవర్గాక్షరాలు', en: 'Consonants Outside the Rows', lit: 'letters of no group',
          what: 'The consonants that follow the five rows in the alphabet.', ex: 'య ర ల వ శ ష స హ ళ క్ష ఱ' },
        { te: 'అల్పప్రాణాలు', en: 'Unaspirated Consonants', lit: 'little breath',
          what: 'The first, third, and fifth of each row, said without a puff of air.', ex: 'క గ ఙ చ జ ఞ' },
        { te: 'మహాప్రాణాలు', en: 'Aspirated Consonants', lit: 'great breath',
          what: 'The second and fourth of each row, said with a puff of air. Mostly found in words taken from Sanskrit.', ex: 'ఖ ఘ ఛ ఝ ఠ ఢ థ ధ ఫ భ' },
        { te: 'పరుషాలు', en: 'Hard Consonants', lit: 'harsh ones',
          what: 'The first of each row: voiceless. Named in the sandhi rules, which say when one softens at the start of a word joined to another.', ex: 'క చ ట త ప' },
        { te: 'సరళాలు', en: 'Soft Consonants', lit: 'soft ones',
          what: 'The third of each row: the voiced partners of the hard ones.', ex: 'గ జ డ ద బ' },
        { te: 'అనునాసికాలు', en: 'Nasals', lit: 'through the nose',
          what: 'The fifth of each row.', ex: 'ఙ ఞ ణ న మ' },
        { te: 'అంతస్థాలు', en: 'Semivowels', lit: 'standing between',
          what: 'The sounds between vowels and consonants.', ex: 'య ర ల వ' },
        { te: 'ఊష్మాలు', en: 'Sibilants & హ', lit: 'heated ones',
          what: 'The hissing sounds, with హ.', ex: 'శ ష స హ' },
      ],
    },
    {
      id: 'grammar', title: 'Grammar',
      hint: 'Telugu takes its grammatical terms from Sanskrit. Older books end many of them in -ము (వ్యాకరణము) where modern spelling has -ం (వ్యాకరణం).',
      terms: [
        { te: 'వ్యాకరణం', en: 'Grammar', lit: 'taking apart',
          what: 'Grammar, and a grammar book.' },
        { te: 'భాషాభాగాలు', en: 'Parts of Speech', lit: 'parts of language',
          what: 'Telugu grammars count five: నామవాచకం, సర్వనామం, విశేషణం, క్రియ, and అవ్యయం.' },
        { te: 'నామవాచకం', en: 'Noun', lit: 'name-word',
          what: 'A word that names a person, place, or thing: ఇల్లు (house), సీత (Sita).' },
        { te: 'సర్వనామం', en: 'Pronoun', lit: 'name for all',
          what: 'A word that stands in for a noun: నేను (I), అది (it). See Grammar → Pronouns.' },
        { te: 'విశేషణం', en: 'Adjective', lit: 'distinguishing',
          what: 'A word that describes a noun, and comes before it: మంచి పుస్తకం (a good book).' },
        { te: 'క్రియ', en: 'Verb', lit: 'action',
          what: 'A word for an action or a state. It comes last in the sentence, and its ending says who did it: వచ్చాను (I came).' },
        { te: 'అవ్యయం', en: 'Indeclinable', lit: 'unchanging',
          what: 'A word that never changes form: particles, conjunctions, and the like.' },
        { te: 'లింగం', en: 'Gender', lit: 'mark',
          what: 'పుంలింగం is masculine, స్త్రీలింగం feminine, and నపుంసకలింగం neuter.' },
        { te: 'వచనం', en: 'Number', lit: 'speech',
          what: 'ఏకవచనం is singular, బహువచనం plural.' },
        { te: 'పురుష', en: 'Person', lit: 'person',
          what: 'ఉత్తమ పురుష is the 1st person (I, we), మధ్యమ పురుష the 2nd (you), and ప్రథమ పురుష the 3rd (he, she, it, they). The count runs the other way from English: the “first” person, ప్రథమ, is the 3rd.' },
        { te: 'కాలం', en: 'Tense', lit: 'time',
          what: 'భూతకాలం is the past, వర్తమానకాలం the present, and భవిష్యత్కాలం the future.' },
        { te: 'సంధి', en: 'Sandhi', lit: 'joining',
          what: 'The changes sounds go through where two words, or a word and its ending, meet.' },
        { te: 'సమాసం', en: 'Compound', lit: 'putting together',
          what: 'Two or more words joined into one: తల్లిదండ్రులు (parents), from తల్లి (mother) and తండ్రి (father).' },
        { te: 'తత్సమం', en: 'Sanskrit Word, Unchanged', lit: 'same as that',
          what: 'A word taken from Sanskrit and spelled as in Sanskrit. See Reference → Bookish Telugu.',
          ex: 'ధర్మం జ్ఞానం శాంతి' },
        { te: 'తద్భవం', en: 'Sanskrit Word, Reshaped', lit: 'born of that',
          what: 'A word from Sanskrit or Prakrit that Telugu has reshaped to its own sounds: సిరి (wealth) from శ్రీ.' },
        { te: 'దేశ్యం', en: 'Native Word', lit: 'of the land',
          what: 'A word of Telugu’s own, not taken from Sanskrit.', ex: 'ఇల్లు చెట్టు' },
        { te: 'అన్యదేశ్యం', en: 'Loanword', lit: 'of another land',
          what: 'A word taken from a language other than Sanskrit: Persian, Arabic, English, and others.', ex: 'బస్సు కాఫీ' },
      ],
    },
    {
      id: 'cases', title: 'Cases',
      hint: 'The traditional names of the eight cases count them in order, from the Sanskrit tradition. Beside each is the name this app uses; Reference → Cases & Declension explains each one.',
      terms: [
        { te: 'విభక్తి', en: 'Case', lit: 'division',
          what: 'The role a noun or pronoun plays in a sentence, and the ending that marks it.', also: ['విభక్తులు'] },
        { te: 'ప్రథమా విభక్తి', en: 'Nominative', lit: 'first case',
          what: 'The subject, and the dictionary form of the word.', ex: 'నేను సీత' },
        { te: 'ద్వితీయా విభక్తి', en: 'Objective', lit: 'second case',
          what: 'The direct object.', ex: '-ని / -ను  నన్ను' },
        { te: 'తృతీయా విభక్తి', en: 'Instrumental', lit: 'third case',
          what: 'With what, or with whom.', ex: '-తో  నాతో' },
        { te: 'చతుర్థీ విభక్తి', en: 'Dative', lit: 'fourth case',
          what: 'To or for whom; where to.', ex: '-కి / -కు  నాకు' },
        { te: 'పంచమీ విభక్తి', en: 'Ablative', lit: 'fifth case',
          what: 'Where from, or who from.', ex: 'నుండి  నా నుండి' },
        { te: 'షష్ఠీ విభక్తి', en: 'Possessive', lit: 'sixth case',
          what: 'Whose: the oblique form of the word.', ex: 'నా ఇంటి' },
        { te: 'సప్తమీ విభక్తి', en: 'Locative', lit: 'seventh case',
          what: 'Where: in, inside, at.', ex: '-లో  నాలో' },
        { te: 'సంబోధన ప్రథమా విభక్తి', en: 'Vocative', lit: 'first case of calling',
          what: 'Calling someone: the last vowel is drawn out. Often just సంబోధన.', ex: 'రామూ అమ్మా', also: ['సంబోధన'] },
      ],
    },
  ];

  // Catch typos while editing the list: a term listed twice, or a section without terms.
  const seen = new Set();
  sections.forEach(s => {
    if (!s.terms.length) throw new Error('glossary: section ' + s.id + ' has no terms');
    s.terms.forEach(t => {
      if (!t.te || !t.en || !t.what) throw new Error('glossary: a term needs te, en, and what: ' + JSON.stringify(t));
      if (seen.has(t.te)) throw new Error('glossary: ' + t.te + ' is listed twice');
      seen.add(t.te);
    });
  });

  const api = Object.freeze({ sections, terms: sections.flatMap(s => s.terms) });
  root.GlossaryData = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
