const {P,BANDS,A,B,C}=require('./items.js');const BN=Object.fromEntries(BANDS);
const PIC={gift:'gift box',ball:'ball',boyCry:'boy crying',doorbell:'doorbell',teacher:'teacher',boyEat:'scene: boy eating',grandma:'grandma and child'};
let md=`# Subtest 8: Language use «الاستخدام الاجتماعي للغة»

Draft 1, 2026-12-21. Spoken Levantine Arabic, ages 1:0–12:11. Three parts: **A** a checklist of ${A.length} items (ages 1:0–12:11), **B** ${B.length} «شو بتقول؟» situations (from 4:0), **C** ${C.length} hint, joke and saying items (from 8:0). Every item is our own.

## How it is given

- **One item per screen, no scrolling** (decision 10).
- **Part A (checklist):** ask the parent «هل …؟», or rate what you saw in the session. Tap ما بيعمل (0), أحياناً (1) or دايماً (2). The next item opens by itself.
  - Rate the band for the child's age first.
  - If any item in that band is not دايماً, rate the band below too. Keep going down until a band is all دايماً. Bands below that count as 2.
  - Then go up one band at a time, and stop at a band with no دايماً.
- **Parts B and C:** you say the situation. The child answers, and you tap + or −. The accepted answers are hidden behind «الجواب» (shown for 3 seconds).
  - Any answer with the same meaning counts. Dialect and Standard Arabic forms both count.
  - Start at the child's age. If any of the first 3 is −, go back one item at a time until 3 in a row are +. Items below count as +.
  - Stop after 4 − in a row, as in morphology and sentences.
- **Pictures in part B** only show who or what the situation is about. They are not scored. Some items have no picture, because no library picture shows the situation clearly.
- **Ages are provisional.** Our own data will set them.

## Part A: checklist (0 / 1 / 2)

| n | Ages | The child … |
|---|---|---|
${A.map(([n,b,t])=>`| ${n} | ${BN[b]} | ${t} |`).join('\n')}

## Part B: «شو بتقول؟» (from 4:0)

These are the everyday Levantine politeness routines. The right reply is part of being polite in Syria (for example «صحتين» and its reply «على قلبك»), so they are scored here and not in vocabulary.

| n | From | You say | Counts as + | Picture |
|---|---|---|---|---|
${B.map(([n,a,s,ok,p])=>`| ${n} | ${a} | ${s} | ${ok} | ${p?PIC[p]:'—'} |`).join('\n')}

## Part C: hints, joking and sayings (from 8:0)

| n | From | You say | Then ask | Counts as + |
|---|---|---|---|---|
${C.map(([n,a,s,q,ok])=>`| ${n} | ${a} | ${s} | ${q} | ${ok} |`).join('\n')}

## How it is scored

- **Part A:** the total out of ${A.length*2}, and the percentage for the child's own age band.
- **Parts B and C:** the number right.
- **Report:** a bar for each part, with the previous visit beside it.

## Why it is built this way

- **The checklist ages follow the CDC milestone checklists.** The CDC lists only what 75% or more of children do by each age, so a missed item is a reason to look closer, not a diagnosis (source 1). Examples:
  - at 3, two back-and-forth turns in a conversation;
  - at 5, more than three turns;
  - at 4, comforting someone who is hurt or sad.
- **ASHA's social communication benchmarks** set the order of the other items (source 2, read as summarised in search results):
  - turn-taking in toddlers;
  - asking for permission and repairing when not understood at 3–4;
  - indirect requests at 4–5;
  - keeping a topic going and more polite conventions at school age.
- **Keeping to the topic and taking turns** matter for getting on with other children (source 3), so A11, A16, A21 and A24 check them.
- **Part C starts at 8:0,** after the school-age benchmarks. Hints, sarcasm and sayings come late, and they are where older children with social communication difficulties often miss out.

## Sources for this subtest

1. CDC «Learn the Signs. Act Early.» milestone checklists, revised 2022 (Zubler et al., *Pediatrics* 2022). **Read as summarised in search results.** [CDC checklists](https://cdc.gov/act-early/media/pdfs/2025/10/cdc-milestone-checklists-ltsae-english-508.pdf)
2. ASHA Practice Portal: Social communication benchmarks. **Read as summarised in search results;** ASHA blocks automatic reading. [ASHA](https://www.asha.org/practice-portal/clinical-topics/social-communication-disorder/social-communication-benchmarks/)
3. Abbot-Smith K, et al. Topic maintenance in social conversation: what children need to learn and evidence this can be taught. 2023. **Abstract only.** [White Rose](https://eprints.whiterose.ac.uk/205580/)

## Please check

1. Are the politeness routines right for your clinic? «صحتين» → «على قلبك», «يعطيك العافية», «الحمد لله عالسلامة», «يرحمك الله» or «صحة».
2. Are the four sayings in part C well known to Syrian children: «قلبو أبيض», «راسو يابس», «إيدو مخزوقة», «على راسي»?
3. B10 (a gift you don't like): is «شكراً / حلوة» the answer you want, as the polite reply? Saying «ما عجبتني» would count as −.
`;
require('fs').writeFileSync('/Users/mac/General/vs code/ac-ec/docs/subtests/08-language-use.md',md);console.log('ok');
