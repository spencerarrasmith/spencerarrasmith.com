"""Build html/puzzles/cards.json for Succ Marry Kill from the QLever result
pages (succ, marry, kill) and the hand-curated Kill list.

Re-run after updating any input:  python3 build_cards.py
Optional: kill_fame.json ({"answer name": sitelinks}) overrides the estimates.
"""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from estimates import EST

HERE = os.path.dirname(os.path.abspath(__file__))
from pathlib import Path
# Usage: python3 build_cards.py <site>/content/game/succmarrykill/data
OUT_DIR = Path(sys.argv[1] if len(sys.argv) > 1 else
               Path(HERE, "../../html/content/game/succmarrykill/data"))  # succeed/marry/kill.json
HAND = os.path.join(os.path.dirname(os.path.abspath(__file__)), "kill-cards.json")  # hand-curated Kill list


def load(name):
    return json.load(open(os.path.join(HERE, name + "_raw.json")))


def year_str(y):
    """Astronomical year (-43) -> display year ('44 BC')."""
    y = int(y)
    return f"{1 - y} BC" if y <= 0 else str(y)


def split(v):
    return [s.strip() for s in v.split("|")] if v else []


cards = []

def add(category, person, location, date, answers, fame, source, **extra):
    answers = [a for a in dict.fromkeys(answers) if a]  # dedupe, keep order
    cards.append({"category": category, "person": person, "location": location,
                  "date": date, "answers": answers, "fame": int(fame),
                  "source": source, **extra})


# ---------------------------------------------------------------- Succ
SUCC_REALM = {  # realm taken from a side title -> the realm the card means
    "Andorra": "France", "Canada": "United Kingdom", "New Zealand": "United Kingdom",
    "Yamato Kingship": "Empire of Japan", "Kingdom of Portugal": "Portugal",
    "First Philippine Republic": "Philippines",
}
SUCC_FIX = {  # (person, successor) -> overrides
    ("Mary I", "Elizabeth I of England"): {"location": "Kingdom of England"},
    ("Henry VII of England", "Henry VIII of England"): {"location": "Kingdom of England", "date": "1509"},
    ("James VI and I", "Charles I of England"): {"location": "Kingdom of England"},
    ("Alexander III of Russia", "Nicholas II of Russia"): {"location": "Russian Empire"},
    ("Friedrich Wilhelm I of Prussia", "Frederick II of Prussia"): {"location": "Kingdom of Prussia"},
    ("Charles V, Holy Roman Emperor", "Philip II of Spain"): {"location": "Spain"},
    ("Henry II of England", "Richard I of England"): {"location": "Kingdom of England"},
    ("Akihito", "Naruhito"): {"location": "Japan"},
    ("Pelagius II", "Gregory I"): {"location": "Holy See"},
}
SUCC_DROP = {("Louis XVI of France", "Napoleon")}  # a co-prince-of-Andorra quirk, not a handover

# Office shown on Succ cards. Wikidata sometimes matched a side title (French
# presidents as "co-prince of Andorra", British monarchs as "monarch of Canada");
# these give the office the handover was actually about.
OFFICE_BY_PERSON = {
    "Louis XVIII of France": "King of France",
    "Louis-Philippe I": "King of the French",
    "Philippe Pétain": "Chief of the French State",
    "Nicolas Sarkozy": "President of France",
    "George VI": "King of the United Kingdom",
    "Elizabeth II": "Queen of the United Kingdom",
    "William IV": "King of the United Kingdom",
    "Mary I": "Queen of England",
    "Henry VII of England": "King of England",
    "Henry II of England": "King of England",
    "James VI and I": "King of England and Scotland",
    "James V of Scotland": "King of Scotland",
    "Fidel Castro": "President of Cuba",
    "Cambyses II": "King of Persia",
    "Darius III": "Pharaoh of Egypt",
    "Alexander III of Russia": "Emperor of Russia",
    "Charles V, Holy Roman Emperor": "King of Spain",
}
OFFICE_LABEL = {
    "Rashidun": "Rashidun Caliph",
    "Roman emperor": "Roman Emperor",
    "Reich Chancellor": "Chancellor of Germany",
    "Federal Chancellor of Germany": "Chancellor of Germany",
    "president of Germany": "President of Germany",
    "President of the French Republic": "President of France",
    "Emperor of all the Russias": "Emperor of Russia",
    "Chairman of the Council of People's Commissars": "Premier of the Soviet Union",
    "monarch of the Crown of Aragon": "King of Aragon",
    "sultan of the Ottoman Empire": "Ottoman Sultan",
    "King of Kings": "King of Persia",
}


def office_for(person, label):
    office = OFFICE_BY_PERSON.get(person) or OFFICE_LABEL.get(label, label)
    return office[:1].upper() + office[1:]
for r in load("succ"):
    key = (r["personLabel"], r["successorLabel"])
    if key in SUCC_DROP:
        continue
    fix = SUCC_FIX.get(key, {})
    office = office_for(r["personLabel"], r["officeLabel"])
    # SUCC_REALM fixes realms taken from a monarch's side title; an office that
    # names the realm itself ("Prime Minister of Canada") keeps it
    realm = r["realmLabel"] if r["realmLabel"] in office else SUCC_REALM.get(r["realmLabel"], r["realmLabel"])
    add("succeed", r["personLabel"], fix.get("location", realm),
        fix.get("date", year_str(r["year"])), [r["successorLabel"]], r["fame"], "wikidata",
        office=office)

# ---------------------------------------------------------------- Marry
MARRY_DROP = {  # not leaders, or the pair reversed (the shown person is the leader)
    "Elon Musk", "Hillary Clinton", "Michelle Obama", "Eleanor Roosevelt",
}
MARRY_DROP_PERSON = {"Bill Clinton", "Barack Obama", "Franklin Delano Roosevelt", "Talulah Riley"}
MARRY_NAME = {  # shown name: maiden name, or a clean form of an odd birth name
    "Eva Braun": "Eva Braun", "Winnie Madikizela-Mandela": "Winnie Madikizela",
    "Olena Zelenska": "Olena Kiyashko", "Raisa Gorbacheva": "Raisa Titarenko",
    "Empress Masako": "Masako Owada", "Catherine I of Russia": "Marta Skavronska",
    "Prince Albert of Saxe-Coburg and Gotha": "Albert of Saxe-Coburg and Gotha",
    "Betty Ford": "Elizabeth Anne Bloomer", "Svetlana Medvedeva": "Svetlana Linnik",
    "Grace Coolidge": "Grace Anna Goodhue", "Naina Yeltsina": "Naina Girina",
    "Suha Arafat": "Suha Tawil", "Peter III of Russia": "Karl Peter Ulrich of Holstein-Gottorp",
    "Asma al-Assad": "Asma Akhras", "Helen Herron Taft": "Helen Herron",
    "Poppaea Sabina": "Poppaea Sabina", "Alexandra Feodorovna (Alix of Hesse)": "Alix of Hesse",
    "Joséphine de Beauharnais": "Joséphine de Beauharnais", "Jane Wyman": "Jane Wyman",
    "Graça Machel": "Graça Machel", "Carla Bruni": "Carla Bruni",
    "Marie Louise, Duchess of Parma": "Marie Louise of Austria",
}
MARRY_REALM = {
    "Eva Braun": "Nazi Germany", "Graça Machel": "South Africa",
    "Joséphine de Beauharnais": "France", "Marie Louise, Duchess of Parma": "France",
    "Stateira": "Macedonia", "Roxana": "Macedonia",
    "Eudoxia Lopukhina": "Tsardom of Russia", "Catherine I of Russia": "Tsardom of Russia",
    "Alexandra Feodorovna (Alix of Hesse)": "Russian Empire", "Naina Yeltsina": "Soviet Union",
    "Soong May-ling": "Republic of China",
}
for r in load("marry"):
    label = r["personLabel"]
    if r["leaderLabel"] in MARRY_DROP or label in MARRY_DROP_PERSON:
        continue
    shown = MARRY_NAME.get(label, r["shownName"] or label)
    realm = MARRY_REALM.get(label, split(r["realm"])[0])
    add("marry", shown, realm, year_str(r["year"]),
        [r["leaderLabel"]] + split(r["leaderBirthNames"]), r["fame"], "wikidata",
        knownAs=label)

# ---------------------------------------------------------------- Kill (query)
KILL_DROP = {  # self-killing, no killer, not leaders, or religious martyrs
    "Cato the Younger", "Ahmad Shah Massoud", "Alexander Pushkin", "Charlie Kirk",
    "Adolf Eichmann", "Husayn ibn Ali", "Hasan ibn Ali",
}
KILL_REALM = {
    "Leon Trotsky": "Soviet Union", "Archduke Franz Ferdinand of Austria": "Austria-Hungary",
    "William McKinley": "United States", "Empress Elisabeth of Austria": "Austria-Hungary",
    "Lavrentiy Beria": "Soviet Union", "Henry IV of France": "Kingdom of France",
    "James Abram Garfield": "United States", "Henry III of France": "Kingdom of France",
    "Che Guevara": "Cuba", "Xerxes I": "Achaemenid Empire",
    "Symon Petliura": "Ukrainian People's Republic", "Paul Doumer": "France",
    "Alexander Kolchak": "Russian State", "Sergei Kirov": "Soviet Union",
}
KILL_ANSWER_FIX = {"abu lulu majousi": "Abu Lu'lu'a Firuz"}
query_kill = {}
for r in load("kill"):
    if r["personLabel"] in KILL_DROP or not r["killedBy"]:
        continue
    killers = [KILL_ANSWER_FIX.get(k, k) for k in split(r["killedBy"])]
    realm = KILL_REALM.get(r["personLabel"], split(r["realm"])[0])
    query_kill[r["personLabel"]] = dict(person=r["personLabel"], location=realm,
                                        date=year_str(r["year"]), answers=killers,
                                        fame=int(r["fame"]))

# ---------------------------------------------------------------- Kill (hand-curated)
fame_file = os.path.join(HERE, "kill_fame.json")
measured = json.load(open(fame_file)) if os.path.exists(fame_file) else {}

# Same person under different names in the two Kill sources
ALIAS = {"Aetius": "Aëtius", "Gratian": "Gratian", "Geta": "Geta", "Licinius": "Licinius",
         "Julius Caesar": "Julius Caesar", "William the Silent": "William the Silent",
         "Lavrentiy Beria": "Lavrentiy Beria", "Reinhard Heydrich": "Reinhard Heydrich",
         "Che Guevara": "Che Guevara", "Leon Trotsky": "Leon Trotsky"}

for c in json.load(open(HAND))["questions"]:
    q = query_kill.pop(ALIAS.get(c["person"], c["person"]), None)
    answers = c["answers"] + (q["answers"] if q else [])
    fames = [measured[a] for a in answers if a in measured]
    if q:
        fames.append(q["fame"])
    estimated = not fames
    fame = max(fames) if fames else EST.get(c["answers"][0], 40)
    add("kill", c["person"], c["location"], c["date"], answers, fame,
        "hand" + ("+wikidata" if q else ""), how=c["how"],
        **({"fameEstimated": True} if estimated else {}))

for q in query_kill.values():  # query rows not in the hand list
    add("kill", q["person"], q["location"], q["date"], q["answers"], q["fame"], "wikidata")

# ---------------------------------------------------------------- Kill fame fixes
# The Kill fame query matched these answers by short labels ("Henry VIII", "Elizabeth I")
# and picked up the wrong items. Estimates on the same sitelink scale, until
# measure_fame.sparql measures them under their full names (the "label" here).
KILL_FAME_FIX = {  # answer: (Wikidata label, estimate)
    "Ivar the Boneless": ("Ivar the Boneless", 60), "Prince Johnson": ("Prince Johnson", 20),
    "Charles of Anjou": ("Charles I of Anjou", 70), "Henry VII": ("Henry VII of England", 100),
    "Duke of Alba": ("Fernando Álvarez de Toledo, 3rd Duke of Alba", 60),
    "William Berkeley": ("William Berkeley", 20), "James II": ("James II of England", 95),
    "Miloš Obrenović": ("Miloš Obrenović", 45), "Robert the Bruce": ("Robert the Bruce", 90),
    "Elizabeth I": ("Elizabeth I", 194), "Robert Napier": ("Robert Napier, 1st Baron Napier of Magdala", 25),
    "Muhammad Ahmad": ("Muhammad Ahmad", 50), "Richard Wellesley": ("Richard Wellesley, 1st Marquess Wellesley", 45),
    "Henry VIII": ("Henry VIII", 190), "Kaloyan": ("Kaloyan of Bulgaria", 45),
    "Simon de Montfort": ("Simon de Montfort, 5th Earl of Leicester", 40), "Edward II": ("Edward II of England", 90),
    "Francisco de Toledo": ("Francisco Álvarez de Toledo", 30),
}

# ---------------------------------------------------------------- hand-curated expansion
# Cards for the centuries Wikidata covers thinly (expansion_*.py). Their fame is an
# estimate until measure_fame.sparql has been run and its results saved as
# expansion_fame.json ({"Charlemagne": 185, ...}, Wikidata sitelinks by answer).
from expansion_succ import SUCC as X_SUCC
from expansion_marry import MARRY as X_MARRY
from expansion_kill import KILL as X_KILL

def load_measured():
    """Sitelink counts from running measure_fame.sparql on QLever: the downloaded
    measure_fame.tsv (columns ?name, ?sitelinks), or expansion_fame.json."""
    found = {}
    tsv = os.path.join(HERE, "measure_fame.tsv")
    if os.path.exists(tsv):
        for line in open(tsv, encoding="utf-8").read().splitlines()[1:]:
            parts = line.split("\t")
            m = re.match(r'^"(.*)"(@en)?$', parts[0])
            n = re.search(r"\d+", parts[-1]) if len(parts) > 1 else None
            if m and n:
                found[m.group(1).replace('\\"', '"')] = int(n.group())
    js = os.path.join(HERE, "expansion_fame.json")
    if os.path.exists(js):
        found.update(json.load(open(js)))
    return found


x_measured = load_measured()
existing = {(c["category"], c["person"], c["answers"][0]) for c in cards}
x_kill_details = {}


def x_date(y):
    """-681 -> '681 BC'; strings ('c. 297 BCE') pass through."""
    return y if isinstance(y, str) else (f"{-y} BC" if y < 0 else str(y))


def x_add(category, person, realm, year, answer, extra_answers, fame, **extra):
    if (category, person, answer) in existing:
        return
    found = [x_measured[n] for n in (answer, *extra_answers) if n in x_measured]
    measured_fame = max(found) if found else None
    add(category, person, realm, x_date(year), [answer, *extra_answers],
        measured_fame if measured_fame is not None else fame, "hand",
        **extra, **({} if measured_fame is not None else {"fameEstimated": True}))


for year, realm, person, successor, office, fame, more in X_SUCC:
    x_add("succeed", person, realm, year, successor, more, fame, office=office)
for year, realm, person, leader, fame, more in X_MARRY:
    x_add("marry", person, realm, year, leader, more, fame)
for year, realm, victim, killer, event, emoji, how, fame, more in X_KILL:
    x_add("kill", victim, realm, year, killer, more, fame, how=how)
    x_kill_details[victim] = (event, emoji)

for c in cards:
    fix = KILL_FAME_FIX.get(c["answers"][0]) if c["category"] == "kill" else None
    if fix:
        label, estimate = fix
        if label in x_measured:
            c["fame"] = x_measured[label]
            c.pop("fameEstimated", None)
        else:
            c["fame"], c["fameEstimated"] = estimate, True

# Any card still on an estimate: use a measured count for one of its names if
# there is one; otherwise list its names in measure_fame.sparql for QLever.
to_measure = set()
for c in cards:
    if not c.get("fameEstimated"):
        continue
    found = [x_measured[a] for a in c["answers"] if a in x_measured]
    if found:
        c["fame"] = max(found)
        c.pop("fameEstimated")
    else:
        to_measure.update(a for a in c["answers"] if " " in a or a == c["answers"][0])
to_measure.update(label for label, _ in KILL_FAME_FIX.values() if label not in x_measured)


def sparql_literal(name):
    return '"' + name.replace("\\", "\\\\").replace('"', '\\"') + '"@en'


with open(os.path.join(HERE, "measure_fame.sparql"), "w", encoding="utf-8") as f:
    f.write("""PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wikibase: <http://wikiba.se/ontology#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>

# Fame (Wikidata sitelinks) for every card whose fame is still an estimate.
# Generated by build_cards.py. Run it on https://qlever.cs.uni-freiburg.de/wikidata,
# download the result as TSV into this folder as measure_fame.tsv, and re-run
# build_cards.py and schedule.py. Names match English labels of people; when
# several people share a label, the most-linked one counts.
SELECT ?name (MAX(?links) AS ?sitelinks) WHERE {
  VALUES ?name {
""")
    f.writelines(f"    {sparql_literal(n)}\n" for n in sorted(to_measure))
    f.write("""  }
  ?item rdfs:label ?name .
  ?item wdt:P31 wd:Q5 .
  ?item wikibase:sitelinks ?links .
}
GROUP BY ?name
ORDER BY DESC(?sitelinks)
""")
print(f"measure_fame.sparql: {len(to_measure)} names to measure")

# ---------------------------------------------------------------- era labels
def with_era(d):
    """'44 BC' -> '44 BCE', '1865' -> '1865 CE', 'c. 61' -> 'c. 61 CE'."""
    d = re.sub(r"\s*\b(BC|BCE)$", " BCE", d.strip())
    d = re.sub(r"^AD\s*(.+)$", r"\1", d)
    return d if d.endswith(("BCE", "CE")) else f"{d} CE"

for c in cards:
    c["date"] = with_era(c["date"])

# ---------------------------------------------------------------- forgiving answers
from aliases import expand
for c in cards:
    c["answers"] = expand(c["answers"], c["location"], c["person"], c["category"])

# ---------------------------------------------------------------- kill events and emojis
from kill_details import KILL
KILL = {**KILL, **x_kill_details}
MONTHS = "January|February|March|April|May|June|July|August|September|October|November|December"
DATED = re.compile(rf"\(\d+\)|(?<!-)\b\d{{3,4}}\b|\b\d{{1,2}}(st|nd|rd|th)? ({MONTHS})\b|\b({MONTHS}) \d{{1,2}}\b")
for c in cards:
    if c["category"] == "kill":
        event, emoji = KILL[c["person"]]   # KeyError = a new Kill card needs an entry
        c["emoji"] = emoji
        if event:
            assert not DATED.search(event), f"date in Kill event, the card shows the year: {event!r}"
            c["event"] = event

for c in cards:  # every Succ card says which office changed hands
    if c["category"] == "succeed":
        assert c.get("office"), f"Succ card without an office: {c['person']}"

# ---------------------------------------------------------------- write
# Ids come from the card's content, not its position, so the daily schedule
# (schedule.py) keeps pointing at the same cards when the deck changes.
import hashlib
for c in cards:
    key = f"{c['category']}|{c['person']}|{c['answers'][0]}"
    c["id"] = f"{c['category'][0]}-{hashlib.sha1(key.encode()).hexdigest()[:6]}"
assert len({c["id"] for c in cards}) == len(cards), "id collision"

FIELDS = ["id", "person", "location", "event", "date", "emoji", "answers", "how", "office",
          "knownAs", "fame", "fameEstimated", "source"]
for category in ("succeed", "marry", "kill"):
    rows = [{k: c[k] for k in FIELDS if k in c} for c in cards if c["category"] == category]
    rows.sort(key=lambda c: -c["fame"])
    path = OUT_DIR / f"{category}.json"
    with open(path, "w", encoding="utf-8") as f:
        json.dump({"version": 2, "category": category, "cards": rows}, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(f"{path.name}: {len(rows)} cards")

print("estimated fame:", sum(1 for c in cards if c.get("fameEstimated")))
