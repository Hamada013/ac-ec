const {ITEMS}=require('./items.js');const {WORDS}=require('./words.js');
const PARTS={A:['A. Place words','Only the place of the worm changes; the worm and the apple stay the same. Production accepts فوق or على for «on».'],
B:['B. Negation','ما with a verb (ما بدّي، ما شرب), مش with a noun, an adjective, عم or رح (مش قطة، مش عم ينام، مش رح يلعب), and ما في. Comprehension items show three cards and only one lacks the thing named.'],
C:['C. Questions','Understanding: the scene stays on screen and the child taps a card. Subject questions come before object questions (Jordanian and Palestinian studies). The object question uses «اللي» and puts the subject before the verb («مين اللي الشرطي مسكو؟»), so it can only be read one way. Asking: the child asks the teddy. The question word and the question form are scored; saying «اسمو» instead of «اسمك» is not an error.'],
D:['D. Who did what: object pronouns','The child answers with the verb and its object pronoun (أكلها، مسكو، مسكوها). Comprehension uses a fronted object with its pronoun («العصفور، مسكتو القطط»): the pronoun on the verb tells who was caught.'],
E:['E. Joining sentences','و between two actions and two clauses, بدّو + verb, لأنو, لمّا / قبل ما / بعد ما, and إذا. Any correct clause after the joining word scores ✓.'],
F:['F. Longer sentences: اللي, and two sentences in one','Subject relatives before object relatives (Botwinik et al. 2015). The same scene tests both, so only the sentence changes. From 8:0 the child joins two sentences into one; any correct joined sentence scores ✓.']};
const NOTE={
'حجار':'If the child says only «لأ», say once «قلّي الجملة كلها».',
'مش مبسوط':'Comprehension of مش with an adjective.',
'عم ينام؟':'If the child says «عم ياكل», ask once «وعم ينام؟».',
'هاي قطة':'If the child says «كلب», ask once «وقطة؟».',
'في مي':'If the child says only «لأ» or «فاضية», say once «قلّي الجملة كلها».',
'رح يلعب هلّق':'If the child says «عم ينام», ask once «ورح يلعب؟».',
'شو بدّو الولد':'If the child says only «تفاحة», ask once «شو بدّو يعمل بالتفاحة؟».',
'جاكيت':'A clause with لأنو is needed; «برد» alone scores ✗.',
'الصورتين':'Two clauses joined with بس score ✓; «صغير» alone scores ✗.',
'منفرشي':'Accept any time clause: «لمّا نوعى»، «قبل ما ننام»، «بعد ما ناكل».',
'اسأل الدبدوب شو':'The question word and question form are scored; «اسمو» for «اسمك» is not an error (same for every «اسأل الدبدوب» item).',
};
const refs=t=>ITEMS.filter(i=>new RegExp('(^|[\\s«،(])'+t+'($|[\\s»؟،.:)])').test(i[4]+' '+i[5])).map(i=>i[0]).join(', ')||'—';
const note=pr=>{for(const k in NOTE)if(pr.includes(k))return NOTE[k];return '';};
let md=`# Subtest 4: Sentences «التراكيب»

Draft 1, 2026-12-21. Spoken Levantine Arabic, ages 2:6–12:11. **${ITEMS.length} items** in six parts.

## How it is given

- **Comprehension (C):** the child taps one of 3 cards; the app scores it. When a scene is needed it stays on screen above the cards (marked «المشهد» in the preview) and is never tapped.
- **Production (P):** the child answers; you tap ✓ or ✗. The target **structure** is scored, not the exact words: «عم ياكل» and «بياكل» are both ✓ when the item tests the verb, and a different correct noun is fine.
- **Helper cards:** some items show a جملة card for the question word or the joining word (شو، وين، إيمتى، و، لأنو، بس), as children know them from جملة. The card is part of the item from the start, so every child gets the same help; the child must still say the whole question or sentence.
- **Asking items:** the teddy is joined with a picture of what to ask about (house, banana, cake, sad face, bed, school).
- **Start:** at the child's age band; go back a band if any of the first 3 items is missed.
- **Stop:** each part stops after 4 misses in a row.
- **Score:** one point per item; the report shows each part and a profile.
- **Pictures:** كلمة cards and whole scenes from جملة (\`images/advanced\`). Nothing is drawn by hand.
- **No ambiguity:** the morphology rules apply here too.
  - Every item has one clear right answer.
  - The prompt never says the target form.
  - Cards differ in one thing only.
  - Both correct Arabic answers are listed.
  - One neutral repeat is allowed where the item says so, never a hint.
- **Age bands are provisional.** No study gives Syrian ages for these structures. In the Palestinian sentence-repetition study (source 1), typical children aged about 5;4 repeated every structure at 90% or better: passives, object questions, fronted objects, conditionals, and subject and object relatives. So the bands below 5:0 follow the order of learning in the sources, not measured ages. Our own data will set them.

`;
for(const p of Object.keys(PARTS)){const it=ITEMS.filter(i=>i[1]===p);md+=`## ${PARTS[p][0]} (${it.length} items)\n\n${PARTS[p][1]}\n\n| n | Ages | Type | Prompt (you say) | Target | Pictures | Note |\n|---|---|---|---|---|---|---|\n`;
for(const [n,,age,type,prompt,target,cards] of it){const pics=cards.length?cards.map(c=>(c[4]==='scene'?'scene ':c[4]==='help'?'helper ':'')+(c[2]?'*':'')+c[0]).join(', '):'none';md+=`| ${n} | ${age} | ${type} | ${prompt} | ${target} | ${pics} | ${note(prompt)} |\n`;}md+='\n';}
md+=`\`*\` marks the target card. \`scene\` is the picture the question is about.

## Sources for this subtest

1. Taha J, Stojanovik V, Pagnamenta E. Sentence repetition as a clinical marker of developmental language disorder: evidence from Arabic. *JSLHR* 2021;64:4876–4899. 30 children with DLD and 60 typical children (mean 63.85 months), Palestinian Arabic. **Full text read.** Structures: past and present verbs, noun plurals, possessive pronouns, passives, fronted objects with a pronoun (clitic left dislocation), object wh-questions, coordination, complements, conditionals, subordination, subject and object relatives. Typical children scored 90.42–100% on every structure; in the pilot, conditionals were hardest (54.81%). Children with DLD were lower on every structure. [CentAUR PDF](https://centaur.reading.ac.uk/101415/1/2021_JSLHR-21-00244.pdf)
2. Comprehension of wh-questions in infants exposed to Palestinian Arabic (eye-tracking, 16 infants aged 17–19 months). WILD 2024 abstract. **Full abstract read.** Subject «أي» questions were understood at a mean of 18.2 months. [Abstract](https://staff.najah.edu/media/conference/2025/02/05/WILD2024.pdf)
3. Botwinik I, Bshara R, Armon-Lotem S. Children's production of relative clauses in Palestinian Arabic: unique errors and their movement account. *Lingua* 2015. Subject relatives before object relatives; relatives with a preposition come later. **Abstract only.** [Record](https://cris.biu.ac.il/en/publications/childrens-production-of-relative-clauses-in-palestinian-arabic-un/)
4. Bshara R. Comprehension of relative clauses in Palestinian Arabic children (Beit Berl). Object relatives harder than subject relatives. **Search summary only; the PDF did not load.** [PDF](https://www.beitberl.ac.il/wp-content/uploads/2024/09/9-1.pdf)
5. Friedmann N, Haddad-Hanna M. Comprehension of sentences derived by syntactic movement in Palestinian Arabic speakers with hearing impairment. *Applied Psycholinguistics*. The object pronoun inside an Arabic object relative does not make it easier to understand. **Abstract only.** [Cambridge](https://www.cambridge.org/core/product/6C1F8013BFB6D41FCCF165F9971D230C)
6. Wh-questions in Jordanian Arabic children with ASD and SLI, 2023: typical children were better on subject than object questions. **Abstract only.** [DOAJ](https://doaj.org/article/262197d803b44149acab9a905d9f9706)
7. Hamdan JM, Hamdan HJ. Wh-questions in Jordanian Arabic-speaking children. *EEJPL* 2020 (two children: order, not ages). Already in SOURCES.md.
8. Developmental trajectories of verbal and verbless negation in Jordanian Arabic, *Psycholinguistics* 2025 (56 children aged 3–9). **Summary only.** Already in SOURCES.md.
9. Ntelitheos D, Szreder M. Non-verbal predicate negation in child Emirati Arabic, *Language Acquisition* 2024: young children use the verbal negator (maa) where the non-verbal one is needed. That is why مش items are kept apart from ما items. **Abstract only.** [UAEU](https://research.uaeu.ac.ae/en/publications/non-verbal-predicate-negation-in-child-emirati-arabic/)
10. Place words: **no Arabic study of the order was found.** An Urdu study (370 children aged 24–48 months) found «on/up» and «under/down» around 24–26 months and other place words around 30–35 months. The bands here follow that order. [DOAJ](https://doaj.org/article/4cf5e9265a8d4ffd9205141e8a38f9b6)

## What we do not know

- No Levantine ages for place words, negation types, question words, object pronouns or joining words. The bands are our best order, marked provisional.
- Sources 3–9 were read as abstracts or summaries only.
- The LITMUS sentence list was not copied: our items are new and only test the same kinds of structures.

## Please check

1. **Wording.** For each phrase, pick how a Syrian therapist would say it (the first option is the draft):

| Items | Meaning | Options |
|---|---|---|
${WORDS.map(([t,m,o,n])=>`| ${refs(t)} | ${m}${n?` (${n})`:''} | ${o.join(' / ')} |`).join('\n')}

2. **Asking items:** the teddy picture plus a cue picture, and the جملة question-word card where one exists. Is a real toy still wanted beside it?
3. **بس:** back in as S43 with the elephant and the mouse and the جملة «بس» card.
`;
require('fs').writeFileSync('/Users/mac/General/vs code/ac-ec/docs/subtests/04-sentences.md',md);console.log('ok',ITEMS.length);
