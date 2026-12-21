export interface Project {
  theme: 'lotto' | 'tech' | 'vee' | 'gogi' | 'family' | 'reno' | 'gamez' | 'esp32' | 'venue' | 'invest';
  eyebrow: string;
  title: string;
  description: string;
  stack: string[];
  status: 'Live' | 'In development' | 'Concept';
  art: 'numbers' | 'symbol' | 'frames';
  numbers?: string[];
  symbol?: string;
  /** Illustration shown in the card banner. */
  artImage?: string;
  /** Client logos shown side by side in the banner instead of one `artImage`. */
  logos?: string[];
  /** Site icon shown beside the title. Every project with a website gets one. */
  icon?: string;
  /** Web addresses for the project; `text` is the address shown on the card. */
  links?: { url: string; text: string }[];
}

export interface Job {
  company: string;
  location?: string;
  role: string;
  start: string;
  end: string;
  industry: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export const OWNER = {
  name: 'William D Beaty',
  title: 'Owner & Primary Developer',
  location: 'Dallas, Texas',
  linkedin: 'https://www.linkedin.com/in/william-beaty-7754636/',
  photo: 'images/william-beaty.jpg',
  summary:
    'Senior Full Stack .NET developer with 15+ years designing and delivering enterprise applications in C#, .NET, MVC, Web API and SQL Server. ' +
    'He has led full-SDLC projects and teams, migrated complex legacy systems, and shipped work for the insurance, logistics and aerospace industries.',
  stats: [
    { value: '15+', label: 'Years building with .NET' },
    { value: '15+', label: 'Years of SQL Server' },
    { value: '10+', label: 'Years of Agile / Scrum' },
    { value: '10', label: 'Companies served' },
  ],
};

export const PROJECTS: Project[] = [
  {
    theme: 'lotto', eyebrow: 'Web app · Lottery tools', title: 'LottoJump', status: 'Live',
    description: 'Pick and save number sets, analyze drawings and explore historical lottery results, with subscriptions built in.',
    stack: ['React', 'Vite', 'MUI', 'ASP.NET Web API', 'SQL Server'],
    art: 'numbers', numbers: ['07', '24', '51'],
    artImage: 'images/projects/lottojump-wide.png',
    icon: 'images/projects/lottojump.png',
    links: [{ url: 'https://lottojump.com/', text: 'lottojump.com' }],
  },
  {
    theme: 'tech', eyebrow: 'Web app · Interview prep', title: 'ITechJump (Mobile Only)', status: 'Live',
    description: 'Search technical interview questions, take practice tests and review your scores. Includes Stripe subscriptions.',
    stack: ['Angular 20', 'C# Web API', 'SQL Server', 'Stripe'],
    art: 'symbol', symbol: '</>',
    artImage: 'images/projects/itechjump-wide.png',
    icon: 'images/projects/itechjump.png',
    links: [{ url: 'https://itechjump.com/', text: 'itechjump.com' }],
  },
  {
    theme: 'gogi', eyebrow: 'Web app · Music events', title: 'DJ Gogi Music Bingo', status: 'Live',
    description: 'Music event software for DJs, venues and hosts, built for Gogi Entertainment: run live Music Bingo games and more.',
    stack: ['Angular', 'ASP.NET', 'C#', 'SQL Server'],
    art: 'symbol', symbol: '♪',
    artImage: 'images/projects/djgogi-portrait.png',
    icon: 'images/projects/djgogi.png',
    links: [{ url: 'https://gogientertainment.com/', text: 'gogientertainment.com' }],
  },
  {
    theme: 'family', eyebrow: 'Game · Family', title: 'Music Bingo Family Game', status: 'In development',
    description: 'A music bingo game for the whole family: listen to the songs, mark your card and call BINGO.',
    stack: [],
    art: 'symbol', symbol: '♫',
    artImage: 'images/projects/family-music-bingo-wide.png',
    icon: 'images/projects/family-music-bingo.png',
    links: [{ url: 'https://f2mb.gogientertainment.com/', text: 'f2mb.gogientertainment.com' }],
  },
  {
    theme: 'reno', eyebrow: 'Creative tool', title: 'RENO', status: 'In development',
    description: 'A workspace for writing film and comic scripts, organizing scenes and dialogue, and planning storyboard panels.',
    stack: ['C#', '.NET', 'SQL Server'],
    art: 'frames',
    artImage: 'images/projects/reno.jpg',
  },
  {
    theme: 'gamez', eyebrow: 'Games · Sonik Gamez', title: 'SonikGamez', status: 'Live',
    description: 'Browser games from SonikKode, including a branching life-choice game where career and money decisions shape where you end up.',
    stack: ['Blazor WebAssembly', 'C#', 'ASP.NET', 'SQL Server'],
    art: 'symbol', symbol: '✦',
    artImage: 'images/projects/sonikgamez-dragon.webp',
    icon: 'images/projects/sonikgamez.png',
    links: [
      { url: 'https://sonikgamez.com/', text: 'sonikgamez.com' },
      { url: 'https://invest.sonikgamez.com/', text: 'invest.sonikgamez.com' },
      { url: 'https://kids.sonikgamez.com/', text: 'kids.sonikgamez.com' },
    ],
  },
  {
    theme: 'vee', eyebrow: 'Web app · Visual discovery', title: 'VeeJump', status: 'Live',
    description: 'The Amazing Image Roller: auto-scroll curated photos from around the internet, then personalize your feed once your preferences are saved.',
    stack: ['Angular', 'PWA', 'ASP.NET', 'SQL Server'],
    art: 'symbol', symbol: '▶',
    artImage: 'images/projects/veejump-banner.png',
    icon: 'images/projects/veejump.png',
    links: [{ url: 'https://veejump.com/', text: 'veejump.com' }],
  },
  {
    theme: 'esp32', eyebrow: 'Electronics · ESP32 Beginner Lab', title: 'Illuminik', status: 'Live',
    description: 'Learn ESP32 electronics from your first blinking LED to a mini WLED light show and an MP3 player. Try each project free in the Wokwi simulator, then build it for real. Blender and Fusion 360 CAD skills are used with Bambu printers to create the lighting structures.',
    stack: ['ESP32', 'C++', 'PlatformIO', 'Wokwi'],
    art: 'symbol', symbol: '⚡',
    artImage: 'images/projects/illuminik-wide.png',
    icon: 'images/projects/illuminik.png',
    links: [
      { url: '/ESP32WLED/master.html', text: 'sonikkode.com/ESP32WLED' },
      { url: '#', text: 'CAD & 3D printing (coming soon)' }, // TODO: placeholder, replace '#' with the real address
    ],
  },
  {
    theme: 'venue', eyebrow: 'Marketing · Venues', title: 'Venue Marketing', status: 'Live',
    description: 'Advertising for bars, restaurants and event venues: promote specials, live shows and upcoming events to the people most likely to walk in.',
    stack: [],
    art: 'symbol', symbol: '★',
    logos: ['images/projects/thai-orange.png', 'images/projects/gogi-time.png'],
    links: [
      { url: 'https://thaiorangelakeworth.com', text: 'thaiorangelakeworth.com' },
      { url: 'https://getgogi.com', text: 'getgogi.com' },
    ],
  },
  {
    theme: 'invest', eyebrow: 'Finance · Education', title: 'Investment Strategies', status: 'Live',
    description: 'A place to learn and compare investment strategies in plain language, from long-term basics to weighing risk against reward. For education only, not financial advice.',
    stack: [],
    art: 'symbol', symbol: '$',
    artImage: 'images/projects/sonikinvest-wide.png',
    links: [{ url: 'https://invest.sonikgamez.com', text: 'invest.sonikgamez.com' }],
  },
];

export const JOBS: Job[] = [
  {
    company: 'Sonik Kode', location: 'Independent consulting', role: 'Owner / Senior Full Stack .NET Developer',
    start: 'Jan 2026', end: 'Present', industry: 'Independent',
    summary: 'Leads independent software projects end to end: requirements, application design, C# REST APIs, SQL Server databases and web front ends.',
    highlights: [
      'LottoJump: React / Vite with MUI and Axios on an ASP.NET Web API and SQL Server backend.',
      'ITechJump: Angular 20 interview platform with a C# Web API, SQL Server and Stripe subscriptions.',
      'Sonik Gamez: browser game prototypes, including SonikKids animal content and SonicFuture.',
      'Invest.SonikGamez.com: an Investments Simulator.',
      'DJ Gogi Music Bingo for GogiEntertainment (Nov 2025 – Jan 2026).',
      'Uses Claude, Cursor, Codex and ChatGPT for coding, debugging, design and creative assets.',
    ],
    stack: ['C#', 'ASP.NET Web API', 'SQL Server', 'React', 'Angular', 'Stripe'],
  },
  {
    company: 'South Seas Data LLC', location: 'Denver, CO', role: 'Senior .NET / C# Developer',
    start: 'Aug 2022', end: 'May 2025', industry: 'Logistics',
    summary: 'Built and modernized warehouse management and custom shipping software, including FedEx label processing.',
    highlights: [
      'Converted the FedEx SOAP API integration to the new REST API.',
      'Built six new applications in Blazor (Razor) with Radzen and DevExpress.',
      'Built new React apps (Axios, Material UI) on REST API backends.',
      'Designed the new-customer rollout process with REST API, Swagger and sandbox.',
      'Mentored junior developers and ran GitLab CI/CD YAML builds.',
    ],
    stack: ['.NET 6–8', 'Blazor', 'React', 'REST API', 'SQL Server', 'GitLab CI/CD'],
  },
  {
    company: 'Alinsco', location: 'Fort Worth, TX', role: 'Senior .NET / C# Developer',
    start: 'Oct 2017', end: 'Aug 2022', industry: 'Insurance',
    summary: 'Rewrote the auto-insurance claims system and maintained the Intelliwrite rating and policy platform.',
    highlights: [
      'Converted legacy C# / VB.NET programs to ASP.NET MVC for the claims system.',
      'Maintained Intelliwrite (C# / Web API) for rating and policy handling.',
      'Designed and supported SQL databases with Entity Framework and LINQ.',
      'Front-end work in Telerik Kendo, jQuery, Vue, Angular 14 and TypeScript.',
    ],
    stack: ['.NET 4.8', 'MVC5', 'WCF', 'REST API', 'WSDL/SOAP', 'EF6', 'Kendo UI', 'Vue', 'SQL Server'],
  },
  {
    company: 'DynCorp International', location: 'Fort Worth, TX', role: 'Senior .NET C# Developer / Application Specialist',
    start: 'May 2016', end: 'Oct 2017', industry: 'Aerospace',
    summary: 'Supported custom aircraft-parts ordering systems for supply chain, aircraft maintenance and logistics.',
    highlights: [
      'Integrated ordering into the logistics system in MVC and WPF.',
      'Added new features to the customer front end.',
      'Practiced acceptance-test-driven development with TFS and TeamCity.',
    ],
    stack: ['.NET 4.7', 'MVC5', 'WPF', 'EF6', 'Kendo UI', 'SQL Server 2014'],
  },
  {
    company: 'Bell Helicopter', location: 'Hurst, TX', role: 'Senior .NET C# Developer (Contractor)',
    start: 'Oct 2013', end: 'May 2016', industry: 'Aerospace',
    summary: 'Modernized aircraft load, inertia-modeling and weight-calculation systems (ASAM / WAVES).',
    highlights: [
      'Moved mainframe PL/I and COBOL applications to C# MVC 5.',
      'Updated weight-calculation systems for the ASAM, DITMCO and WAVES applications.',
      'Worked in an SDLC Agile / Scrum process tracked in Jira.',
    ],
    stack: ['.NET 4.5', 'MVC5', 'DevExpress', 'EF4', 'SQL Server 2012'],
  },
  {
    company: 'Conexis', location: 'Irving, TX', role: 'Senior .NET / C# Developer (Contractor)',
    start: 'Mar 2013', end: 'Oct 2013', industry: 'Healthcare',
    summary: 'Production support and maintenance for the HIPAA-compliant CompLink medical coverage system.',
    highlights: ['Supported SSO with SAML and the MVC 4 web front end.', 'Maintained stored procedures and WCF services.'],
    stack: ['.NET 4.0', 'MVC4', 'WCF', 'SAML', 'SQL Server'],
  },
  {
    company: 'MMC Group / CaseFileXpress', location: 'Dallas, TX', role: 'Senior .NET / C# Developer',
    start: 'Oct 2011', end: 'Mar 2013', industry: 'Legal',
    summary: 'Court case-filing system for Texas and Washington, D.C. courts, including fees and invoice billing.',
    highlights: [
      'Wrote more than 45 stored procedures behind a data-access adapter layer.',
      'Built email services with XSLT attachments (XDocument / XNode).',
      'Audited NIC credit-card authorization and billing.',
    ],
    stack: ['.NET 4.0', 'Web Forms', 'WCF', 'XSLT', 'SQL Server 2008'],
  },
  {
    company: 'DG FastChannel', location: 'Dallas, TX', role: 'Senior .NET / C# Developer (Contractor)',
    start: 'Jun 2011', end: 'Oct 2011', industry: 'Media',
    summary: 'Billing services for media storage: turned a VB Windows app into a C# web application.',
    highlights: ['Built Windows services that call WCF services.', 'Wrote the billing calculation and rating functions.'],
    stack: ['.NET 4.0', 'WCF', 'LINQ to Entities', 'SQL Server 2008'],
  },
  {
    company: 'Mederi Services', location: 'Houston, TX', role: '.NET / C# Developer (Contractor)',
    start: 'Sep 2010', end: 'Jun 2011', industry: 'Healthcare',
    summary: 'Medical claims billing to major insurers, including enhancements to the billing and appeals process.',
    highlights: ['Built WCF services for patient, provider and insurance data.', 'Created daily provider interfaces with SSIS and SSRS.'],
    stack: ['.NET 3.5', 'MVC2', 'WCF', 'SSIS', 'SSRS'],
  },
  {
    company: 'TXU Energy', location: 'Irving, TX', role: '.NET / C# Developer (Contractor)',
    start: 'Apr 2010', end: 'Sep 2010', industry: 'Energy',
    summary: 'Built and deployed the residential and small-business web portals on the Sitecore CMS.',
    highlights: ['Wrote custom web controls connected to WCF middle-tier services.'],
    stack: ['.NET 3.5', 'Sitecore', 'WCF', 'LINQ'],
  },
];

export const SKILLS: SkillGroup[] = [
  { label: 'Languages & frameworks', items: ['C#', '.NET 8 / Core', '.NET Framework 3.5–4.8', 'ASP.NET MVC', 'Web API (REST)', 'Blazor', 'WCF', 'WPF', 'Razor', 'LINQ'] },
  { label: 'Front end', items: ['Angular', 'React', 'Vue', 'TypeScript', 'JavaScript', 'MUI', 'Vite', 'HTML5', 'CSS3', 'jQuery'] },
  { label: 'Data', items: ['SQL Server (2000–2018+)', 'Stored procedures & tuning', 'Entity Framework / EF Core', 'ADO.NET', 'SSIS', 'SSRS', 'Oracle'] },
  { label: 'Cloud & DevOps', items: ['GitHub Actions', 'Azure App Services', 'Azure DevOps', 'GitLab CI/CD', 'TFS', 'SVN'] },
  { label: 'UI suites & tools', items: ['Visual Studio 2022', 'VS Code', 'Cursor', 'DevExpress', 'Telerik Kendo UI', 'Radzen', 'ReSharper'] },
  { label: 'AI-assisted development', items: ['Claude', 'Cursor', 'OpenAI Codex', 'ChatGPT', 'NotebookLM'] },
];
