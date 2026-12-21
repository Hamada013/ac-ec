const {PARTS,ITEMS}=require('./items.js');
const NAME={zait:'زيت',heart:'قلب',book:'كتاب',umbrella:'شمسية',balloon:'بالون',tooth:'سن',pillow:'مخدة',watch:'ساعة',tree:'شجرة',chair:'كرسي',cow:'بقرة',carrot:'جزرة',mouse:'فارة',duck:'بطة',car:'سيارة',tv:'تلفزيون',butterfly:'فراشة',bear:'دب',sun:'شمس',house:'بيت',banana:'موزة',fish:'سمكة',elephant:'فيل',dog:'كلب',door:'باب',cat:'قطة',apple:'تفاحة',giraffe:'زرافة',tomato:'بندورة',horse:'حصان',rooster:'ديك',eye:'عين',moon:'قمر'};
const scored=ITEMS.filter(i=>!i[0].endsWith('0')).length;
let md=`# Subtest 7: Sound awareness «الوعي الصوتي»

Draft 1, 2026-12-21. Spoken Levantine Arabic, ages 4:6–12:11. **${PARTS.length} short parts, ${scored} scored items**, plus one practice item at the start of each part. Every word is an everyday spoken word with a كلمة or جملة picture.

## How it is given

- **One item per screen, no scrolling** (decision 10): your line at the top, then the pictures, then + / − for the parts the child says aloud.
- **You say every prompt.** In the sound parts, say the sound itself (مْ), not the letter name.
- **Picture parts (A, C, D, G): the child taps.**
  - In C and D you say the names of the 3 pictures once, in the order shown («الصور من اليمين: …»).
  - Scored taps show only a dark frame. The child never sees right or wrong.
- **Spoken parts (B, E, F, H, I):** you tap + (right) or − (wrong).
- **The answer is hidden** behind «الجواب», which shows it for 3 seconds, because older children can read.
- **Practice item (ت):** first in each part. You may correct it and show the answer. It is not scored, and the screen shows green or red on it only.
- **Start:** under 6:0, start at part A; from 6:0, start at part E.
- **Base:** if the child misses 2 of the first 3 scored items of the start part, go back one part. Parts below the start count as right.
- **Stop:** a part ends after 3 misses in a row, and you go to the next part. The subtest stops after 2 parts in a row with no right answer.
- **Only sounds of spoken Arabic** are tested. There is no ق, ث, ذ or ظ, because children isolate sounds more easily when the sound exists in their spoken Arabic (source 1).
- **Ages are provisional.** Our own data will set them.

`;
for(const [id,t,age,mode,how] of PARTS){const it=ITEMS.filter(i=>i[1]===id);
md+=`## ${id}. ${t} (from ${age}, ${mode==='tap'?'the child taps':'the child says, you tap + / −'})\n\n${how}\n\n| n | You say | Right answer | ${mode==='tap'?'Pictures (the first is right)':'Picture shown'} |\n|---|---|---|---|\n`;
for(const [n,,say,ans,cards] of it)md+=`| ${n.endsWith('0')?n+' (practice)':n} | ${say} | ${ans} | ${cards.map(k=>NAME[k]).join('، ')} |\n`;md+='\n';}
md+=`## Why it is built this way

- **Syllables before sounds.** Arabic-speaking preschool children show awareness of larger units first. Syllables and consonant-vowel units come before single sounds (source 3). So parts A–E come before F–I.
- **The last sound is asked before the first.** In kindergarten and first grade, the first sound of a word was harder to isolate than the last sound (source 1, and a study of 310 children in source 4).
- **Rhyme comes after first sound.** Arabic is built on consonants, and rhyme matching was harder than first-consonant matching, even for adults (source 5, full text read).
- **Spoken words only.** Segmenting spoken Arabic words was easier than segmenting Standard Arabic words (source 2, full text read). In grade 1, children segmented about half of the spoken words correctly. So segmentation (part I) starts at 7:0.
- **The wrong pictures in G share a sound with the target** (for example كرسي and قلب for كلب), so the child must blend every sound to choose.
- **Deleting a sound leaves real words** where possible: «شمس» without ش is «أمس», «موزة» without م is «أوزة», and «باب» without the first ب is «آب».

## Sources for this subtest

1. Saiegh-Haddad E. Linguistic constraints on children's ability to isolate phonemes in Arabic. *Applied Psycholinguistics* 2007. **Read as summarised in search results and in our earlier notes.** Children isolated sounds of spoken Arabic more easily than sounds found only in Standard Arabic. The first sound was harder than the last sound. [Cambridge](https://www.cambridge.org/core/journals/applied-psycholinguistics/article/linguistic-constraints-on-childrens-ability-to-isolate-phonemes-in-arabic/95F7CDF7C6D249E03AE73118730403A8)
2. Asadi IA, Ibrahim R. The influence of diglossia on different types of phonological abilities in Arabic. *Journal of Education and Learning* 2014;3(3). 571 children, grades 1–12, phoneme segmentation and deletion. **Full text read.** Spoken words were easier to segment. Grade 1 segmented about 52% of spoken words, with a clear jump between grades 2 and 3. [ERIC](https://files.eric.ed.gov/fulltext/EJ1075820.pdf)
3. Foundations of early literacy among Arabic-speaking preschool children. *Applied Psycholinguistics*. 167 preschool children. A consonant-vowel unit was more common than the single sound. **Abstract only.** [Cambridge](https://www.cambridge.org/core/journals/applied-psycholinguistics/article/foundations-of-early-literacy-among-arabicspeaking-preschool-children/CF738348B143F9928826A29F1E2CFD4D)
4. How the characteristics of phonemes and syllable structures can influence phoneme isolation, 310 kindergarten and first-grade children. Initial sounds were harder than final ones. **Abstract only.** [Haifa](https://cris.haifa.ac.il/en/publications/how-the-characteristics-of-phonemes-and-syllabic-structures-can-i/)
5. Marquis A, Al Kaabi M, Leung T, Boush F. What the eyes hear: an eye-tracking study on phonological awareness in Emirati Arabic. *Frontiers in Psychology* 2020;11:452. Adults. Rhyme matching was less accurate and slower than first-consonant tasks. **Full text read.** [Frontiers](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2020.00452/full)

## Please check

1. Accept the letter name (ميم) as well as the sound (مْ) in part F, or the sound only?
2. Is the start rule fine: part A under 6:0 and part E from 6:0?
3. Do the clap counts in part B match how you say them: «سمكة» 3 (سـ-مـ-كة), «فراشة» 3, «تلفزيون» 4?
`;
require('fs').writeFileSync('/Users/mac/General/vs code/ac-ec/docs/subtests/07-sound-awareness.md',md);console.log('ok');
