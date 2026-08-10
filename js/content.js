/* ============================================================
   CONTENT — every word in the world, EN + AR.

   Ported verbatim from the original portfolio (aalshehri.site).
   Wording is deliberately unchanged; only the presentation is new.
   Where the old site's HTML and its JS dictionary disagreed, the
   dictionary wins — that is what actually rendered in the browser.
   ============================================================ */

export const LINKS = {
    email: 'abd.alshehri.2004@gmail.com',
    phone: '+966 53 698 0276',
    phoneHref: 'tel:+966536980276',
    linkedin: 'https://www.linkedin.com/in/abdullah-alshehri-596658250/',
    github: 'https://github.com/iignlu/',
    discord: 'https://discordapp.com/users/iignlu',
    site: 'https://aalshehri.site',
    resume: 'Abdullah_AlshehriCV.pdf',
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
    { id: 'work', block: 'chest_front', at: [38, 0], warp: [15, 0], look: -Math.PI * 0.5 },
    { id: 'path', block: 'rail', at: [0, -40], warp: [0, -28], look: 0 },
    { id: 'awards', block: 'gold_block', at: [0, 41], warp: [0, 28], look: Math.PI },
    { id: 'contact', block: 'portal', at: [0, 64], warp: [0, 50], look: Math.PI },
];

/* Projects, in the order they appear along the village road.
   `theme` drives which blocks the plot is built from. */
export const PROJECTS = [
    {
        id: 'p1', n: '01', theme: 'rail', featured: true,
        chips: { en: ['React', 'Laravel', 'Internal system'], ar: ['React', 'Laravel', 'نظام داخلي'] },
        url: null,
        en: {
            name: 'Train Operations App',
            desc: 'Full-stack app for tracking train trips, wagons and cargo — data entry workflows plus KPI dashboards. Built during my co-op at SAR.',
        },
        ar: {
            name: 'تطبيق عمليات القطارات',
            desc: 'تطبيق متكامل لتتبّع رحلات القطارات والعربات والشحنات — إجراءات إدخال بيانات ولوحات مؤشرات أداء. بُني خلال تدريبي في سار.',
        },
    },
    {
        id: 'p2', n: '02', theme: 'redstone',
        chips: { en: ['Python', 'Automation'], ar: ['Python', 'أتمتة'] },
        url: 'https://github.com/iignlu/job-radar',
        en: {
            name: 'Job Radar',
            desc: 'A bot that finds graduate software and data roles across Saudi Arabia and pushes each one to Telegram with an apply link. Bilingual filtering, zero dependencies, runs free on GitHub Actions.',
        },
        ar: {
            name: 'رادار الوظائف',
            desc: 'بوت يرصد وظائف البرمجة والبيانات المناسبة لحديثي التخرّج في السعودية ويرسل كل وظيفة إلى تلقرام مع رابط التقديم. فلترة ثنائية اللغة، بدون أي اعتماديات، ويعمل مجانًا على GitHub Actions.',
        },
    },
    {
        id: 'p3', n: '03', theme: 'lab',
        chips: { en: ['Python', 'PyTorch', 'Flask'], ar: ['Python', 'PyTorch', 'Flask'] },
        url: 'https://github.com/iignlu/Graduation-Project',
        en: {
            name: 'Diabetic Retinopathy Detection',
            desc: 'A machine-learning model that analyses retinal images to flag early signs of diabetic retinopathy. Four-person capstone project, built with Swin Transformer V2.',
        },
        ar: {
            name: 'الكشف عن اعتلال الشبكية السكري',
            desc: 'نموذج تعلّم آلي يحلّل صور الشبكية لرصد العلامات المبكرة لاعتلال الشبكية السكري. مشروع تخرّج جماعي من أربعة أفراد، مبني على Swin Transformer V2.',
        },
    },
    {
        id: 'p4', n: '04', theme: 'book',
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
        id: 'p5', n: '05', theme: 'design',
        chips: { en: ['Figma', 'UI/UX'], ar: ['Figma', 'UI/UX'] },
        url: 'https://www.figma.com/proto/HelFDeirEXoyU8EMXwmTDv/Portfolio?page-id=0%3A1&node-id=1-2&starting-point-node-id=1%3A2&scaling=scale-down&content-scaling=fixed&t=w2T3VpTPYyWc4i8H-1',
        en: {
            name: 'Portfolio UI Design',
            desc: 'The Figma prototype I designed before building this site — my first end-to-end design-to-code project.',
        },
        ar: {
            name: 'تصميم واجهة البورتفوليو',
            desc: 'النموذج الأولي في Figma الذي صمّمته قبل بناء هذا الموقع — أول مشروع لي من التصميم حتى الكود.',
        },
    },
    {
        id: 'p6', n: '06', theme: 'farm',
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
        id: 'p7', n: '07', theme: 'wiki',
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
        id: 'p8', n: '08', theme: 'old',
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

export const AWARDS = [
    {
        id: 'a1', block: 'gold_block', lead: true,
        en: { t: '1st Place — Programming Contest (CPC)', s: 'Computer Club · 2024' },
        ar: { t: 'المركز الأول — مسابقة البرمجة (CPC)', s: 'نادي الحاسب · 2024' },
    },
    {
        id: 'a2', block: 'iron_block',
        en: { t: 'Certificate of Appreciation — Co-op Training', s: 'Saudi Arabia Railways (SAR)' },
        ar: { t: 'شهادة شكر وتقدير — التدريب التعاوني', s: 'الخطوط الحديدية السعودية (سار)' },
    },
    {
        id: 'a3', block: 'lapis_block',
        en: { t: 'Foundations: Data, Data, Everywhere', s: 'Google' },
        ar: { t: 'Foundations: Data, Data, Everywhere', s: 'Google' },
    },
    {
        id: 'a4', block: 'emerald_block',
        en: { t: 'Python for Data Analysis: Pandas & NumPy', s: 'Coursera' },
        ar: { t: 'Python for Data Analysis: Pandas & NumPy', s: 'Coursera' },
    },
    {
        id: 'a5', block: 'diamond_block',
        en: { t: 'SQL for BigQuery & Cloud SQL', s: 'Google Cloud' },
        ar: { t: 'SQL for BigQuery & Cloud SQL', s: 'Google Cloud' },
    },
];

export const SKILLS = [
    {
        id: 's1', block: 'blue', key: 'about.front',
        v: 'React · JavaScript · HTML · CSS',
    },
    {
        id: 's2', block: 'red', key: 'about.back',
        v: 'Laravel · PHP · Python · SQL',
    },
    {
        id: 's3', block: 'yellow', key: 'about.tools',
        v: 'Git · GitHub · Figma',
    },
];

/* ============================================================
   STRINGS
   `*` keys are the original site's copy, unchanged.
   `ui.*` keys are new — the game chrome the old site never had.
   ============================================================ */
export const T = {
    en: {
        'hero.title': 'Abdullah Alshehri',
        'hero.role': 'Developer',
        'hero.status': 'Available for work',
        'hero.bio': 'I build web applications with React and Laravel. I spent my co-op at Saudi Arabia Railways building internal tools and dashboards for train operations, and I hold a BSc in Computer Science from Jubail Industrial College.',

        'about.label': 'About',
        'about.lead': 'I turn business requirements into software people actually use.',
        'about.p1': 'Most of my work sits where the frontend meets real operational data — forms people fill in every day, workflows that have to be right, and dashboards someone actually makes decisions from.',
        'about.p2': 'React and Laravel are my daily tools; Python and SQL are where I go when the problem is data.',
        'about.front': 'Frontend', 'about.back': 'Backend', 'about.tools': 'Tools',

        'work.label': 'Selected work',
        'work.title': "Things I've built",
        'work.featured': 'Featured',

        'path.label': 'Experience',
        'path.title': "Where I've been",
        'path.org1': 'Saudi Arabia Railways (SAR)',
        'path.r1': 'Co-op Trainee',
        'path.d1': 'Jan 2026 — May 2026',
        'path.b1': 'Built a full-stack web app for tracking train trips, wagons and cargo',
        'path.b2': 'Created data entry forms and automated daily operational workflows',
        'path.b3': 'Designed KPI dashboards for monitoring operational performance',
        'path.b4': 'Turned business requirements into shipped features with the team',
        'path.o2': 'BSc Computer Science',
        'path.col': 'Jubail Industrial College',
        'path.d2': '2021 — 2026',
        'path.loc': 'Abha, Saudi Arabia',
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
        'ui.education': 'Education',
        'ui.stack': 'Stack',
        'ui.reduced': 'Reduced-motion mode: use the hotbar to travel.',
    },
    ar: {
        'hero.title': 'عبدالله الشهري',
        'hero.role': 'مطوّر',
        'hero.status': 'متاح للعمل',
        'hero.bio': 'أبني تطبيقات ويب باستخدام React و Laravel. قضيت تدريبي التعاوني في الخطوط الحديدية السعودية (سار) في بناء أدوات ولوحات مؤشرات داخلية لعمليات القطارات، وأحمل بكالوريوس علوم الحاسب من الكلية الصناعية بالجبيل.',

        'about.label': 'نبذة',
        'about.lead': 'أحوّل متطلبات العمل إلى برمجيات يستخدمها الناس فعلًا.',
        'about.p1': 'معظم عملي يقع عند التقاء الواجهة الأمامية ببيانات التشغيل الحقيقية — نماذج يعبّئها الموظفون كل يوم، وإجراءات لا تحتمل الخطأ، ولوحات مؤشرات يُبنى عليها قرار فعلي.',
        'about.p2': 'React و Laravel أدواتي اليومية، وأتّجه إلى Python و SQL حين تكون المشكلة في البيانات.',
        'about.front': 'الواجهة', 'about.back': 'الخلفية', 'about.tools': 'الأدوات',

        'work.label': 'أعمال مختارة',
        'work.title': 'أشياء بنيتها',
        'work.featured': 'مميّز',

        'path.label': 'الخبرة',
        'path.title': 'أين كنت',
        'path.org1': 'الخطوط الحديدية السعودية (سار)',
        'path.r1': 'متدرّب تعاوني',
        'path.d1': 'يناير 2026 — مايو 2026',
        'path.b1': 'بنيت تطبيق ويب متكامل لتتبّع رحلات القطارات والعربات والشحنات',
        'path.b2': 'أنشأت نماذج إدخال بيانات وأتمتة لإجراءات التشغيل اليومية',
        'path.b3': 'صمّمت لوحات مؤشرات أداء لمتابعة الأداء التشغيلي',
        'path.b4': 'حوّلت متطلبات العمل إلى مزايا جاهزة بالعمل مع الفريق',
        'path.o2': 'بكالوريوس علوم الحاسب',
        'path.col': 'الكلية الصناعية بالجبيل',
        'path.d2': '2021 — 2026',
        'path.loc': 'أبها، السعودية',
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
        'ui.education': 'التعليم',
        'ui.stack': 'الأدوات',
        'ui.reduced': 'وضع تقليل الحركة: استخدم الشريط السفلي للتنقّل.',
    },
};
