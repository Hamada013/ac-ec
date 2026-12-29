// Sentences subtest (التراكيب), draft 1. Card: [key, count, isTarget, label, size]. size 'scene' = the picture the question is about (not tapped).
const A='sen:advanced/';
const P={'bear+sadFace':'new:sadteddy',
wTop:'new:wTop',wUnder:'new:wUnder',wIn:'new:wIn',wSide:'new:wSide',wBehind:'new:wBehind',wBetween:'new:wBetween',
girlOn:'voc:33/81',girlUnder:'new:girlunder',
sc_treeTop:'new:treetop',sc_treeUnder:'new:treeunder',
sc_police:'new:policecatch',sc_dogsCat:'new:dogscat',sc_catsBird:'new:catsbird',sc_ghosts:'new:ghosts',
sc_boyEat:'new:eatapple',sc_girlEat:A+'6/1/2',sc_ateApple:'new:ateapple',sc_wantsApple:'new:wantapple',
sc_eatDrink:'new:eatdrink',sc_cookSweep:'new:cooksweep',sc_catMouse:'new:scCatMouse',sc_jacket:'new:coldjacket',cake:'new:cake',bed:'new:bed',school:'new:school',sadFace:'voc:4/23',q_what:'sen:12 questions/1',q_where:'sen:12 questions/4',q_when:'sen:12 questions/5',l_and:'sen:08 linking/3',l_because:'sen:08 linking/4',l_but:'sen:08 linking/5',bear:'new:teddy',ball:'new:ball',
police:'new:police',thief:'new:thief',cat:'new:cat',dog:'new:dog',bird:'new:bird',
boy:'new:boy',girl:'new:girl',
eat:'new:eat',drink:'new:drink',sleep:'new:sleep',happyBoy:'new:happyboy',happyGirl:'new:happygirl',sadBoy:'new:sadboy',
apple:'new:apple',banana:'new:banana',bread:'new:bread',tree:'new:tree',house:'new:house',car:'new:car',
glass:'new:glass',fullGlass:'new:water',
};
const sc=k=>[k,1,0,'المشهد','scene'];
const help=k=>[k,1,0,'مساعدة من جملة','help'];
const ITEMS=[
// A. Place words: the worm and the apple (only the place changes)
['S1','A','2:6','C','«وين الدودة جوّا التفاحة؟»','جوّا',[['wIn',1,1],['wTop',1],['wUnder',1]]],
['S2','A','2:6','C','«وين الدودة فوق التفاحة؟»','فوق / على',[['wSide',1],['wTop',1,1],['wUnder',1]]],
['S3','A','3:0','C','«وين الدودة تحت التفاحة؟»','تحت',[['wTop',1],['wIn',1],['wUnder',1,1]]],
['S4','A','3:6','C','«وين الدودة جنب التفاحة؟»','جنب',[['wSide',1,1],['wBehind',1],['wIn',1]]],
['S5','A','4:0','C','«وين الدودة ورا التفاحة؟»','ورا',[['wSide',1],['wIn',1],['wBehind',1,1]]],
['S6','A','3:0','P','«وين الدودة؟»','فوق التفاحة / على التفاحة',[['wTop',1,1]]],
['S7','A','3:6','P','«وين البنت؟»','تحت الطاولة',[['girlUnder',1,1]]],
['S8','A','4:0','P','«وين الولد؟»','فوق الشجرة / عالشجرة',[sc('sc_treeTop')]],
['S9','A','4:6','P','«وين الدودة؟»','جنب التفاحة',[['wSide',1,1]]],
['S10','A','5:0','P','«وين الدودة؟»','بين التفاحتين',[['wBetween',1,1]]],
// B. Negation
['S11','B','2:6','P','«بدّك تاكل حجار؟» (بلا صورة)','لأ، ما بدّي',[]],
['S12','B','3:0','C','«مين ما معو طابة؟»','الولد بلا طابة',[['boy+ball',1],['boy',1,1],['girl+ball',1]]],
['S13','B','3:6','C','«مين مش مبسوط؟»','الولد الزعلان',[['happyBoy',1],['happyGirl',1],['sadBoy',1,1]]],
['S14','B','3:0','P','«الولد عم ينام؟»','لأ، ما عم ينام / مش عم ينام',[['eat',1,1]]],
['S15','B','3:6','P','«هاي قطة؟»','لأ، مش قطة',[['dog',1,1]]],
['S16','B','4:0','P','«في مي بالكاسة؟»','لأ، ما في (مي)',[['glass',1,1]]],
['S17','B','4:6','P','«الولد شرب المي؟»','لأ، ما شرب',[['boy+fullGlass',1,1]]],
['S18','B','5:0','C','«وين الولد اللي ما شرب؟»','الكاسة مليانة',[['boy+glass',1],['boy+fullGlass',1,1],['girl+glass',1]]],
['S19','B','5:0','P','«الولد رح يلعب هلّق؟»','لأ، مش رح يلعب',[['sleep',1,1]]],
// C. Questions: understanding (look at the scene, tap the answer)
['S20','C','2:6','C','«مين عم ياكل؟»','الولد',[sc('sc_boyEat'),['boy',1,1],['girl',1],['dog',1]]],
['S21','C','2:6','C','«شو عم ياكل الولد؟»','تفاحة',[sc('sc_boyEat'),['banana',1],['apple',1,1],['bread',1]]],
['S22','C','3:0','C','«وين الولد؟»','عالشجرة',[sc('sc_treeTop'),['house',1],['car',1],['tree',1,1]]],
['S23','C','3:6','C','«مين مسك الحرامي؟»','الشرطي',[sc('sc_police'),['police',1,1],['thief',1],['boy',1]]],
['S24','C','4:6','C','«مين اللي الشرطي مسكو؟»','الحرامي',[sc('sc_police'),['police',1],['boy',1],['thief',1,1]]],
// C. Questions: asking (the child asks the teddy)
['S25','C','3:0','P','«اسأل الدبدوب شو اسمو»','شو اسمك؟',[['bear',1],help('q_what')]],
['S26','C','3:6','P','«اسأل الدبدوب وين بيتو»','وين بيتك؟',[['bear+house',1],help('q_where')]],
['S27','C','4:0','P','«اسأل الدبدوب إذا بيحب الموز»','بتحب الموز؟',[['bear+banana',1]]],
['S28','C','4:0','P','«اسأل الدبدوب قدّيش عمرو»','قدّيش عمرك؟',[['bear+cake',1]]],
['S29','C','5:0','P','«اسأل الدبدوب ليش زعلان»','ليش زعلان؟',[['bear+sadFace',1]]],
['S30','C','5:6','P','«اسأل الدبدوب إيمتى بينام»','إيمتى بتنام؟',[['bear+bed',1],help('q_when')]],
['S31','C','6:0','P','«اسأل الدبدوب كيف بيروح عالمدرسة»','كيف بتروح عالمدرسة؟',[['bear+school',1]]],
// D. Who did what: object pronouns
['S32','D','3:6','P','«وين راحت التفاحة؟ الولد …؟»','أكلها',[sc('sc_ateApple')]],
['S33','D','4:0','P','«شو عمل الشرطي بالحرامي؟»','مسكو',[sc('sc_police')]],
['S34','D','4:6','P','«شو عملو الكلاب بالقطة؟»','مسكوها',[sc('sc_dogsCat')]],
['S35','D','5:0','P','«شو عملو الأشباح بالولد؟»','فعل + ـو (شافوه، خوّفوه…)',[sc('sc_ghosts')]],
['S36','D','5:6','C','«العصفور، مسكتو القطط. مين اللي مسك؟»','القطط',[sc('sc_catsBird'),['bird',1],['cat',1,1],['dog',1]]],
['S37','D','6:0','C','«القطة، الكلاب مسكوها. مين انمسك؟»','القطة',[sc('sc_dogsCat'),['dog',1],['bird',1],['cat',1,1]]],
// E. Joining sentences
['S38','E','4:0','P','«شو عم يعملو الولاد؟»','عم ياكلو ويشربو (و)',[sc('sc_eatDrink'),help('l_and')]],
['S39','E','4:0','P','«شو بدّو الولد؟»','بدّو ياكل (التفاحة)',[sc('sc_wantsApple')]],
['S40','E','4:6','P','«ليش منلبس جاكيت؟»','لأنو برد / لأنو بردانين',[sc('sc_jacket'),help('l_because')]],
['S41','E','5:0','P','«شو عم يعملو ماما وبابا؟»','ماما عم تطبخ وبابا عم يكنس',[sc('sc_cookSweep'),help('l_and')]],
['S42','E','5:0','P','«إيمتى منفرشي سناننا؟» (بلا صورة)','لمّا / قبل ما / بعد ما + جملة',[]],
['S43','E','5:6','P','«احكيلي عن الصورتين بجملة وحدة»','الفيل كبير بس الفار صغير (جملتين مع بس)',[['elephant',1],['mouse',1],help('l_but')]],
['S44','E','6:0','P','«كمّل: إذا شتّت الدنيا، …؟» (بلا صورة)','جملة جواب (منفتح الشمسية / منتبلل…)',[]],
// F. Longer sentences: اللي, joining two sentences into one
['S45','F','5:0','P','(بطاقتين) «أنا بدي الولد اللي تحت الشجرة. وإنت بدك الولد …؟»','اللي فوق الشجرة',[sc('sc_treeUnder'),sc('sc_treeTop')]],
['S46','F','6:0','C','«وين الحيوان اللي عم يلحق الفارة؟»','القطة',[sc('sc_catMouse'),['mouse',1],['cat',1,1],['dog',1]]],
['S47','F','7:0','C','«وين الحيوان اللي القطة عم تلحقو؟»','الفارة',[sc('sc_catMouse'),['cat',1],['dog',1],['mouse',1,1]]],
['S48','F','7:0','P','(بطاقتين) «أنا بدي القطط اللي مسكو العصفور. وإنت بدك القطة …؟»','اللي مسكوها الكلاب',[sc('sc_catsBird'),sc('sc_dogsCat')]],
['S49','F','8:0','P','«كمّل: لو عندي جناحات، …؟» (بلا صورة)','كنت طرت / كنت بطير',[]],
['S50','F','9:0','P','«قول الجملتين بجملة وحدة: الولد عم يركض. الولد لابس أحمر.»','الولد اللي لابس أحمر عم يركض',[]],
['S51','F','10:0','P','«بجملة وحدة: البنت أكلت. البنت كانت جوعانة.»','أكلت لأنها كانت جوعانة / لمّا جاعت أكلت',[]],
['S52','F','11:0','P','«بجملة وحدة: بحب الكلب. الكلب جاب الطابة.»','بحب الكلب اللي جاب الطابة',[]],
['S53','F','12:0','P','«بجملة وحدة: الكلب لحق القطة. القطة كانت عم تاكل.»','لحق القطة اللي كانت عم تاكل / لمّا كانت عم تاكل لحقها',[]],
];
// keys used inside joined cards
Object.assign(P,{elephant:'new:elephant',mouse:'new:mouse'});
if(typeof module!=='undefined')module.exports={P,ITEMS};
