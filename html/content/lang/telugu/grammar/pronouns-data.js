/* ═════════════════════════════════════════════════════════
   pronouns-data.js — the pronoun table of the Pronouns game
   (grammar/02_pronouns.html). Its forms follow the Pronouns
   section of "Informal Description of Telugu Grammar" (Malik);
   the dative column is added here (the oblique + -కి / -కు).
   Exposes window.TeluguPronouns.

   CASES are the table's columns, left to right. The game can
   play any of them (its setup popup has a box for each). The
   other cases of the traditional eight (instrumental, ablative,
   locative) are not here: for a pronoun each is the genitive /
   oblique form plus a postposition (నాతో, నా నుండి, నాలో), so
   there is nothing new to learn per pronoun. The vocative has no
   pronoun forms. The Reference page Cases & Declension has all eight.

   A GROUP is one band of the table:
     title   the band above its rows
     split   true → each case has two columns, Here and There
             (the 3rd person, which is near or far like ఈ / ఆ).
             A row can say otherwise for itself (split: true / false).
     rows    its rows, top to bottom

   A ROW
     label   what the table says at its left
     en      what it means, in the line under the card and in Review
     cells   one entry per case, in the order of CASES;
             in a split row, each entry is [here, there].
             An entry is the form, or alternatives joined by '/'
             (మేం/మేము): each is a card of its own, and either
             belongs in that cell.

   How this differs from the doc's own tables
     • The reflexive pronouns have a group of their own, first in
       the 3rd person: తను (the doc's "informal masculine and
       feminine") and its plural తాము, which the doc leaves out.
       They refer back to the subject (రాము తన పుస్తకం, "Ramu's own
       book") and, in everyday speech, తను is also a plain "he" or
       "she" for someone already talked about. Neither is built on
       ఈ / ఆ, so they have no Here / There. (When to choose తన over
       అతని is practiced in sentences, in Declension.)
     • The rest of the 3rd person is grouped by gender: Masculine,
       Feminine, and Neuter. The plural of people is one set of
       forms for men, women, or both, in two pairs:
         Plural               వీళ్ళు / వాళ్ళు …  the everyday "they"
         Honorific / Plural   వీరు / వారు …     the standard, more formal
                                              "they", and also a very
                                              respectful "he" or "she"
                                              (the doc: "also commonly
                                              used as a formal gender-
                                              neutral singular pronoun")
       Both rows are in the Masculine and in the Feminine group.
     • The doc's very informal neuter singular (it) refers to the
       very informal feminine row: Neuter Singular repeats it.
     • "Very informal" is called Casual here.
     • A form can sit in more than one cell (ఆయన is nominative and
       genitive; ఇది is she and it). Any cell that holds it is a
       right answer.
═════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  const CASES  = [
    { id: 'nom', name: 'Nominative' },
    { id: 'gen', name: 'Genitive / Oblique', short: 'genitive' },
    { id: 'acc', name: 'Accusative' },
    { id: 'dat', name: 'Dative' },
  ];
  const PLACES = [
    { id: 'here',  name: 'Here' },
    { id: 'there', name: 'There' },
  ];

  // The plural of people, the same for men and women: the everyday pair, and the standard one,
  // which is also the honorific he or she
  const THEY   = [['వీళ్ళు', 'వాళ్ళు'], ['వీళ్ళ', 'వాళ్ళ'], ['వీళ్ళని', 'వాళ్ళని'], ['వీళ్ళకు', 'వాళ్ళకు']];
  const HONOR  = [['వీరు', 'వారు'], ['వీరి', 'వారి'], ['వీరిని', 'వారిని'], ['వీరికి', 'వారికి']];
  // Casual she, and it
  const IT     = [['ఇది', 'అది'], ['దీని', 'దాని'], ['దీన్ని', 'దాన్ని'], ['దీనికి', 'దానికి']];

  const groups = [
    { title: '1st Person', rows: [
      { label: 'Singular',         en: 'I',                     cells: ['నేను', 'నా', 'నన్ను', 'నాకు'] },
      { label: 'Plural Exclusive', en: 'we, not including you', cells: ['మేం/మేము', 'మా', 'మమ్మల్ని', 'మాకు'] },
      { label: 'Plural Inclusive', en: 'we, including you',     cells: ['మనం/మనము', 'మన', 'మనల్ని', 'మనకు'] },
    ] },
    { title: '2nd Person', rows: [
      { label: 'Informal',        en: 'you, informal',         cells: ['నువ్వు', 'నీ', 'నిన్ను', 'నీకు'] },
      { label: 'Formal / Plural', en: 'you, formal or plural', cells: ['మీరు', 'మీ', 'మిమ్మల్ని', 'మీకు'] },
    ] },
    { title: '3rd Person · Reflexive', rows: [
      { label: 'Singular', en: 'he or she (oneself)', cells: ['తను', 'తన', 'తనను', 'తనకు'] },
      { label: 'Plural',   en: 'they (themselves)',   cells: ['తాము', 'తమ', 'తమను', 'తమకు'] },
    ] },
    { title: '3rd Person · Masculine', split: true, rows: [
      { label: 'Casual',   en: 'he, casual',
        cells: [['వీడు', 'వాడు'], ['వీడి', 'వాడి'], ['వీడిని', 'వాడిని'], ['వీడికి', 'వాడికి']] },
      { label: 'Informal', en: 'he, informal',
        cells: [['ఇతను/ఇతడు', 'అతను/అతడు'], ['ఇతని/ఇతడి', 'అతని/అతడి'], ['ఇతన్ని/ఇతడిని', 'అతన్ని/అతడిని'], ['ఇతనికి/ఇతడికి', 'అతనికి/అతడికి']] },
      { label: 'Formal',   en: 'he, formal',
        cells: [['ఈయన', 'ఆయన'], ['ఈయన', 'ఆయన'], ['ఈయనను', 'ఆయనను'], ['ఈయనకు', 'ఆయనకు']] },
      { label: 'Plural',             en: 'they (people)',        cells: THEY },
      { label: 'Honorific / Plural', en: 'he, honorific; or they', cells: HONOR },
    ] },
    { title: '3rd Person · Feminine', split: true, rows: [
      { label: 'Casual',   en: 'she, casual', cells: IT },
      { label: 'Informal', en: 'she, informal',
        cells: [['ఈమె', 'ఆమె'], ['ఈమె', 'ఆమె'], ['ఈమెను', 'ఆమెను'], ['ఈమెకు', 'ఆమెకు']] },
      { label: 'Formal',   en: 'she, formal',
        cells: [['ఈవిడ', 'ఆవిడ'], ['ఈవిడ', 'ఆవిడ'], ['ఈవిడను', 'ఆవిడను'], ['ఈవిడకు', 'ఆవిడకు']] },
      { label: 'Plural',             en: 'they (people)',         cells: THEY },
      { label: 'Honorific / Plural', en: 'she, honorific; or they', cells: HONOR },
    ] },
    { title: '3rd Person · Neuter', split: true, rows: [
      { label: 'Singular', en: 'it', cells: IT },
      { label: 'Plural',   en: 'they, things',
        cells: [['ఇవి', 'అవి'], ['వీటి', 'వాటి'], ['వీటిని', 'వాటిని'], ['వీటికి', 'వాటికి']] },
    ] },
  ];

  /* Every cell of the table, top to bottom and left to right:
       { i, group, row, kase, place (null when the row is not split), forms: [...] } */
  const cells = [];
  groups.forEach(g => g.rows.forEach(r => r.cells.forEach((entry, c) => {
    const split = r.split ?? !!g.split;
    const parts = split ? entry : [entry];
    parts.forEach((text, p) => cells.push({
      i: cells.length, group: g, row: r, kase: CASES[c],
      place: split ? PLACES[p] : null,
      forms: text.split('/'),
    }));
  })));

  /* One card per distinct form, with every cell it belongs in */
  const byForm = new Map();
  cells.forEach(cell => cell.forms.forEach(f => {
    if (!byForm.has(f)) byForm.set(f, { form: f, cells: [] });
    byForm.get(f).cells.push(cell);
  }));
  const forms = [...byForm.values()];

  // What a cell means, in words: "he, informal · there · accusative"
  const describe = cell => [cell.row.en, cell.place && cell.place.name.toLowerCase(), (cell.kase.short || cell.kase.name).toLowerCase()]
    .filter(Boolean).join(' · ');

  const api = Object.freeze({ CASES, PLACES, groups, cells, forms, describe });
  root.TeluguPronouns = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
