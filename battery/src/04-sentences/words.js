// Phrases to check: [text to find in prompts, meaning, options (first = what the draft uses), note]
const WORDS=[
['فرجيني','show me',['فرجيني','ورجيني','دلّني على'],''],
['جوّا','inside',['جوّا','بقلب','جوّات'],''],
['جنب','next to',['جنب','حدّ','بجنب'],''],
['ورا','behind',['ورا','خلف'],''],
['الشجرة','on / up the tree',['فوق الشجرة','عالشجرة','على الشجرة'],'Both are accepted as answers; this is only about how you ask.'],
['حجار','stones (a thing nobody wants to eat)',['حجار','حصى','بحص'],''],
['ما معو','does not have',['ما معو','ما عندو','مش معو'],''],
['هلّق','now',['هلّق','هلأ','هلّأ'],''],
['الشرطي مسكو','whom did the policeman catch?',['مين اللي الشرطي مسكو؟','الشرطي مين مسك؟'],'Not «مين مسك الشرطي؟»: it can also mean «who caught the policeman?».'],
['الدبدوب','teddy',['الدبدوب','الدب','الدبّوب'],''],
['بيتو','where his house is',['وين بيتو','وين ساكن'],''],
['إيمتى','when',['إيمتى','أيمتى','إمتى'],''],
['مسكتو القطط','the bird, the cats caught it',['العصفور، مسكتو القطط','العصفور، مسكوه القطط','العصفور، القطط مسكوه'],'All three keep the bird first and the pronoun on the verb.'],
['انمسك','got caught',['انمسك','انمسكت'],''],
['منفرشي','we brush our teeth',['منفرشي سناننا','منفرّش سناننا','منغسّل سناننا'],''],
['شتّت','it rained',['شتّت الدنيا','نزل المطر','عم تشتّي'],''],
['تلحقو','chasing it',['عم تلحقو','عم تركض وراه'],''],
['جناحات','wings',['جناحات','جوانح'],''],
['بس','but',['بس','لكن'],'لكن sounds like فصحى.'],
['لأنو','because',['لأنو','لإنو','عشان'],'عشان is more Palestinian or Jordanian.'],
];
if(typeof module!=='undefined')module.exports={WORDS};
