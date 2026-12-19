# Holiday lists for E-Diary (Settings → Leaves & holidays)

When DoPT issues the holiday list for a new year (usually in July of the year before), put it here as
`holidays-<year>.json` — the diary picks it up by itself the next time that year is opened in
Settings → Leaves & holidays (or with “Check the diary’s website”), replaces its provisional list, and keeps it.

```json
{
  "om": "O.M. F.No.12/2/2023-JCA dated 16.07.2026",
  "gh": [["2027-01-26", "Republic Day"], ["2027-03-10", "Id-ul-Fitr"]],
  "rh": [["2027-01-01", "New Year’s Day"]]
}
```

`gh` = Annexure-I (gazetted holidays, Delhi/New Delhi), `rh` = Annexure-II (restricted holidays). Dates must fall in
`<year>`. Years without a file get a list computed by the diary (js/holcalc.js), marked provisional; the official list
can also be pasted straight from the O.M. in the same Settings section.
