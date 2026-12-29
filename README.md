# European Greens in 2026: interactive visuals

Two embeddable charts for the article “2026: Green Wave in the North, Low Tide in the South”:

- **`map.html`** shows the European Green Party (EGP) member countries, coloured by how each member fared in 2026. Crimea is shown as part of Ukraine, and Cyprus as one country.
- **`dumbbell.html`** shows the previous result vs the 2026 result for 25 contests, sorted by change, with filters for region and election type.

Both are static pages with no build step and no external dependencies. D3 is vendored in `lib/`.

## Files

| Path | What it is |
|---|---|
| `map.html`, `dumbbell.html` | The two charts |
| `index.html` | Landing page linking both |
| `style.css` | Shared styles (Arial, light and dark mode) |
| `data/members.json` | EGP member party and 2026 status per country |
| `data/contests.csv` | Previous and 2026 vote share per contest |
| `data/europe.geo.json` | Country shapes (Natural Earth 1:50m), with Crimea merged into Ukraine and Northern Cyprus into Cyprus |
| `lib/d3.min.js` | D3 v7.8.5 |

## Updating the data

- **Statuses and tooltips:** edit `data/members.json`. The status values are `gains`, `mixed`, `setbacks`, `did_not_run`, `pending` and `no_election`. A country not listed is shown as having no EGP member.
- **Contests:** edit `data/contests.csv`. The change is calculated automatically. The `verified` column records the fact-check status (`yes`, `partly`, `no`) and is not shown in the chart.

Still to do before publishing:

- [ ] Verify the rows marked `no` or `partly` in `contests.csv`.
- [ ] After 29 November, update Spain and add the Fribourg government result.

## Publishing with GitHub Pages

The repository lives at https://github.com/Europe-Elects/egp-2026-visuals.

1. On GitHub, go to **Settings → Pages**, set **Source** to *Deploy from a branch*, select `main` and `/ (root)`, and click **Save**.
2. After a minute or two, the charts are live at
   https://europe-elects.github.io/egp-2026-visuals/map.html and https://europe-elects.github.io/egp-2026-visuals/dumbbell.html.

## Embedding

```html
<iframe src="https://europe-elects.github.io/egp-2026-visuals/map.html"
        title="Map: European Green Party members and their 2026 results"
        width="100%" height="720" style="border:0" loading="lazy"></iframe>

<iframe src="https://europe-elects.github.io/egp-2026-visuals/dumbbell.html"
        title="Chart: Green vote share at the previous election and in 2026"
        width="100%" height="860" style="border:0" loading="lazy"></iframe>
```

Check with the Heinrich-Böll-Stiftung editors whether their site accepts iframes. If it doesn't, use static screenshots of the charts in the article and link to the live pages.

## Local preview

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## 2027 visuals

The `2027/` folder holds two charts for the article “From Paris to Podgorica: Europe's Greens in the Electoral Year 2027”. The 2026 pages and their addresses are unchanged.

| Path | What it is |
|---|---|
| `2027/map.html` | Map of national and regional votes in 2027, with dots for local elections, with a list by date |
| `2027/polls.html` | Latest polls vs last election |
| `2027/common.js` | Shared tooltip and height reporting |
| `2027/data/areas.csv` | Map colour per area: `vote` is `national`, `indirect`, `regional` or `none`; `also` set to `regional` adds stripes. Areas are written as `Country` or `Country: Region`, and region names must match `where` in `votes.csv` |
| `2027/data/labels.csv` | Optional map labels, shown only at `map.html?labels=1`: text, position (`x`, `y`) and end of the pointer line |
| `2027/data/votes.csv` | Votes shown in the tooltips and the list, in display order |
| `2027/data/capitals.csv` | Position of the dot for countries with local elections; dates come from the `Local elections` rows in `votes.csv` |
| `2027/data/polls.csv` | Poll and last result per area; set `previous_alliance` or `poll_alliance` to `yes` for a diamond |
| `2027/data/shapes.json` | Area outlines (Natural Earth 1:10m, simplified) |
| `embed.js` | Optional script that fits the iframe height to the chart |

When a date is confirmed, change it in `votes.csv` (and in `labels.csv` if you use the labelled version).

### Embedding with automatic height

```html
<iframe data-egp-visual src="https://europe-elects.github.io/egp-2026-visuals/2027/map.html"
        title="Map: Europe votes in 2027"
        style="width:100%;height:900px;border:0" loading="lazy"></iframe>

<iframe data-egp-visual src="https://europe-elects.github.io/egp-2026-visuals/2027/polls.html"
        title="Chart: Green parties' latest polls and last election results"
        style="width:100%;height:800px;border:0" loading="lazy"></iframe>

<script src="https://europe-elects.github.io/egp-2026-visuals/embed.js"></script>
```

If the site doesn't allow scripts, leave out the last line. The iframes then keep the fixed height and scroll if the content is taller.

Map data: Natural Earth, public domain.
