/*
 * Experience map data for /map.html.
 * Coordinates: OpenStreetMap Nominatim lookups on 2026-12-13 (see specs/001-experience-map/research.md).
 * Privacy: public institutions and businesses only. Never add a residence or neighborhood.
 * After editing, run `node tools/build-static-list.mjs` to refresh the no-JS fallback in map.html.
 */
window.EXPERIENCE_DATA = {
  categories: [
    { id: "research",   label: "RESEARCH",    color: "#ff2bd6" },
    { id: "study",      label: "STUDY",       color: "#1fe5ff" },
    { id: "opensource", label: "OPEN SOURCE", color: "#38ffb3" },
    { id: "project",    label: "PROJECT",     color: "#ffd23f" },
    { id: "hackathon",  label: "HACKATHON",   color: "#ff8a3d" },
    { id: "teaching",   label: "TEACHING",    color: "#b18cff" },
    { id: "career",     label: "CAREER",      color: "#ff5c8a" },
    { id: "work",       label: "WORK",        color: "#5ea8ff" }
  ],

  campus: { id: "fiu-mmc", name: "FIU MMC", lat: 25.7553898, lon: -80.3762833 },

  places: [
    {
      id: "case",
      name: "CASE Building",
      area: "Computing, Arts, Sciences & Education · FIU MMC",
      lat: 25.7589678, lon: -80.3739010,
      geo: "Nominatim 'CASE' bounded to FIU MMC → OSM way 112682385",
      campus: "fiu-mmc",
      experiences: [
        {
          id: "sylab",
          title: "SyLab, Systems Research Laboratory",
          role: "Undergraduate Researcher, FIU OURS Scholar",
          category: "research",
          start: "2026-10", end: "2027-04",
          dates: "Oct 2026 – Apr 2027",
          blurb: "As a 2026–27 OURS scholar I do systems research in Dr. Raju Rangaswami's lab, with weekly faculty meetings, and I'll present a poster at FIU's Undergraduate Research Conference in April 2027."
        }
      ]
    },
    {
      id: "green-library",
      name: "Steven & Dorothea Green Library",
      area: "FIU MMC",
      lat: 25.7570983, lon: -80.3737528,
      geo: "Nominatim 'Green Library' bounded to FIU MMC → OSM way 112681081",
      campus: "fiu-mmc",
      experiences: [
        {
          id: "green-library",
          title: "B.S. Computer Science, FIU",
          role: "CS student (B.S.)",
          category: "study",
          start: "2022-08", end: "present",
          dates: "2022 – present",
          blurb: "My home base at FIU for data structures, OS and late-night project work. My senior capstone (Capstone II, leading the Pit Stop dev team) meets here.",
          links: [{ label: "Pit Stop", href: "https://pitstop.danielibarra.com" }],
          attachments: [
            { label: "Blockchain and Cryptocurrencies: Technical Principles", issued: "Dec 2022", href: "https://www.credly.com/badges/ad508c57-3928-4ed7-a6c5-7cba813d386f/public_url" },
            { label: "Blockchain and Cryptocurrencies: Applications", issued: "May 2023", href: "https://www.credly.com/badges/17fac9be-f535-4c87-95f2-b4ba52f3aaae/public_url" }
          ]
        }
      ]
    },
    {
      id: "innovation-1",
      name: "Innovation 1",
      area: "INV 302 · FIU MMC",
      lat: 25.7606050, lon: -80.3693662,
      geo: "Nominatim '800 SW 107th Ave, Miami, FL 33199' (FIU's INV1 address) → street point 25.761173,-80.368493; moved onto the building footprint, OSM way 1288079720 (building not yet named in OSM)",
      campus: "fiu-mmc",
      experiences: [
        {
          id: "cis-3590",
          title: "CIS 3590 · Open Source",
          room: "INV 302",
          role: "CIS 3590 student, open-source contributor",
          category: "opensource",
          start: "2026-08", end: "2026-12",
          dates: "Aug – Dec 2026",
          blurb: "In CIS 3590 I contributed to real open-source repos through forks and pull requests, built an NL-to-SQL benchmark for IBM's Mellea project, earned the Internship Ready badge, and opened a PR on the BoxLang language server.",
          links: [
            { label: "Mellea NL→SQL benchmark", href: "https://github.com/dannysusername/mellea-nl2sql-group3/tree/issue-14-benchmark" },
            { label: "BoxLang LSP PR", href: "https://github.com/ortus-boxlang/boxlang-lsp/pull/76" }
          ]
        },
        {
          id: "init-build",
          title: "INIT Build Demo Day",
          room: "INV 302",
          role: "Developer, INIT Build",
          category: "project",
          start: "2026-09", end: "2026-12-04",
          dates: "Fall 2026 · Demo Day Dec 4, 2026",
          blurb: "My team built a desktop app that schedules theater servers with Electron, React and a Python OR-Tools solver. I built the bridge between the app and the scheduler.",
          links: [{ label: "Theater Scheduler repo", href: "https://github.com/Davbp24/advanced-web-dev" }]
        }
      ]
    },
    {
      id: "graham-center",
      name: "Ernest R. Graham Center",
      area: "FIU MMC",
      lat: 25.7562162, lon: -80.3726972,
      geo: "Nominatim 'Ernest R. Graham Center' bounded to FIU MMC → OSM way 112682396 (venue in the ShellHacks 2025 Hacker Guide)",
      campus: "fiu-mmc",
      experiences: [
        {
          id: "shellhacks-2025",
          title: "ShellHacks 2025",
          role: "Hacker, 4-person team",
          category: "hackathon",
          start: "2025-09-26", end: "2025-09-28",
          dates: "Sep 26–28, 2025",
          blurb: "At Florida's largest hackathon (~1,500 hackers) we built RapidAid in 36 hours, a web app using the Gemini API to sort disaster relief requests. I later rebuilt it solo on AWS Amplify, Cognito, AppSync, DynamoDB and Lambda.",
          links: [
            { label: "RapidAid live", href: "https://main.d2h3lh72uw4b1b.amplifyapp.com" },
            { label: "RapidAid repo", href: "https://github.com/dannysusername/RapidAId" }
          ]
        }
      ]
    },
    {
      id: "pg6",
      name: "Tech Station, Parking Garage 6",
      area: "PG6 114 · FIU MMC",
      lat: 25.7599863, lon: -80.3745533,
      geo: "Nominatim 'Parking Garage 6' bounded to FIU MMC → OSM way 112781054",
      campus: "fiu-mmc",
      experiences: [
        {
          id: "ignite-training",
          title: "FIU IGNITE instructor training",
          room: "PG6 114",
          role: "IGNITE instructor",
          category: "teaching",
          start: "2026-10", end: "2026-12",
          dates: "Oct – Dec 2026",
          blurb: "I trained with the IGNITE team on planning and running beginner coding lessons.",
          related: "ignite-pinecrest"
        }
      ]
    },
    {
      id: "ocean-bank",
      name: "Ocean Bank Convocation Center",
      area: "FIU MMC",
      lat: 25.7569142, lon: -80.3798000,
      geo: "Nominatim 'Ocean Bank Convocation Center, Miami' → OSM sports_centre",
      campus: "fiu-mmc",
      experiences: [
        {
          id: "career-expo-2026",
          title: "FIU Fall 2026 Career Expo",
          role: "Attendee",
          category: "career",
          start: "2026-10-29", end: "2026-10-29",
          dates: "Oct 29, 2026",
          blurb: "I pitched myself to employers for Summer 2027 software internships and followed up with engineers I met."
        }
      ]
    },
    {
      id: "business",
      name: "College of Business Complex",
      area: "College of Business area · FIU MMC",
      lat: 25.7579767, lon: -80.3773620,
      geo: "Nominatim 'College of Business' bounded to FIU MMC → OSM way 112681031",
      campus: "fiu-mmc",
      experiences: [
        {
          id: "tech-talent-summit",
          title: "FIU Tech Talent Summit",
          role: "Attendee",
          category: "career",
          start: "2026-11-05", end: "2026-11-05",
          dates: "Nov 5, 2026",
          blurb: "I met engineering recruiters, including from Ortus Solutions, and applied for internships."
        }
      ]
    },
    {
      id: "pinecrest-prep",
      name: "Pinecrest Preparatory Academy",
      area: "14301 SW 42nd St, Miami, FL",
      lat: 25.7295316, lon: -80.4263044,
      geo: "Nominatim 'Pinecrest Preparatory Academy, Miami' → OSM amenity=school (matches 14301 SW 42nd St)",
      campus: null,
      experiences: [
        {
          id: "ignite-pinecrest",
          title: "FIU IGNITE · Intro to Python",
          role: "Co-instructor, FIU IGNITE",
          category: "teaching",
          start: "2026-10", end: "2026-12",
          dates: "Oct – Dec 2026",
          blurb: "I co-teach a weekly intro Python class to elementary kids using CodeHS. Breaking ideas down for a room of kids made me a much clearer explainer.",
          related: "ignite-training"
        }
      ]
    },
    {
      id: "ktmb",
      name: "Miami Executive Airport (KTMB)",
      area: "12800 SW 145th Ave, Miami, FL",
      lat: 25.6481009, lon: -80.4320204,
      geo: "Nominatim 'Miami Executive Airport' → OSM aeroway=aerodrome",
      campus: null,
      experiences: [
        {
          id: "charter-cloud",
          title: "Software & cloud for a Part 135 charter operator",
          role: "Software and cloud work",
          category: "work",
          start: "2025-01", end: "present",
          dates: "2025 – present",
          blurb: "For a charter operator flying out of Miami Executive Airport, I run its AWS cloud setup and built Deadhead, a scheduling tool using live ADS-B flight data, Dijkstra-based routing and the Claude API.",
          links: [{ label: "Deadhead", href: "https://deadhead.danielibarra.com" }]
        }
      ]
    },
    {
      id: "riviera",
      name: "Riviera Country Club",
      area: "1155 Blue Rd, Coral Gables, FL",
      lat: 25.7269764, lon: -80.2744078,
      geo: "Nominatim '1155 Blue Rd, Coral Gables, FL 33146' → address point",
      campus: null,
      experiences: [
        {
          id: "riviera-lifeguard",
          title: "Lifeguard",
          role: "Lifeguard",
          category: "work",
          start: "2020-08", end: "2022-08",
          dates: "Aug 2020 – Aug 2022",
          blurb: "My first job, two years of staying calm, staying alert and owning a responsibility."
        }
      ]
    },
    {
      id: "milams",
      name: "Milam's Markets",
      area: "5767 SW 40th St (Bird Rd), Miami, FL",
      lat: 25.7348316, lon: -80.2884203,
      geo: "Nominatim \"Milam's Market\" → OSM shop=supermarket at 5767 SW 40th St (the Bird Road store, by SW 57th Ave)",
      campus: null,
      experiences: [
        {
          id: "milams-deli",
          title: "Deli counter",
          role: "Deli food service worker",
          category: "work",
          start: "2022-10", end: "2023-03",
          dates: "Oct 2022 – Mar 2023",
          blurb: "Working the deli counter taught me speed, accuracy and keeping customers happy during a rush."
        }
      ]
    },
    {
      id: "orangetheory",
      name: "Orangetheory Fitness · Bird Road",
      area: "7396 SW 40th St (Bird Rd), Miami, FL",
      lat: 25.7329764, lon: -80.3148645,
      geo: "Nominatim '7396 SW 40th St, Miami, FL 33155' (address of the 'Bird Road' studio) → address point, Palmetto side of Bird Rd",
      campus: null,
      experiences: [
        {
          id: "orangetheory-sales",
          title: "Membership sales",
          role: "Sales associate",
          category: "work",
          start: "2023-08", end: "2023-10",
          dates: "Aug – Oct 2023",
          blurb: "Selling memberships taught me to listen first, explain clearly and handle a no without losing energy."
        }
      ]
    }
  ],

  online: [
    { title: "Java Programming I & II (MOOC)", provider: "University of Helsinki", dates: "Mar – Apr 2024",
      links: [{ label: "Verify I", href: "https://certificates.mooc.fi/validate/weq20jivyq" }, { label: "Verify II", href: "https://certificates.mooc.fi/validate/5vruj5g5tmb" }] },
    { title: "AWS Academy Cloud Foundations", provider: "AWS Academy", dates: "Sep 2026",
      links: [{ label: "Verify", href: "https://www.credly.com/badges/807ea8ca-83bc-49b1-9669-cc23eedbfc01/public_url" }] },
    { title: "BoxLang LSP pull request", provider: "Ortus Solutions · GitHub", dates: "Fall 2026",
      note: "Added Expand Selection to the BoxLang language server.",
      links: [{ label: "View PR", href: "https://github.com/ortus-boxlang/boxlang-lsp/pull/76" }] }
  ]
};
