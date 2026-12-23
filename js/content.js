/* ============================================================
   CONTENT — every word in the world, EN + AR.

   Facts come from aalshehri.site and the CV it links to; nothing
   here should claim more than those do. The world, the plain page
   and the inventory all read from this file. The one other copy is
   the <noscript> block in index.html — keep it in step.
   ============================================================ */

export const LINKS = {
    email: 'abd.alshehri.2004@gmail.com',
    phone: '+966 53 698 0276',
    phoneHref: 'tel:+966536980276',
    linkedin: 'https://www.linkedin.com/in/abdullah-alshehri-596658250/',
    github: 'https://github.com/iignlu/',
    discord: 'https://discordapp.com/users/iignlu',
    site: 'https://aalshehri.site',
    resume: 'https://aalshehri.site/Abdullah_Alshehri_CV.pdf',
};

/* Areas are also the hotbar slots, in order.
   `at`   — the centre, used to work out which area you are standing in.
   `warp` — where the hotbar actually drops you: outside the door,
            facing the thing you came to read.
   `look` — 0 north, PI south, PI/2 west, -PI/2 east. */
export const AREAS = [
    // on the road, facing up it: walk forward and you arrive at the lit
    // centrepiece with the name floating over it
    { id: 'spawn', block: 'grass_top', at: [0, 0], warp: [0, 20], look: 0 },
    { id: 'about', block: 'crafting_top', at: [-38, 0], warp: [-27, 0], look: Math.PI * 0.5 },
    { id: 'work', block: 'chest_front', at: [45, 0], warp: [15, 0], look: -Math.PI * 0.5 },
    { id: 'path', block: 'rail', at: [0, -27], warp: [0, -14], look: 0 },
    { id: 'awards', block: 'gold_block', at: [0, 41], warp: [0, 28], look: Math.PI },
    { id: 'contact', block: 'portal', at: [0, 64], warp: [0, 50], look: Math.PI },
];

/* Projects, in the order they appear along the village road. The
   featured ones are the selected work and get the plots nearest spawn;
   the rest follow as earlier work.
   `theme` drives which blocks the plot is built from. */
export const PROJECTS = [
    {
        id: 'p1', n: '01', theme: 'router', featured: true,
        chips: { en: ['Python', 'NLP', 'OpenAI API', 'Private project'], ar: ['Python', 'NLP', 'OpenAI API', 'مشروع خاص'] },
        url: null,
        en: {
            name: 'Harf',
            desc: 'A routing layer that reads each Arabic customer request, works out what is being asked, and sends it down the most cost-effective safe path: an approved answer, a lightweight model or a large one. It cut cost by 36% at near-identical quality — 4.92 vs 4.94 out of 5, measured on 183 questions. 1st place at Venture X 26, where I was Team Lead.',
        },
        ar: {
            name: 'حَرف',
            desc: 'طبقة توجيه تقرأ كل طلب عربي من العملاء، وتحدّد المطلوب فعلًا، وترسله إلى المسار الآمن الأوفر: إجابة معتمدة أو نموذج خفيف أو نموذج كبير. خفّضت التكلفة 36% بجودة شبه مطابقة — 4.92 مقابل 4.94 من 5، قياسًا على 183 سؤالًا. المركز الأول في Venture X 26، وكنت قائد الفريق.',
        },
    },
    {
        id: 'p2', n: '02', theme: 'speech', featured: true,
        chips: { en: ['Live site', 'Private project'], ar: ['موقع حي', 'مشروع خاص'] },
        url: 'https://lughati.site',
        en: {
            name: 'Lughati',
            desc: 'A free platform for learning English, French and Spanish, with an Arabic interface. The site is live; the code is private.',
        },
        ar: {
            name: 'لُغتي',
            desc: 'منصة مجانية لتعلّم الإنجليزية والفرنسية والإسبانية بواجهة عربية. الموقع يعمل الآن، والكود خاص.',
        },
    },
    {
        id: 'p3', n: '03', theme: 'redstone', featured: true,
        chips: { en: ['Python', 'GitHub Actions', 'Public repo'], ar: ['Python', 'GitHub Actions', 'مستودع عام'] },
        url: 'https://github.com/iignlu/job-radar',
        en: {
            name: 'Job Radar',
            desc: 'A bot that finds software and data roles for new graduates in Saudi Arabia and pushes each one to Telegram with an apply link. Every posting passes through seven filter layers. Runs free on GitHub Actions.',
        },
        ar: {
            name: 'رادار الوظائف',
            desc: 'بوت يرصد وظائف البرمجة والبيانات لحديثي التخرّج في السعودية ويرسل كل وظيفة إلى تلقرام مع رابط التقديم. يمرّ كل إعلان بسبع طبقات فلترة، ويعمل مجانًا على GitHub Actions.',
        },
    },
    {
        id: 'p4', n: '04', theme: 'lab', featured: true,
        chips: { en: ['Python', 'PyTorch', 'Flask'], ar: ['Python', 'PyTorch', 'Flask'] },
        url: 'https://github.com/iignlu/Graduation-Project',
        en: {
            name: 'Diabetic Retinopathy Grading',
            desc: 'My graduation project, built in a team of four: a Swin Transformer V2 model that grades diabetic retinopathy from retinal images. A research project, not a medical device.',
        },
        ar: {
            name: 'تصنيف اعتلال الشبكية السكري',
            desc: 'مشروع تخرّجي ضمن فريق من أربعة: نموذج Swin Transformer V2 يصنّف درجة اعتلال الشبكية السكري من صور الشبكية. مشروع بحثي وليس جهازًا طبيًا.',
        },
    },
    {
        id: 'p5', n: '05', theme: 'rail',
        chips: { en: ['React', 'Laravel', 'Internal system'], ar: ['React', 'Laravel', 'نظام داخلي'] },
        url: null,
        en: {
            name: 'Train Operations App',
            desc: 'A web app for tracking train trips, wagons and cargo — data entry workflows plus KPI dashboards. Built during my co-op at SAR.',
        },
        ar: {
            name: 'تطبيق عمليات القطارات',
            desc: 'تطبيق ويب لتتبّع رحلات القطارات والعربات والشحنات — إجراءات إدخال بيانات ولوحات مؤشرات أداء. بُني خلال تدريبي في سار.',
        },
    },
    {
        id: 'p6', n: '06', theme: 'book',
        chips: { en: ['React', 'TypeScript', 'Supabase'], ar: ['React', 'TypeScript', 'Supabase'] },
        url: 'https://appbookflow.netlify.app/',
        en: {
            name: 'BookFlow',
            desc: 'An appointment booking app — role-based auth, real-time updates, file attachments and an admin dashboard for managing slots. Built to work through a full-stack project end to end.',
        },
        ar: {
            name: 'BookFlow — حجز المواعيد',
            desc: 'تطبيق لحجز المواعيد — صلاحيات حسب الدور، وتحديثات فورية، وإرفاق ملفات، ولوحة تحكم لإدارة الأوقات المتاحة. بنيته لأخوض مشروعًا متكاملًا من أوله لآخره.',
        },
    },
    {
        id: 'p7', n: '07', theme: 'design',
        chips: { en: ['Figma', 'UI/UX'], ar: ['Figma', 'UI/UX'] },
        url: 'https://www.figma.com/proto/HelFDeirEXoyU8EMXwmTDv/Portfolio?page-id=0%3A1&node-id=1-2&starting-point-node-id=1%3A2&scaling=scale-down&content-scaling=fixed&t=w2T3VpTPYyWc4i8H-1',
        en: {
            name: 'Portfolio UI Design',
            desc: 'The Figma prototype I designed before building aalshehri.site — my first end-to-end design-to-code project.',
        },
        ar: {
            name: 'تصميم واجهة البورتفوليو',
            desc: 'النموذج الأولي في Figma الذي صمّمته قبل بناء aalshehri.site — أول مشروع لي من التصميم حتى الكود.',
        },
    },
    {
        id: 'p8', n: '08', theme: 'farm',
        chips: { en: ['Figma', 'IoT'], ar: ['Figma', 'IoT'] },
        url: 'https://www.figma.com/proto/iD14fiTcvIa8p8SMMcsFm0/Plant-Watering?node-id=1-1810&p=f&t=OsQGeEC3eX3hdjmR-1&scaling=scale-down&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=6%3A28',
        en: {
            name: 'Plant Watering System',
            desc: 'Mobile UI for an IoT plant monitor — soil-moisture tracking and watering alerts. Built for my HCI course.',
        },
        ar: {
            name: 'نظام ري النباتات',
            desc: 'واجهة جوال لنظام إنترنت أشياء لمراقبة النبات — تتبّع رطوبة التربة وتنبيهات الري. لمقرر تفاعل الإنسان والحاسب.',
        },
    },
    {
        id: 'p9', n: '09', theme: 'wiki',
        chips: { en: ['UI/UX', 'Competition'], ar: ['UI/UX', 'مسابقة'] },
        url: 'https://www.figma.com/proto/PzD6Wcc2sbsnxttANUyABM/CSIT-Project?node-id=33-382&p=f&t=eLSFOh6CJA3QyLi9-1&scaling=scale-down&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=2%3A2120',
        en: {
            name: 'Wikipedia Redesign',
            desc: "A UI/UX competition entry modernising Wikipedia's interface, focused on readability and navigation.",
        },
        ar: {
            name: 'إعادة تصميم ويكيبيديا',
            desc: 'مشاركة في مسابقة تصميم واجهات لتحديث واجهة ويكيبيديا، بتركيز على سهولة القراءة والتنقّل.',
        },
    },
    {
        id: 'p10', n: '10', theme: 'old',
        chips: { en: ['HTML', 'CSS'], ar: ['HTML', 'CSS'] },
        url: 'https://alshehri-portfolio.netlify.app/',
        en: {
            name: 'Portfolio v1',
            desc: 'My first portfolio, built with vanilla HTML and CSS. Where it all started.',
        },
        ar: {
            name: 'البورتفوليو — الإصدار الأول',
            desc: 'أول بورتفوليو لي، مبني بـ HTML و CSS خام. من هنا بدأت الحكاية.',
        },
    },
];

/* `win: true` goes on the front row of the Trophy Hall; everything
   else is a certificate along its side walls. */
export const AWARDS = [
    {
        id: 'a1', block: 'gold_block', win: true,
        en: { t: '1st Place — Cloud & Infrastructure, Venture X 26', s: 'Team Lead · Future Technology Club, King Saud University · 2026' },
        ar: { t: 'المركز الأول — البنية التحتية والحوسبة السحابية، Venture X 26', s: 'قائد الفريق · نادي تقنية المستقبل بجامعة الملك سعود · 2026' },
    },
    {
        id: 'a2', block: 'gold_block', win: true,
        en: { t: '1st Place — Financial Solutions, Sakanthon 26', s: 'Team Lead · 350+ teams · Sakan Foundation · 2026' },
        ar: { t: 'المركز الأول — الحلول التمويلية، سكنثون 26', s: 'قائد الفريق · أكثر من 350 فريقًا · مؤسسة سكن · 2026' },
    },
    {
        id: 'a3', block: 'gold_block', win: true,
        en: { t: '1st Place — Programming Contest (CPC)', s: 'Computer Club · 2024' },
        ar: { t: 'المركز الأول — مسابقة البرمجة (CPC)', s: 'نادي الحاسب · 2024' },
    },
    {
        id: 'a4', block: 'emerald_block',
        en: { t: 'Fundamentals of Accelerated Computing with CUDA C++', s: 'NVIDIA · Final assessment 100/100' },
        ar: { t: 'Fundamentals of Accelerated Computing with CUDA C++', s: 'NVIDIA · التقييم النهائي 100/100' },
    },
    {
        id: 'a5', block: 'emerald_block',
        en: { t: 'Fundamentals of Accelerated Computing with CUDA Python', s: 'NVIDIA' },
        ar: { t: 'Fundamentals of Accelerated Computing with CUDA Python', s: 'NVIDIA' },
    },
    {
        id: 'a6', block: 'emerald_block',
        en: { t: 'The Art of Compressing LLMs: Pruning, Distillation, and Quantization Demystified', s: 'NVIDIA' },
        ar: { t: 'The Art of Compressing LLMs: Pruning, Distillation, and Quantization Demystified', s: 'NVIDIA' },
    },
    {
        id: 'a7', block: 'diamond_block',
        en: { t: 'SQL for BigQuery & Cloud SQL', s: 'Google Cloud' },
        ar: { t: 'SQL for BigQuery & Cloud SQL', s: 'Google Cloud' },
    },
    {
        id: 'a8', block: 'lapis_block',
        en: { t: 'Foundations: Data, Data, Everywhere', s: 'Google' },
        ar: { t: 'Foundations: Data, Data, Everywhere', s: 'Google' },
    },
    {
        id: 'a9', block: 'lapis_block',
        en: { t: 'Python for Data Analysis: Pandas & NumPy', s: 'Coursera' },
        ar: { t: 'Python for Data Analysis: Pandas & NumPy', s: 'Coursera' },
    },
    {
        id: 'a10', block: 'iron_block',
        en: { t: 'Certificate of Appreciation — Co-op Training', s: 'Saudi Arabia Railways (SAR)' },
        ar: { t: 'شهادة شكر وتقدير — التدريب التعاوني', s: 'الخطوط الحديدية السعودية (سار)' },
    },
];

/* Newest first. Each entry is a board in the Rail Yard (`id` is its
   hotspot) and a card in the inventory. */
export const EXPERIENCE = [
    { id: 'nextera', icon: 'diamond_block', org: 'path.org0', role: 'path.r0', date: 'path.d0', tag: 'path.now', bullets: ['path.b0a', 'path.b0b'] },
    { id: 'sar', icon: 'rail', org: 'path.org1', role: 'path.r1', date: 'path.d1', tag: 'path.past', bullets: ['path.b1', 'path.b2', 'path.b3', 'path.b4'] },
];

export const SKILLS = [
    {
        id: 's1', block: 'blue', key: 'about.web',
        v: 'React · Laravel · C# · .NET',
    },
    {
        id: 's2', block: 'red', key: 'about.ai',
        v: 'Python · PyTorch · NLP · SQL',
    },
    {
        id: 's3', block: 'yellow', key: 'about.tools',
        v: 'Git · GitHub Actions · Power BI · Figma',
    },
];

/* ============================================================
   STRINGS
   `ui.*` keys are the game chrome; everything else is content.
   ============================================================ */
export const T = {
    en: {
        'hero.title': 'Abdullah Alshehri',
        'hero.role': 'Software Engineer',
        'hero.status': 'Now: Software Engineer at NextEra',
        'hero.bio': 'Software Engineer at NextEra, the joint venture between Aramco Digital and LTIMindtree, since October 2026. I build software and applied AI, and I led my teams to first place at both Venture X and Sakanthon. Computer Science graduate of Jubail Industrial College.',

        'about.label': 'About',
        'about.lead': 'I turn business requirements into software people actually use.',
        'about.p1': 'I like working on the whole problem rather than one layer of it — the app people use every day, the workflows that have to be right behind it, and the model or pipeline that makes it worth using at all.',
        'about.p2': 'React and Laravel for product work; Python when the problem is data or a model — a Swin Transformer V2 that grades retinal scans, and an Arabic layer that routes each request to the cheapest path still able to answer it well.',
        'about.p3': "I've led teams to first place twice — at Venture X 2026, and at Sakanthon 2026 against 350+ teams — setting the technical direction and coordinating the work from idea to final pitch.",
        'about.web': 'Web', 'about.ai': 'AI & Data', 'about.tools': 'Tools',

        'work.label': 'Selected work',
        'work.title': "Things I've built",
        'work.featured': 'Selected',
        'work.earlier': 'More work',

        'path.label': 'Experience',
        'path.title': "Where I've been",
        'path.now': 'Current role',
        'path.past': 'Previous training',
        'path.org0': 'NextEra (Aramco Digital & LTIMindtree)',
        'path.r0': 'Software Engineer',
        'path.d0': 'Oct 2026 — Present',
        'path.b0a': 'On the Government & Giga-Projects delivery portfolio, serving public-sector and Vision 2030 giga-project clients',
        'path.b0b': 'Completed a 65-day intensive graduate engineering program in C#/.NET, cloud computing and generative AI',
        'path.org1': 'Saudi Arabia Railways (SAR)',
        'path.r1': 'Co-op Trainee',
        'path.d1': 'Jan 2026 — May 2026',
        'path.b1': 'Built a 9-page Power BI dashboard tracking fleet assets across sites, using DAX on daily Excel exports',
        'path.b2': 'Built a train operations web app with React and Laravel to track trips, wagons and cargo',
        'path.b3': 'Created data entry forms and automated daily operational workflows',
        'path.b4': 'Turned business requirements into shipped features with the team',
        'path.o2': 'BSc Computer Science',
        'path.col': 'Jubail Industrial College',
        'path.d2': '2021 — 2026',
        'path.loc': 'Saudi Arabia',
        'path.awards': 'Achievements & certificates',

        'contact.label': 'Contact',
        'contact.title': "Let's talk",
        'contact.sub': 'Have a role, a project, or just want to say hi?',

        /* --- area names, on signposts and in the hotbar --- */
        'area.spawn': 'Spawn',
        'area.about': 'Workshop',
        'area.work': 'Project Village',
        'area.path': 'Rail Yard',
        'area.awards': 'Trophy Hall',
        'area.contact': 'Contact Portal',

        /* --- game chrome --- */
        'ui.click': 'Click to play',
        'ui.loading': 'Building the world',
        'ui.tapMove': 'Drag to look · stick to walk',
        'ui.interact': 'Read',
        'ui.open': 'Open',
        'ui.openLink': 'Open project',
        'ui.close': 'Close',
        'ui.esc': 'Esc to close',
        'ui.inventory': 'Inventory',
        'ui.invHint': 'Everything on this site, as plain text',
        'ui.controls': 'Controls',
        'ui.move': 'Move',
        'ui.look': 'Look',
        'ui.jump': 'Jump',
        'ui.sprint': 'Sprint',
        'ui.use': 'Read sign / open chest',
        'ui.warp': 'Travel to area',
        'ui.lang': 'Language',
        'ui.time': 'Day / night',
        'ui.sound': 'Sound',
        'ui.on': 'on', 'ui.off': 'off',
        'ui.mouse': 'Mouse',
        'ui.hint': 'Walk with WASD. Press E on anything with a glowing outline.',
        'ui.found': 'You found',
        'ui.achieve': 'Achievement Unlocked!',
        'ui.explored': 'Explored',
        'ui.allFound': 'World Complete — every area explored',
        'ui.copy': 'Copy',
        'ui.copied': 'Copied',
        'ui.resume': 'Download resume',
        'ui.back': 'Back to spawn',
        'ui.skip': 'Read as a normal page',
        'ui.region': 'KSA',
        'ui.education': 'Education',
        'ui.stack': 'Stack',
        'ui.reduced': 'Reduced-motion mode: use the hotbar to travel.',
    },
    ar: {
        'hero.title': 'عبدالله الشهري',
        'hero.role': 'مهندس برمجيات',
        'hero.status': 'حاليًا: مهندس برمجيات في NextEra',
        'hero.bio': 'مهندس برمجيات في NextEra، المشروع المشترك بين أرامكو الرقمية و LTIMindtree، منذ أكتوبر 2026. أبني البرمجيات وحلول الذكاء الاصطناعي التطبيقية، وقدت فريقي إلى المركز الأول في Venture X وفي سكنثون. خريج علوم حاسب من الكلية الصناعية بالجبيل.',

        'about.label': 'نبذة',
        'about.lead': 'أحوّل متطلبات العمل إلى برمجيات يستخدمها الناس فعلًا.',
        'about.p1': 'أفضّل العمل على المشكلة كاملة لا على طبقة واحدة منها: التطبيق الذي يستخدمه الناس كل يوم، والإجراءات التي لا تحتمل الخطأ خلفه، والنموذج الذي يجعل استخدامه ذا قيمة فعلية.',
        'about.p2': 'React و Laravel لبناء المنتج، و Python حين تكون المشكلة في البيانات أو في النماذج: نموذج Swin Transformer V2 يصنّف صور الشبكية، وطبقة عربية توجّه كل طلب إلى المسار الأقل تكلفة دون التفريط في جودة الإجابة.',
        'about.p3': 'قدت فريقين إلى المركز الأول: في Venture X 2026، وفي سكنثون 2026 الذي تنافس فيه أكثر من 350 فريقًا — أحدد التوجّه التقني وأنسّق العمل من الفكرة حتى العرض النهائي.',
        'about.web': 'الويب', 'about.ai': 'الذكاء والبيانات', 'about.tools': 'الأدوات',

        'work.label': 'أعمال مختارة',
        'work.title': 'أشياء بنيتها',
        'work.featured': 'مختار',
        'work.earlier': 'أعمال أخرى',

        'path.label': 'الخبرة',
        'path.title': 'محطّاتي',
        'path.now': 'الوظيفة الحالية',
        'path.past': 'تدريب سابق',
        'path.org0': 'NextEra (أرامكو الرقمية و LTIMindtree)',
        'path.r0': 'مهندس برمجيات',
        'path.d0': 'أكتوبر 2026 — الآن',
        'path.b0a': 'ضمن محفظة مشاريع الحكومة والمشاريع العملاقة، التي تخدم جهات القطاع العام ومشاريع رؤية 2030 العملاقة',
        'path.b0b': 'أنهيت برنامجًا هندسيًا مكثّفًا للخريجين مدته 65 يومًا في C#/.NET والحوسبة السحابية والذكاء الاصطناعي التوليدي',
        'path.org1': 'الخطوط الحديدية السعودية (سار)',
        'path.r1': 'متدرّب تعاوني',
        'path.d1': 'يناير 2026 — مايو 2026',
        'path.b1': 'بنيت داشبورد Power BI من 9 صفحات لتتبّع أصول الأسطول في مختلف المواقع، باستخدام DAX على ملفات Excel تُصدَّر يوميًا',
        'path.b2': 'بنيت تطبيق ويب لعمليات القطارات باستخدام React و Laravel لتتبّع الرحلات والعربات والشحنات',
        'path.b3': 'أنشأت نماذج إدخال البيانات وأتمتت إجراءات التشغيل اليومية',
        'path.b4': 'حوّلت متطلبات العمل إلى مزايا جاهزة بالعمل مع الفريق',
        'path.o2': 'بكالوريوس علوم الحاسب',
        'path.col': 'الكلية الصناعية بالجبيل',
        'path.d2': '2021 — 2026',
        'path.loc': 'السعودية',
        'path.awards': 'الإنجازات والشهادات',

        'contact.label': 'تواصل',
        'contact.title': 'لنتحدث',
        'contact.sub': 'عندك وظيفة أو مشروع أو ودّك تسلّم؟',

        'area.spawn': 'نقطة البداية',
        'area.about': 'الورشة',
        'area.work': 'قرية المشاريع',
        'area.path': 'ساحة القطارات',
        'area.awards': 'قاعة الإنجازات',
        'area.contact': 'بوابة التواصل',

        'ui.click': 'اضغط للعب',
        'ui.loading': 'يجري بناء العالم',
        'ui.tapMove': 'اسحب للنظر · العصا للمشي',
        'ui.interact': 'اقرأ',
        'ui.open': 'افتح',
        'ui.openLink': 'افتح المشروع',
        'ui.close': 'إغلاق',
        'ui.esc': 'Esc للإغلاق',
        'ui.inventory': 'الحقيبة',
        'ui.invHint': 'كل محتوى الموقع كنصّ عادي',
        'ui.controls': 'التحكم',
        'ui.move': 'الحركة',
        'ui.look': 'النظر',
        'ui.jump': 'القفز',
        'ui.sprint': 'الركض',
        'ui.use': 'اقرأ لوحة / افتح صندوق',
        'ui.warp': 'الانتقال لمنطقة',
        'ui.lang': 'اللغة',
        'ui.time': 'ليل / نهار',
        'ui.sound': 'الصوت',
        'ui.on': 'مفعّل', 'ui.off': 'مطفأ',
        'ui.mouse': 'الفأرة',
        'ui.hint': 'تحرّك بـ WASD. اضغط E على أي شيء له إطار مضيء.',
        'ui.found': 'اكتشفت',
        'ui.achieve': 'إنجاز جديد!',
        'ui.explored': 'استكشفت',
        'ui.allFound': 'اكتمل العالم — استكشفت كل المناطق',
        'ui.copy': 'نسخ',
        'ui.copied': 'تم النسخ',
        'ui.resume': 'تحميل السيرة الذاتية',
        'ui.back': 'العودة للبداية',
        'ui.skip': 'اقرأ الموقع كصفحة عادية',
        'ui.region': 'السعودية',
        'ui.education': 'التعليم',
        'ui.stack': 'الأدوات',
        'ui.reduced': 'وضع تقليل الحركة: استخدم الشريط السفلي للتنقّل.',
    },
};
