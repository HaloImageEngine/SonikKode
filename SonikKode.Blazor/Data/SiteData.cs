namespace SonikKode.Blazor.Data;

public enum ArtKind { Numbers, Symbol, Frames }

/// <summary>A web address for a project; <c>Text</c> is the address shown on the card.</summary>
public record ProjectLink(string Url, string Text);

/// <summary>A named drop-down of links on a project card; <c>Label</c> is the button text.</summary>
public record LinkGroup(string Label, ProjectLink[] Links);

/// <summary>
/// A studio project. Every project with a website gets an <c>Icon</c> and its <c>Links</c>.
/// <c>Logos</c> shows several client logos side by side in the banner instead of one <c>ArtImage</c>.
/// <c>Home</c> makes the card title a link to the project's own page on this site.
/// <c>LinkGroups</c> adds one drop-down per group under the plain links.
/// </summary>
public record Project(
    string Theme, string Eyebrow, string Title, string Status, string Description,
    string[] Stack, ArtKind Art, string[]? Numbers = null, string? Symbol = null,
    string? Icon = null, ProjectLink[]? Links = null, string? ArtImage = null, string[]? Logos = null,
    string? Home = null, LinkGroup[]? LinkGroups = null);

public record Job(
    string Company, string? Location, string Role, string Start, string End, string Industry,
    string Summary, string[] Highlights, string[] Stack);

/// <summary>
/// A group of skills on the Toolkit card. <c>Link</c> adds a "read more" link under the tags;
/// <c>ItemLinks</c> turns the named tags into links (tag text → web address).
/// </summary>
public record SkillGroup(string Label, string[] Items, ProjectLink? Link = null,
    IReadOnlyDictionary<string, string>? ItemLinks = null);

public record Stat(string Value, string Label);

public static class SiteData
{
    // Site version, shown in the footer. Same numbering as the commits: C<YYMMDD>.<NN>
    public const string Version = "C261226.01";

    public const string OwnerName = "William D Beaty";
    public const string OwnerTitle = "Owner & Primary Developer";
    public const string LinkedIn = "https://www.linkedin.com/in/william-beaty-7754636/";
    public const string Photo = "images/william-beaty.jpg";

    public const string OwnerSummary =
        "Senior Full Stack .NET developer with 15+ years designing and delivering enterprise applications in C#, .NET, MVC, Web API and SQL Server. " +
        "He has led full-SDLC projects and teams, migrated complex legacy systems, and shipped work for the insurance, logistics and aerospace industries.";

    public static readonly Stat[] Stats =
    [
        new("15+", "Years building with .NET"),
        new("15+", "Years of SQL Server"),
        new("10+", "Years of Agile / Scrum"),
        new("10", "Companies served"),
    ];

    public static readonly string[] Industries =
        ["Insurance", "Logistics", "Aerospace", "Healthcare", "Legal", "Media", "Energy"];

    public static readonly Project[] Projects =
    [
        new("lotto", "Web app · Lottery tools", "LottoJump", "Live",
            "Pick and save number sets, analyze drawings and explore historical lottery results, with subscriptions built in.",
            ["React", "Vite", "MUI", "ASP.NET Web API", "SQL Server"], ArtKind.Numbers, Numbers: ["07", "24", "51"],
            Icon: "images/projects/lottojump.png",
            ArtImage: "images/projects/lottojump-wide.png",
            Links: [new("https://lottojump.com/", "lottojump.com")]),
        new("tech", "Web app · Interview prep", "ITechJump (Mobile Only)", "Live",
            "Search technical interview questions, take practice tests and review your scores. Includes Stripe subscriptions.",
            ["Angular 20", "C# Web API", "SQL Server", "Stripe"], ArtKind.Symbol, Symbol: "</>",
            Icon: "images/projects/itechjump.png",
            ArtImage: "images/projects/itechjump-wide.png",
            Links: [new("https://itechjump.com/", "itechjump.com")]),
        new("gogi", "Web app · Music events", "DJ Gogi Music Bingo", "Live",
            "Music event software for DJs, venues and hosts, built for Gogi Entertainment: run live Music Bingo games and more.",
            ["Angular", "ASP.NET", "C#", "SQL Server"], ArtKind.Symbol, Symbol: "♪",
            Icon: "images/projects/djgogi.png",
            ArtImage: "images/projects/djgogi-portrait.png",
            LinkGroups:
            [
                new("djgogi.com",
                [
                    new("https://djgogi.com/", "djgogi.com"),
                    new("https://djgogi.com/musicbingo", "Music Bingo"),
                    new("https://djgogi.com/#events", "Upcoming events"),
                    new("https://djgogi.com/whyhiredjgogi", "Why hire DJ Gogi?"),
                    new("https://djgogi.com/roller", "Roller"),
                    new("https://djgogi.com/#contact", "Book DJ Gogi"),
                    new("https://gogientertainment.com/", "gogientertainment.com"),
                    new("https://gogientertainment.com/#features", "Gogi Entertainment products"),
                ]),
                new("YouTube · Gogi Time",
                [
                    new("https://www.youtube.com/@gogitime", "youtube.com/@gogitime"),
                    new("https://www.youtube.com/@gogitime/videos", "Videos"),
                    new("https://www.youtube.com/@gogitime?sub_confirmation=1", "Subscribe"),
                ]),
            ]),
        new("family", "Game · Family", "Music Bingo Family Game", "In development",
            "A music bingo game for the whole family: listen to the songs, mark your card and call BINGO.",
            [], ArtKind.Symbol, Symbol: "♫",
            Icon: "images/projects/family-music-bingo.png",
            ArtImage: "images/projects/family-music-bingo-wide.png",
            Links: [new("http://f2mb.gogientertainment.com/", "f2mb.gogientertainment.com")]),
        new("reno", "Creative tool", "RENO", "In development",
            "A workspace for writing film and comic scripts, organizing scenes and dialogue, and planning storyboard panels.",
            ["C#", ".NET", "SQL Server"], ArtKind.Frames,
            ArtImage: "images/projects/reno.jpg"),
        new("gamez", "Games · Sonik Gamez", "SonikGamez", "Live",
            "Browser games from SonikKode, including a branching life-choice game where career and money decisions shape where you end up.",
            ["Blazor WebAssembly", "C#", "ASP.NET", "SQL Server"], ArtKind.Symbol, Symbol: "✦",
            Icon: "images/projects/sonikgamez.png",
            ArtImage: "images/projects/sonikgamez-dragon.webp",
            Links:
            [
                new("https://sonikgamez.com/", "sonikgamez.com"),
                new("https://invest.sonikgamez.com/", "invest.sonikgamez.com"),
                new("https://kids.sonikgamez.com/", "kids.sonikgamez.com"),
            ]),
        new("vee", "Web app · Visual discovery", "VeeJump", "Live",
            "The Amazing Image Roller: auto-scroll curated photos from around the internet, then personalize your feed once your preferences are saved.",
            ["Angular", "PWA", "ASP.NET", "SQL Server"], ArtKind.Symbol, Symbol: "▶",
            Icon: "images/projects/veejump.png",
            ArtImage: "images/projects/veejump-banner.png",
            Links: [new("https://veejump.com/", "veejump.com")]),
        new("esp32", "Electronics · ESP32 Beginner Lab", "Illuminik", "Live",
            "Learn ESP32 electronics from your first blinking LED to a mini WLED light show and an MP3 player. Try each project free in the Wokwi simulator, then build it for real. Blender and Fusion 360 CAD skills are used with Bambu printers to create the lighting structures.",
            ["ESP32", "C++", "PlatformIO", "Wokwi", "Blender", "Fusion 360"], ArtKind.Symbol, Symbol: "⚡",
            Icon: "images/projects/illuminik.png",
            ArtImage: "images/projects/illuminik-wide.png",
            Home: "/illuminik",
            Links:
            [
                new("/illuminik", "sonikkode.com/illuminik"),
                new("/ESP32WLED/master.html", "sonikkode.com/ESP32WLED"),
                new("/Illuminik/3d-animation.html", "3D printing & animation"),
                new("/CADGlossary", "CAD & 3D printing"),
                new("/Illuminik/BallHat/index.html", "3D ball hat viewer"),
                new("/Illuminik/Visor/index.html", "3D visor viewer"),
                new("/Illuminik/AICGIAnimation/index.html", "AI CGI animation"),
            ]),
        new("venue", "Marketing · Venues", "Venue Marketing", "Live",
            "Advertising for bars, restaurants and event venues: promote specials, live shows and upcoming events to the people most likely to walk in.",
            [], ArtKind.Symbol, Symbol: "★",
            Logos: ["images/projects/thai-orange.png", "images/projects/gogi-time.png"],
            Links:
            [
                new("https://thaiorangelakeworth.com", "thaiorangelakeworth.com"),
                new("https://getgogi.com", "getgogi.com"),
            ]),
        new("invest", "Finance · Education", "Investment Strategies", "Live",
            "A place to learn and compare investment strategies in plain language, from long-term basics to weighing risk against reward. For education only, not financial advice.",
            [], ArtKind.Symbol, Symbol: "$",
            ArtImage: "images/projects/sonikinvest-wide.png",
            Links: [new("https://invest.sonikgamez.com", "invest.sonikgamez.com")]),
    ];

    public static readonly Job[] Jobs =
    [
        new("Sonik Kode", "Independent consulting", "Owner / Senior Full Stack .NET Developer", "Jan 2026", "Present", "Independent",
            "Leads independent software projects end to end: requirements, application design, C# REST APIs, SQL Server databases and web front ends.",
            [
                "LottoJump: React / Vite with MUI and Axios on an ASP.NET Web API and SQL Server backend.",
                "ITechJump: Angular 20 interview platform with a C# Web API, SQL Server and Stripe subscriptions.",
                "Sonik Gamez: browser game prototypes, including SonikKids animal content and SonicFuture.",
                "Invest.SonikGamez.com: an Investments Simulator.",
                "DJ Gogi Music Bingo for GogiEntertainment (Nov 2025 – Jan 2026).",
                "Uses Claude, Cursor, Codex and ChatGPT for coding, debugging, design and creative assets.",
            ],
            ["C#", "ASP.NET Web API", "SQL Server", "React", "Angular", "Stripe"]),
        new("South Seas Data LLC", "Denver, CO", "Senior .NET / C# Developer", "Aug 2022", "May 2025", "Logistics",
            "Built and modernized warehouse management and custom shipping software, including FedEx label processing.",
            [
                "Converted the FedEx SOAP API integration to the new REST API.",
                "Built six new applications in Blazor (Razor) with Radzen and DevExpress.",
                "Built new React apps (Axios, Material UI) on REST API backends.",
                "Designed the new-customer rollout process with REST API, Swagger and sandbox.",
                "Mentored junior developers and ran GitLab CI/CD YAML builds.",
            ],
            [".NET 6–8", "Blazor", "React", "REST API", "SQL Server", "GitLab CI/CD"]),
        new("Alinsco", "Fort Worth, TX", "Senior .NET / C# Developer", "Oct 2017", "Aug 2022", "Insurance",
            "Rewrote the auto-insurance claims system and maintained the Intelliwrite rating and policy platform.",
            [
                "Converted legacy C# / VB.NET programs to ASP.NET MVC for the claims system.",
                "Maintained Intelliwrite (C# / Web API) for rating and policy handling.",
                "Designed and supported SQL databases with Entity Framework and LINQ.",
                "Front-end work in Telerik Kendo, jQuery, Vue, Angular 14 and TypeScript.",
            ],
            [".NET 4.8", "MVC5", "WCF", "REST API", "WSDL/SOAP", "EF6", "Kendo UI", "Vue", "SQL Server"]),
        new("DynCorp International", "Fort Worth, TX", "Senior .NET C# Developer / Application Specialist", "May 2016", "Oct 2017", "Aerospace",
            "Supported custom aircraft-parts ordering systems for supply chain, aircraft maintenance and logistics.",
            [
                "Integrated ordering into the logistics system in MVC and WPF.",
                "Added new features to the customer front end.",
                "Practiced acceptance-test-driven development with TFS and TeamCity.",
            ],
            [".NET 4.7", "MVC5", "WPF", "EF6", "Kendo UI", "SQL Server 2014"]),
        new("Bell Helicopter", "Hurst, TX", "Senior .NET C# Developer (Contractor)", "Oct 2013", "May 2016", "Aerospace",
            "Modernized aircraft load, inertia-modeling and weight-calculation systems (ASAM / WAVES).",
            [
                "Moved mainframe PL/I and COBOL applications to C# MVC 5.",
                "Updated weight-calculation systems for the ASAM, DITMCO and WAVES applications.",
                "Worked in an SDLC Agile / Scrum process tracked in Jira.",
            ],
            [".NET 4.5", "MVC5", "DevExpress", "EF4", "SQL Server 2012"]),
        new("Conexis", "Irving, TX", "Senior .NET / C# Developer (Contractor)", "Mar 2013", "Oct 2013", "Healthcare",
            "Production support and maintenance for the HIPAA-compliant CompLink medical coverage system.",
            ["Supported SSO with SAML and the MVC 4 web front end.", "Maintained stored procedures and WCF services."],
            [".NET 4.0", "MVC4", "WCF", "SAML", "SQL Server"]),
        new("MMC Group / CaseFileXpress", "Dallas, TX", "Senior .NET / C# Developer", "Oct 2011", "Mar 2013", "Legal",
            "Court case-filing system for Texas and Washington, D.C. courts, including fees and invoice billing.",
            [
                "Wrote more than 45 stored procedures behind a data-access adapter layer.",
                "Built email services with XSLT attachments (XDocument / XNode).",
                "Audited NIC credit-card authorization and billing.",
            ],
            [".NET 4.0", "Web Forms", "WCF", "XSLT", "SQL Server 2008"]),
        new("DG FastChannel", "Dallas, TX", "Senior .NET / C# Developer (Contractor)", "Jun 2011", "Oct 2011", "Media",
            "Billing services for media storage: turned a VB Windows app into a C# web application.",
            ["Built Windows services that call WCF services.", "Wrote the billing calculation and rating functions."],
            [".NET 4.0", "WCF", "LINQ to Entities", "SQL Server 2008"]),
        new("Mederi Services", "Houston, TX", ".NET / C# Developer (Contractor)", "Sep 2010", "Jun 2011", "Healthcare",
            "Medical claims billing to major insurers, including enhancements to the billing and appeals process.",
            ["Built WCF services for patient, provider and insurance data.", "Created daily provider interfaces with SSIS and SSRS."],
            [".NET 3.5", "MVC2", "WCF", "SSIS", "SSRS"]),
        new("TXU Energy", "Irving, TX", ".NET / C# Developer (Contractor)", "Apr 2010", "Sep 2010", "Energy",
            "Built and deployed the residential and small-business web portals on the Sitecore CMS.",
            ["Wrote custom web controls connected to WCF middle-tier services."],
            [".NET 3.5", "Sitecore", "WCF", "LINQ"]),
    ];

    public static readonly SkillGroup[] Skills =
    [
        new("Languages & frameworks", ["C#", ".NET 8 / Core", ".NET Framework 3.5–4.8", "ASP.NET MVC", "Web API (REST)", "Blazor", "WCF", "WPF", "Razor", "LINQ"]),
        new("Front end", ["Angular", "React", "Vue", "TypeScript", "JavaScript", "MUI", "Vite", "HTML5", "CSS3", "jQuery"]),
        new("Data", ["SQL Server (2000–2018+)", "Stored procedures & tuning", "Entity Framework / EF Core", "ADO.NET", "SSIS", "SSRS", "Oracle"]),
        new("Cloud & DevOps", ["GitHub Actions", "Azure App Services", "Azure DevOps", "GitLab CI/CD", "TFS", "SVN"]),
        new("UI suites & tools", ["Visual Studio 2022", "VS Code", "Cursor", "DevExpress", "Telerik Kendo UI", "Radzen", "ReSharper"]),
        new("AI-assisted development", ["Claude", "Cursor", "OpenAI Codex", "ChatGPT", "NotebookLM"],
            Link: new("aicode/", "AI Code Skills"),
            ItemLinks: new Dictionary<string, string>
            {
                ["Claude"] = "https://docs.claude.com/",
                ["Cursor"] = "https://cursor.com/docs",
                ["OpenAI Codex"] = "https://developers.openai.com/codex",
                ["ChatGPT"] = "https://help.openai.com/en/collections/3742473-chatgpt",
            }),
    ];
}
