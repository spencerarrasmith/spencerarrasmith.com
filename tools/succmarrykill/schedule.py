"""Generate data/schedule.json: six card ids per day, starting at START.

Run after build_cards.py. Re-running keeps every day up to and including
today (MST) exactly as it was and regenerates only future days, so adding
cards never changes a puzzle someone may already have played.

Rules for each day:
  - at least one Succ, one Marry and one Kill card; the other three are random,
    weighted by category size
  - no repeated person or answer within a day
  - a card is not reused until every card in its category has been used
  - ordered from most to least famous answer (easy -> hard)
"""
import json
import random
import sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

# Usage: python3 schedule.py <site>/content/game/succmarrykill/data
PUZZLES = Path(sys.argv[1] if len(sys.argv) > 1 else
               Path(__file__).parent / "../../html/content/game/succmarrykill/data")
START = date(2026, 12, 14)          # puzzle #1
DAYS = 730                          # how far ahead to schedule
MST = timezone(timedelta(hours=-7))  # rollover at midnight MST, all year
SEED = 1066
CATEGORIES = ("succeed", "marry", "kill")
PER_DAY = 6

sys.path.insert(0, str(Path(__file__).parent))
from aliases import normalize  # noqa: E402

cards = {}
for cat in CATEGORIES:
    for c in json.load(open(PUZZLES / f"{cat}.json"))["cards"]:
        cards[c["id"]] = {**c, "category": cat}
by_cat = {cat: [i for i, c in cards.items() if c["category"] == cat] for cat in CATEGORIES}

# Keep the days already released
out_path = PUZZLES / "schedule.json"
today = datetime.now(MST).date()
kept = []
if out_path.exists():
    old = json.load(open(out_path))
    if old["start"] == START.isoformat():
        released = (today - START).days + 1
        kept = [d for d in old["days"][:max(released, 0)] if all(i in cards for i in d)]

rng = random.Random(f"{SEED}:{len(kept)}")
queues = {}


def refill(cat):
    """A fresh shuffled cycle of one category: unused cards first, then the
    rest from least to most recently used."""
    last_used = {}
    for n, d in enumerate(kept + days + [today_picks]):  # today's picks count as newest
        for i in d:
            last_used[i] = n
    ids = by_cat[cat][:]
    rng.shuffle(ids)
    fresh = [i for i in ids if i not in last_used]
    queues[cat] = fresh + sorted((i for i in ids if i in last_used), key=last_used.get)


def draw(cat, people, answers):
    for _ in range(2):
        if not queues.get(cat):
            refill(cat)
        for k, i in enumerate(queues[cat]):
            c = cards[i]
            if c["person"] not in people and normalize(c["answers"][0]) not in answers:
                return queues[cat].pop(k)
        refill(cat)
    raise RuntimeError(f"no usable {cat} card")


days = []
today_picks = []
for cat in CATEGORIES:  # carry the cycles on from the kept days
    used = {i for d in kept for i in d}
    refill(cat)
    queues[cat] = [i for i in queues[cat] if i not in used] or queues[cat]

weights = [len(by_cat[c]) for c in CATEGORIES]
while len(kept) + len(days) < DAYS:
    picks, people, answers = today_picks, set(), set()
    plan = list(CATEGORIES) + rng.choices(CATEGORIES, weights, k=PER_DAY - len(CATEGORIES))
    for cat in plan:
        i = draw(cat, people, answers)
        picks.append(i)
        people.add(cards[i]["person"])
        answers.add(normalize(cards[i]["answers"][0]))
    days.append(sorted(picks, key=lambda i: -cards[i]["fame"]))
    today_picks = []

schedule = {
    "version": 1,
    "start": START.isoformat(),
    "rollover": "00:00 MST (UTC-7)",
    "days": kept + days,
}
with open(out_path, "w", encoding="utf-8") as f:
    f.write("{\n")
    f.write(f' "version": 1,\n "start": "{schedule["start"]}",\n "rollover": "{schedule["rollover"]}",\n')
    f.write(' "days": [\n')
    f.write(",\n".join(f"  {json.dumps(d)}" for d in schedule["days"]))
    f.write("\n ]\n}\n")

end = START + timedelta(days=len(schedule["days"]) - 1)
print(f"schedule.json: {len(schedule['days'])} days ({START} to {end}); kept {len(kept)} released days")
