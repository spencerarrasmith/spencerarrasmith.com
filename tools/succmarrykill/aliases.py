"""Forgiving answer variants for Succ Marry Kill.

expand(answers, location, person) -> answers + generated aliases.
The first answer stays first (it is the one shown to the player).
Rules are deliberately conservative: a variant must still point at one person.
"""
import re
import unicodedata

# Letters NFD does not split into base + accent
CHAR_MAP = str.maketrans({"ł": "l", "Ł": "L", "ø": "o", "Ø": "O", "đ": "d", "Đ": "D",
                          "ß": "ss", "æ": "ae", "Æ": "AE", "œ": "oe", "Œ": "OE",
                          "ı": "i", "ð": "d", "þ": "th"})
TITLES = ("the king queen emperor empress tsar czar pharaoh prince princess lord lady sir "
          "pope saint st president general chairman ayatollah mullah sultan caliph shah "
          "chancellor premier").split()
ORDINALS = {w: str(i) for i, w in enumerate(
    "zeroth first second third fourth fifth sixth seventh eighth ninth tenth eleventh twelfth "
    "thirteenth fourteenth fifteenth sixteenth seventeenth eighteenth nineteenth twentieth".split())}
ROMAN = {"i": 1, "v": 5, "x": 10, "l": 50, "c": 100}


def roman(tok):
    if not re.fullmatch(r"[ivxlc]+", tok):
        return None
    total = 0
    for a, b in zip(tok, tok[1:] + " "):
        v = ROMAN[a]
        total += -v if b != " " and ROMAN[b] > v else v
    return str(total) if total < 40 else None


def normalize(s):
    """Python twin of normalize() in app.js; keep the two in step."""
    s = s.translate(CHAR_MAP)
    s = "".join(ch for ch in unicodedata.normalize("NFD", s) if not unicodedata.combining(ch))
    s = re.sub(r"[^a-z0-9 ]", " ", s.lower())
    toks = [t for t in s.split() if t not in TITLES]
    out = []
    for i, t in enumerate(toks):
        t = re.sub(r"^(\d+)(st|nd|rd|th)$", r"\1", t)
        t = ORDINALS.get(t, t)
        if i > 0:  # "Xi Jinping" keeps xi; "Henry VIII" -> henry 8
            t = roman(t) or t
        out.append(t)
    return " ".join(out)


# Nicknames, initialisms and transliterations no rule can produce
MANUAL = {
    "Dwight D. Eisenhower": ["Ike"],
    "David Dwight Eisenhower": ["Ike"],
    "Franklin Delano Roosevelt": ["FDR", "Franklin D. Roosevelt"],
    "John F. Kennedy": ["JFK", "Jack Kennedy"],
    "Lyndon B. Johnson": ["LBJ"],
    "Theodore Roosevelt": ["Teddy Roosevelt", "TR"],
    "Abraham Lincoln": ["Abe Lincoln"],
    "Bill Clinton": ["William Clinton"],
    "Jimmy Carter": ["James Carter"],
    "Joe Biden": ["Joseph Biden"],
    "George W. Bush": ["Dubya"],
    "Volodymyr Zelenskyy": ["Zelensky", "Zelenskiy", "Zelenskyi", "Volodymyr Zelensky"],
    "Nikita Khrushchev": ["Khruschev", "Krushchev", "Kruschev"],
    "Khrushchev": ["Khruschev", "Krushchev", "Kruschev"],
    "Mikhail Gorbachev": ["Gorby"],
    "Dmitry Medvedev": ["Dmitri Medvedev"],
    "Luiz Inácio Lula da Silva": ["Lula", "Lula da Silva"],
    "Mahathir Mohamad": ["Mahathir"],
    "Mustafa Kemal Atatürk": ["Ataturk", "Kemal Ataturk", "Mustafa Kemal"],
    "Saddam Hussein": ["Saddam"],
    "Mao Zedong": ["Mao Tse-tung", "Mao Tse Tung"],
    "Chiang Kai-shek": ["Chiang"],
    "Napoleon": ["Napoleon Bonaparte", "Bonaparte", "Napoleon I"],
    "Napoleon Bonaparte": ["Bonaparte", "Napoleon I"],
    "Mehmed II": ["Mehmet II", "Mehmed the Conqueror", "Mehmet the Conqueror"],
    "Suleiman I": ["Suleyman", "Suleyman the Magnificent"],
    "Suleiman the Magnificent": ["Suleyman", "Suleyman the Magnificent"],
    "Genghis Khan": ["Chinggis Khan", "Jenghis Khan"],
    "Cnut": ["Canute", "Knut"],
    "Cnut the Great": ["Canute", "Knut", "Canute the Great"],
    "Hernán Cortés": ["Cortez", "Hernando Cortez"],
    "Benjamin Netanyahu": ["Bibi"],
    "Hirohito": ["Showa", "Emperor Showa"],
    "Augustus": ["Caesar Augustus"],
    "Robert the Bruce": ["Robert Bruce", "Bruce"],
    "Saladin": ["Salah ad-Din", "Salahuddin", "Salah al-Din"],
    "Akbar": ["Akbar the Great"],
    "Aurangzeb": ["Alamgir"],
    "Babur": ["Babar"],
    "Joko Widodo": ["Jokowi"],
    "Bhumibol Adulyadej": ["Bhumibol", "Rama IX"],
    "Atahualpa": ["Atahuallpa"],
    "Tamerlane": ["Timur", "Timur Lenk"],
    "Timur": ["Tamerlane", "Timur Lenk"],
    "Vladimir Lenin": ["Vladimir Ilyich Lenin"],
    "Joseph Stalin": ["Josef Stalin", "Iosif Stalin"],
    "Ali Khamenei": ["Khamenei"],
    "Muhammad Zia-ul-Haq": ["Zia ul Haq"],
    "Ramón Mercader": ["Mercader"],
    "Charles de Gaulle": ["De Gaulle"],
    "Martin Van Buren": ["Van Buren"],
    "Valéry Giscard d'Estaing": ["Giscard", "Giscard d'Estaing"],
    "Cristina Fernández de Kirchner": ["Cristina Kirchner", "Kirchner"],
    "Albrecht von Wallenstein": ["Wallenstein"],
    "Gnassingbé Eyadéma": ["Eyadema"],
    "Ivan the Terrible": ["Ivan IV", "Ivan Grozny"],
    "Peter the Great": ["Peter I"],
    "Catherine the Great": ["Catherine II"],
    "David Lloyd George": ["Lloyd George"],
    "Agha Mohammad Khan": ["Agha Mohammad", "Agha Mohammad Khan Qajar"],
    "Augustus": ["Caesar Augustus", "Octavian", "Octavius"],
    "Umar ibn Al-Khattāb": ["Umar", "Omar"],
    "Alī ibn Abī Ṭālib": ["Ali"],
    "Abd al-Rahman ibn Muljam": ["Ibn Muljam"],
    "Abd al-Karim Qasim": ["Qasim", "Kassem"],
    "Abu al-Abbas as-Saffah": ["As-Saffah", "Saffah"],
    "Juan Carlos I of Spain": ["Juan Carlos"],
    "Kim Jong-un": ["Kim Jongun"],
    "Muhammad of Ghor": ["Ghori"],
    "Duke of Alba": ["Alba"],
    "Duke of Guise": ["Henry of Guise", "Guise"],
    "Catherine de' Medici": ["Catherine de Medici", "Medici"],
    "Mary, Queen of Scots": ["Mary Stuart", "Mary Queen of Scots"],
}

# Names whose structure fools the rules; they get only their MANUAL entries
NO_AUTO = {"Shajar al-Durr", "David Lloyd George", "Anastasio Somoza García", "Agha Mohammad Khan", "C. Octavius C.f.",
           "Mary, Queen of Scots", "Henry, Duke of Guise", "Duke of Alba", "Duke of Guise",
           "Catherine de' Medici"}

KOREA = re.compile(r"Korea|Joseon|Goryeo")  # given names alone are not used
EAST_ASIAN = re.compile(r"China|Chinese|Taiwan|Japan|Yamato|Shogunate|Han\b|Qin\b|Tang\b|Song\b|"
                        r"Yuan\b|Ming\b|Qing\b|Wei\b|Shu\b|Wu\b|Chu\b|Zhou\b|Jin\b|Sui\b")
JAPAN = re.compile(r"Japan|Yamato|Shogunate")
PARTICLES = {"de", "da", "di", "do", "dos", "van", "von", "der", "del", "la", "le", "du", "bin", "ibn", "al", "el"}
# Last words that are titles or patronymics, not surnames
NOT_SURNAME = {"khan", "singh", "shah", "pasha", "bey", "mohamad", "muhammad", "mohammad",
               "ahmad", "ali", "great", "khattab", "ii", "iii", "jr", "sr"}
# First names many rulers share: never accepted on their own ("Charles the Wise" -> not "Charles")
COMMON_REGNAL = {"charles", "louis", "henry", "edward", "william", "philip", "john", "otto", "peter",
                 "leo", "frederick", "george", "james", "mary", "anne", "ivan", "basil", "constantine",
                 "robert", "richard", "alfonso", "ferdinand", "francis", "michael", "theodosius", "conrad",
                 "thomas"}
DYNASTIES = {"han", "tang", "song", "qin", "ming", "qing", "yuan", "jin", "sui", "zhou", "wei", "shu", "wu", "chu"}
TITLE_WORDS = {"earl", "duke", "count", "king", "queen", "prince", "princess", "lord", "lady", "sir",
               "saint", "st", "pope", "emperor", "empress", "sultan", "caliph", "tsar", "marquess", "baron"}
ARABIC_LEAD = {"abd", "abu", "abdul", "abdel"}
JR = re.compile(r",?\s+(Jr\.?|Sr\.?)$")
GEN = re.compile(r"\s+(II|III|IV)$")  # "Barack Hussein Obama II"; 4+ words so "John Paul II" stays
REGNAL_OF = re.compile(r"^((?:\S+ )*?\S+(?: [IVXLC]+)?) of (?:the )?[A-Z].*$")


def variants(name, location):
    out = []
    if name in NO_AUTO or KOREA.search(location or "") and "-" in name:
        return out
    stem = re.sub(r", Holy Roman Emperor$", "", name)
    if "," in stem:  # "Thomas, 2nd Earl of Lancaster", "Anne, Queen of Great Britain": MANUAL only
        return [stem] if stem != name else out
    n = re.sub(r", Holy Roman Emperor$", "", name)
    if n != name:
        out.append(n)
    m = REGNAL_OF.match(n)  # "Henry VIII of England" -> "Henry VIII"
    if m and len(m.group(1).split()) <= 3:
        base = m.group(1)
        word = base.lower()
        # "Guy of Lusignan" -> "Guy"; but not "Charles", "Earl", or two-letter "He"
        if (word not in NOT_SURNAME and word not in COMMON_REGNAL and word not in TITLE_WORDS
                and len(normalize(base)) > 2):
            out.append(base)
        return out           # nothing after "of" is a surname
    if re.search(r" the [A-Z]", n):  # "Alexander the Great" -> "Alexander"; epithets aren't surnames
        base, epithet = n.split(" the ", 1)
        famous = epithet in ("Great", "Terrible", "Conqueror", "Magnificent") and base.lower() not in ("charles", "louis", "henry")
        if famous or len(base.split()) > 1 or base.lower() not in COMMON_REGNAL:
            out.append(base)
        return out
    if re.search(r"\b(ibn|bin|bint)\b", n):  # patronymics: MANUAL only
        return out

    toks = n.split()
    if (len(toks) >= 3 and JR.search(n)) or (len(toks) >= 4 and GEN.search(n)):
        n = GEN.sub("", JR.sub("", n))   # "Joseph Robinette Biden Jr." -> "Joseph Robinette Biden"
        out.append(n)
        toks = n.split()
    if any(re.fullmatch(r"[A-Z]\.", t) for t in toks):  # "Dwight D. Eisenhower"
        toks = [t for t in toks if not re.fullmatch(r"[A-Z]\.", t)]
        out.append(" ".join(toks))
    if len(toks) < 2 or re.fullmatch(r"[IVXLC]+", toks[-1]):
        return out

    if EAST_ASIAN.search(location or ""):
        # "Xi", "Mao"; but not in an imperial dynasty, where emperors share a surname
        # and "Han Wudi" / "Tang Taizong" start with the dynasty's name
        if (not re.search(r"\bno\b", n) and "dynasty" not in (location or "")
                and toks[0].lower() not in DYNASTIES):
            out.append(toks[0])
        if JAPAN.search(location or ""):
            out.append(toks[-1])         # "Nobunaga", "Ieyasu"
        return out

    low = [t.lower() for t in toks]
    if len(toks) >= 3 and not (set(low) & PARTICLES) and low[0] not in ARABIC_LEAD and low[0] not in TITLE_WORDS:
        out.append(f"{toks[0]} {toks[-1]}")    # "William Howard Taft" -> "William Taft"
    last = re.sub(r"^(al|el|as|ad|an|ar|at|az)-", "", toks[-1])  # "al-Assad" -> "Assad"
    if last.lower() not in NOT_SURNAME and len(last) >= 3:
        out.append(last)
        if len(toks) >= 3 and low[-2] in PARTICLES:   # "de Gaulle", "Van Buren"
            out.append(f"{toks[-2]} {toks[-1]}")
    return out


def expand(answers, location, person, category):
    """Answers plus forgiving variants, deduped by normalized form.
    Marry cards list birth names after the main answer ("Leslie Lynch King Jr."),
    so only the main answer yields a bare surname there."""
    banned = {normalize(person)}
    seen, out = set(), []

    def push(a):
        k = normalize(a)
        if k and k not in seen and k not in banned:
            seen.add(k)
            out.append(a)

    for a in answers:
        push(a)
    for i, a in enumerate(answers):
        for v in MANUAL.get(a, []):
            push(v)
        full = i == 0 or category != "marry"
        if full or len(a.split()) <= 3:  # skip long birth names like "William Jefferson Blythe III"
            for v in variants(a, location):
                if full or " " in v:      # bare surnames only from real names, not birth names
                    push(v)
    return out
