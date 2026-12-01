// Every fact on the site lives here. Sources: résumé PDF (manas-thakur.github.io/Resume),
// LinkedIn (/in/manasthakur30), X (@Menace_thakur), GitHub (Manas-thakur) and tensorman.me.
// Where the résumé and LinkedIn disagree on dates, the résumé wins.

export const profile = {
  name: 'Manas Kumar Thakur',
  first: 'Manas',
  last: 'Thakur',
  /** The name in its own script: what the lake shows under the name. */
  devanagari: 'मानस ठाकुर',
  role: 'AI Engineer',
  handle: '@Menace_thakur',
  tagline: 'I build AI systems that can think through a task, use tools, and finish the job.',
  now: 'AI Engineer at Ocally',
  focus: ['AI infra', 'Harness engineering', 'Agentic systems', 'Computer vision'],
  base: 'Delhi NCR, India',
  timeZone: 'Asia/Kolkata',
  email: 'thakurmanas168@gmail.com',
  education: {
    degree: 'B.Tech, Computer Science (AI & ML)',
    school: 'Dronacharya College of Engineering',
    grad: '2027',
  },
  bio: [
    'AI Engineer at Ocally, working on AI infrastructure and agent harnesses.',
    'Before that: anomaly-detection research in Daegu, multi-agent systems for a San Francisco API company, a backend migration to GCP, and a Smart India Hackathon win with a YOLOv8 rock classifier.',
    'B.Tech in Computer Science (AI & ML) at Dronacharya College of Engineering, graduating 2027.',
  ],
  links: {
    github: 'https://github.com/Manas-thakur',
    linkedin: 'https://www.linkedin.com/in/manasthakur30',
    x: 'https://x.com/Menace_thakur',
    resume: 'https://manas-thakur.github.io/Resume/resume/resume.pdf',
    site: 'https://tensorman.me',
  },
} as const;

/** Optional photo for the commemorative stamp. Put a file in public/ and set its
 *  path here, e.g. '/portrait.jpg'. Left empty, the stamp shows the MT monogram. */
export const portrait: string | null = null;

export type TimeZoneTag = 'IST' | 'KST' | 'PT';

export const zones: { tag: TimeZoneTag; city: string; tz: string }[] = [
  { tag: 'IST', city: 'Delhi', tz: 'Asia/Kolkata' },
  { tag: 'KST', city: 'Daegu', tz: 'Asia/Seoul' },
  { tag: 'PT', city: 'Palo Alto', tz: 'America/Los_Angeles' },
];

/* ── Work: the tour ─────────────────────────────────────── */
export type Stage = {
  id: string;
  when: string;
  year: string;
  role: string;
  org: string;
  orgNote?: string;
  city: string;
  mode: string;
  zone: TimeZoneTag;
  points: string[];
  tags: string[];
  /** the organisation's own logo(s), in public/logos, taken from its official site; none: a lettered badge */
  logos?: { src: string; alt: string }[];
};

export const stages: Stage[] = [
  {
    id: 'ocally',
    when: 'Jun 2026 — Now',
    year: '2026',
    role: 'AI Engineer',
    org: 'Ocally Inc.',
    city: 'Palo Alto, CA',
    mode: 'Remote · Full-time',
    zone: 'PT',
    points: [
      'AI infrastructure and agent harnesses at an early-stage company.',
      'Ocally is building Kai, an AI growth operator that works on every location of a local retail chain.',
    ],
    tags: ['AI infra', 'Agent harnesses', 'Transformers', 'Data modeling'],
    logos: [{ src: '/logos/ocally.svg', alt: 'Ocally' }],
  },
  {
    id: 'mercor',
    when: 'Sep 2026 — Nov 2026',
    year: '2026',
    role: 'AI Engineer',
    org: 'Mercor',
    city: 'San Francisco, CA',
    mode: 'Remote · Part-time',
    zone: 'PT',
    points: ['Built a bunch of internal tools and AI agents for the team, plus the pieces around them that kept them running.'],
    tags: [],
    logos: [{ src: '/logos/mercor.png', alt: 'Mercor' }],
  },
  {
    id: 'daegu',
    when: 'Mar 2026 — Sep 2026',
    year: '2026',
    role: 'AI Research Intern',
    org: 'Catholic University of Daegu',
    city: 'Daegu, South Korea',
    mode: 'On-site, then remote',
    zone: 'KST',
    points: [
      'Computer vision and anomaly detection for industrial inspection with YOLO, ResNet, CNN-based models and Amazon PatchCore.',
      'Designed, trained and evaluated deep-learning pipelines for defect detection, anomaly localisation and automated quality inspection.',
      'Model experiments and optimisation in PyTorch and OpenCV on real industrial datasets.',
    ],
    tags: ['PatchCore', 'YOLO', 'ResNet', 'PyTorch', 'OpenCV'],
    logos: [{ src: '/logos/catholic-university-of-daegu.png', alt: 'Catholic University of Daegu' }],
  },
  {
    id: 'gdg',
    when: 'Sep 2025 — Sep 2026',
    year: '2025',
    role: 'Technical Team Lead',
    org: 'GDG on Campus',
    orgNote: 'Dronacharya College of Engineering',
    city: 'Gurugram',
    mode: 'On-site · Full-time',
    zone: 'IST',
    points: ['Led technical projects and workshops for the Google Developer Group chapter at Dronacharya College of Engineering.'],
    tags: ['Workshops', 'Projects', 'Mentoring'],
    logos: [{ src: '/logos/gdg.png', alt: 'Google Developer Groups' }],
  },
  {
    id: 'magicapi',
    when: 'Jun 2025 — Aug 2025',
    year: '2025',
    role: 'AI Engineer Intern',
    org: 'API.Market & Noveum AI',
    city: 'San Francisco, CA',
    mode: 'Remote',
    zone: 'PT',
    points: [
      'Built multi-agent AI systems that automate web-content analysis, saving 10+ manual hours a week.',
      'Built custom tools and microservices that sped up data processing and made AI workflows more accurate.',
      'Full-stack work: resolved 30+ bugs and tested new application features.',
    ],
    tags: ['Multi-agent', 'Tool calling', 'Microservices'],
    logos: [
      { src: '/logos/api-market.webp', alt: 'API.Market' },
      { src: '/logos/noveum.png', alt: 'Noveum AI' },
    ],
  },
  {
    id: 'octalucent',
    when: 'Feb 2025 — Jun 2025',
    year: '2025',
    role: 'Back End Developer',
    org: 'Octalucent Software Solutions',
    city: 'Gurugram',
    mode: 'Remote',
    zone: 'IST',
    points: [
      'Designed a 15+ table PostgreSQL schema for a new CRM, improving data consistency for client management.',
      'Deployed and maintained backend infrastructure on a local bare-metal cloud for the early rollout.',
      'Led the migration from on-premise servers to GCP VM instances, cutting latency by 30%.',
    ],
    tags: ['PostgreSQL', 'GCP', 'Bare-metal'],
  },
  {
    id: 'deviators',
    when: 'Jun 2024 — Jul 2025',
    year: '2024',
    role: 'AI Team',
    org: 'DEViators Club',
    city: 'Delhi NCR',
    mode: 'Campus',
    zone: 'IST',
    points: ["Hands-on AI and ML project work with the college's developer club."],
    tags: ['AI/ML'],
  },
  {
    id: 'freelance',
    when: 'Nov 2023 — Feb 2025',
    year: '2023',
    role: 'Computer Vision Engineer',
    org: 'Freelance',
    city: 'India',
    mode: 'Remote',
    zone: 'IST',
    points: [
      'Built custom models and fine-tuned transformer architectures (ViTs, DETR) for detection, classification, segmentation and pose estimation.',
      'Owned dataset pipelines end to end: cleaning, augmentation, labelling and validation.',
      'Shipped models behind REST APIs with Docker, FastAPI and Flask for clients across industries.',
    ],
    tags: ['ViT', 'DETR', 'FastAPI', 'Docker'],
  },
];

/* ── Projects: the stations ─────────────────────────────── */
export type Station = {
  id: string;
  freq: number;
  name: string;
  kicker: string;
  year: string;
  stack: string[];
  /** two short lines at most: the card stays simple */
  points: string[];
  credit?: string;
  links: { label: string; href: string }[];
};

const gh = (repo: string) => ({ label: 'GitHub', href: `https://github.com/Manas-thakur/${repo}` });
const docs = (repo: string) => ({ label: 'Docs', href: `https://manas-thakur.github.io/${repo}/` });

export const stations: Station[] = [
  {
    id: 'agentcore',
    freq: 88.3,
    name: 'AgentCore',
    kicker: 'Build, trace and evaluate AI agents, from scratch, in plain Python.',
    year: '2026',
    stack: ['Python', 'Agents', 'Evals', 'RAG'],
    points: [
      'A ReAct runtime, typed tools in a sandbox, RAG, vector indexes and workflow graphs with human approval, all written from scratch.',
      'Evals with deterministic replay and regression gates, and a web app to chat, trace every step and catch regressions.',
    ],
    links: [gh('agentcore'), docs('agentcore')],
  },
  {
    id: 'omnirag',
    freq: 89.9,
    name: 'OmniRAG',
    kicker: 'Cited answers over documents, code, tables, images and transcripts.',
    year: '2026',
    stack: ['Python', 'RAG', 'FastAPI', 'SQLite'],
    points: [
      'One index for every kind of file, searched by a hybrid retriever built from scratch: dense vectors, BM25 and rank fusion.',
      'Every claim carries a citation you can check. Self-hosted and offline by default, with a web app, CLI and API.',
    ],
    links: [gh('omnirag'), docs('omnirag')],
  },
  {
    id: 'anomalyguard',
    freq: 91.4,
    name: 'AnomalyGuard',
    kicker: 'Find, explain and fix anomalies in tabular data.',
    year: '2026',
    stack: ['Python', 'NumPy', 'SQLite'],
    points: [
      'Statistical, ML and time-series detectors written in plain NumPy, and every flag says why it was raised.',
      'Groups findings into incidents, previews safe fixes and sends the rest to a review queue.',
    ],
    links: [gh('anomalyguard'), docs('anomalyguard')],
  },
  {
    id: 'warden',
    freq: 93.0,
    name: 'Warden',
    kicker: 'A trust layer for npm installs.',
    year: '2026',
    stack: ['TypeScript', 'Bun', 'OSV'],
    points: [
      'Checks npm packages before they install or run: compares releases, verifies tarballs and applies supply-chain rules.',
      'Every check ends in allow, warn or block, each with its own exit code.',
    ],
    credit: 'Built with Bhavishya Chaturvedi and Pulkit',
    links: [gh('warden')],
  },
  {
    id: 'phi',
    freq: 94.5,
    name: 'Phi',
    kicker: 'A minimalist coding-agent harness, and menace, the agent built on it.',
    year: '2026',
    stack: ['Python', 'Ollama', 'Agents'],
    points: [
      'Reads, edits and runs code through a local model on Ollama by default, or any cloud provider. No API keys to start.',
      'menace adds web research, packaged skills and memory across sessions, in a terminal UI.',
    ],
    links: [gh('phi'), { label: 'menace', href: 'https://github.com/Manas-thakur/harness' }],
  },
  {
    id: 'trackshift',
    freq: 96.1,
    name: 'TrackShift',
    kicker: 'A race simulator with a gym for RL agents.',
    year: '2026',
    stack: ['Python', 'Gymnasium', 'Docker'],
    points: [
      'Up to 20 cars on 23 layouts, battery controls, live telemetry and a 3D race view.',
      'Ships a Gymnasium environment for reinforcement learning. Built for TrackShift 2026 at Plaksha University.',
    ],
    links: [gh('TrackShift')],
  },
  {
    id: 'harbor',
    freq: 97.6,
    name: 'Harbor',
    kicker: 'A shared tracker for a team’s issues, notes, time and focus.',
    year: '2026',
    stack: ['TypeScript', 'Next.js', 'Services'],
    points: [
      'A team joins with an invite code and works one board: tickets, what broke and why, notes and time.',
      'Small services behind a gateway, each with its own database.',
    ],
    links: [gh('harbor')],
  },
  {
    id: 'paradize',
    freq: 99.2,
    name: 'Paradize',
    kicker: 'A home for people who build hardware.',
    year: '2026',
    stack: ['Platform', 'Marketplace'],
    points: [
      'Write a hardware project down once — design, build steps, parts and firmware — and publish it as releases.',
      'Each release pins a board revision and its firmware, so anyone can build that exact version later. The waitlist is open.',
    ],
    links: [{ label: 'paradize.space', href: 'https://www.paradize.space' }],
  },
  {
    id: 'capture',
    freq: 100.7,
    name: 'Knowledge Capture',
    kicker: 'A Git for AI conversations.',
    year: '2026',
    stack: ['JavaScript', 'Browser extension'],
    points: ['A browser extension that saves your AI conversations, projects and attachments to local Markdown files, automatically.'],
    links: [gh('universal-ai-knowledge-capture')],
  },
  {
    id: 'documind',
    freq: 102.3,
    name: 'DocuMind',
    kicker: 'Ask your PDFs questions, on your own machine.',
    year: '2025',
    stack: ['Python', 'RAG', 'Ollama', 'Streamlit'],
    points: [
      'Retrieval-augmented generation over PDFs with semantic chunking and search.',
      'Runs on local models through Ollama, behind a Streamlit interface.',
    ],
    links: [gh('documind')],
  },
  {
    id: 'lithology',
    freq: 103.8,
    name: 'Lithology',
    kicker: 'Smart India Hackathon 2023 — winner.',
    year: '2023',
    stack: ['YOLOv8', 'Python', 'Computer vision'],
    points: [
      'Real-time detection and classification of rock types, trained on 1,500+ images we scraped and labelled.',
      'YOLOv8 fine-tuned to 99.97% accuracy on a held-out test set of about 150 images (10% of the data).',
    ],
    links: [gh('Lithology')],
  },
  {
    id: 'construction',
    freq: 105.4,
    name: 'Construction Monitor',
    kicker: 'ML for construction progress monitoring — IDE 2024.',
    year: '2024',
    stack: ['Deep learning', 'OpenCV', 'Python'],
    points: [
      'Tracks construction progress through automated image analysis.',
      'Its anomaly detection caught reporting errors early and cut manual tracking time by 30%.',
    ],
    links: [],
  },
  {
    id: 'gaslight',
    freq: 106.9,
    name: 'GasLight GPT',
    kicker: 'Conversational AI with a retro-futurist face.',
    year: '2025',
    stack: ['Python', 'FastAPI'],
    points: ['A conversational AI app served with FastAPI, wrapped in a retro-futuristic interface.'],
    links: [gh('gaslight_gpt')],
  },
];

/* ── Press: The Build Log ────────────────────────────── */
export type Clipping = {
  id: string;
  tag: string;
  /** the date the paper ran it, as printed in its page header */
  date: string;
  /** the dateline that opens the story, in capitals: "NEW DELHI" */
  place: string;
  headline: string;
  /** the line under the headline */
  deck?: string;
  body: string;
  source: string;
  /** where the story was first told (his post on X), linked from the source line */
  href?: string;
  /** his own photo from that post, in public/press; printed in halftone */
  photo?: { src: string; alt: string; caption: string; at?: string };
};

/** his posts on X, where some of these stories were first told */
const X = 'https://x.com/Menace_thakur/status/';

export const clippings: Clipping[] = [
  {
    id: 'sih',
    tag: 'Exclusive',
    date: 'Dec 2023',
    place: 'New Delhi',
    headline: 'We won Smart India Hackathon with a rock-reading AI',
    deck: 'Our YOLOv8 model tells one rock from another, and it took the national title',
    body: 'We built an automated lithology classifier on YOLOv8 and won the 2023 title. We scraped and hand-labelled 1,500+ images; the fine-tuned model scored 99.97% accuracy on a held-out test set of about 150 images.',
    source: 'Ministry of Education · SIH 2023',
  },
  {
    id: 'openai',
    tag: 'Hackathon',
    date: 'Jul 14, 2026',
    place: 'New Delhi',
    headline: 'We placed seventh at OpenAI’s Build Hackathon',
    deck: 'No first place, but a Top 10 finish in a room full of strong teams',
    body: 'We spent the day building at the OpenAI Build Hackathon and finished 7th. We couldn’t make it to first place, but I’m still really happy with how things turned out.',
    source: 'On X',
    href: `${X}2077075938932928782`,
    photo: { src: '/press/openai-hackathon.webp', alt: 'A laptop and keyboard on a desk, the hackathon stage lit up behind them', caption: 'Mid-build, with the stage behind.', at: '50% 40%' },
  },
  {
    id: 'cursor',
    tag: 'Builders',
    date: 'Jul 26, 2026',
    place: 'Noida',
    headline: 'We built Warden at Cursor’s Delhi Buildathon',
    deck: 'A trust layer for npm installs',
    body: 'At the Cursor India Roadshow’s Delhi Buildathon, at STAGE’s headquarters, my team built Warden: a check that reads npm packages before they install and answers allow, warn or block. We ended the evening at Cursor’s After Hours, among builders.',
    source: 'On X',
    href: `${X}2081315151375171760`,
    photo: { src: '/press/cursor-after-hours.webp', alt: 'A group of builders smiling together at Cursor’s After Hours', caption: 'Cursor After Hours, after the build.' },
  },
  {
    id: 'grandprix',
    tag: 'Hackathon',
    date: 'Aug 23, 2026',
    place: 'Gurugram',
    headline: 'We came third at the Grand Prix. Next stop: Plaksha',
    deck: 'We built and presented at Paytm’s office; next, we scale it up',
    body: 'We finished 3rd at Geek Room’s Grand Prix Hackathon, held at Paytm’s office, which sent us straight to TrackShift 2026 at Plaksha University for a 24-hour build.',
    source: 'Geek Room · on X',
    href: `${X}2091580066870579358`,
    photo: { src: '/press/grand-prix-paytm.webp', alt: 'Presenting a build on a projector screen to a room of people at laptops', caption: 'Presenting the build at Paytm.', at: '50% 45%' },
  },
  {
    id: 'cubicle',
    tag: 'Community',
    date: 'Oct 2026',
    place: 'New Delhi',
    headline: 'On the other side of the table',
    deck: 'I went from building at hackathons to mentoring one',
    body: 'I’m mentoring at Code Cubicle 6.0, a Geek Room hackathon that drew around 3,700 registrations, after a year as technical team lead at GDG on Campus DCE.',
    source: 'Code Cubicle 6.0',
  },
  {
    id: 'fishaudio',
    tag: 'Builders',
    date: 'Oct 24, 2026',
    place: 'New Delhi',
    headline: 'A room full of builders, and the stickers',
    body: 'At Fish Audio’s builder event I had really cool conversations, met a lot of interesting people, and found stickers too good to leave behind.',
    source: 'On X',
    href: `${X}2114035177081217446`,
    photo: { src: '/press/fish-audio.webp', alt: 'A phone case covered in Fish Audio stickers', caption: 'The stickers came home.', at: '50% 55%' },
  },
  {
    id: 'aws',
    tag: 'Builders',
    date: 'Oct 6, 2026',
    place: 'New Delhi',
    headline: 'I got my passport stamped at AWS Future Builders Connect',
    body: 'I spent a day of talks at AWS Builder Center’s Future Builders Connect, on taking foundation models into real apps, with a passport to fill along the way.',
    source: 'On X',
    href: `${X}2107362073000944074`,
    photo: { src: '/press/aws-future-builders.webp', alt: 'A hand holding a Future Builders Connect passport in a busy hall', caption: 'The passport, in the hall.', at: '50% 65%' },
  },
  {
    id: 'daegu',
    tag: 'Research',
    date: 'Mar 2026',
    place: 'Daegu',
    headline: 'I went from NCR to Daegu to chase defects pixel by pixel',
    body: 'I worked on-site at the Catholic University of Daegu on anomaly detection for industrial inspection with PatchCore, YOLO and ResNet, then continued remotely through September and left with a letter of recommendation.',
    source: 'Daegu, South Korea',
  },
  {
    id: 'magicapi',
    tag: 'Industry',
    date: 'Summer 2025',
    place: 'San Francisco',
    headline: 'I worked for a San Francisco startup from Delhi',
    body: 'As an AI engineer intern at MagicAPI (API.Market, Noveum.ai), I built multi-agent systems that took 10+ manual hours a week off the team’s plate.',
    source: 'MagicAPI Inc.',
  },
];

export const briefs: string[] = [
  'Ocally: I joined as an AI Engineer in June 2026.',
  'DCE: I taught a class in August 2026.',
  'Engineers’ Day Idea Competition, DCE: we took 2nd place with a fire-resistant system for car accidents.',
  'IDE Bootcamp: we advanced to Phase 2 at Amity University.',
];

/* ── Numbers: the departures board ─────────────────────── */
export type Figure = { value: string; what: string; where: string };

export const figures: Figure[] = [
  { value: '99.97%', what: 'YOLOv8 accuracy, ~150 held-out images', where: 'SIH 2023 · Lithology' },
  { value: '1,500+', what: 'Images hand-labelled', where: 'Lithology dataset' },
  { value: '10+ HRS', what: 'Manual work saved weekly', where: 'Multi-agent system · MagicAPI' },
  { value: '30%', what: 'Lower latency', where: 'CRM backend to GCP' },
  { value: '703', what: 'GitHub contributions', where: 'Last 12 months · Oct 2026' },
];

/* ── Stack ──────────────────────────────────────────────── */

export type StackGroup = { group: string; items: string[] };

export const stack: StackGroup[] = [
  {
    group: 'Agents',
    items: ['Tool & function calling', 'Memory systems', 'Context management', 'Workflow orchestration', 'RAG & vector retrieval', 'LangGraph', 'LangChain', 'Prompt engineering'],
  },
  {
    group: 'Models',
    items: ['Transformers', 'ViTs', 'CNNs', 'LSTMs', 'U-Net', 'CLIP', 'DINO', 'ResNet', 'PatchCore', 'SAM', 'YOLOv8'],
  },
  {
    group: 'Frameworks',
    items: ['PyTorch', 'TensorFlow', 'Hugging Face Transformers', 'OpenCV', 'scikit-learn', 'FastAPI'],
  },
  {
    group: 'Infra',
    items: ['Docker', 'CI/CD', 'MLflow', 'Weights & Biases', 'CUDA', 'NVIDIA Jetson', 'Linux', 'GCP', 'REST APIs'],
  },
  {
    group: 'Data',
    items: ['PostgreSQL', 'MongoDB', 'Redis', 'Pinecone', 'LanceDB', 'ChromaDB', 'Pandas', 'NumPy'],
  },
  {
    group: 'Languages',
    items: ['Python', 'SQL', 'C++', 'JavaScript', 'TypeScript', 'R'],
  },
];


export const greetings = [
  { text: 'नमस्ते', lang: 'hi', script: 'deva' },
  { text: '안녕하세요', lang: 'ko', script: 'hangul' },
  { text: 'Hello', lang: 'en', script: 'latin' },
] as const;
