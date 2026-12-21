const {BANDS,ITEMS}=require('./items.js');const BN=Object.fromEntries(BANDS);
const u=ITEMS.filter(i=>i[2]==='U').length,e=ITEMS.filter(i=>i[2]==='E').length;
let md=`# Subtest 1: Early communication «التواصل المبكر»

Draft 1, 2026-12-21. Ages 0:0–2:11. **${ITEMS.length} items** (${u} understanding «فهم», ${e} expression «تعبير») in ${BANDS.length} age bands. You ask the parent, and see what you can in the session. Every item is in our own words.

## How it is given

- **One item per screen, no scrolling** (decision 10). You see:
  - the side (فهم or تعبير) and the age band;
  - the question to the parent;
  - «كيف بتشوفو»: a short way to see it yourself.
- **Tap ما بيعمل (0), أحياناً (1) or دايماً (2).** The next item opens by itself.
- **Also tap where the answer came from:** «شفتو بالجلسة» or «قالو الأهل». The report shows how many items you saw yourself.
- **Start and base:** start at the child's age band.
  - If any item in it is not دايماً, rate the band below. Keep going down until a band is all دايماً. Bands below count as 2.
  - Then go up one band at a time, and stop at a band with no دايماً.
- **Corrected age:** for a baby born before 37 weeks, use the age from the due date until 2:0. This is common practice; please confirm.
- **Baby words count as words.** Levantine baby words such as «إمبو» (water), «بح» (all gone), «أح» (hot, hurts), «كخ» (dirty, no) and «مم» (food) count in E21 and E25, as do sounds for animals and cars. CDI word lists also include sound effects and animal sounds.
- **From 2:0** the child also takes the vocabulary subtest with pictures. Items E29 and E35 may use the vocabulary pictures.

## Items

| n | Ages | Side | Question to the parent | How to see it | Based on |
|---|---|---|---|---|---|
${ITEMS.map(([n,b,s,q,h,src])=>`| ${n} | ${BN[b]} | ${s==='U'?'فهم':'تعبير'} | ${q} | ${h} | ${src} |`).join('\n')}

## How it is scored

- **Understanding total** (out of ${u*2}) and **expression total** (out of ${e*2}), reported separately.
- **The highest band** where the child has every item at دايماً, for each side.
- **Report:** two bars (فهم, تعبير), with the previous visit beside them. A line over visits shows progress by band.

## Why it is built this way

- **The ages follow the CDC milestone checklists** (source 1). Each CDC item is something 75% or more of children do by that age. So a missed item is a reason to look closer, not a diagnosis.
  - From 1:0 to 3:0, I read the CDC items in full in an adapted copy of the checklist.
  - Under 1:0, I read them only as summarised in search results. The summaries disagree on one item: «makes sounds back when you talk» is listed at 2 months in the older booklet and at 4 months in the 2022 list. I used 4 months (E7).
- **E11** (the face changes with a happy or sad voice) follows ASHA's milestones for 4–6 months (source 2). I did not re-read that page in this session.
- **E16** (looking where you point) is our own item for joint attention. I have not checked its age against a source yet.
- **Understanding and expression are kept apart,** as in the Arabic CDI, which separates the words a child understands from the words a child says (source 3).
- **Option for later:** the Arabic CDI (8–30 months) gives a full word count, with norms for Egypt, Jordan and Palestine. Its authors also mention a Syrian version (source 3). We could add it beside this checklist.

## Sources for this subtest

1. CDC «Learn the Signs. Act Early.» milestone checklists, 2022 revision (Zubler et al., *Pediatrics* 2022).
   - Ages 1–5: **full text read** in an adapted copy ([NJ Department of Education](https://www.nj.gov/education/specialed/monitor/docs/CDCMilestones.pdf)).
   - Under 1: **read as summarised in search results** ([CDC milestones](https://www.cdc.gov/ncbddd/actearly/milestones/)).
2. ASHA. Birth to one year: hearing and understanding, talking. [ASHA](https://www.asha.org/public/speech/development/01/)
3. Abdelwahab A, Floccia C, et al. Adaptation and standardization of two Arabic Communicative Development Inventories for children aged 8 to 30 months and 30 to 48 months in Egypt, Jordan and Palestine. **Full manuscript read** (already used for vocabulary). [Oxford ORA](https://ora.ox.ac.uk/objects/uuid:dbe01a6a-5abb-4bb2-9327-02a5aee0910a)

## Please check

1. Are the baby words right for Syrian families: «إمبو», «بح», «أح», «كخ», «مم»? Are there others you hear often?
2. Use corrected age for premature babies until 2:0?
3. Would you like the Arabic CDI word list added later, beside this checklist?
`;
require('fs').writeFileSync('/Users/mac/General/vs code/ac-ec/docs/subtests/01-early-communication.md',md);console.log('ok');
