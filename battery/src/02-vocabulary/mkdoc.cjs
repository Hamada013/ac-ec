const {ITEMS}=require('./items.js');
const PARTS={
A:['A. Understanding words (tap 1 of 4)','Up to 3:6 one foil is from the same group as the target and two are from other groups. From 4:0 two or three foils come from the same group (bird with birds, instrument with instruments), so the child needs the exact word. No foil can also be called by the target word.'],
B:['B. Naming pictures','«شو هاد؟» or «شو هاي؟». Every common Syrian name is listed and scores ✓. A group name alone («حيوان», «خضرة») scores ✗: ask once «شو اسمو؟».'],
C:['C. Understanding action words','The same boy in every card; only the action changes. Verbs already tested elsewhere (ياكل، يشرب، ينام، يشوط، يلعب) are not used. Pairs that look alike (يلبس/يشلح، يفتح/يسكر) are never in the same item.'],
B2:['D. Naming actions','«شو عم يعمل؟». Any form of the right verb scores ✓ (عم يقعد، قاعد).'],
D:['E. Understanding describing words','Four cards: two pairs of opposites. Only one card shows the word asked for.'],
D2:['F. Naming describing words: the opposite','You point to each card as you speak.'],
E:['G. Group names','Three separate cards from one group. «شو اسم هدول كلهم؟». The group name scores ✓; naming each picture scores ✗ (ask once «وكلهم سوا شو اسمهم؟»).'],
};
const NOTE={V36:'«دينة» or «إدن» both ✓.',V92:'If the child names a colour, say once «هاد القلم رفيع، وهاد …؟».',V62:'«نبريش» is the common Syrian word.',V64:'«فضائي» alone scores ✗.',V66:'Both names are used for this insect in Syria.'};
let md=`# Subtest 2: Vocabulary «المفردات»

Draft 1, 2026-12-21. Spoken Levantine Arabic, ages 2:0–12:11. **${ITEMS.length} items** in seven parts.

## How it is given

- **Understanding (C):** the child taps 1 of 4 cards (actions and describing words included); the app scores it.
- **Naming (P):** the child says the word; you tap ✓ or ✗. Every common Syrian name for the picture is listed and scores ✓.
- **Start:** at the child's age band; go back a band if any of the first 3 items is missed.
- **Stop:** each part stops after 5 misses in a row (vocabulary parts are longer).
- **Score:** one point per item; understanding and naming totals, and a profile across the seven parts.
- **Pictures:** all from كلمة. Every target picture was checked for **one clear name**. Dropped for that reason: ركبة، كتف، ذقن، كوع، أسنان (unclear pictures); مجرفة (a toy shovel, same name as رفش); قبطان (the picture shows a pilot); فهد (could be نمر); صقر (looks like نسر); مرج and بستان (could be called حقل or مزرعة).
- **No overlap:** no target here is a target in morphology or sentences.
- **No ambiguity:** the morphology rules apply here too.
- **Age bands are provisional.** No child age norms exist for Levantine words. Bands follow how early and how often a word is heard, with the CDI word groups for the youngest ages. Our own data will set them.

`;
for(const p of Object.keys(PARTS)){const it=ITEMS.filter(i=>i[1]===p);md+=`## ${PARTS[p][0]} (${it.length} items)\n\n${PARTS[p][1]}\n\n| n | Ages | Type | Prompt | Accepted answers | Cards | Note |\n|---|---|---|---|---|---|---|\n`;
for(const [n,,age,type,prompt,target,cards] of it){md+=`| ${n} | ${age} | ${type} | ${prompt} | ${target} | ${cards.map(c=>(c[2]?'*':'')+c[0]).join('، ')} | ${NOTE[n]||''} |\n`;}md+='\n';}
md+=`\`*\` marks the target card.

## Sources for this subtest

1. Abdelwahab A, Floccia C, et al. Adaptation and standardization of two Arabic Communicative Development Inventories for children aged 8 to 30 months and 30 to 48 months in Egypt, Jordan and Palestine. *JSLHR* 2025. **Full accepted manuscript read.** Norms for Jordan (455 toddlers; 318 older children) and Palestine (440; 304). The older form covers 4 word groups (food, body parts, cognitive words and others). The word-by-word percentages are in the supplement, which I could not open. Used for the youngest bands and for subtest 1. [ORA](https://ora.ox.ac.uk/objects/uuid:dbe01a6a-5abb-4bb2-9327-02a5aee0910a) · [Arabic CDI, 17 dialects including Syrian](https://www.psy.plymouth.ac.uk/OpenArabicCDI/)
2. Khwaileh T, Mustafawi E, Herbert R, Howard D. Gulf Arabic nouns and verbs: 319 object pictures and 141 action pictures, with predictors of naming latencies. *Behav Res Methods* 2018;50:2408–2425. **Accepted manuscript read.** Naming depends most on image agreement and name agreement, then familiarity and age of acquisition. That is why every picture here was checked for one clear name. [White Rose](https://eprints.whiterose.ac.uk/128903/)
3. Khwaileh T, Body R, Herbert R. A normative database and determinants of lexical retrieval for 186 Arabic nouns (Levantine adults). *J Psycholinguist Res* 2014. **Abstract only.** [Springer](https://link.springer.com/article/10.1007/s10936-013-9277-z)
4. Developing the first Lebanese Picture Naming Test: a preliminary study (74 children aged 3–9; 219 words rated by 8 experts for familiarity, name agreement, frequency and age of acquisition). **Abstract only.** [AUB](https://scholarworks.aub.edu.lb/items/e96617dc-ddab-4e57-a621-5186208801ee)
5. Zebib R, et al. ELO-L, Lebanese Arabic (receptive and expressive vocabulary subtests, 1,718 children aged 3–8). Already in the battery plan.

## Found in the كلمة library

- The card named «نحلة» (category 18, number 4) shows a **ladybug**. Not used here; worth fixing in كلمة.

## Please check

1. Are the accepted names right for Syria: بوط / صبّاط، دينة / إدن، فريز / فراولة، منشفة / بشكير، نبريش / خرطوم، تعلب، كمنجة، مكوى، حرباية، خاروف، طيارة ورق، زيبرا، جزّازة، حلزونة؟
2. Is any picture a word a Syrian child would not know at all (for example هليون، صهريج، جزّازة عشب)? Those are the hardest items, for 9:0 and up.
3. Is 5 misses in a row a good stop rule for vocabulary, given the parts are longer than in morphology?
`;
require('fs').writeFileSync('/Users/mac/General/vs code/ac-ec/docs/subtests/02-vocabulary.md',md);console.log('ok',ITEMS.length);
