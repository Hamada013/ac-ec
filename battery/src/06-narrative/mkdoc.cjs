const {STORIES,LINKS,FEEL}=require('./items.js');
let md=`# Subtest 6: Narrative «احكيلي قصة»

Draft 2, 2026-12-21. Spoken Levantine Arabic, ages 4:0–12:11. Two stories of 6 pictures each, from the picture bank («app bank/sequencing», the same drawing style as the جملة children).

## How it is given

- **Every child gets both stories.** There is no start, base or stop in this subtest.
- **Story A (retell):** you tell the model story below, showing the pictures one at a time. Then say «هلّق إنت احكيلي القصة». The child retells it with all 6 pictures in front of them.
- **Story C (tell):** the child looks at all 6 pictures first, then tells the story alone. There is no model story.
- **Allowed prompts, and only these:** «كمّل»، «وبعدين؟»، «في شي تاني؟». Never ask a question that points to an answer.
- **One big picture at a time.** The child sees one picture and talks about it. You move on with the arrows or the numbers 1–6.
- **Under the picture, «علّم» opens a panel for that picture only.** It holds:
  - only the story parts of that picture (1 to 4 of them), so you never need to remember the whole list. Any wording with the same meaning counts (the line under each part gives examples);
  - a folded row of joining words and feeling or thinking words, tapped once each, shared by the whole story;
  - + for each grammar error (verb agreement, pronoun, plural, dropped subject).
- The panel closes when you move to the next picture. A picture's number turns green once you have marked something on it.
- In Story A the model text shows under each picture, for you to read, before the child's turn.
- **After each story:** 6 questions. Tap + for right and − for wrong. Every question has its right answers listed.
- **Optional recording:** the story can be recorded on the device only, to check the taps afterwards.

## How it is scored

- **Story parts:** Story A out of 9, Story C out of 12.
- **Each episode gets a level, worked out by the app** from the goal, attempt and result taps:
  - **كاملة:** all 3 of goal, attempt and result.
  - **ناقصة:** 2 of the 3.
  - **تسلسل بس:** 1 or none; the child only lists what happens.
- **Joining words:** the number of different ones used. **Feeling and thinking words:** the same.
- **Grammar errors:** the count.
- **Comprehension:** out of 6 for each story.
- **Report:** Story A and Story C are shown side by side, because retelling is usually easier than telling (source 2).

## Story A (retell): «${STORIES[0].title}»

Pictures: ${STORIES[0].set}.

| Picture | You say |
|---|---|
${STORIES[0].model.map((l,i)=>`| ${i+1} | ${l} |`).join('\n')}

`;
for(const s of STORIES){if(s.id==='C')md+=`## Story C (tell): «${s.title}»\n\nPictures: ${s.set}. The child tells it; there is no model story.\n\n`;
md+=`### Story ${s.id}: story parts (${s.parts.length})\n\n| Picture | Part of | Story part | Counts when the child says |\n|---|---|---|---|\n${s.parts.map(([n,g,p,o])=>`| ${n} | ${g} | ${p} | ${o} |`).join('\n')}\n\n### Story ${s.id}: questions (${s.questions.length})\n\n| n | Question | Right answers |\n|---|---|---|\n${s.questions.map(([q,a],i)=>`| ${i+1} | ${q} | ${a} |`).join('\n')}\n\n`;}
md+=`## Words you tap (both stories)

- **Joining words:** ${LINKS.join('، ')}
- **Feeling and thinking words:** ${FEEL.join('، ')}

## Why it is built this way

- **Story parts per episode** (setting, then what happened, the feeling, the goal, the attempt, the result and the feeling at the end) follow the scoring idea of MAIN (source 1). The stories, pictures, wording and questions are our own.
- **Retell first, then tell:** children score higher on story parts when they retell (source 2), so the two scores are never added into one.
- **Grammar errors are counted:** in Gulf Arabic stories, dropped subjects and verb agreement errors set children with language difficulties apart from typical children (source 3). Story parts did the same in Saudi children (source 4).
- **Ages are provisional.** No Syrian norms exist for story telling. Our own data will set them.

## Sources for this subtest

1. Gagarina N, et al. MAIN: Multilingual Assessment Instrument for Narratives, revised 2019. *ZAS Papers in Linguistics* 63. **Read as summarised in search results only.** The paper on the Arabic versions (Lebanese, Palestinian, Syrian, Iraqi) is blocked to automatic reading, so I have not read it.
   - MAIN scores 2 points for the setting (time, place), then 5 parts in each of 3 episodes: what happened, the goal, the attempt, the result and the reaction. That is 17 points in all.
   - A part counts in any suitable wording.
   - It can be given as telling, retelling, or telling after a model story.
   - Comprehension questions come after the story.

   [MAIN English 2019](https://mst-cbs.polyu.edu.hk/Resources/MAIN/MAIN_English_2019_Revised.pdf) · [ZAS MAIN](https://talkbank.org/childes/access/Biling/0docs/ZAS-MAIN.pdf)
2. Mahamid BH, Saiegh-Haddad E. The role of story mode in the narrative skills of children in Arabic diglossia. *JSLHR* 2024. 18 kindergarten children with DLD and 19 typical children, about 5;6. Typical children scored higher on story parts and on most word and grammar measures. Both groups scored higher when retelling. **Abstract only.** [ASHA](https://pubs.asha.org/doi/10.1044/2024_JSLHR-24-00013)
3. Rakhlin N, et al. Narrative language markers of Arabic language development and impairment. *JSLHR* 2020. 177 Gulf Arabic children aged 3;1–10;11. Subject omission and verb agreement set the groups apart. **Abstract only.** [ASHA](https://pubs.asha.org/doi/10.1044/2020_JSLHR-20-00082)
4. Azhar. Saudi Hijazi children with DLD, Sheffield thesis 2025: story parts and plural marking set children with DLD apart. **Abstract only.** [White Rose](https://etheses.whiterose.ac.uk/id/eprint/38966/)

## Please check

1. Does the model story for Story A sound like Syrian speech? Look especially at «منكوش», «حتى مشّط» and «رجّعت المشط محلّو».
2. Story C uses «القطة», like the other subtests. Would you rather say «البسّة»? Both answers would count.
3. Is the girl's name «لينا» fine?
`;
require('fs').writeFileSync('/Users/mac/General/vs code/ac-ec/docs/subtests/06-narrative.md',md);console.log('ok');
