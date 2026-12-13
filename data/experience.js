/*
 * Experience map data for /map.html.
 * Coordinates: OpenStreetMap Nominatim lookups on 2026-12-13 (see specs/001-experience-map/research.md
 * and specs/002-map-3d-plain-voice/research.md). Facts: job-workflow career-sync registry + Daniel.
 * Voice: plain first person, no em dashes in prose (Constitution VI). Building outlines: data/footprints.js.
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
    { id: "work",       label: "WORK",        color: "#5ea8ff" },
    { id: "highschool", label: "HIGH SCHOOL", color: "#ffe9a8" }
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
          blurb: "I was selected as an OURS scholar for 2026 to 2027 and do systems research in Dr. Raju Rangaswami's lab. I meet with faculty every week. In April 2027 I will present a poster at FIU's Undergraduate Research Conference."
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
          blurb: "This is where I study at FIU. I worked on data structures, operating systems and my own projects here, a lot of times late at night. My senior capstone, Capstone II, meets here and I lead the Pit Stop dev team.",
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
          title: "CIS 3590 Open Source",
          room: "INV 302",
          role: "CIS 3590 student, open-source contributor",
          category: "opensource",
          start: "2026-08", end: "2026-12",
          dates: "Aug – Dec 2026",
          blurb: "In CIS 3590 I learned how to contribute to open source projects using forks and pull requests. I built an NL to SQL benchmark for IBM's Mellea project, earned the Internship Ready badge and opened a pull request on the BoxLang language server.",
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
          blurb: "My team built a desktop app that schedules servers for a movie theater using Electron, React and a Python OR-Tools solver. I built the bridge that connects the app to the scheduler. We presented it at Demo Day on December 4.",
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
          blurb: "ShellHacks is Florida's largest hackathon with about 1,500 hackers. My team of four built RapidAid in 36 hours, a web app that uses the Gemini API to sort disaster relief requests. Later I rebuilt it on my own with AWS Amplify, Cognito, AppSync, DynamoDB and Lambda.",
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
          blurb: "I trained with the IGNITE team on how to plan and run coding lessons for beginners.",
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
          blurb: "I talked with employers about software internships for Summer 2027 and followed up with the engineers I met."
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
          blurb: "I met engineering recruiters, including recruiters from Ortus Solutions, and applied for internships."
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
          title: "FIU IGNITE Intro to Python",
          role: "Co-instructor, FIU IGNITE",
          category: "teaching",
          start: "2026-10", end: "2026-12",
          dates: "Oct – Dec 2026",
          blurb: "I co-teach a weekly intro to Python class for elementary students using CodeHS. I learned how to break ideas down so kids can follow them, and it made me better at explaining things.",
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
          title: "Part 135 charter operator",
          role: "Software and cloud",
          category: "work",
          start: "2025-01", end: "present",
          dates: "2025 – present",
          blurb: "I run the AWS cloud setup for a charter operator that flies out of Miami Executive Airport. I built Deadhead, a scheduling tool that uses live ADS-B flight data, Dijkstra based routing and the Claude API.",
          links: [{ label: "Deadhead", href: "https://deadhead.danielibarra.com" }]
        }
      ]
    },
    {
      id: "riviera",
      name: "Riviera Country Club",
      area: "1155 Blue Rd, Coral Gables, FL",
      lat: 25.727893, lon: -80.27484,
      geo: "Nominatim '1155 Blue Rd' gave a point on Blue Rd; moved onto the club pool (OSM way 989698897), checked on Esri satellite imagery",
      campus: null,
      experiences: [
        {
          id: "riviera-lifeguard",
          title: "Lifeguard",
          role: "Lifeguard",
          category: "work",
          start: "2020-08", end: "2022-08",
          dates: "Aug 2020 – Aug 2022",
          blurb: "This was my first job. I learned about customer service, being on time and working with a team. I gained experience in maintaining a business's needs and working with managers to operate the pool smoothly. I learned how to build interpersonal relationships with club members."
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
          blurb: "I worked the deli counter four days a week. I learned how to keep track of multiple orders when it got busy, close the kitchen with a five person team and train new hires."
        }
      ]
    },
    {
      id: "orangetheory",
      name: "Orangetheory Fitness · Bird Road",
      area: "7396 SW 40th St (Bird Rd), Miami, FL",
      lat: 25.7325226, lon: -80.3147442,
      geo: "7396 SW 40th St is on the south side of Bird Rd, just east of SW 74th Ave next to IHOP (7376). Pin on the west end of the Bird 74 Plaza retail strip, OSM way 435584288, checked on Esri satellite imagery",
      campus: null,
      experiences: [
        {
          id: "orangetheory-sales",
          title: "Membership sales",
          role: "Sales associate",
          category: "work",
          start: "2023-08", end: "2023-10",
          dates: "Aug – Oct 2023",
          blurb: "I sold memberships, made outbound calls and scheduled appointments. I learned how to help customers with their requests and build relationships with them."
        }
      ]
    },
    {
      id: "columbus",
      name: "Christopher Columbus High School",
      area: "3000 SW 87th Ave, Miami, FL",
      lat: 25.7418854, lon: -80.3383868,
      geo: "Apple Maps place point (25.74155,-80.33858) and Esri satellite imagery: Columbus buildings beside the COLUMBUS EXPLORERS field, OSM ways 264127052 and 640548563. The block also holds St. Brendan High School (north) and St. Brendan Church and school (south row), which are not highlighted",
      campus: null,
      experiences: [
        {
          id: "columbus-hs",
          title: "High school diploma",
          role: "Student and competitive swimmer",
          category: "highschool",
          start: "2016-08", end: "2020-05",
          dates: "Aug 2016 – May 2020",
          blurb: "I took computer science electives here, which is where I was introduced to programming. I swam for Columbus and did community service with Blue Missions, including trips to the Dominican Republic.",
          facts: ["3.5 GPA", "SAT 1210", "Bright Futures Medallion Scholarship, used at FIU", "District champions multiple years in a row", "State qualifier, top 10 at Regionals", "100+ service hours with Blue Missions"],
          links: [{ label: "Swim rankings", href: "https://www.swimcloud.com/swimmer/532283/rankings/" }]
        }
      ]
    },
    {
      id: "tamiami-pool",
      name: "Tamiami Park Pool",
      area: "Tamiami Park · 11201 SW 24th St, Miami, FL",
      lat: 25.7483442, lon: -80.377089,
      geo: "OSM pool way 112775390 in Tamiami Regional Park, south of FIU's stadium; bathhouse OSM way 435516652. Checked on Esri satellite imagery",
      campus: null,
      experiences: [
        {
          id: "macm-swim",
          title: "Metro Aquatic Club of Miami (MACM)",
          role: "Competitive swimmer",
          category: "highschool",
          start: "2016-08", end: "2020-05",
          dates: "2016 – 2020",
          blurb: "I swam for MACM at the Tamiami Park pool, right next to FIU. I trained with the club during high school on top of my season with Columbus. I learned how to manage my time between school and practice.",
          links: [{ label: "Swim rankings", href: "https://www.swimcloud.com/swimmer/532283/rankings/" }]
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
      links: [{ label: "View PR", href: "https://github.com/ortus-boxlang/boxlang-lsp/pull/76" }] }
  ]
};
