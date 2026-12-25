/* Beyond maths: school subjects of 3rd Secondary, religion, IQ, stories and "Did you know?".
   Every section is one level of five questions: [difficulty 1-4, question, right answer, three wrong answers, why].
   how: the scene and rules of the level (subject, iq, story, guess). In "guess" a wrong guess costs no lives. */
BANK['School Subjects'] = [
{ n: 'Arabic', sec: [
  { t: 'الإعراب', d: 'النعت، الحال، المفعول لأجله، المفعول معه، الاستثناء المفرغ', q: [
    [1, '«يحترم الطالبُ المجتهدُ معلمَه». ما إعراب «المجتهدُ»؟', 'نعت مرفوع', 'فاعل مرفوع', 'خبر مرفوع', 'بدل مرفوع', 'وصفت الفاعل «الطالب» فتبعته في الرفع.'],
    [2, '«عاد الجنودُ منتصرينَ». ما إعراب «منتصرين»؟', 'حال منصوبة بالياء', 'نعت منصوب بالياء', 'مفعول به منصوب بالياء', 'خبر منصوب بالياء', 'تبيّن هيئة الجنود وقت العودة، وصاحب الحال معرفة.'],
    [2, '«وقف الجميعُ احترامًا للمعلم». ما إعراب «احترامًا»؟', 'مفعول لأجله', 'مفعول مطلق', 'حال', 'تمييز', 'مصدر قلبي يبيّن سبب الوقوف: لماذا وقفوا؟ احترامًا.'],
    [3, '«سرتُ والنيلَ». ما إعراب «النيلَ»؟', 'مفعول معه منصوب', 'اسم معطوف منصوب', 'مفعول به منصوب', 'ظرف مكان منصوب', 'الواو بمعنى «مع»، فالنيل لا يشاركني السير.'],
    [4, '«ما حضر إلا طالبٌ». ما إعراب «طالبٌ»؟', 'فاعل مرفوع', 'مستثنى مرفوع', 'بدل مرفوع', 'مبتدأ مؤخر مرفوع', 'الاستثناء مفرّغ لأن المستثنى منه محذوف، فيُعرب ما بعد «إلا» حسب موقعه.'] ] },
  { t: 'النواسخ', d: 'كان وأخواتها، إن وأخواتها، كاد وأخواتها، لا النافية للجنس، ما الكافة', q: [
    [1, 'أكمل: «إنَّ ........ مخلصون في عملهم».', 'المصريينَ', 'المصريونَ', 'المصريانِ', 'مصريونَ', 'اسم «إنّ» منصوب، وعلامة نصبه الياء لأنه جمع مذكر سالم.'],
    [2, 'أكمل: «كان في الفصل ........».', 'طالبانِ', 'طالبَينِ', 'الطالبَينِ', 'طالبًا', 'اسم «كان» مؤخر، وهو مرفوع بالألف لأنه مثنى.'],
    [2, '«كاد المطرُ ينهمر». أين خبر «كاد»؟', 'الجملة الفعلية «ينهمر»', 'كلمة «المطر»', 'ضمير مستتر', 'محذوف', 'خبر أفعال المقاربة جملة فعلية فعلها مضارع.'],
    [3, 'في أي جملة جاءت «لا» نافية للجنس عاملة عمل «إنّ»؟', 'لا طالبَ علمٍ مذمومٌ', 'لا في الفصل طالبٌ ولا معلمٌ', 'لا تهملْ واجبك', 'حضر عليٌّ لا محمدٌ', 'اسمها نكرة متصلة بها. في الثانية فُصل بينهما فأُلغي عملها، والثالثة ناهية، والرابعة عاطفة.'],
    [4, '«إنما العلمُ نورٌ». ما إعراب «العلمُ»؟', 'مبتدأ مرفوع', 'اسم إنّ مرفوع', 'خبر إنّ مرفوع', 'فاعل مرفوع', '«ما» الزائدة كفّت «إنّ» عن العمل، فعاد ما بعدها مبتدأ وخبرًا.'] ] },
  { t: 'الأساليب والعدد', d: 'النداء، العدد، المدح والذم، الاختصاص، اقتران جواب الشرط بالفاء', q: [
    [1, '«يا طالبَ العلمِ، اجتهد». ما نوع المنادى؟', 'مضاف', 'نكرة مقصودة', 'علم مفرد', 'نكرة غير مقصودة', '«طالب» مضاف و«العلم» مضاف إليه، لذلك نُصب.'],
    [2, 'قرأتُ (13) كتابًا. كيف نكتب العدد؟', 'ثلاثةَ عشرَ', 'ثلاثَ عشرةَ', 'ثلاثةَ عشرةَ', 'ثلاثَ عشرَ', 'الجزء الأول يخالف المعدود المذكر، و«عشر» توافقه.'],
    [2, '«نِعمَ الخلقُ الصدقُ». أين المخصوص بالمدح؟', 'الصدقُ', 'الخلقُ', 'نِعمَ', 'محذوف', '«الخلق» فاعل نِعم، و«الصدق» هو ما خُصّ بالمدح.'],
    [3, '«نحن - المصريين - نحبُّ وطننا». لماذا نُصبت «المصريين»؟', 'منصوبة على الاختصاص', 'خبر منصوب', 'حال منصوبة', 'منادى منصوب', 'مفعول به لفعل محذوف تقديره «أخصّ»، والخبر جملة «نحب».'],
    [4, '«إنْ تجتهدْ فلن تندمَ». لماذا اقترن جواب الشرط بالفاء؟', 'لأنه مسبوق بـ«لن»', 'لأنه جملة اسمية', 'لأنه فعل طلبي', 'لأنه فعل جامد', 'تجب الفاء إذا بدأ الجواب بـ«لن» لأنه لا يصلح أن يكون شرطًا.'] ] },
  { t: 'الصرف والمشتقات', d: 'اسم الفاعل، اسم المفعول، اسم الآلة، اسم المكان', q: [
    [1, 'ما اسم الفاعل من الفعل «استخرجَ»؟', 'مُستخرِج', 'مُستخرَج', 'خارِج', 'استخراج', 'من غير الثلاثي: ميم مضمومة وكسر ما قبل الآخر.'],
    [1, 'ما نوع المشتق «مِنشار»؟', 'اسم آلة', 'اسم مكان', 'صيغة مبالغة', 'اسم مفعول', 'على وزن «مِفعال» ويدل على أداة العمل.'],
    [2, 'ما اسم المفعول من الفعل «قالَ»؟', 'مَقُول', 'قائل', 'مِقوال', 'مُقال', 'الفعل أجوف واوي، وأصله «مقوول» فحُذفت إحدى الواوين.'],
    [3, '«الكتابُ مُختارٌ بعناية». ما نوع المشتق «مُختار» هنا؟', 'اسم مفعول', 'اسم فاعل', 'اسم زمان', 'اسم آلة', 'الكتاب وقع عليه الاختيار. الصيغة واحدة والسياق هو الذي يحدد.'],
    [4, 'ما اسم المكان من الفعل «وقفَ»؟', 'مَوقِف', 'مَوقَف', 'مُوقِف', 'مُوقَف', 'الفعل مثال واوي صحيح الآخر، فاسم المكان على وزن «مَفعِل» بكسر العين.'] ] },
  { t: 'البلاغة: علم البيان', d: 'التشبيه، الاستعارة المكنية والتصريحية، الكناية، المجاز المرسل', q: [
    [1, '«العلمُ نورٌ». ما نوع الصورة؟', 'تشبيه بليغ', 'استعارة مكنية', 'كناية عن صفة', 'مجاز مرسل', 'ذُكر الطرفان وحُذفت الأداة ووجه الشبه.'],
    [2, '«ابتسم الصباحُ للعاملين». ما نوع الصورة؟', 'استعارة مكنية', 'استعارة تصريحية', 'تشبيه مجمل', 'كناية عن موصوف', 'شُبّه الصباح بإنسان، وحُذف المشبه به ودلّ عليه «ابتسم».'],
    [2, '«هذا الموظف نظيفُ اليد». ما الصورة البيانية؟', 'كناية عن صفة الأمانة', 'كناية عن موصوف', 'استعارة تصريحية', 'تشبيه بليغ', 'المعنى القريب ممكن، لكن المقصود لازمه: الأمانة.'],
    [3, '«شربتُ ماءَ النيل». ما علاقة المجاز المرسل؟', 'الكلية', 'الجزئية', 'السببية', 'المحلية', 'ذُكر الكل (ماء النيل) والمراد جزء منه.'],
    [4, '«فأمطرتْ لؤلؤًا من نرجسٍ» في وصف امرأة تبكي. ما الصورة في «لؤلؤًا»؟', 'استعارة تصريحية', 'استعارة مكنية', 'تشبيه بليغ', 'كناية عن صفة', 'شُبّهت الدموع باللؤلؤ، وحُذف المشبه وصُرّح بالمشبه به.'] ] },
  { t: 'البلاغة: البديع والمعاني', d: 'الطباق، الجناس، أغراض الاستفهام، القصر، التمني', q: [
    [1, '«الصديق معك في السرّاء والضرّاء». ما المحسّن البديعي؟', 'طباق', 'جناس', 'سجع', 'تورية', 'كلمتان متضادتان في المعنى.'],
    [2, '«صليتُ المغربَ في بلاد المغرب». ما المحسّن البديعي؟', 'جناس تام', 'جناس ناقص', 'طباق', 'مقابلة', 'اتفق اللفظان تمامًا واختلف المعنى: الصلاة والبلد.'],
    [2, '﴿هَلْ جَزَاءُ الْإِحْسَانِ إِلَّا الْإِحْسَانُ﴾. ما غرض الاستفهام؟', 'النفي', 'التمني', 'الاستبطاء', 'التهديد', '«هل» هنا بمعنى «ما»: ما جزاء الإحسان إلا الإحسان.'],
    [3, '﴿إِيَّاكَ نَعْبُدُ﴾. ما وسيلة القصر؟', 'تقديم ما حقه التأخير', 'النفي والاستثناء', 'إنما', 'العطف بـ«لا»', 'تقدّم المفعول به على فعله، فأفاد التخصيص.'],
    [4, '«ألا ليتَ الشبابَ يعودُ يومًا». ما نوع الأسلوب وغرضه؟', 'إنشائي، تمنٍّ للتحسر', 'خبري لإظهار الفخر', 'إنشائي، نداء للتعجب', 'خبري للتقرير', '«ليت» لتمني ما لا يُدرك، والشاعر يتحسر على شبابه.'] ] },
  { t: 'الأدب: المدارس الأدبية', d: 'الإحياء والبعث، الاتجاه الوجداني، الديوان، أبولو', q: [
    [1, 'من رائد مدرسة الإحياء والبعث في الشعر؟', 'محمود سامي البارودي', 'خليل مطران', 'إبراهيم ناجي', 'عباس العقاد', 'أعاد للشعر قوته بمحاكاة فحول الشعراء القدامى.'],
    [1, 'من الشاعر الملقب بأمير الشعراء؟', 'أحمد شوقي', 'حافظ إبراهيم', 'علي محمود طه', 'محمود سامي البارودي', 'بويع بإمارة الشعر سنة 1927.'],
    [2, 'من أعلام مدرسة الديوان؟', 'العقاد والمازني وشكري', 'شوقي وحافظ والجارم', 'ناجي والشابي وأبو شادي', 'جبران ونعيمة وأبو ماضي', 'سُميت باسم كتاب «الديوان» للعقاد والمازني.'],
    [3, 'قصيدة «المساء» من بدايات الاتجاه الوجداني. من صاحبها؟', 'خليل مطران', 'أحمد شوقي', 'إيليا أبو ماضي', 'عبد الرحمن شكري', 'كتبها في الإسكندرية وهو مريض، ومزج فيها الطبيعة بمشاعره.'],
    [4, 'من أسس جماعة أبولو سنة 1932؟', 'أحمد زكي أبو شادي', 'إبراهيم ناجي', 'أحمد شوقي', 'علي محمود طه', 'هو المؤسس، واختير شوقي رئيسًا لها ثم مطران بعده.'] ] } ] },
{ n: 'History of Egypt', sec: [
  { t: 'الحملة الفرنسية (1798 - 1801)', d: 'أسباب الحملة ومعاركها وقادتها ونتائجها', q: [
    [1, 'من قاد الحملة الفرنسية عند وصولها إلى مصر سنة 1798؟', 'نابليون بونابرت', 'كليبر', 'مينو', 'ديليسبس', 'ثم خلفه كليبر، وبعده مينو.'],
    [2, 'في أي معركة هُزم مراد بك قرب إمبابة في يوليو 1798؟', 'معركة الأهرام', 'معركة عين شمس', 'معركة أبي قير البحرية', 'معركة التل الكبير', 'فتحت الطريق أمام الفرنسيين لدخول القاهرة.'],
    [2, 'ما أهم نتيجة لمعركة أبي قير البحرية في أغسطس 1798؟', 'تحطم الأسطول الفرنسي وعزل الحملة', 'جلاء الفرنسيين فورًا', 'سقوط القاهرة في يد الإنجليز', 'مقتل كليبر', 'دمره الأسطول الإنجليزي بقيادة نلسون، فانقطع الجيش عن فرنسا.'],
    [3, 'من قتل القائد الفرنسي كليبر سنة 1800؟', 'سليمان الحلبي', 'محمد كُريِّم', 'عمر مكرم', 'مراد بك', 'كان طالبًا بالأزهر. أما محمد كُريِّم فأعدمه الفرنسيون سنة 1798.'],
    [4, 'لماذا كان حجر رشيد مفتاحًا لقراءة الهيروغليفية؟', 'لأن النص نفسه كُتب عليه باليونانية أيضًا', 'لأنه أقدم حجر في مصر', 'لأن الفرنسيين ترجموه فور العثور عليه', 'لأنه كُتب بالقبطية والعربية', 'قارن شامبليون بين النصوص، وأعلن اكتشافه سنة 1822.'] ] },
  { t: 'محمد علي وبناء الدولة', d: 'توليه الحكم، التخلص من المماليك، الاحتكار، تسوية 1840', q: [
    [1, 'في أي سنة تولى محمد علي حكم مصر؟', '1805', '1801', '1811', '1840', 'اختاره المصريون واليًا في مايو 1805.'],
    [2, 'من الزعيم الشعبي الذي قاد تولية محمد علي؟', 'عمر مكرم', 'أحمد عرابي', 'مصطفى كامل', 'محمد كُريِّم', 'نقيب الأشراف، ثم أبعده محمد علي إلى دمياط سنة 1809.'],
    [2, 'ممّن تخلص محمد علي في مذبحة القلعة سنة 1811؟', 'المماليك', 'الإنجليز', 'مشايخ الأزهر', 'الجنود الألبان', 'كانوا ينازعونه الحكم.'],
    [3, 'ما معنى نظام «الاحتكار» في عهد محمد علي؟', 'الدولة وحدها تشتري الإنتاج وتبيعه', 'الفلاح يبيع محصوله لمن يشاء', 'الأجانب يملكون المصانع', 'إلغاء الضرائب على التجار', 'سيطرت الدولة على الزراعة والصناعة والتجارة لتمويل مشروعاتها.'],
    [4, 'ما أهم ما كسبه محمد علي من تسوية 1840 - 1841؟', 'حكم مصر وراثيًا في أسرته', 'الاحتفاظ بالشام كلها', 'الاستقلال التام عن الدولة العثمانية', 'جيش بلا حد أقصى', 'في المقابل خرج من الشام، وحُدد جيشه بثمانية عشر ألفًا.'] ] },
  { t: 'من سعيد إلى إسماعيل', d: 'قناة السويس، الحياة النيابية، الديون والتدخل الأجنبي', q: [
    [1, 'من الوالي الذي منح ديليسبس امتياز حفر قناة السويس سنة 1854؟', 'محمد سعيد', 'إسماعيل', 'عباس الأول', 'توفيق', 'ولهذا سُميت مدينة بورسعيد باسمه.'],
    [2, 'في عهد من افتُتحت قناة السويس للملاحة سنة 1869؟', 'الخديوي إسماعيل', 'محمد سعيد', 'الخديوي توفيق', 'عباس حلمي الثاني', 'بدأ الحفر سنة 1859 في عهد سعيد، وانتهى في عهد إسماعيل.'],
    [2, 'ما المجلس النيابي الذي أنشأه إسماعيل سنة 1866؟', 'مجلس شورى النواب', 'الجمعية التشريعية', 'مجلس الشيوخ', 'المجلس العالي', 'كان رأيه استشاريًا في البداية.'],
    [3, 'من اشترى أسهم مصر في قناة السويس سنة 1875؟', 'بريطانيا', 'فرنسا', 'النمسا', 'الدولة العثمانية', 'باعها إسماعيل بسبب أزمة الديون، فزاد نفوذ بريطانيا.'],
    [4, 'أُنشئ صندوق الدين سنة 1876. ما خطورته؟', 'أعطى الدائنين الأوروبيين رقابة على إيرادات مصر', 'أوقف الملاحة في القناة', 'ألغى الجيش المصري', 'منح مصر قروضًا بلا فائدة', 'كان خطوة نحو المراقبة الثنائية ثم الاحتلال.'] ] },
  { t: 'الثورة العرابية والاحتلال', d: 'عرابي، التل الكبير، دنشواي، مصطفى كامل، الحماية', q: [
    [1, 'أمام من وقف عرابي في ميدان عابدين يوم 9 سبتمبر 1881؟', 'الخديوي توفيق', 'الخديوي إسماعيل', 'اللورد كرومر', 'السلطان العثماني', 'عرض مطالب الجيش والأمة: وزارة جديدة ومجلس نواب وزيادة الجيش.'],
    [2, 'ما المعركة التي انتهت بهزيمة عرابي في سبتمبر 1882؟', 'التل الكبير', 'كفر الدوار', 'أبو قير', 'عين جالوت', 'صمد في كفر الدوار، ثم جاء الهجوم من جهة القناة.'],
    [2, 'ما أهم أثر لحادثة دنشواي سنة 1906؟', 'فضح ظلم الاحتلال أمام العالم', 'جلاء الإنجليز عن مصر', 'عودة عرابي من المنفى', 'إلغاء امتياز القناة', 'استغلها مصطفى كامل في حملته، واستقال كرومر سنة 1907.'],
    [3, 'من أصدر جريدة «اللواء» وأسس الحزب الوطني سنة 1907؟', 'مصطفى كامل', 'سعد زغلول', 'أحمد لطفي السيد', 'محمد فريد', 'أما محمد فريد فتولى رئاسة الحزب بعد وفاته سنة 1908.'],
    [4, 'لماذا أعلنت بريطانيا الحماية على مصر في ديسمبر 1914؟', 'لأن الدولة العثمانية دخلت الحرب ضدها', 'لأن عرابي عاد إلى مصر', 'لأن فرنسا طلبت ذلك', 'لأن ثورة 1919 اندلعت', 'كانت مصر تتبع العثمانيين اسميًا، فأنهت بريطانيا هذه التبعية.'] ] },
  { t: 'ثورة 1919 وما بعدها', d: 'أسباب الثورة، تصريح 1922، الدستور، معاهدة 1936', q: [
    [1, 'ما السبب المباشر لاندلاع ثورة 1919؟', 'نفي سعد زغلول ورفاقه إلى مالطة', 'حادثة دنشواي', 'إعلان الدستور', 'تأميم القناة', 'اعتُقلوا في 8 مارس، وبدأت المظاهرات في اليوم التالي.'],
    [2, 'ماذا قرر تصريح 28 فبراير 1922؟', 'استقلال مصر مع أربعة تحفظات', 'جلاء الإنجليز فورًا', 'إعلان الجمهورية', 'ضم السودان إلى بريطانيا', 'التحفظات أبقت النفوذ البريطاني، فكان الاستقلال ناقصًا.'],
    [2, 'أي حزب فاز في أول انتخابات بعد دستور 1923؟', 'حزب الوفد', 'الحزب الوطني', 'حزب الأحرار الدستوريين', 'حزب الاتحاد', 'فشكّل سعد زغلول الوزارة في يناير 1924.'],
    [3, 'أين حصرت معاهدة 1936 القوات البريطانية وقت السلم؟', 'منطقة قناة السويس', 'القاهرة والإسكندرية', 'سيناء كلها', 'أسوان', 'على أن تنسحب من باقي المدن بالتدريج.'],
    [4, 'من أعلن إلغاء معاهدة 1936 في أكتوبر 1951؟', 'مصطفى النحاس', 'سعد زغلول', 'جمال عبد الناصر', 'إسماعيل صدقي', 'قال: من أجل مصر وقّعتها، ومن أجل مصر أطالبكم بإلغائها.'] ] },
  { t: 'ثورة يوليو وحرب أكتوبر', d: 'الجمهورية، التأميم، العدوان الثلاثي، الوحدة، العبور', q: [
    [1, 'من أول رئيس لجمهورية مصر؟', 'محمد نجيب', 'جمال عبد الناصر', 'أنور السادات', 'زكريا محيي الدين', 'أُعلنت الجمهورية في 18 يونيو 1953.'],
    [2, 'لماذا أمّم عبد الناصر شركة قناة السويس في 26 يوليو 1956؟', 'لتمويل السد العالي بعد سحب التمويل الغربي', 'لوقف الملاحة نهائيًا', 'لبيعها إلى الاتحاد السوفيتي', 'لأن الشركة طلبت ذلك', 'سحبت أمريكا ثم بريطانيا عرض التمويل قبلها بأيام.'],
    [2, 'ما الدول التي شاركت في العدوان الثلاثي سنة 1956؟', 'بريطانيا وفرنسا وإسرائيل', 'أمريكا وبريطانيا وإسرائيل', 'فرنسا وإيطاليا وإسرائيل', 'ألمانيا وبريطانيا وفرنسا', 'انسحبت تحت ضغط المقاومة والموقف الدولي.'],
    [3, 'مع أي دولة اتحدت مصر في «الجمهورية العربية المتحدة» سنة 1958؟', 'سوريا', 'العراق', 'ليبيا', 'اليمن', 'استمرت الوحدة حتى سبتمبر 1961.'],
    [4, 'كيف فتح المهندسون المصريون ثغرات في الساتر الترابي يوم 6 أكتوبر 1973؟', 'بمضخات المياه القوية', 'بالقنابل الثقيلة فقط', 'بالحفر اليدوي', 'بإذابته بالمواد الكيميائية', 'فكرة الضابط المهندس باقي زكي يوسف، واستُخدم فيها ماء القناة نفسه.'] ] } ] },
{ n: 'Religious history', sec: [
  { t: 'السيرة النبوية', d: 'الهجرة، الغزوات، صلح الحديبية', q: [
    [1, 'إلى أين هاجر النبي ﷺ من مكة سنة 622م؟', 'يثرب (المدينة المنورة)', 'الطائف', 'الحبشة', 'بيت المقدس', 'وبهذه الهجرة يبدأ التقويم الهجري.'],
    [2, 'إلى أين كانت الهجرة الأولى للمسلمين هربًا من أذى قريش؟', 'الحبشة', 'يثرب', 'اليمن', 'الشام', 'لأن فيها ملكًا لا يُظلم عنده أحد، وهو النجاشي.'],
    [2, 'في أي سنة هجرية كانت غزوة بدر؟', 'السنة الثانية', 'السنة الأولى', 'السنة الثالثة', 'السنة الخامسة', 'في رمضان، وبعدها أُحد في الثالثة والخندق في الخامسة.'],
    [3, 'من أشار بحفر الخندق حول المدينة؟', 'سلمان الفارسي', 'خالد بن الوليد', 'سعد بن معاذ', 'عمر بن الخطاب', 'كانت خطة يعرفها الفرس ولم يعرفها العرب.'],
    [4, 'على كم سنة هدنة اتُّفق في صلح الحديبية؟', 'عشر سنوات', 'سنة واحدة', 'خمس سنوات', 'عشرون سنة', 'سنة 6 هـ. نقضه حلفاء قريش، فكان فتح مكة سنة 8 هـ.'] ] },
  { t: 'الخلفاء الراشدون', d: 'أعمال أبي بكر وعمر وعثمان وعلي', q: [
    [1, 'من أول الخلفاء الراشدين؟', 'أبو بكر الصديق', 'عمر بن الخطاب', 'عثمان بن عفان', 'علي بن أبي طالب', 'بويع في سقيفة بني ساعدة سنة 11 هـ.'],
    [2, 'في خلافة من بدأ العمل بالتقويم الهجري؟', 'عمر بن الخطاب', 'أبو بكر الصديق', 'عثمان بن عفان', 'معاوية بن أبي سفيان', 'جُعلت سنة الهجرة بداية العد.'],
    [2, 'من أمر بنسخ المصحف وإرسال النسخ إلى الأمصار؟', 'عثمان بن عفان', 'أبو بكر الصديق', 'عمر بن الخطاب', 'علي بن أبي طالب', 'أبو بكر جمع القرآن في مصحف، وعثمان نسخه ووحّد الناس عليه.'],
    [3, 'من قاد المسلمين في معركة القادسية ضد الفرس؟', 'سعد بن أبي وقاص', 'خالد بن الوليد', 'عمرو بن العاص', 'أبو عبيدة بن الجراح', 'أما خالد فارتبط اسمه باليرموك ضد الروم.'],
    [4, 'من الخليفة الذي نقل مقر الخلافة من المدينة إلى الكوفة؟', 'علي بن أبي طالب', 'عثمان بن عفان', 'عمر بن الخطاب', 'أبو بكر الصديق', 'ثم صارت دمشق عاصمة الأمويين.'] ] },
  { t: 'مصر المسيحية والإسلامية', d: 'مرقس الرسول، التقويم القبطي، الفتح الإسلامي، الأزهر، عين جالوت', q: [
    [1, 'من قاد الفتح الإسلامي لمصر وبنى مدينة الفسطاط؟', 'عمرو بن العاص', 'صلاح الدين الأيوبي', 'جوهر الصقلي', 'أحمد بن طولون', 'وفيها بنى أول جامع في مصر.'],
    [2, 'في تقليد الكنيسة القبطية، من بشّر بالمسيحية في مصر؟', 'القديس مرقس الرسول', 'القديس بطرس', 'القديس أنطونيوس', 'البابا أثناسيوس', 'وإليه يُنسب تأسيس كنيسة الإسكندرية في القرن الأول.'],
    [2, 'في عهد أي دولة بُني الجامع الأزهر؟', 'الدولة الفاطمية', 'الدولة الأيوبية', 'الدولة الطولونية', 'دولة المماليك', 'بناه جوهر الصقلي مع تأسيس القاهرة، وافتُتح سنة 972م.'],
    [3, 'يبدأ التقويم القبطي من سنة 284م. لماذا؟', 'بداية حكم دقلديانوس وعصر الشهداء', 'ميلاد السيد المسيح', 'وصول العائلة المقدسة إلى مصر', 'بناء مدينة الإسكندرية', 'خلّد به الأقباط ذكرى شهداء الاضطهاد الروماني.'],
    [4, 'من السلطان الذي قاد المسلمين إلى النصر على المغول في عين جالوت سنة 1260م؟', 'سيف الدين قطز', 'صلاح الدين الأيوبي', 'محمد الفاتح', 'الناصر محمد بن قلاوون', 'وكان بيبرس من قادة جيشه، ثم حكم بعده.'] ] } ] },
{ n: 'Chemistry', sec: [
  { t: 'Transition elements', d: 'Electron configuration, colour, oxidation states, catalysts', q: [
    [1, 'Which metal is the catalyst in making ammonia (Haber process)?', 'Iron', 'Nickel', 'Copper', 'Zinc', 'Finely divided iron. Nickel is used in the hydrogenation of oils.'],
    [2, 'Why is zinc not counted as a transition element?', 'Its 3d level is full in the atom and in the ion', 'It is a gas', 'It has no 4s electrons', 'It is radioactive', 'A transition element has a partly filled d level in its atom or in one of its ions.'],
    [2, 'Which ion is colourless in water?', 'Sc³⁺', 'Cu²⁺', 'Ni²⁺', 'Cr³⁺', 'Sc³⁺ has no 3d electrons, so it does not absorb visible light.'],
    [3, 'Why is Fe³⁺ more stable than Fe²⁺?', 'Its 3d level is half filled (3d⁵)', 'It has more electrons', 'Its 3d level is empty', 'Its 4s level is full', 'Half-filled and full d levels are more stable. Fe²⁺ is 3d⁶.'],
    [4, 'Which ion has the most unpaired electrons?', 'Mn²⁺', 'Fe²⁺', 'Ni²⁺', 'Cu²⁺', 'Mn²⁺ is 3d⁵ with 5 unpaired. The others have 4, 2 and 1.'] ] },
  { t: 'Chemical analysis', d: 'Tests for ions, flame colours, titration', q: [
    [1, 'Dilute HCl is added to a salt. A gas comes out that turns limewater milky. Which ion is in the salt?', 'Carbonate', 'Nitrate', 'Sulphate', 'Chloride', 'The gas is CO₂.'],
    [2, 'What does the brown ring test show?', 'Nitrate', 'Carbonate', 'Phosphate', 'Sulphate', 'Fresh iron(II) sulphate, then concentrated H₂SO₄ down the side of the tube.'],
    [2, 'A salt gives a brick-red flame. Which ion does it have?', 'Calcium', 'Sodium', 'Potassium', 'Barium', 'Sodium is golden yellow, potassium is violet, barium is yellowish green.'],
    [3, 'Silver nitrate gives a white precipitate that dissolves in ammonia solution. Which ion was in the salt?', 'Chloride', 'Iodide', 'Bromide', 'Phosphate', 'AgCl dissolves quickly in ammonia. AgI is yellow and does not dissolve.'],
    [4, '25 mL of NaOH needs 50 mL of 0.1 M H₂SO₄ to be neutral. What is the molarity of NaOH?', '0.4 M', '0.2 M', '0.1 M', '0.05 M', '0.005 mol of acid needs 0.01 mol of NaOH, and 0.01 ÷ 0.025 = 0.4.'] ] },
  { t: 'Chemical equilibrium', d: 'Le Chatelier, Kc, pH, solubility product', q: [
    [1, 'What does a catalyst do to a reaction at equilibrium?', 'It arrives faster at the same equilibrium', 'It gives more products', 'It makes Kc bigger', 'It stops the reverse reaction', 'It speeds up both directions equally.'],
    [2, 'N₂ + 3H₂ ⇌ 2NH₃ + heat. Which change gives more ammonia?', 'Raising the pressure', 'Raising the temperature', 'Taking away nitrogen', 'Adding a catalyst', '4 volumes become 2, so high pressure pushes it forward.'],
    [2, 'What is the pH of 0.01 M HCl?', '2', '1', '12', '0.01', 'HCl is a strong acid, so [H⁺] = 10⁻² and pH = 2.'],
    [3, 'Which one changes the value of Kc?', 'Temperature', 'Pressure', 'Concentration', 'A catalyst', 'The others can move the position, but Kc stays the same.'],
    [4, 'The solubility of AgCl is 10⁻⁵ M. What is its Ksp?', '10⁻¹⁰', '10⁻⁵', '2 × 10⁻⁵', '10⁻²⁵', 'Ksp = [Ag⁺][Cl⁻] = 10⁻⁵ × 10⁻⁵.'] ] },
  { t: 'Electrochemistry', d: 'Galvanic cells, e.m.f., electroplating, Faraday, corrosion', q: [
    [1, 'In a galvanic cell, where does oxidation happen?', 'At the anode', 'At the cathode', 'In the salt bridge', 'In the wire', 'Oxidation is always at the anode, in every kind of cell.'],
    [2, 'Oxidation potential of Zn = 0.76 V. Reduction potential of Cu²⁺ = 0.34 V. What is the e.m.f. of the Daniell cell?', '1.10 V', '0.42 V', '0.34 V', '2.24 V', 'e.m.f. = oxidation potential of the anode + reduction potential of the cathode.'],
    [2, 'You want to cover a spoon with silver. Where do you connect it?', 'To the negative pole, as the cathode', 'To the positive pole, as the anode', 'It is not connected', 'To the salt bridge', 'Ag⁺ ions gain electrons on the spoon. The anode is pure silver.'],
    [3, 'How much copper (Cu = 63.5) does 1 faraday deposit from CuSO₄ solution?', '31.75 g', '63.5 g', '127 g', '96.5 g', 'Cu²⁺ needs 2 electrons, so 1 F gives half a mole.'],
    [4, 'Zinc protects iron even when the zinc layer is scratched. Tin does not. Why?', 'Zinc is more active, so it is oxidised first', 'Zinc is harder', 'Tin melts in rain', 'Zinc does not react with anything', 'Zinc becomes the anode. With tin, iron itself becomes the anode and rusts faster.'] ] },
  { t: 'Organic chemistry', d: 'Hydrocarbons, alcohols, esters, benzene', q: [
    [1, 'What is the general formula of the alkanes?', 'CₙH₂ₙ₊₂', 'CₙH₂ₙ', 'CₙH₂ₙ₋₂', 'CₙHₙ', 'Methane CH₄ is the first one.'],
    [2, 'Which gas removes the red colour of bromine water in the dark?', 'Ethene', 'Ethane', 'Methane', 'Propane', 'The double bond adds bromine. Alkanes have only single bonds.'],
    [2, 'Ethanol is heated with concentrated H₂SO₄ at 180 °C. What do you get?', 'Ethene', 'Diethyl ether', 'Ethane', 'Ethanoic acid', 'At 140 °C two molecules lose one water molecule and give the ether.'],
    [3, 'Ethanol reacts with ethanoic acid. What are the products?', 'Ethyl ethanoate and water', 'Ethene and water', 'Methane and CO₂', 'Sodium ethoxide and hydrogen', 'Acid + alcohol ⇌ ester + water.'],
    [4, 'Benzene reacts with chlorine in sunlight, without a catalyst. What type of reaction is it?', 'Addition', 'Substitution', 'Elimination', 'Neutralisation', 'It gives C₆H₆Cl₆. With FeCl₃ in the dark it is substitution, giving chlorobenzene.'] ] } ] },
{ n: 'Physics', sec: [
  { t: 'Electric current and Kirchhoff', d: 'Resistance, internal resistance, Kirchhoff’s laws', q: [
    [1, 'Kirchhoff’s first law (the junction law) comes from the conservation of what?', 'Charge', 'Energy', 'Momentum', 'Mass', 'What enters a junction must leave it. The second law comes from energy.'],
    [2, 'Two 6 Ω resistors are connected in parallel. What is the equivalent resistance?', '3 Ω', '12 Ω', '6 Ω', '36 Ω', 'For n equal resistors in parallel, R ÷ n.'],
    [2, 'A wire is stretched until its length doubles. What happens to its resistance?', 'It becomes four times as big', 'It doubles', 'It halves', 'It does not change', 'The volume is the same, so the area halves while the length doubles.'],
    [3, 'A battery has e.m.f. 12 V and internal resistance 1 Ω. It feeds a 5 Ω resistor. What is the voltage across its poles?', '10 V', '12 V', '2 V', '6 V', 'I = 12 ÷ 6 = 2 A, and V = 12 − 2 × 1.'],
    [4, 'A real battery lights one bulb. You add a second bulb in parallel. What happens to the voltage across the battery’s poles?', 'It goes down', 'It goes up', 'It stays the same', 'It becomes zero', 'The total resistance falls, the current grows, and I r grows.'] ] },
  { t: 'Magnetic effect of the current', d: 'Fields of wires and coils, force on a wire, galvanometer', q: [
    [1, 'A wire carries current parallel to a magnetic field. What is the force on it?', 'Zero', 'The greatest possible', 'Half the greatest', 'It depends on the metal', 'F = B I L sin θ, and sin 0° = 0.'],
    [2, 'Two parallel wires carry currents in the same direction. What do they do?', 'They attract each other', 'They repel each other', 'Nothing', 'They both turn', 'Between them the two fields are opposite and weaker, so they are pushed together.'],
    [2, 'Which rule gives the direction of the force on a wire in a magnetic field?', 'Fleming’s left-hand rule', 'Fleming’s right-hand rule', 'Lenz’s law', 'Ohm’s law', 'The right hand is for the induced current.'],
    [3, 'How do you turn a galvanometer into an ammeter?', 'A small resistance in parallel', 'A large resistance in series', 'A small resistance in series', 'A large resistance in parallel', 'The shunt carries most of the current. A large series resistance makes a voltmeter.'],
    [4, 'You pull a solenoid until its length doubles, with the same turns and the same current. What happens to the field inside?', 'It halves', 'It doubles', 'It does not change', 'It becomes a quarter', 'B = μ N I ÷ L.'] ] },
  { t: 'Electromagnetic induction', d: 'Faraday, Lenz, transformer, power lines', q: [
    [1, 'When is an e.m.f. induced in a coil?', 'When the flux through it changes', 'When a magnet rests inside it', 'Whenever it is near a magnet', 'Only when it is heated', 'A strong magnet at rest gives nothing.'],
    [2, 'A north pole moves towards a coil. What does the near face of the coil become?', 'A north pole', 'A south pole', 'It has no pole', 'It changes every second', 'Lenz: the coil resists the change, so it repels the magnet.'],
    [2, 'The flux through a coil of 100 turns changes by 0.02 Wb in 0.1 s. What is the induced e.m.f.?', '20 V', '2 V', '200 V', '0.2 V', 'N ΔΦ ÷ Δt = 100 × 0.02 ÷ 0.1.'],
    [3, 'An ideal transformer makes the voltage five times as big. What happens to the current?', 'It becomes one fifth', 'It becomes five times as big', 'It does not change', 'It becomes zero', 'Power in = power out, so V I is the same.'],
    [4, 'Why is electricity sent through long lines at a very high voltage?', 'The current is small, so less heat is lost', 'It travels faster', 'High voltage is safer', 'The wires have no resistance then', 'The lost power is I²R.'] ] },
  { t: 'Alternating current', d: 'Effective value, coil and capacitor, impedance, resonance', q: [
    [1, 'What is the frequency of the mains electricity in Egypt?', '50 Hz', '60 Hz', '220 Hz', '100 Hz', '220 V is the effective voltage.'],
    [2, 'The effective voltage is 220 V. What is the maximum voltage, about?', '311 V', '220 V', '156 V', '440 V', 'V max = 220 × √2.'],
    [2, 'In a pure coil on AC, how are voltage and current related?', 'The voltage leads by 90°', 'The current leads by 90°', 'They are in phase', 'They are opposite', 'In a capacitor it is the other way: the current leads.'],
    [3, 'R = 6 Ω, X(L) = 10 Ω and X(C) = 2 Ω are in series. What is the impedance?', '10 Ω', '18 Ω', '14 Ω', '6 Ω', 'Z = √(6² + (10 − 2)²).'],
    [4, 'In a tuning circuit you make the capacitance four times as big. What happens to the resonance frequency?', 'It halves', 'It doubles', 'It becomes four times as big', 'It becomes a quarter', 'f = 1 ÷ (2π√(LC)), so f changes with 1 ÷ √C.'] ] },
  { t: 'Modern physics', d: 'Photons, photoelectric effect, de Broglie, laser, semiconductors', q: [
    [1, 'Which light has the most energetic photons?', 'Violet', 'Red', 'Yellow', 'Green', 'E = h f, and violet has the highest frequency of these.'],
    [2, 'Light above the critical frequency falls on a metal. You make the light brighter. What changes?', 'More electrons come out', 'The electrons come out faster', 'The work function falls', 'Nothing changes', 'More photons free more electrons, but each photon has the same energy.'],
    [2, 'Which one is a property of laser light?', 'Its photons are in phase', 'It has all the colours', 'It spreads quickly', 'It travels faster than other light', 'Laser light is coherent, narrow and of one wavelength.'],
    [3, 'Silicon is doped with phosphorus. What do you get?', 'An n-type semiconductor', 'A p-type semiconductor', 'An insulator', 'A superconductor', 'Phosphorus has 5 outer electrons, so one is left free.'],
    [4, 'The momentum of an electron doubles. What happens to its de Broglie wavelength?', 'It halves', 'It doubles', 'It becomes a quarter', 'It does not change', 'λ = h ÷ p.'] ] } ] },
{ n: 'English', sec: [
  { t: 'Grammar: tenses', d: 'Past perfect, present perfect, future forms', q: [
    [1, 'I ______ in Giza since 2015.', 'have lived', 'lived', 'live', 'am living', '"Since" + a starting point needs the present perfect.'],
    [2, 'By the time we arrived, the film ______.', 'had started', 'has started', 'starts', 'will start', 'The earlier of two past actions takes the past perfect.'],
    [2, 'Look at those dark clouds! It ______.', 'is going to rain', 'rains', 'rained', 'has rained', 'A prediction from something you can see now: be going to.'],
    [3, 'This time tomorrow, we ______ over Aswan.', 'will be flying', 'fly', 'have flown', 'will have flown', 'An action in progress at a moment in the future.'],
    [4, 'By 2030, the engineers ______ the new metro line.', 'will have finished', 'will be finishing', 'have finished', 'are finishing', '"By" + a future time: the action is complete before it.'] ] },
  { t: 'Grammar: structures', d: 'Conditionals, passive, reported questions, inversion', q: [
    [1, 'The bridge ______ in 1933.', 'was built', 'built', 'is built', 'has been built', 'The bridge received the action, at a finished time in the past.'],
    [2, 'If I ______ you, I would start revising today.', 'were', 'am', 'will be', 'have been', 'Second conditional: an unreal situation now.'],
    [2, 'She asked me where ______.', 'I lived', 'did I live', 'do I live', 'was I living', 'A reported question has the word order of a statement.'],
    [3, 'If he had left earlier, he ______ the train.', 'would have caught', 'would catch', 'will catch', 'had caught', 'Third conditional: the past can not change now.'],
    [4, 'No sooner ______ the house than it started to rain.', 'had we left', 'we had left', 'we left', 'have we left', 'A negative beginning turns the subject and the auxiliary round.'] ] },
  { t: 'Vocabulary', d: 'Collocations, synonyms, phrasal verbs, word families', q: [
    [1, 'You must ______ a decision before Friday.', 'make', 'do', 'have', 'put', 'We make a decision, a mistake, a plan. We do homework, a job.'],
    [2, 'The word closest in meaning to "rapid" is ______.', 'fast', 'careful', 'strong', 'late', 'Rapid growth is fast growth.'],
    [2, 'The meeting was put off until Sunday. "Put off" means ______.', 'postponed', 'cancelled', 'finished', 'started', 'It will still happen, but later. Cancelled is "called off".'],
    [3, 'He is very ______. You can always depend on him.', 'reliable', 'reliant', 'relying', 'unreliable', 'Reliable: others can depend on him. Reliant: he depends on others.'],
    [4, 'The new law had a great ______ on the environment.', 'effect', 'affect', 'effort', 'effective', 'Effect is the noun, affect is the verb: it affected the environment.'] ] },
  { t: 'Functions and writing', d: 'Everyday language, linking words, letters, punctuation', q: [
    [1, 'Your friend says, "Thank you so much for your help." You say, "______"', 'You’re welcome.', 'Yes, please.', 'Good luck.', 'Never mind you.', 'This is the usual reply to thanks.'],
    [2, 'Would you mind ______ the window?', 'opening', 'to open', 'open', 'opened', 'Mind is followed by the -ing form.'],
    [2, '______ it was raining, they finished the match.', 'Although', 'Despite', 'Because of', 'However', 'Although + subject + verb. Despite + noun or -ing.'],
    [3, 'You begin a formal letter with "Dear Sir or Madam". How do you end it?', 'Yours faithfully', 'Lots of love', 'See you soon', 'Yours sincerely', '"Yours sincerely" is for when you know the name.'],
    [4, 'You have only one brother. Which sentence is correct?', 'My brother, who lives in Luxor, is a guide.', 'My brother who lives in Luxor, is a guide.', 'My brother, that lives in Luxor, is a guide.', 'My brother, which lives in Luxor, is a guide.', 'Extra information goes between two commas, and "that" can not begin it.'] ] } ] },
{ n: 'Religion and values', sec: [
  { t: 'القرآن الكريم', d: 'السور، أول ما نزل، البسملة', q: [
    [1, 'كم عدد سور القرآن الكريم؟', '114', '110', '120', '30', 'أما الأجزاء فثلاثون.'],
    [1, 'ما أطول سورة في القرآن الكريم؟', 'البقرة', 'آل عمران', 'النساء', 'الأعراف', 'وأقصر سورة هي الكوثر.'],
    [2, 'ما السورة التي لا تبدأ بالبسملة؟', 'التوبة', 'الأنفال', 'الفاتحة', 'النصر', 'وتأتي في المصحف بعد الأنفال.'],
    [3, 'من أي سورة أول ما نزل من القرآن؟', 'العلق', 'المدثر', 'الفاتحة', 'القلم', 'قوله تعالى: ﴿اقْرَأْ بِاسْمِ رَبِّكَ الَّذِي خَلَقَ﴾.'],
    [4, 'في أي سورة وردت البسملة مرتين، في أولها وداخل آية؟', 'النمل', 'النحل', 'هود', 'القصص', 'في رسالة سليمان عليه السلام إلى ملكة سبأ، الآية 30.'] ] },
  { t: 'قصص الأنبياء', d: 'نوح، يونس، يوسف، داود، زكريا عليهم السلام', q: [
    [1, 'من النبي الذي صنع السفينة بأمر الله؟', 'نوح عليه السلام', 'هود عليه السلام', 'صالح عليه السلام', 'لوط عليه السلام', 'لينجو هو ومن آمن معه من الطوفان.'],
    [1, 'من النبي الذي التقمه الحوت؟', 'يونس عليه السلام', 'أيوب عليه السلام', 'إدريس عليه السلام', 'موسى عليه السلام', 'فدعا في الظلمات فنجاه الله.'],
    [2, 'من النبي الذي فسّر رؤيا ملك مصر عن البقرات السبع؟', 'يوسف عليه السلام', 'موسى عليه السلام', 'يعقوب عليه السلام', 'إبراهيم عليه السلام', 'سبع سنين رخاء ثم سبع شداد، فخطط لتخزين القمح.'],
    [3, 'من النبي الذي ألان الله له الحديد؟', 'داود عليه السلام', 'سليمان عليه السلام', 'إلياس عليه السلام', 'شعيب عليه السلام', 'فكان يصنع الدروع ويأكل من عمل يده.'],
    [4, 'من النبي الذي كفل السيدة مريم عليها السلام؟', 'زكريا عليه السلام', 'يحيى عليه السلام', 'عيسى عليه السلام', 'هارون عليه السلام', 'قال تعالى: ﴿وَكَفَّلَهَا زَكَرِيَّا﴾.'] ] },
  { t: 'العبادات', d: 'الصلاة، الزكاة، الحج، التيمم', q: [
    [1, 'كم عدد ركعات الصلوات المفروضة في اليوم والليلة للمقيم؟', '17', '15', '20', '12', 'الفجر 2، الظهر 4، العصر 4، المغرب 3، العشاء 4.'],
    [2, 'ما نسبة زكاة المال إذا بلغ النصاب ومر عليه عام هجري؟', '2.5%', '5%', '10%', '20%', 'أي ربع العُشر: 25 جنيهًا من كل ألف.'],
    [2, 'ماذا يفعل الحجاج يوم التاسع من ذي الحجة؟', 'يقفون بعرفة', 'يطوفون طواف الوداع', 'يرمون جمرة العقبة', 'يسعون بين الصفا والمروة فقط', 'وهو الركن الأعظم في الحج.'],
    [3, 'ما الصلاة التي لا ركوع فيها ولا سجود؟', 'صلاة الجنازة', 'صلاة العيد', 'صلاة الاستسقاء', 'صلاة الكسوف', 'أربع تكبيرات والمصلون قيام.'],
    [4, 'متى يجوز التيمم بدلًا من الوضوء؟', 'عند فقد الماء أو العجز عن استعماله', 'عند الاستعجال للحصة', 'في السفر دائمًا', 'إذا كان الماء باردًا قليلًا', 'رخصة لرفع المشقة الحقيقية، لا لمجرد الكسل.'] ] },
  { t: 'الأخلاق والمعاملات', d: 'بر الوالدين، الإخلاص، الأمانة، الغيبة، لا ضرر ولا ضرار', q: [
    [1, 'وجدتَ محفظة فيها نقود وبطاقة صاحبها. ما التصرف الصحيح؟', 'أبحث عن صاحبها وأعيدها كاملة', 'آخذ جزءًا مكافأة لي', 'أتركها حتى لا أتعب', 'أحتفظ بها إن لم يرني أحد', 'أداء الأمانة واجب، سواء رآك الناس أو لا.'],
    [2, '﴿وَقَضَى رَبُّكَ أَلَّا تَعْبُدُوا إِلَّا إِيَّاهُ﴾. بماذا قرنت الآية عبادة الله؟', 'بالإحسان إلى الوالدين', 'بإيتاء الزكاة', 'بصيام رمضان', 'بالوفاء بالعهد', 'قال تعالى بعدها: ﴿وَبِالْوَالِدَيْنِ إِحْسَانًا﴾.'],
    [2, '«إنما الأعمال بالنيات». إلى أي خلق يدعو الحديث؟', 'الإخلاص', 'الشجاعة', 'الكرم', 'الصبر', 'قيمة العمل بما قصده صاحبه، لا بشكله أمام الناس.'],
    [3, 'ذكرتَ عيبًا موجودًا فعلًا في زميلك وهو غائب. ماذا يُسمى هذا؟', 'غيبة', 'بهتان', 'نميمة', 'نصيحة', 'إن كان العيب غير موجود فهو بهتان. والنميمة نقل الكلام للإفساد.'],
    [4, 'أي تصرف يخالف قاعدة «لا ضرر ولا ضرار»؟', 'رفع صوت السماعات ليلًا بجوار مريض', 'إغلاق صنبور يتسرب منه الماء', 'اعتذارك عن موعد قبل وقته', 'طلب المساعدة عند الحاجة', 'حريتك تقف عندما تبدأ في إيذاء غيرك.'] ] },
  { t: 'هل تعلم؟ معلومات دينية', d: 'معلومات إسلامية متنوعة', how: 'guess', q: [
    [1, 'في أي غار نزل الوحي أول مرة؟', 'غار حراء', 'غار ثور', 'كهف الرقيم', 'غار أُحد', 'أما غار ثور فاختبأ فيه النبي ﷺ وأبو بكر أثناء الهجرة.'],
    [1, 'من أول مؤذن في الإسلام؟', 'بلال بن رباح', 'عبد الله بن أم مكتوم', 'أبو محذورة', 'زيد بن حارثة', 'كان ندي الصوت، وكان ابن أم مكتوم يؤذن أيضًا.'],
    [2, 'لماذا يأتي رمضان كل سنة مبكرًا عن السنة السابقة؟', 'السنة الهجرية أقصر بنحو 11 يومًا', 'لأن شعبان يُحذف أحيانًا', 'لأن الأرض تدور أسرع', 'السنة الميلادية أقصر', 'السنة القمرية نحو 354 يومًا، والشمسية نحو 365.'],
    [3, 'لماذا سُمي مسجد القبلتين بالمدينة بهذا الاسم؟', 'تحولت فيه القبلة أثناء الصلاة إلى الكعبة', 'لأن له مئذنتين', 'لأن فيه محرابًا للنساء', 'لأنه بُني مرتين', 'كان المسلمون يصلون نحو بيت المقدس، ثم أُمروا بالتوجه إلى الكعبة.'],
    [3, 'ما الجبل الذي أقسم الله به في القرآن ويرتبط بسيناء؟', 'الطور', 'أُحد', 'عرفات', 'المقطم', 'ومنه قوله تعالى: ﴿وَطُورِ سِينِينَ﴾، وعنده كلّم الله موسى عليه السلام.'] ] } ] }
];

BANK['Brain Games'] = [
{ n: 'IQ test', how: 'iq', sec: [
  { t: 'Number patterns', d: 'Find the rule, then the next number', q: [
    [1, '2, 4, 8, 16, ?', '32', '24', '30', '64', 'Each number is double the one before it.'],
    [1, '1, 1, 2, 3, 5, 8, ?', '13', '11', '12', '16', 'Each number is the sum of the two before it.'],
    [2, '3, 6, 11, 18, 27, ?', '38', '36', '37', '40', 'The steps are 3, 5, 7, 9, then 11.'],
    [3, '2, 6, 12, 20, 30, ?', '42', '40', '36', '44', '1×2, 2×3, 3×4, 4×5, 5×6, then 6×7.'],
    [4, '1, 2, 6, 24, ?', '120', '48', '96', '72', 'Multiply by 2, then 3, then 4, then 5.'] ] },
  { t: 'Letters and words', d: 'Codes, analogies, hidden words', q: [
    [1, 'A, C, E, G, ?', 'I', 'H', 'J', 'K', 'One letter is skipped each time.'],
    [1, 'Book is to read as fork is to ?', 'eat', 'kitchen', 'metal', 'knife', 'The tool and what you do with it.'],
    [2, 'CAT is written DBU in a code. How do you write DOG?', 'EPH', 'CNF', 'EPG', 'FQI', 'Every letter moves one step forward.'],
    [3, 'Which word uses exactly the letters of LISTEN?', 'SILENT', 'LINERS', 'TALENT', 'LISTED', 'The same six letters in a new order.'],
    [4, 'Z, X, U, Q, ?', 'L', 'M', 'N', 'K', 'Go back 2, then 3, then 4, then 5 letters.'] ] },
  { t: 'Odd one out', d: 'Three share one property and one does not', q: [
    [1, 'Which one is different?', 'Carrot', 'Apple', 'Banana', 'Orange', 'It is a root. The others are fruits that grow on trees or tall plants.'],
    [2, 'Which number is different: 16, 25, 36 or 48?', '48', '16', '25', '36', 'The others are perfect squares.'],
    [2, 'Which shape is different?', 'Circle', 'Cube', 'Sphere', 'Cone', 'It is flat. The others are solids.'],
    [3, 'Which number is different: 3, 5, 7 or 9?', '9', '3', '5', '7', '9 = 3 × 3, so it is not prime.'],
    [4, 'Which number is different: 8, 27, 64 or 100?', '100', '8', '27', '64', 'The others are cubes: 2³, 3³ and 4³.'] ] },
  { t: 'Logic', d: 'What must be true, and what only may be true', q: [
    [1, 'Ali is taller than Omar. Omar is taller than Ziad. Who is the shortest?', 'Ziad', 'Omar', 'Ali', 'We can not know', 'Ali > Omar > Ziad.'],
    [2, 'If it rains, the street gets wet. The street is wet now. What do you know?', 'It may have rained, but it is not sure', 'It rained for sure', 'It did not rain', 'It will rain tonight', 'Someone could have washed the street.'],
    [2, 'All roses are flowers. Some flowers are white. What follows for sure?', 'Nothing about white roses', 'Some roses are white', 'All roses are white', 'No rose is white', 'The white flowers could all be other flowers.'],
    [3, 'Three boxes hold pens, pencils, and both. Every label is wrong. From how many boxes must you take one item to know them all?', '1', '2', '3', 'It is impossible', 'Take one from the box labelled "both". It holds only that kind, and the rest follows.'],
    [4, 'Two people are each a liar or a truth-teller. Sami says: "We are both liars." What are they?', 'Sami lies, the other tells the truth', 'Both are liars', 'Both tell the truth', 'Sami tells the truth, the other lies', 'A truth-teller can not say it. So Sami lies, and "both" is false.'] ] },
  { t: 'Clocks and calendars', d: 'Angles of the hands, days of the week', q: [
    [1, 'What is the angle between the hands at 3:00?', '90°', '60°', '45°', '120°', 'Three hours of 30° each.'],
    [2, 'Today is Monday. What day will it be after 100 days?', 'Wednesday', 'Tuesday', 'Monday', 'Thursday', '98 days are 14 full weeks, and 2 days are left.'],
    [3, 'What is the angle between the hands at 3:30?', '75°', '90°', '105°', '60°', 'The minute hand is at 180° and the hour hand at 105°.'],
    [3, 'A normal year (365 days) begins on Friday. On which day does it end?', 'Friday', 'Saturday', 'Thursday', 'Sunday', '365 = 52 weeks + 1 day, so the last day is like the first.'],
    [4, 'A clock takes 5 seconds to strike 6. How long does it take to strike 12?', '11 seconds', '10 seconds', '12 seconds', '9 seconds', 'Six strikes have 5 gaps of 1 second. Twelve strikes have 11 gaps.'] ] },
  { t: 'See it in your mind', d: 'Turning, folding, cutting a cube', q: [
    [1, 'You face north. You turn right, right, then left. Where do you face?', 'East', 'West', 'South', 'North', 'North, east, south, east.'],
    [2, 'You fold a paper in half three times and make one hole through it. How many holes are there when you open it?', '8', '3', '6', '4', 'There were 2 × 2 × 2 layers.'],
    [2, 'A cube is painted outside and cut into 27 equal small cubes. How many have no paint?', '1', '3', '0', '6', 'Only the one in the very middle.'],
    [3, 'In the same cube of 27, how many small cubes have paint on exactly two faces?', '12', '8', '6', '18', 'One in the middle of each of the 12 edges.'],
    [4, 'How many squares of all sizes are in a 3 × 3 grid?', '14', '9', '10', '13', '9 small, 4 of size 2 × 2, and 1 big one.'] ] },
  { t: 'Careful, it is a trap', d: 'The first answer in your head is usually wrong', q: [
    [1, 'In a race you pass the runner in second place. What place are you in now?', 'Second', 'First', 'Third', 'Last', 'You took his place. The first is still ahead.'],
    [2, 'A notebook and a pen cost 110 pounds together. The notebook costs 100 pounds more than the pen. What does the pen cost?', '5 pounds', '10 pounds', '1 pound', '15 pounds', '105 + 5 = 110, and 105 − 5 = 100.'],
    [2, '5 machines make 5 toys in 5 minutes. How long do 100 machines need for 100 toys?', '5 minutes', '100 minutes', '20 minutes', '1 minute', 'One machine makes one toy in 5 minutes.'],
    [3, 'A plant on a lake doubles its area every day and covers the lake on day 30. When did it cover half?', 'Day 29', 'Day 15', 'Day 28', 'Day 25', 'One day before the end it was half of the final size.'],
    [4, 'A snail climbs a 10 m wall. It goes up 3 m by day and slides 2 m at night. On which day does it reach the top?', 'Day 8', 'Day 10', 'Day 7', 'Day 9', 'After 7 nights it is at 7 m, and on day 8 it climbs the last 3 m.'] ] },
  { t: 'Riddles with numbers', d: 'Read every word', q: [
    [1, 'How many months have 28 days?', '12', '1', '2', '11', 'All of them have at least 28.'],
    [1, 'A farmer has 17 sheep. All but 9 run away. How many are left?', '9', '8', '17', '0', '"All but 9" means that 9 stayed.'],
    [2, 'Two fathers and two sons eat three eggs, one egg each. How?', 'They are a grandfather, his son and his grandson', 'One did not eat', 'One egg was cut in two', 'It is impossible', 'The man in the middle is both a father and a son.'],
    [3, 'Ten friends meet. Each one shakes hands once with every other one. How many handshakes?', '45', '90', '100', '50', '10 × 9 ÷ 2, because each handshake is shared by two.'],
    [4, 'Eight coins look the same, but one is heavier. How many weighings on a two-pan scale do you need, at least, to be sure to find it?', '2', '3', '4', '1', 'Weigh 3 against 3. Then you have 3 or 2 coins left for one more weighing.'] ] } ] },
{ n: 'Story problems', how: 'story', sec: [
  { t: 'Speed and work', d: 'Time, speed, working together', q: [
    [1, 'A car drives at 60 km/h. How long does it need for 150 km?', '2.5 hours', '2 hours', '3 hours', '90 minutes', '150 ÷ 60.'],
    [2, 'Two trains are 300 km apart and move towards each other at 70 and 80 km/h. When do they meet?', 'After 2 hours', 'After 4 hours', 'After 3 hours', 'After 1 hour', 'They close 150 km every hour.'],
    [2, 'Ali paints a room in 3 hours. Omar needs 6 hours. How long do they need together?', '2 hours', '4.5 hours', '3 hours', '9 hours', 'In one hour: 1/3 + 1/6 = 1/2 of the room.'],
    [3, 'A tap fills a tank in 4 hours. A leak empties it in 6 hours. Both are open. When is it full?', 'After 12 hours', 'After 10 hours', 'After 2 hours', 'After 5 hours', '1/4 − 1/6 = 1/12 of the tank each hour.'],
    [4, 'You go to Alexandria at 40 km/h and come back the same way at 60 km/h. What is your average speed?', '48 km/h', '50 km/h', '52 km/h', '45 km/h', 'For 120 km each way: 240 km in 3 + 2 hours.'] ] },
  { t: 'Money', d: 'Discount, profit, sharing', q: [
    [1, 'Shoes cost 500 pounds, with 20% off. What do you pay?', '400 pounds', '480 pounds', '300 pounds', '420 pounds', '20% of 500 is 100.'],
    [2, 'You buy a toy for 80 pounds and sell it for 100. What is your profit as a percentage of the cost?', '25%', '20%', '80%', '125%', '20 ÷ 80.'],
    [2, 'Three friends share 900 pounds in the ratio 2 : 3 : 4. What is the largest share?', '400 pounds', '300 pounds', '450 pounds', '360 pounds', '9 parts of 100 pounds each.'],
    [3, 'After a 20% discount a bag costs 240 pounds. What was its price before?', '300 pounds', '288 pounds', '260 pounds', '320 pounds', '240 is 80% of the old price.'],
    [4, 'A price goes up by 10%, then down by 10%. How is it compared with the start?', '1% lower', 'The same', '1% higher', '10% lower', '100, then 110, then 99.'] ] },
  { t: 'Ages, marks and counting', d: 'Set up one equation', q: [
    [1, 'The ages of three brothers are consecutive numbers with the sum 48. How old is the oldest?', '17', '16', '18', '15', '15 + 16 + 17.'],
    [2, 'A father is 40 and his son is 10. After how many years is the father twice as old as his son?', '20', '10', '15', '30', '60 and 30.'],
    [2, 'A farm has chickens and rabbits: 10 heads and 28 legs. How many rabbits?', '4', '6', '5', '3', '10 animals with 2 legs make 20. The 8 extra legs belong to 4 rabbits.'],
    [3, 'Your average in 5 tests is 80. What do you need in the sixth test to make it 82?', '92', '84', '90', '82', '6 × 82 − 5 × 80.'],
    [4, 'In a class of 30, 18 like maths, 15 like physics and 8 like both. How many like neither?', '5', '3', '7', '0', '18 + 15 − 8 = 25 like at least one.'] ] },
  { t: 'Around the house', d: 'Recipes, batteries, maps, water', q: [
    [1, 'A recipe for 4 people needs 300 g of rice. How much for 10 people?', '750 g', '600 g', '900 g', '700 g', '75 g for each person.'],
    [2, 'Your phone is at 80% and loses 15% every hour. When will it be at 20%?', 'After 4 hours', 'After 5 hours', 'After 3 hours', 'After 6 hours', '60 ÷ 15.'],
    [2, 'On a map of scale 1 : 100 000, two villages are 5 cm apart. What is the real distance?', '5 km', '50 km', '500 m', '1 km', '1 cm on the map is 1 km.'],
    [3, 'A tap leaks 2 litres every hour. How much water is lost in a month of 30 days?', '1440 litres', '60 litres', '720 litres', '144 litres', '2 × 24 × 30. Repair the tap!'],
    [4, 'Same price: one round pizza of 30 cm, or two of 20 cm. Which is more pizza?', 'The one of 30 cm', 'The two of 20 cm', 'They are equal', 'It depends on the cheese', 'Area goes with the square: 900 against 2 × 400.'] ] } ] },
{ n: 'Solve it in real life', how: 'story', sec: [
  { t: 'Study and friends', d: 'Planning, memory, focus, disagreement', q: [
    [1, 'Your phone breaks your focus every few minutes. What helps the most?', 'Leave it in another room until the break', 'Put it face down next to you', 'Answer fast, then go back', 'Turn the brightness down', 'You do not need willpower for something you can not reach.'],
    [2, 'Which way of revising fixes a lesson best?', 'Close the book and test yourself', 'Read it again and again', 'Highlight every line', 'Copy the page', 'Trying to remember is what makes memory stronger.'],
    [2, 'You and your friend disagree about a team project. What is the best first step?', 'Listen, then say his idea in your own words', 'Ask the others to vote against him', 'Repeat your idea louder', 'Leave the team', 'Many quarrels end when each one sees that he was understood.'],
    [3, 'You have 10 days and 5 chapters before an exam. Which plan is the strongest?', 'One chapter a day, then 5 days of practice and mistakes', 'Two days for each chapter, up to the last night', 'All the chapters on the last 2 days', 'Only the 3 chapters you like', 'It leaves time to come back to every chapter and to solve problems.'],
    [4, 'A problem has beaten you for 15 minutes. What do you do?', 'Write what is given, try a simpler case, then ask about the exact step', 'Look at the solution at once', 'Say that you are bad at maths', 'Try the same way again for an hour', 'A clear question about one step teaches more than a full solution.'] ] },
  { t: 'Safe and smart decisions', d: 'Scams, fire, electricity, news, saving', q: [
    [1, 'A message says: "You won! Send us the code that you received." What do you do?', 'Send nothing, and call the company on its official number', 'Send the code quickly', 'Send half of the code', 'Forward it to your friends', 'The code opens your account. A real company never asks for it.'],
    [2, 'You get 100 pounds a week and want something for 600 pounds in 8 weeks. How much must you save each week?', '75 pounds', '60 pounds', '100 pounds', '50 pounds', '600 ÷ 8. You still have 25 to spend.'],
    [2, 'You see shocking news online. What do you do before sharing it?', 'Look for the original source', 'Share it, then check', 'Check that it has many likes', 'Ask a friend if he believes it', 'Number of likes says nothing about truth.'],
    [3, 'Oil in a pan catches fire. What do you do?', 'Turn off the heat and cover the pan with a lid', 'Pour water on it', 'Carry it outside', 'Blow on it', 'Fire needs oxygen. Water makes burning oil jump out. If it grows, get out and call 180.'],
    [4, 'Someone is stuck to a live electric wire. What is the first thing to do?', 'Cut the power from the switch', 'Pull him by the hand', 'Pour water on the wire', 'Put a wet cloth on it', 'If you touch him you get the shock too. Then call an ambulance on 123.'] ] } ] },
{ n: 'Did you know?', how: 'guess', sec: [
  { t: 'Physics around you', d: 'Sky, thunder, ice, space', q: [
    [1, 'Why do you see lightning before you hear thunder?', 'Light is much faster than sound', 'Thunder happens later', 'Your ears are slower than your eyes', 'Clouds stop the sound', 'Sound needs about 3 seconds for each kilometre. Count and you know how far it is!'],
    [2, 'Why is the sky blue?', 'Air scatters blue light more than red', 'It reflects the sea', 'Space is blue', 'Oxygen is a blue gas', 'At sunset the light crosses more air, the blue is gone, and red is left.'],
    [2, 'Why does ice float on water?', 'Water expands when it freezes', 'Ice is colder', 'Ice has no weight', 'There is air under it', 'So ice is less dense. This keeps fish alive under frozen lakes.'],
    [3, 'A metal spoon feels colder than a wooden one in the same room. Why?', 'Metal carries the heat of your hand away faster', 'Metal really is colder', 'Wood makes heat', 'Metal has cold inside', 'Both have the same temperature. Your skin feels how fast it loses heat.'],
    [4, 'Why do astronauts float in the space station?', 'They are falling around the Earth all the time', 'There is no gravity there', 'There is no air there', 'The station is very light', 'Gravity there is still about 90% of ours. The station and the people fall together.'] ] },
  { t: 'Light, sound and heat', d: 'Sunlight, rainbow, ships, microwaves', q: [
    [1, 'How long does sunlight need to reach the Earth?', 'About 8 minutes', 'About 1 second', 'About 1 day', 'No time at all', 'You see the Sun as it was 8 minutes ago.'],
    [2, 'What makes a rainbow?', 'Raindrops split the sunlight into colours', 'Coloured clouds', 'Dust from the desert', 'Reflection of the sea', 'The Sun is always behind you when you see one.'],
    [2, 'Can you hear an explosion in space?', 'No, sound needs matter to travel', 'Yes, very loudly', 'Yes, but later', 'Only near the Sun', 'Films do not tell you this one.'],
    [3, 'Steel sinks. So why does a steel ship float?', 'Its shape pushes away enough water', 'Sea water is magnetic', 'The engines lift it', 'Ship steel is a light kind', 'It floats when the water it pushes away weighs as much as the ship.'],
    [4, 'How does a microwave oven heat food?', 'Its waves make the water molecules move', 'It blows hot air', 'It has a small fire', 'It heats the plate only', 'That is why dry food warms slowly there.'] ] },
  { t: 'Chemistry of daily life', d: 'Onions, soap, rust, diamond, balloons', q: [
    [1, 'Which element is both diamond and the graphite in your pencil made of?', 'Carbon', 'Silicon', 'Iron', 'Lead', 'The same atoms, arranged in different ways.'],
    [1, 'What does iron need to rust?', 'Oxygen and water', 'Only oxygen', 'Only light', 'Only heat', 'Paint and oil protect it by keeping both away.'],
    [2, 'Why do you cry when you cut an onion?', 'It lets out a gas that irritates your eyes', 'Its smell is sad', 'Its juice jumps into your eyes', 'It takes water from the air', 'A cold onion lets out less gas, so put it in the fridge first.'],
    [3, 'How does soap remove oil?', 'One end of its molecule holds oil and the other holds water', 'It burns the oil', 'It turns oil into gas', 'It makes the water hotter', 'Then the water carries the oil away.'],
    [4, 'Hydrogen is lighter than helium. Why do party balloons have helium?', 'Hydrogen burns and can explode', 'Helium is cheaper', 'Hydrogen has a bad smell', 'Helium has a colour', 'Helium does not react with anything around it.'] ] },
  { t: 'Kitchen science', d: 'Apples, bread, salt, air, safety', q: [
    [1, 'Which gas is most of the air you breathe?', 'Nitrogen', 'Oxygen', 'Carbon dioxide', 'Hydrogen', 'About 78%. Oxygen is only about 21%.'],
    [2, 'Why does a cut apple turn brown?', 'It reacts with oxygen', 'It loses its sugar', 'It gets too cold', 'Light burns it', 'Lemon juice slows it down.'],
    [2, 'What makes bread dough rise?', 'Bubbles of carbon dioxide from yeast', 'Water turning into ice', 'Salt growing', 'Air from the oven door', 'Yeast eats sugar and lets the gas out.'],
    [3, 'Why do cold countries put salt on icy roads?', 'Salt water freezes at a lower temperature', 'Salt is hot', 'Salt breaks the ice like stones', 'Salt drinks the ice', 'So the ice melts even below 0 °C.'],
    [4, 'Why must you never mix bleach with vinegar or a toilet cleaner?', 'It gives a poisonous gas', 'It loses its smell', 'It becomes too expensive', 'It turns solid', 'Chlorine gas can hurt your lungs. Use one product at a time, with open windows.'] ] },
  { t: 'Your body and nature', d: 'Skin, heart, bones, octopus, plants', q: [
    [1, 'What is the largest organ of the human body?', 'The skin', 'The liver', 'The brain', 'The heart', 'It can weigh several kilograms.'],
    [2, 'How many times does your heart beat in one day, about?', '100 000', '1 000', '10 000', '10 000 000', '70 beats × 60 minutes × 24 hours.'],
    [2, 'How many bones does an adult have?', '206', '106', '306', '406', 'A baby has more. Some join together as he grows.'],
    [3, 'How many hearts does an octopus have?', '3', '1', '2', '8', 'And its blood is blue, because it uses copper instead of iron.'],
    [4, 'Plants give out oxygen. From which material does it come?', 'Water', 'Carbon dioxide', 'Soil', 'Sugar', 'Light splits the water molecules inside the leaf.'] ] },
  { t: 'Egypt and great minds', d: 'Pyramid, fractions, Eratosthenes, Al-Khwarizmi, Zewail', q: [
    [1, 'Ahmed Zewail won the Nobel Prize in 1999. In which subject?', 'Chemistry', 'Physics', 'Medicine', 'Mathematics', 'He filmed atoms during a reaction, in femtoseconds.'],
    [2, 'The word "algorithm" comes from the name of a scientist. Who?', 'Al-Khwarizmi', 'Ibn Sina', 'Ibn al-Haytham', 'Omar Khayyam', '"Algebra" also comes from the title of his book.'],
    [2, 'For how long was the Great Pyramid the tallest building in the world, about?', '3 800 years', '100 years', '500 years', '10 000 years', 'Until the tower of Lincoln Cathedral in England, in the 14th century.'],
    [3, 'How did the ancient Egyptians usually write a fraction like 3/4?', '1/2 + 1/4', '0.75', '6/8', '75%', 'They used fractions with 1 on top. 2/3 was their famous exception.'],
    [4, 'More than 2200 years ago Eratosthenes measured the size of the Earth from Egypt. What did he use?', 'The shadow of a stick', 'A telescope', 'A ship around the world', 'A map of the stars', 'He compared the Sun in Aswan and in Alexandria on the same day.'] ] } ] }
];
