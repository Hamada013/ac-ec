// Sound awareness (الوعي الصوتي), draft 1.
// PARTS: [id, title, age, mode('tap' child taps a picture | 'say' therapist taps + / −), how to say it]
// ITEMS: [n, part, prompt (therapist says), right answer, cards: first = target picture key; for 'tap' the others are the choices]
const P={zait:'voc:5/22',heart:'voc:38/10',book:'voc:10/6',umbrella:'voc:11/38',balloon:'voc:11/2',tooth:'sen:03 object/117',pillow:'voc:24/26',watch:'voc:11/41',tree:'voc:27/26',chair:'voc:11/11',cow:'voc:21/6',carrot:'sen:03 object/27',mouse:'sen:01 subject/77',duck:'voc:15/5',car:'voc:10/9',tv:'voc:24/42',butterfly:'voc:18/5',bear:'voc:20/2',sun:'sen:03 object/111',house:'voc:24/18',banana:'voc:6/3',fish:'voc:15/6',elephant:'voc:20/3',dog:'voc:15/4',door:'voc:11/13',cat:'voc:15/2',apple:'voc:6/1',giraffe:'voc:20/7',tomato:'voc:7/27',horse:'voc:21/13',rooster:'voc:16/5',eye:'voc:3/14',moon:'voc:38/9'};
const PARTS=[
['A','دمج المقاطع','4:6','tap','قول المقاطع بفاصل ثانية: «مو … زة». الطفل بيكبس عالصورة.'],
['B','عدّ المقاطع','4:6','say','قول الكلمة، والطفل بيسقّف لكل مقطع. صح إذا العدد صح.'],
['C','نفس أول صوت','5:0','tap','«شو بيبلّش متل … ؟» قول أسماء الصور الثلاث مرة وحدة.'],
['D','نفس الآخر (القافية)','5:6','tap','«شو بيخلص متل … ؟» قول أسماء الصور الثلاث مرة وحدة.'],
['E','حذف مقطع','6:0','say','«قول … بلا …». صح إذا قال الباقي.'],
['F','آخر صوت وأول صوت','6:0','say','«شو آخر صوت بـ …؟» / «شو أول صوت بـ …؟». الصوت (مْ) أو اسم الحرف (ميم) الاثنين صح.'],
['G','دمج الأصوات','6:0','tap','قول الأصوات بفاصل ثانية: «ب … ي … ت». الطفل بيكبس عالصورة.'],
['H','حذف صوت','7:0','say','«قول … بلا الصوت …». صح إذا قال الباقي.'],
['I','تقطيع لأصوات','7:0','say','«قلّي كل صوت لحالو بـ …». صح إذا فصل كل الحروف بالترتيب (الحركة مع حرفها مقبولة: دُ ـ ب).'],
];
const ITEMS=[
// A: syllable blending (tap)
['A0','A','مو … زة','موزة',['banana','apple','tomato']],
['A1','A','بط … طة','بطة',['duck','rooster','fish']],
['A2','A','سي … يا … رة','سيارة',['car','door','chair']],
['A3','A','تف … فا … حة','تفاحة',['apple','banana','tomato']],
['A4','A','ز … را … فة','زرافة',['giraffe','elephant','horse']],
['A5','A','تِ … لِ … فِز … يون','تلفزيون',['tv','watch','chair']],
// B: clap the syllables (say)
['B0','B','باب','1',['door']],
['B1','B','شمس','1',['sun']],
['B2','B','موزة','2 (مو-زة)',['banana']],
['B3','B','سمكة','3 (سـ-مـ-كة)',['fish']],
['B4','B','فراشة','3 (فـ-را-شة)',['butterfly']],
['B5','B','تلفزيون','4 (تـ-لـ-فز-يون)',['tv']],
// C: same first sound (tap)
['C0','C','شو بيبلّش متل «شمس»؟','شجرة',['tree','banana','door']],
['C1','C','شو بيبلّش متل «موزة»؟','مخدة',['pillow','dog','fish']],
['C2','C','شو بيبلّش متل «باب»؟','بطة',['duck','elephant','sun']],
['C3','C','شو بيبلّش متل «سمكة»؟','ساعة',['watch','book','banana']],
['C4','C','شو بيبلّش متل «فيل»؟','فراشة',['butterfly','bear','house']],
['C5','C','شو بيبلّش متل «كلب»؟','كرسي',['chair','sun','duck']],
// D: same ending / rhyme (tap)
['D0','D','شو بيخلص متل «قطة»؟','بطة',['duck','dog','fish']],
['D1','D','شو بيخلص متل «باب»؟','كتاب',['book','chair','watch']],
['D2','D','شو بيخلص متل «كلب»؟','قلب',['heart','elephant','banana']],
['D3','D','شو بيخلص متل «فارة»؟','سيارة',['car','duck','banana']],
['D4','D','شو بيخلص متل «بيت»؟','زيت',['zait','door','sun']],
['D5','D','شو بيخلص متل «جزرة»؟','بقرة',['cow','apple','banana']],
// E: drop a syllable (say)
['E0','E','قول «شمسية» بلا «ية»','شمس',['umbrella']],
['E1','E','قول «بالون» بلا «با»','لون',['balloon']],
['E2','E','قول «بندورة» بلا «بن»','دورة',['tomato']],
['E3','E','قول «موزة» بلا «زة»','مو',['banana']],
['E4','E','قول «سمكة» بلا «سـ»','مكة',['fish']],
['E5','E','قول «تلفزيون» بلا «يون»','تلفز',['tv']],
// F: last sound, then first sound (say). Last sounds come first: easier (Saiegh-Haddad 2007).
['F0','F','شو آخر صوت بـ «باب»؟','بْ',['door']],
['F1','F','شو آخر صوت بـ «كلب»؟','بْ',['dog']],
['F2','F','شو آخر صوت بـ «بيت»؟','تْ',['house']],
['F3','F','شو آخر صوت بـ «شمس»؟','سْ',['sun']],
['F4','F','شو أول صوت بـ «موزة»؟','مْ',['banana']],
['F5','F','شو أول صوت بـ «سمكة»؟','سْ',['fish']],
['F6','F','شو أول صوت بـ «فيل»؟','فْ',['elephant']],
// G: phoneme blending (tap). The other pictures share a sound with the target, so guessing from one sound does not work.
['G0','G','د … ب','دب',['bear','elephant','duck']],
['G1','G','ب … ي … ت','بيت',['house','door','zait']],
['G2','G','ف … ي … ل','فيل',['elephant','mouse','bear']],
['G3','G','ش … م … س','شمس',['sun','tree','moon']],
['G4','G','ك … ل … ب','كلب',['dog','chair','heart']],
['G5','G','س … ن','سن',['tooth','fish','eye']],
// H: drop a sound (say)
['H0','H','قول «كلب» بلا «بْ»','كَل',['dog']],
['H1','H','قول «بيت» بلا «تْ»','بي',['house']],
['H2','H','قول «شمس» بلا «شْ»','أمس',['sun']],
['H3','H','قول «موزة» بلا «مْ»','أوزة',['banana']],
['H4','H','قول «فيل» بلا «فْ»','إيل',['elephant']],
['H5','H','قول «باب» بلا أول «بْ»','آب',['door']],
// I: say every sound (say)
['I0','I','دب','د ـ ب',['bear']],
['I1','I','سن','س ـ ن',['tooth']],
['I2','I','بيت','ب ـ ي ـ ت',['house']],
['I3','I','فيل','ف ـ ي ـ ل',['elephant']],
['I4','I','شمس','ش ـ م ـ س',['sun']],
['I5','I','كلب','ك ـ ل ـ ب',['dog']],
];
if(typeof module!=='undefined')module.exports={P,PARTS,ITEMS};
