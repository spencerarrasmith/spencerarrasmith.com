# Succ Marry Kill data tools

Builds the game's decks and daily schedule in `html/content/game/succmarrykill/data/`.
Nothing here is served; the Docker image only copies `html/`.

```
$ python3 build_cards.py      # -> data/succeed.json, marry.json, kill.json
$ python3 schedule.py         # -> data/schedule.json (keeps every released day)
```

Run both after any change to the card sources. `schedule.py` keeps every puzzle up to and
including today (MST) and reshuffles only future days.

## Card sources

| File | What it holds |
|---|---|
| `succ_raw.json`, `marry_raw.json`, `kill_raw.json` | Wikidata (QLever) query results |
| `kill-cards.json` | Hand-curated Kill cards |
| `expansion_succ.py`, `expansion_marry.py`, `expansion_kill.py` | Hand-curated cards for the centuries Wikidata covers thinly |
| `kill_details.py` | Death emoji and event/place for every Kill card |
| `aliases.py` | Rules for accepted answer variants ("Dwight Eisenhower", "Henry 8") |
| `estimates.py`, `kill_fame.json` | Fame values for older hand-curated Kill answers |

## Fame

Fame orders each puzzle from easy to hard. It is the number of Wikidata sitelinks
(Wikipedia language editions) of the answer. Hand-curated cards start with an estimate on
that scale, marked `fameEstimated` in the JSON. To replace the estimates with real counts:

1. Run `build_cards.py`; it writes `measure_fame.sparql` listing every name still on an estimate.
2. Paste that query into https://qlever.cs.uni-freiburg.de/wikidata and run it.
3. Download the result as TSV and save it here as `measure_fame.tsv`.
4. Run `build_cards.py` and `schedule.py` again.

## Checks the build enforces

- Every Succ card has an office.
- Kill events contain no dates (the card already shows the year).
- Card ids are unique. They come from category, person and answer, so the schedule keeps
  pointing at the same cards when other cards change.
