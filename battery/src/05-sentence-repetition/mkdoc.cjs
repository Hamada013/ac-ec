const {ITEMS}=require('./items.js');
const PIC={sc_milk:'scene: girl with milk',sc_play:'scene: children playing ball',sc_picnic:'scene: children at a picnic table','pencil+pencil':'2 pencils',dogs:'3 dogs','mama/cars3':'mama, 3 small cars','girl+bag':'girl, bag','boys/house':'children, house',onion:'onion',cupEmpty:'empty cup','girl+cat':'girl, cat','table+book':'table, book','mama+market':'mama, shop',boyCry:'boy crying',parents:'dad, mama, child','boy+rain':'boy, rain',sc_cook:'scene: mama cooking','boy+bike':'boy, bike',window:'broken window, ball','elephant+horse':'big elephant, small horse',sc_kick:'scene: boy kicking a ball','girl+dog':'girl, dog',sick:'sick boy',wash:'boy washing hands','garden/plate':'garden, empty plate','money+ball':'money, ball',sc_catSleep:'scene: cat on a bed',sc_class:'scene: teacher and class','girlSad+bag':'sad girl, bag',sc_write:'scene: boy writing in class'};
const LV={1:['Level 1: short sentences, word endings','3–4 words. The same endings as the morphology subtest.'],2:['Level 2: object pronouns, questions, joining','4–6 words.'],3:['Level 3: a sentence inside a sentence','5–8 words. «اللي», لأنو، قبل ما، إذا، لو، لمّا.']};
let md=`# Subtest 5: Sentence repetition «إعادة الجمل»

Draft 2, 2026-12-21. Spoken Levantine Arabic, ages 4:0–12:11. **${ITEMS.length} sentences** in three levels, one picture each. Approved 2026-12-21: «صغار», the therapist reads, 2 / 1 / 0 scoring.

## How it is given

- **One picture per sentence** (from the جملة and كلمة libraries, joined where needed). It shows who and what the sentence is about, so the child stays with you. It never shows the ending or the joining word that is scored, and the picture is not scored.
- You read each sentence **once**, at a normal speed, and the child says it back. Say «قول متلي» before the first one.
- If the child was not listening (looked away, a noise), you may say it once more. Never repeat it because the child got it wrong.
- **Score each sentence with one tap:**
  - **+ كاملة صح** (2 points): every word and ending as said. Dialect pronunciation and the child's own speech-sound errors do not count as errors.
  - **Lego block: البنية صح** (1 point): a word changed or dropped, but the structure in the last column is kept.
  - **− غلط** (0): the structure is lost, or no answer.

  This is the structural scoring of the Palestinian study, which separated children with language disorder from typical children.
- **Start and base:** start at the first sentence of the child's age band. If any of the first 3 is −, go back one sentence at a time until 3 in a row are not −. Sentences below the base count as كاملة (2).
- **Stop:** after 5 − in a row.
- **Report:** the total, the structure score, and which structures were lost. Each structure is linked to its item in morphology or sentences, so the report can show where a structure was missed in more than one subtest.
- **Same sentences for everyone:** every sentence is our own. None is copied from LITMUS or any published test.
- **The therapist reads every sentence** (no recorded voice).
- **Age bands are provisional.** In the Palestinian study (source 1), typical children aged about 5;4 kept every structure in 90% or more of sentences. Level 1 starts at 4:0, Level 2 at 5:0, and Level 3 at 6:0. The longest sentences go up to 11:0. Our own data will set the real bands.

`;
for(const lv of [1,2,3]){const it=ITEMS.filter(i=>i[1]===lv);md+=`## ${LV[lv][0]} (${it.length} sentences)\n\n${LV[lv][1]}\n\n| n | Ages | Sentence (you say) | Structure | Kept when the child says | Same structure as | Picture |\n|---|---|---|---|---|---|---|\n`;
for(const [n,,age,s,t,keep,link,pic] of it)md+=`| ${n} | ${age} | «${s}» | ${t} | ${keep} | ${link} | ${PIC[pic]||pic} |\n`;md+='\n';}
md+=`## Sources for this subtest

1. Taha J, Stojanovik V, Pagnamenta E. Sentence repetition as a clinical marker of developmental language disorder: evidence from Arabic. *JSLHR* 2021;64:4876–4899. **Full text read.**
   - The task: 72 sentences in 3 levels; 30 children with DLD and 60 typical children.
   - Structures: tense, agreement, plurals and possessives in Level 1; movement and joining in Level 2; embedding in Level 3.
   - Scoring: binary, error and structure scoring were all tested, and all three told the groups apart well. Structure scoring was the most lenient.
   - Dialect variants and the dropping of «اللي» were not counted as errors.

   [CentAUR PDF](https://centaur.reading.ac.uk/101415/1/2021_JSLHR-21-00244.pdf)
2. Abed Ibrahim L, et al. The Levantine LITMUS sentence repetition task and ELO-L in Arabic–German bilingual children aged 5;6–9;1. *JSLHR* 2024. **Abstract only.** [ASHA](https://pubs.asha.org/doi/10.1044/2024_JSLHR-23-00617)
3. Shaalan S. Arabic sentence repetition with Qatari children: children with language impairment were lower on subject relatives and fronted objects. Read as summarised in source 1.
4. Botwinik I, Bshara R, Armon-Lotem S, 2015 (relative clauses: subject before object; with a preposition later). Already cited in the sentences subtest. This is why R28 («اللي … معهم») sits above R21–R22.

## Changes in draft 2

- R5: «زغار» is now «صغار».
- R3: «حمر» is now «صفر», to match the yellow pencils.
- R19: «الشبّاك انكسر لمّا ضربتو الطابة», to match the broken-window picture. The structure (انفعل + لمّا) is the same.
- R27: «ستّي» is now «القطة», to match the sleeping-cat picture.
- R29: now about a girl («ضيّعت، شنتتها، لاقتها»), to match the picture. The structure is the same.
- The scoring buttons are icons: + (كاملة صح), a Lego block (البنية صح) and − (غلط).
- No recorded voice: the therapist reads.
`;
require('fs').writeFileSync('/Users/mac/General/vs code/ac-ec/docs/subtests/05-sentence-repetition.md',md);console.log('ok');
