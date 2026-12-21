# بطارية اللغة العربية (Arabic language battery)

Our own test of spoken Levantine Arabic for children from birth to 12:11: 8 subtests of understanding and expression, one item per screen on iPad, a visual report in Arabic or English with a PDF, and automatic saving to the clinic's case files. Plan and decisions: [docs/BATTERY-PLAN.md](docs/BATTERY-PLAN.md). The page is `index.html`.

The old AC/EC screens (below) stay at `classic.html` so old visits can still be opened.

## Research and norms

Fill in the case history first (speech website forms). In its part «البحث» the parents agree, and the form decides by itself whether the child is typically developing. The visit page then shows «ضمن البحث», and every saved visit of that child goes by itself, without name or birth date, to the clinic cloud for our norms. A daily GitHub job counts children per age group and emails once at 30 per group and once at 100. To build the workbook on the Mac:

```
node scripts/battery-workbook.mjs
```

It needs the service account key at `../.firebase/service-account.json` (never in this repository) and writes `research/battery-research.xlsx`. The job needs the GitHub secrets `FIREBASE_SA`, `MAIL_USER`, `MAIL_PASS` and `MAIL_TO`; without `FIREBASE_SA` it does nothing.

## Old AC/EC

Auditory Comprehension and Expressive Communication skills for children up to 7:11, tested one at a time or side by side. Child accounts, dated visits, retesting, a language age estimate, a plain-language report, and a research workbook. Works offline once opened.

Sources for every added skill, and what is still unverified: [docs/SOURCES.md](docs/SOURCES.md).

## Use it

Open the app, add a child with a birth date, then choose AC, EC or both. Testing starts at the child's age band. A later visit becomes a new dated visit, and progress appears once there are two.

In the report, the **share** icon opens the PDF print window and the **sheet** icon sends de-identified data to the research workbook.

## Research workbook

The workbook stays on this computer:

```sh
node scripts/research-server.mjs
```

Open http://127.0.0.1:8877/ and keep that window running while sending data. The file is `research/ac-ec-research.xlsx`, kept out of git with `dataset.json`, so back up that folder yourself. If the server is not reachable, as on a phone, the sheet icon downloads a file instead. Add it on the computer with:

```sh
node scripts/research-server.mjs --import path/to/file.json
```

The workbook is rebuilt on every send, so edits inside it are replaced. Keep the minimum group size and bell curve labels in `research/settings.json`.

## After changing app files

```sh
node scripts/build-release.cjs
node --test tests/model.test.cjs
AC_PLAYWRIGHT=/path/to/node_modules/playwright node tests/browser.cjs
```

Links are one way: the main website links here, and this app must not link back.
