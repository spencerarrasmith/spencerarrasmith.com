#!/usr/bin/env python3
"""Finds which two-consonant clusters are used in written Telugu, for the Signs & Conjuncts page.

Run from the repo root, only when the word lists or the threshold change:
    tools/build-conjunct-usage.py
    tools/build-conjunct-usage.py --from DIR     (word lists already downloaded: DIR/te_IN.dic, DIR/te_full.txt)

What it does:
  1. downloads two word lists, each at one fixed commit:
       te_IN.dic    the Hunspell Telugu spelling dictionary in LibreOffice (about 125,000 words,
                    mostly formal and literary Telugu, Sanskrit loanwords included)
       te_full.txt  the Telugu words of the OpenSubtitles 2018 frequency list (about 13,000 words,
                    spoken Telugu: colloquial verb forms like వెళ్తాడు, English loanwords)
  2. looks in every word for each pair "consonant + ్ + consonant" (both pairs of a three-letter
     cluster count: ష్ట్ర has ష్ట and ట్ర);
  3. counts a pair as used when at least MIN_WORDS different words have it. One or two words are
     not enough: both lists hold typos and one-off spellings of foreign names;
  4. writes the result into USED in reference/signs-conjuncts-data.js, between its two marker lines.

The result is "found in these lists", not a rule of Telugu: a pair can be real and still missing,
and a pair can pass the threshold on loanwords alone. Raise or lower MIN_WORDS to taste.
"""
import argparse, collections, pathlib, re, sys, urllib.request

MIN_WORDS = 3
SOURCES = {
    'te_IN.dic': 'https://raw.githubusercontent.com/LibreOffice/dictionaries/79195b017e6d70151337856c59e7d13d311d6630/te_IN/te_IN.dic',
    'te_full.txt': 'https://raw.githubusercontent.com/hermitdave/FrequencyWords/525f9b560de45753a5ea01069454e72e9aa541c6/content/2018/te/te_full.txt',
}
DATA = pathlib.Path('html/content/lang/telugu/reference/signs-conjuncts-data.js')
BEGIN, END = '/* USED:BEGIN (tools/build-conjunct-usage.py writes these lines) */', '/* USED:END */'

# Every consonant the page shows, in its order (ౘ ౙ have no conjunct form, but may lead a cluster)
CONS = 'కఖగఘఙచఛజఝఞౘౙటఠడఢణళఱతథదధనపఫబభమయరలవశషసహ'
PAIR = re.compile(f'(?=([{CONS}])్([{CONS}]))')       # lookahead: overlapping pairs in one cluster


def words(src):
    dic = (src / 'te_IN.dic').read_text(encoding='utf-8').split('\n')[1:]      # first line: the count
    yield from (line.split('/')[0].strip() for line in dic)
    for line in (src / 'te_full.txt').read_text(encoding='utf-8').splitlines():  # "word count"
        yield line.split(' ')[0].strip()


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--from', dest='src', type=pathlib.Path, help='folder that already holds the word lists')
    args = ap.parse_args()
    if not DATA.exists():
        sys.exit(f'Run this from the repo root (cannot see {DATA})')

    src = args.src
    if src is None:
        src = pathlib.Path('.conjunct-usage-cache')
        src.mkdir(exist_ok=True)
        for name, url in SOURCES.items():
            if not (src / name).exists():
                print('downloading', name)
                urllib.request.urlretrieve(url, src / name)

    found = collections.defaultdict(set)
    for w in set(filter(None, words(src))):
        for m in PAIR.finditer(w):
            found[m.group(1) + m.group(2)].add(w)

    used = {a: ''.join(b for b in CONS if len(found[a + b]) >= MIN_WORDS) for a in CONS}
    lines = [f"    '{a}': '{s}'," for a, s in used.items()]
    js = DATA.read_text(encoding='utf-8')
    head, rest = js.split(BEGIN, 1)
    _, tail = rest.split(END, 1)
    DATA.write_text(head + BEGIN + '\n' + '\n'.join(lines) + '\n    ' + END + tail, encoding='utf-8')
    total = sum(len(s) for s in used.values())
    print(f'{total} of {len(CONS) ** 2} pairs found in at least {MIN_WORDS} words; {DATA} updated')


if __name__ == '__main__':
    main()
