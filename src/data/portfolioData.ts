export type ProjectCategory = 'all' | 'ai' | 'fullstack' | 'data';

export interface ProjectScreenshot {
  src: string;
  label: string;
  caption: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
  accent?: 'cyan' | 'violet' | 'ember' | 'emerald';
}

export interface ProjectEvalTable {
  title: string;
  note?: string;
  headers: string[];
  rows: string[][];
}

export interface ProjectItem {
  id: string;
  index: string;
  name: string;
  badge: string;
  category: Exclude<ProjectCategory, 'all'>;
  featured: boolean;
  domain: string;
  tagline: string;
  description: string;
  liveUrl?: string;
  repoUrl: string;
  apiDocsUrl?: string;
  status: 'LIVE' | 'OPEN SOURCE' | 'RESEARCH';
  accent: 'cyan' | 'violet' | 'ember' | 'emerald';
  stack: string[];
  metrics: ProjectMetric[];
  highlights: string[];
  screenshots: ProjectScreenshot[];
  visualType?: 'cluegrid' | 'servex' | 'forest' | 'numpy' | 'sales' | 'ecart';
  architecture: string[];
  evalTable?: ProjectEvalTable;
}

export interface SkillGroup {
  id: string;
  title: string;
  count: number;
  accent: 'cyan' | 'violet' | 'ember' | 'emerald';
  subtitle: string;
  tools: string[];
}

export interface RagStage {
  id: string;
  step: string;
  title: string;
  short: string;
  description: string;
  tech: string[];
  metricLabel: string;
  metricValue: string;
  accent: 'cyan' | 'violet' | 'ember' | 'emerald';
}

export const PROFILE = {
  name: 'Sumit Raj',
  firstName: 'SUMIT',
  lastName: 'RAJ',
  handle: '@Sumit95233',
  roleCycle: [
    'Applied AI & RAG Engineer',
    'Data Analyst',
    'Full-Stack Developer',
    'Explainable ML Builder',
  ],
  headline:
    'Building citation-grounded AI pipelines, explainable ML, and production web systems.',
  subheadline:
    "B.E. Computer Science & Engineering '27 at Chandigarh University. I engineer measurable, zero-fluff systems \u2014 from Hybrid RAG & SHAP-explained clinical models to tested full-stack platforms live on Vercel & Railway.",
  education: {
    degree: 'B.E. Computer Science & Engineering',
    school: 'Chandigarh University',
    gradYear: '2027',
    label: "B.E. CSE '27 \u00b7 Chandigarh University",
  },
  availability: 'OPEN TO ROLES',
  targetRoles: ['Data Analyst', 'Applied AI / ML Engineer', 'Full-Stack Engineer'],
  location: 'India \u00b7 Open to Remote & On-site',
  email: 'sumitrajslm2018@gmail.com',
  phoneDisplay: '+91 95233 34322',
  phoneHref: '+919523334322',
  whatsappHref: 'https://wa.me/919523334322',
  githubUrl: 'https://github.com/Sumit95233',
  linkedinUrl: 'https://www.linkedin.com/in/sumit-raj-29402828b',
  avatarUrl: 'https://avatars.githubusercontent.com/u/136442954?v=4',
  joinedGithub: 'Jun 2023',
};

export const HERO_LOGS = [
  {
    cmd: 'deploy clinical-risk-ai --stack ML+SHAP+Voice',
    out: 'LIVE \u00b7 45+ langs \u00b7 calibrated XGB/LGBM \u00b7 24/7 Railway',
    accent: 'cyan' as const,
  },
  {
    cmd: 'eval docsy --hybrid-rag --n=38',
    out: 'hit@5 = 1.00 \u00b7 MRR = 0.93 \u00b7 refusal = 8/8 (100%)',
    accent: 'emerald' as const,
  },
  {
    cmd: 'run cluegrid --graphrag Neo4j+Qdrant+DuckDB',
    out: '6+ evidence types \u00b7 contradiction radar \u00b7 LangGraph',
    accent: 'violet' as const,
  },
  {
    cmd: 'test serve-x --vitest --supertest',
    out: '41 / 41 API integration tests passing \u00b7 HMAC-SHA256',
    accent: 'ember' as const,
  },
];

export const HERO_KPIS = [
  { value: '400+', label: 'DSA Problems Solved', accent: 'cyan' as const },
  { value: '3 LIVE', label: 'Deployed Prod Apps', accent: 'emerald' as const },
  { value: '1.00', label: 'RAG hit@5 (DocSy)', accent: 'violet' as const },
  { value: '581K', label: 'ML Plots Modeled', accent: 'ember' as const },
  { value: '41/41', label: 'API Tests Passing', accent: 'cyan' as const },
];

export const PILLARS = [
  {
    num: '01',
    title: 'Applied AI & RAG',
    tag: 'CORE CAPABILITY',
    accent: 'cyan' as const,
    description:
      'Citation-grounded retrieval, LangGraph agents, SHAP-explained ML, multimodal Gemini pipelines, and strict refusal verification when evidence is weak.',
    metrics: 'hit@5 = 1.00 \u00b7 8/8 refusal \u00b7 3 ML models',
  },
  {
    num: '02',
    title: 'Data & Analytics',
    tag: 'CORE CAPABILITY',
    accent: 'violet' as const,
    description:
      'SQL CTEs, Power BI & DAX dashboards, DuckDB profiling, statistical EDA in pure NumPy/Pandas, and threshold tuning with rigorous math derivations.',
    metrics: '581K plots \u00b7 F1 = 0.8458 \u00b7 Google Certified',
  },
  {
    num: '03',
    title: 'Full-Stack Shipping',
    tag: 'CORE CAPABILITY',
    accent: 'ember' as const,
    description:
      'React 19, Next.js 16, TypeScript, FastAPI, Node/Express, PostgreSQL & MongoDB, Razorpay webhooks, OAuth 2.0, Docker containers, and CI/CD.',
    metrics: 'Vercel + Railway \u00b7 41/41 Vitest \u00b7 JWT/scrypt',
  },
];

export const FOCUS_ALLOCATION = [
  { label: 'AI / RAG', percent: 40, color: '#00F0FF' },
  { label: 'Data & Analytics', percent: 30, color: '#8B5CF6' },
  { label: 'Full-Stack Web', percent: 20, color: '#FF6B35' },
  { label: 'ML Math', percent: 10, color: '#10B981' },
];

export const CERTIFICATIONS = [
  {
    issuer: 'Google',
    title: 'Google Data Analytics Professional',
    focus: 'End-to-end data cleaning, SQL, analysis & visualization',
    accent: 'ember' as const,
  },
  {
    issuer: 'Certified',
    title: 'SQL for Data Analysis',
    focus: 'Joins, CTEs, window functions & relational query optimization',
    accent: 'cyan' as const,
  },
  {
    issuer: 'Certified',
    title: 'Power BI Fundamentals',
    focus: 'DAX measures, Power Query modeling & executive dashboards',
    accent: 'violet' as const,
  },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'clinical-risk-ai',
    index: '01',
    name: 'Clinical Risk AI',
    badge: 'LIVE \u00b7 VERCEL + RAILWAY',
    category: 'ai',
    featured: true,
    domain: 'HEALTH AI \u00b7 EXPLAINABLE ML',
    tagline:
      'Voice-first multi-disease risk prediction & multimodal lab report triage with family health vault in 45+ languages.',
    description:
      'Built to make clinical decision support accessible in any language or literacy level. Combines Platt-calibrated XGBoost & LightGBM models with per-patient SHAP explanations, Gemini multimodal lab report analysis, 100+ language voice STT, and a priority-sorted Family Health Vault running 24/7 on Railway + Vercel.',
    liveUrl: 'https://clinical-risk-ai.vercel.app',
    repoUrl: 'https://github.com/Sumit95233/clinical-risk-ai',
    apiDocsUrl: 'https://clinical-risk-ai-api-production.up.railway.app/docs',
    status: 'LIVE',
    accent: 'cyan',
    stack: ['React 19', 'Vite 8', 'Tailwind v4', 'FastAPI', 'PostgreSQL 18', 'XGBoost', 'LightGBM', 'SHAP', 'Gemini AI', 'Docker'],
    metrics: [
      { label: 'LANGUAGES', value: '45+', accent: 'cyan' },
      { label: 'HEART AUC', value: '0.8582', accent: 'emerald' },
      { label: 'UPTIME', value: '24/7', accent: 'ember' },
    ],
    highlights: [
      'Global Voice Care Studio with MediaRecorder + Gemini multimodal STT auto-detecting 100+ spoken languages and preserving vitals like HbA1c 8.1%.',
      'Platt-calibrated Heart (XGBoost), Diabetes (LightGBM), and CKD (XGBoost) predictors with live per-patient SHAP attribution charts.',
      '45+ world languages (24 lazy-loaded static locale JSON packs + RTL support for ar/ur/fa/he) and DB-cached translation.',
      'Family Health Vault with priority triage sorting (Emergency > Urgent > Soon > Routine) and 108/112 alert banner.',
      'Resilient 7-model Gemini failover chain, scrypt password hashing, HMAC-SHA256 JWT sessions, and strict per-user data isolation.',
    ],
    screenshots: [
      { src: '/images/clinical-overview.png', label: 'Overview', caption: 'Bento command dashboard combining Voice Care Studio, Report AI, Risk Radar, and model indicators.' },
      { src: '/images/clinical-risk.png', label: 'SHAP Risk', caption: 'Calibrated disease risk gauge paired with per-patient SHAP feature attribution contributions.' },
      { src: '/images/clinical-voice.png', label: 'Voice Care', caption: 'Orbital voice mic + visual 12-icon symptom picker designed for elderly and multilingual accessibility.' },
      { src: '/images/clinical-family.png', label: 'Family Vault', caption: 'Priority-sorted family health vault elevating urgent findings with red flags and precautions.' },
    ],
    architecture: [
      'Frontend: React 19 + Vite 8 SPA on Vercel Global CDN with 24 lazy-loaded locale bundles.',
      'API: FastAPI + Docker container on Railway (always-on, libgomp1, health probes, automatic migrations).',
      'ML Engine: Calibrated XGBoost/LightGBM artifact registry with zero-as-missing imputation + SHAP explainer.',
      'Storage: Railway Managed PostgreSQL 18 for users, family profiles, predictions, reports & cached translations.',
    ],
    evalTable: {
      title: 'Held-Out Test Split \u2014 Platt-Calibrated ML Models',
      note: 'Educational prototype; UCI CKD is small and near-separable so multi-center validation is needed for clinical deployment.',
      headers: ['Disease', 'Model', 'Test Rows', 'ROC AUC', 'Brier', 'Accuracy', 'F1'],
      rows: [
        ['Heart Disease', 'XGBoost (Cal.)', '61', '0.8582', '0.1527', '75.4%', '0.7761'],
        ['Diabetes (Pima)', 'LightGBM (Cal.)', '154', '0.8274', '0.1611', '75.3%', '0.6122'],
        ['Kidney (CKD)*', 'XGBoost (Cal.)', '80', '1.0000*', '0.0064', '100.0%', '1.0000'],
      ],
    },
  },
  {
    id: 'docsy',
    index: '02',
    name: 'DocSy',
    badge: 'LIVE \u00b7 VERCEL + RAILWAY',
    category: 'ai',
    featured: true,
    domain: 'LEGAL AI \u00b7 HYBRID RAG',
    tagline:
      'Citation-grounded RAG for contracts, loans & insurance \u2014 highlights exact clauses and says \u201cI don\u2019t know\u201d on weak proof.',
    description:
      'Generic PDF chatbots hallucinate confidently on fine print. DocSy parses legal hierarchy IDs (like 8.A.1.2), fuses BM25 + bge-small-en-v1.5 vectors via Reciprocal Rank Fusion, answers in English, Hindi, or Hinglish with clickable page proof, diffs two PDFs across 16 topics, and strictly refuses unanswerable questions.',
    liveUrl: 'https://docsy-ivory.vercel.app',
    repoUrl: 'https://github.com/Sumit95233/docsy',
    apiDocsUrl: 'https://docsy-api-production.up.railway.app/api/health',
    status: 'LIVE',
    accent: 'emerald',
    stack: ['Next.js 16', 'TypeScript', 'Tailwind v4', 'FastAPI', 'PyMuPDF', 'BM25', 'bge-small', 'Gemini 2.5', 'SQLite', 'Docker'],
    metrics: [
      { label: 'HIT@5', value: '1.00', accent: 'emerald' },
      { label: 'REFUSAL', value: '8/8', accent: 'cyan' },
      { label: 'CITED', value: '37/38', accent: 'ember' },
    ],
    highlights: [
      'Hierarchy-aware clause parser preserves legal numbering (8.A.1.2, 9.B.4) and strips repeated headers/footers.',
      'Hybrid RRF retrieval achieved hit@5 = 1.00, recall@5 = 0.99, MRR = 0.93 (beating Vector 0.92 and BM25 0.97).',
      'Post-generation bracket validator verifies every [clause_id] against retrieved context \u2014 8/8 unanswerable questions cleanly refused.',
      'Side-by-side dual-PDF diff across 16 contract topics plus weighted 0\u2013100 risk scoring in a single batched Gemini pass.',
      'Performance engineered: next/dynamic code-splitting, hover tab prefetch, GZip JSON, and 48-page LRU PNG cache.',
    ],
    screenshots: [
      { src: '/images/docsy-home.jpg', label: 'Home', caption: 'Open-canvas home dropbar with live scenario morphing (Insurance, Lease, Loan, Offer) and 3D-tilt tiles.' },
      { src: '/images/docsy-risks.jpg', label: 'Risks', caption: 'Weighted 61/100 safety score gauge, interactive Donut chart, severity breakdown, and priority red-flag cards.' },
      { src: '/images/docsy-ask.jpg', label: 'Grounded Q&A', caption: 'Hinglish Q&A citing exact verified clauses [8.A.1] & [8.A.1.2] with expandable RRF proof check trace.' },
      { src: '/images/docsy-compare.jpg', label: 'Compare', caption: 'Real side-by-side dual-PDF comparison across 16 key topics showing 63% overlap and waiting-period diffs.' },
      { src: '/images/docsy-pdf.jpg', label: 'PDF Viewer', caption: 'PyMuPDF highlighted source page viewer with keyboard flipping and right-rail clause inspector.' },
    ],
    architecture: [
      'Ingestion: PyMuPDF extraction + repeated header stripping + hierarchy clause parser.',
      'Dual Indexing: BM25 lexical index for exact terms + BAAI/bge-small-en-v1.5 dense embeddings fused with RRF.',
      'Generation: Grounded Gemini 2.5 Flash prompts with explicit NOT_FOUND refusal and exponential backoff.',
      'Caching: RAM LRU cache for 48 rendered PNG pages, extracted facts, and Sample Plan B.',
    ],
    evalTable: {
      title: 'Retrieval Ablation (n = 38 answerable) & Abstention (n = 46)',
      note: 'Measured on a 19-page health insurance policy (83 clauses) with self-authored questions and gold labels.',
      headers: ['Method', 'hit@5', 'recall@5', 'MRR', 'Note'],
      rows: [
        ['Vector only (bge-small)', '0.92', '0.92', '0.86', 'Missed exact synonym phrasing'],
        ['BM25 only', '0.97', '0.97', '0.90', 'Strong on legal terms'],
        ['Hybrid RRF (DocSy)', '1.00', '0.99', '0.93', '8/8 refusal \u00b7 0/38 false refusal'],
      ],
    },
  },
  {
    id: 'cluegrid',
    index: '03',
    name: 'ClueGrid',
    badge: 'MULTI-MODAL GRAPHRAG',
    category: 'ai',
    featured: true,
    domain: 'FRAUD AI \u00b7 GRAPHRAG DETECTIVE',
    tagline:
      'Evidence-native fraud & contradiction detective fusing Neo4j graphs, Qdrant vectors, DuckDB SQL & LangGraph.',
    description:
      'Investigations rarely live inside one file. ClueGrid connects 6+ messy evidence types \u2014 witness PDFs, invoices, audio calls, WhatsApp chats, and bank ledgers \u2014 resolving entity aliases in Neo4j, running deterministic math checks in DuckDB, surfacing lies in Contradiction Radar, and generating downloadable investigation reports.',
    repoUrl: 'https://github.com/Sumit95233/cluegrid',
    status: 'OPEN SOURCE',
    accent: 'violet',
    stack: ['LangGraph', 'Neo4j', 'Qdrant', 'DuckDB', 'Python', 'FastAPI', 'Next.js', 'TypeScript', 'Docker'],
    metrics: [
      { label: 'SOURCES', value: '6+', accent: 'violet' },
      { label: 'SQL MATH', value: 'DuckDB', accent: 'cyan' },
      { label: 'GRAPH', value: 'Neo4j', accent: 'ember' },
    ],
    highlights: [
      'Cross-evidence ingestion across PDF witness statements, invoices, audio calls, chat logs, and bank statements.',
      'Entity alias resolution on an interactive Clue Board powered by a Neo4j Knowledge Graph.',
      'Deterministic ledger arithmetic via DuckDB SQL paired with Qdrant hybrid vector search so LLMs never hallucinate math.',
      'Contradiction Radar pins conflicting claims to exact source proof and timeline events.',
      'LangGraph Detective Copilot answers case questions and exports structured investigation reports.',
    ],
    screenshots: [],
    visualType: 'cluegrid',
    architecture: [
      'Graph Layer: Neo4j stores entities, transactions, communications, and resolved aliases.',
      'Vector Layer: Qdrant indexes chunked unstructured witness statements, chats & call transcripts.',
      'SQL Layer: DuckDB runs deterministic math & anomaly queries over invoices and bank ledgers.',
      'Agent Layer: LangGraph orchestrates tool selection across graph, vector, and SQL backends.',
    ],
  },
  {
    id: 'serve-x',
    index: '04',
    name: 'Serve-X',
    badge: 'LIVE \u00b7 FULL-STACK MERN',
    category: 'fullstack',
    featured: true,
    domain: 'FINTECH \u00b7 SOCIAL IMPACT',
    tagline:
      'Verified Indian NGO donation, item-matching & fundraising platform with Razorpay, Leaflet maps & Google OAuth.',
    description:
      'A decoupled full-stack platform connecting donors with vetted Indian NGOs across both monetary fundraising and physical item donations. Engineered with cryptographic payment verification, idempotent webhooks, strict RBAC, privacy-protected doorstep pickup addresses, Section 80G tax receipts, and 41 passing integration tests.',
    liveUrl: 'https://serve-x-sigma.vercel.app',
    repoUrl: 'https://github.com/Sumit95233/SERVE-X',
    status: 'LIVE',
    accent: 'ember',
    stack: ['React 19', 'Vite 8', 'Tailwind v4', 'Node.js', 'Express', 'MongoDB', 'Razorpay', 'Leaflet', 'OAuth 2.0', 'Zod', 'Vitest'],
    metrics: [
      { label: 'TESTS', value: '41/41', accent: 'emerald' },
      { label: 'PAYMENTS', value: 'HMAC', accent: 'ember' },
      { label: 'TAX', value: '80G', accent: 'cyan' },
    ],
    highlights: [
      '41/41 automated backend integration tests passing (Vitest + Supertest) covering auth, RBAC, webhooks & 80G security.',
      'Razorpay checkout with HMAC-SHA256 server signature verification and idempotent PaymentEvent webhook handling.',
      'Donor residential pickup addresses are redacted publicly and revealed only to verified NGOs after claim acceptance.',
      'Cryptographic Google OAuth 2.0 server verification with cross-role login guard (403 ROLE_MISMATCH).',
      'Leaflet + OpenStreetMap geospatial NGO locator, printable Section 80G receipts, and immutable Admin AuditLogs.',
    ],
    screenshots: [],
    visualType: 'servex',
    architecture: [
      'Client: React 19 + Vite 8 + React Router v7 + Leaflet maps + Axios JWT auto-interceptors.',
      'Server: Express REST API (ES Modules), Helmet, CORS allowlist, express-rate-limit, Zod validation.',
      'Database: MongoDB with Mongoose models (User, NGO, Campaign, ItemDonation, PaymentEvent, AuditLog).',
      'Testing: 41 integration tests verifying security guarantees end-to-end.',
    ],
    evalTable: {
      title: 'Verified Security & Integration Test Suite (Vitest + Supertest)',
      headers: ['Suite', 'Coverage Area', 'Status'],
      rows: [
        ['Auth & OAuth', 'JWT refresh, role guards, fake Google token rejection', 'PASS'],
        ['Payments', 'HMAC-SHA256 verification, forged sig rejection, idempotency', 'PASS'],
        ['80G Receipts', '401 unauth, 200 owner, 403 cross-donor denial', 'PASS'],
        ['Item Privacy', 'Pickup address redaction & verified NGO claim rules', 'PASS'],
      ],
    },
  },
  {
    id: 'forest-cover-classification',
    index: '05',
    name: 'Forest Cover Classification',
    badge: 'ML \u00b7 MATH DERIVATIONS',
    category: 'data',
    featured: false,
    domain: 'MACHINE LEARNING \u00b7 581K PLOTS',
    tagline:
      'Predicting lodgepole pine across 581,012 plots using XGBoost, Logistic Regression, Ridge & worked math derivations.',
    description:
      'Compares linear regression, ridge, logistic regression (C = 0.01/1/100), and XGBoost on the UCI Forest Cover Type dataset (54 features, stratified 70/15/15 split). Pairs hand-worked calculus derivations verified numerically in NumPy with disciplined validation-only threshold selection.',
    repoUrl: 'https://github.com/Sumit95233/forest-cover-classification',
    status: 'RESEARCH',
    accent: 'emerald',
    stack: ['Python', 'XGBoost', 'scikit-learn', 'NumPy', 'Pandas', 'Matplotlib', 'Jupyter'],
    metrics: [
      { label: 'PLOTS', value: '581K', accent: 'emerald' },
      { label: 'XGB F1', value: '0.8458', accent: 'cyan' },
      { label: 'LOG LOSS', value: '0.3511', accent: 'violet' },
    ],
    highlights: [
      'XGBoost (depth 6, 150 trees) reaches test F1 = 0.8458 vs Logistic Regression 0.7603 on 87,152 held-out test plots.',
      'Full theory derivations (least squares, ridge, logistic gradient, XGBoost leaf weights) cross-checked numerically in NumPy.',
      'Ablation proved tree depth (3\u21926) drove far larger gains than leaf L2 regularization.',
    ],
    screenshots: [],
    visualType: 'forest',
    architecture: [
      'Stratified Split: Train 406,708 / Validation 87,152 / Test 87,152 (seed 42, zero leakage).',
      'Model Matrix: Linear, Ridge, Logistic L2 (C=0.01/1/100), and controlled XGBoost comparisons.',
      'Error Analysis: Identified spruce/fir as 77.8% of XGBoost false positives with field-team recommendations.',
    ],
    evalTable: {
      title: 'Held-Out Test Results (87,152 Forest Plots)',
      headers: ['Model', 'Threshold', 'Log Loss', 'Precision', 'Recall', 'F1'],
      rows: [
        ['Logistic Regression (L2)', '0.4', '0.5152', '0.6837', '0.8563', '0.7603'],
        ['XGBoost (depth 6, 150)', '0.5', '0.3511', '0.8211', '0.8721', '0.8458'],
      ],
    },
  },
  {
    id: 'student-performance-numpy',
    index: '06',
    name: 'Student Performance Analysis',
    badge: 'NUMPY \u00b7 ZERO PANDAS',
    category: 'data',
    featured: false,
    domain: 'NUMERICAL COMPUTING \u00b7 EDA',
    tagline: '1,000-student statistical EDA & ranking engine built purely on NumPy arrays without Pandas.',
    description:
      'Demonstrates mastery of vectorized numerical computing \u2014 performing multi-subject averages, grade classification, department comparisons, pass/fail rates, and class rankings across 1,000 records (20 columns) using raw 1D/2D NumPy arrays and boolean masking.',
    repoUrl: 'https://github.com/Sumit95233/Student-performance-analysis-numpy',
    status: 'OPEN SOURCE',
    accent: 'cyan',
    stack: ['Python', 'NumPy', 'Jupyter', 'Statistics'],
    metrics: [
      { label: 'STUDENTS', value: '1,000', accent: 'cyan' },
      { label: 'COLUMNS', value: '20', accent: 'violet' },
      { label: 'PANDAS', value: '0%', accent: 'emerald' },
    ],
    highlights: [
      'Pure NumPy multidimensional array slicing, boolean masking & axis-based statistical aggregations.',
      'Department-wise benchmarking, subject topper detection, and automated grade tier assignment.',
    ],
    screenshots: [],
    visualType: 'numpy',
    architecture: ['CSV ingestion \u2192 2D NumPy arrays \u2192 vectorized masking \u2192 department & rank summaries.'],
  },
  {
    id: 'python-sales-analysis',
    index: '07',
    name: 'Python Sales Data Analysis',
    badge: 'DATA \u00b7 BUSINESS INSIGHTS',
    category: 'data',
    featured: false,
    domain: 'ANALYTICS \u00b7 PYTHON',
    tagline: 'Transaction revenue, top-customer, daily trend, and date-range sales analytics with automated CSV export.',
    description:
      'Core Python analytics pipeline computing overall revenue, order volume, category and product performance, highest-spending customer cohorts, arbitrary date-range filtering, and filtered category exports.',
    repoUrl: 'https://github.com/Sumit95233/Python-Sales-Data-Analysis',
    status: 'OPEN SOURCE',
    accent: 'violet',
    stack: ['Python', 'Jupyter', 'CSV', 'DateTime'],
    metrics: [
      { label: 'MODULES', value: '10', accent: 'violet' },
      { label: 'EXPORT', value: 'CSV', accent: 'cyan' },
      { label: 'DEPS', value: 'Stdlib', accent: 'emerald' },
    ],
    highlights: [
      '10 structured analytical features covering revenue, orders, quantities, top customers & date windows.',
      'Automated Electronics category extraction and CSV export pipeline.',
    ],
    screenshots: [],
    visualType: 'sales',
    architecture: ['CSV reader \u2192 dictionary aggregations \u2192 DateTime range queries \u2192 category CSV exporter.'],
  },
  {
    id: 'e-cart-live-support',
    index: '08',
    name: 'E-Cart with Live Support',
    badge: 'LIVE \u00b7 WEB APP',
    category: 'fullstack',
    featured: false,
    domain: 'E-COMMERCE \u00b7 FRONTEND',
    tagline: 'Responsive multi-category e-commerce storefront with integrated live customer support flow.',
    description:
      'Multi-category storefront shipped live on Vercel featuring diverse product catalogs across fashion, footwear, and electronics alongside an integrated live customer support widget.',
    liveUrl: 'https://e-cart-with-live-support.vercel.app',
    repoUrl: 'https://github.com/Sumit95233/E-Cart-with-live-support',
    status: 'LIVE',
    accent: 'ember',
    stack: ['HTML', 'CSS', 'JavaScript', 'Vercel'],
    metrics: [
      { label: 'HOST', value: 'Vercel', accent: 'ember' },
      { label: 'SUPPORT', value: 'Live', accent: 'emerald' },
      { label: 'UI', value: 'Resp.', accent: 'cyan' },
    ],
    highlights: ['Multi-category storefront deployed continuously on Vercel with live customer support integration.'],
    screenshots: [],
    visualType: 'ecart',
    architecture: ['Responsive static frontend deployed directly via Vercel CDN edge network.'],
  },
];

export const RAG_PIPELINE_STAGES: RagStage[] = [
  {
    id: 'parse',
    step: '01',
    title: 'Hierarchy Parser',
    short: 'Clause IDs',
    description:
      'Instead of blind fixed-character slicing, PyMuPDF strips repeated headers/footers (>50% pages) and preserves exact legal IDs like 8.A.1.2 and 9.B.4.',
    tech: ['PyMuPDF', 'Regex AST', 'Header Stripper'],
    metricLabel: 'SAMPLE DOC',
    metricValue: '19p \u00b7 83 clauses',
    accent: 'cyan',
  },
  {
    id: 'retrieve',
    step: '02',
    title: 'Dual Retrieval',
    short: 'BM25 + Dense',
    description:
      'Exact legal terminology (BM25) runs in parallel with semantic vectors (BAAI/bge-small-en-v1.5) so \u201cknee replacement\u201d matches \u201cJoint Replacement\u201d.',
    tech: ['rank-bm25', 'bge-small-en-v1.5', 'PyTorch CPU'],
    metricLabel: 'HYBRID HIT@5',
    metricValue: '1.00 (n=38)',
    accent: 'violet',
  },
  {
    id: 'rrf',
    step: '03',
    title: 'RRF Fusion',
    short: 'Rank Merge',
    description:
      'Reciprocal Rank Fusion merges lexical & semantic ranks into one transparent score trace \u2014 boosting MRR from 0.86 (Vector) and 0.90 (BM25) to 0.93.',
    tech: ['Reciprocal Rank Fusion', 'Rank Trace', 'LRU Cache'],
    metricLabel: 'MRR SCORE',
    metricValue: '0.93',
    accent: 'ember',
  },
  {
    id: 'generate',
    step: '04',
    title: 'Grounded LLM',
    short: 'Gemini 2.5',
    description:
      'Gemini 2.5 Flash receives strictly numbered context clauses only \u2014 replying in English, Hindi, or Hinglish with explicit NOT_FOUND refusal rules.',
    tech: ['Gemini 2.5 Flash', 'Retry Backoff', 'EN/HI/Hinglish'],
    metricLabel: 'REFUSAL ACC.',
    metricValue: '8/8 (100%)',
    accent: 'emerald',
  },
  {
    id: 'verify',
    step: '05',
    title: 'Citation Gate',
    short: 'Proof Check',
    description:
      'Post-generation validator parses every [clause_id], strips invented IDs, and links verified claims directly to yellow-highlighted PDF source pages.',
    tech: ['Bracket Validator', 'PDF Highlights', 'Trust Badge'],
    metricLabel: 'VERIFIED CITED',
    metricValue: '37/38 (97%)',
    accent: 'cyan',
  },
];

export const RAG_ABLATION = [
  { method: 'Vector Only', subtitle: 'bge-small-en-v1.5', hit5: 0.92, recall5: 0.92, mrr: 0.86, color: '#8B5CF6' },
  { method: 'BM25 Only', subtitle: 'Exact Legal Terms', hit5: 0.97, recall5: 0.97, mrr: 0.90, color: '#FF6B35' },
  { method: 'Hybrid RRF', subtitle: 'DocSy Production', hit5: 1.0, recall5: 0.99, mrr: 0.93, color: '#00F0FF' },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'data',
    title: 'Data & Analytics',
    count: 11,
    accent: 'violet',
    subtitle: 'Querying, profiling, statistical EDA & BI dashboards',
    tools: ['SQL \u00b7 CTEs', 'Pandas', 'NumPy', 'Power BI', 'DAX', 'Power Query', 'Excel', 'Matplotlib', 'Seaborn', 'Jupyter', 'DuckDB'],
  },
  {
    id: 'ai',
    title: 'Applied AI & RAG',
    count: 12,
    accent: 'cyan',
    subtitle: 'Explainable ML, agentic workflows & hybrid retrieval',
    tools: ['XGBoost', 'LightGBM', 'scikit-learn', 'SHAP', 'LangGraph', 'LangChain', 'Gemini', 'HF Hub', 'BM25', 'Qdrant', 'ChromaDB', 'FAISS'],
  },
  {
    id: 'web',
    title: 'Full-Stack Web',
    count: 11,
    accent: 'ember',
    subtitle: 'Modern reactive UIs, typed APIs & persistent databases',
    tools: ['Python', 'JavaScript', 'TypeScript', 'React 19', 'Vite', 'Tailwind v4', 'FastAPI', 'Node.js', 'Express', 'PostgreSQL', 'MongoDB'],
  },
  {
    id: 'infra',
    title: 'Infra & Testing',
    count: 11,
    accent: 'emerald',
    subtitle: 'Containers, cloud deployment, graphs & automated tests',
    tools: ['Git', 'GitHub', 'GH Actions', 'Docker', 'Vercel', 'Railway', 'pytest', 'Vitest', 'Neo4j', 'MySQL', 'Streamlit'],
  },
];

export const TOP_LANGUAGES = [
  { name: 'JavaScript', percent: 51.3, color: '#00F0FF' },
  { name: 'HTML', percent: 16.7, color: '#FF6B35' },
  { name: 'TypeScript', percent: 12.7, color: '#8B5CF6' },
  { name: 'Python', percent: 11.1, color: '#10B981' },
  { name: 'Jupyter', percent: 6.5, color: '#F59E0B' },
  { name: 'CSS', percent: 1.5, color: '#EC4899' },
];