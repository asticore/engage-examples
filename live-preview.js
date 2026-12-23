// Browser-side interactive HTML renderer for Engage Templates (#item-modal "Interact Live")
(function (global) {
  const FONTS = {
    inter: ['Inter', 'system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif'],
    montserrat: ['Montserrat', 'system-ui,"Segoe UI",Arial,sans-serif'],
    jost: ['Jost', 'system-ui,"Segoe UI",Arial,sans-serif'],
    playfair: ['Playfair Display', 'Georgia,"Times New Roman",serif'],
    cormorant: ['Cormorant Garamond', 'Georgia,"Times New Roman",serif'],
    cinzel: ['Cinzel', 'Georgia,"Times New Roman",serif'],
  };

  const fontsUrl =
    'https://fonts.googleapis.com/css2?' +
    ['Inter:wght@400;500;600;700;800', 'Montserrat:wght@400;500;600;700;800', 'Jost:wght@400;500;600;700',
      'Playfair+Display:wght@400;500;600;700', 'Cormorant+Garamond:wght@400;500;600;700', 'Cinzel:wght@400;500;600;700']
      .map((f) => 'family=' + f).join('&') + '&display=swap';

  const fontStack = (k) => {
    if (!k) return null;
    const m = String(k).match(/^(?:var\(--(?:eg-)?font-)?([a-z]+)\)?$/) || String(k).match(/^\{\{font\.([a-z]+)\}\}$/);
    const f = FONTS[m ? m[1] : k];
    return f ? `'${f[0]}',${f[1].replace(/"/g, "'")}` : null;
  };

  // Verified royalty-free Unsplash base URLs from taxonomy/images.json
  const VERIFIED_IMAGES = {
    office: 'https://images.unsplash.com/photo-1497366216548-37526070297c',
    team: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c',
    'team-laptop': 'https://images.unsplash.com/photo-1551434678-e076c223a692',
    analytics: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f',
    workspace: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d',
    meeting: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7',
    restaurant: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4',
    'restaurant-table': 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0',
    food: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836',
    'food-bowl': 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe',
    landscape: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb',
    nature: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e',
    mountains: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee',
    'portrait-w1': 'https://images.unsplash.com/photo-1494790108377-be9c29b29330',
    'portrait-m1': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d',
    'portrait-w2': 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80',
    'portrait-m2': 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e',
    'portrait-m3': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e',
    'portrait-w3': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb',
    'portrait-w4': 'https://images.unsplash.com/photo-1544005313-94ddf0286df2',
    'portrait-m4': 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7',
    'portrait-w5': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2',
    store: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8',
    watch: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30',
    headphones: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
    shoe: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff',
    camera: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f',
    fashion: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f',
    fitness: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b',
    gym: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48',
    yoga: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b',
    medical: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d',
    hospital: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d',
    house: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750',
    house2: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6',
    'modern-house': 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9',
    skyscraper: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab',
    chip: 'https://images.unsplash.com/photo-1518770660439-4636190af475',
    cyber: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b',
    network: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa',
    'laptop-code': 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b',
    code: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6',
    'laptop-code2': 'https://images.unsplash.com/photo-1498050108023-c5249f4df085',
    'woman-laptop': 'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2',
    students: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644',
    education: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b',
    conference: 'https://images.unsplash.com/photo-1511578314322-379afb476865',
    conference2: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87',
    party: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30',
    wedding: 'https://images.unsplash.com/photo-1519741497674-611481863552',
    'coffee-shop': 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb',
    coffee: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085',
    payment: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d',
    charts: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40',
    meeting2: 'https://images.unsplash.com/photo-1557804506-669a67965ba0',
    laptop: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1',
    gradient1: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809',
    gradient2: 'https://images.unsplash.com/photo-1557683316-973673baf926',
    abstract3d: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe',
    gradient3: 'https://images.unsplash.com/photo-1550684376-efcbd6e3f031',
    desk: 'https://images.unsplash.com/photo-1499951360447-b19be8fe80f5',
    plant: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411',
    city: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df',
    beach: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e',
    travel: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828',
    hotel: 'https://images.unsplash.com/photo-1566073771259-6a8506099945',
    architecture: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625',
    interior: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7',
    salon: 'https://images.unsplash.com/photo-1560066984-138dadb4c035',
    dental: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99',
    lawyer: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f',
    construction: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd',
    car: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70',
    bakery: 'https://images.unsplash.com/photo-1509440159596-0249088772ff',
    pizza: 'https://images.unsplash.com/photo-1513104890138-7c749659a591',
    music: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d',
    podcast: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618',
    'phone-app': 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c',
    smartwatch: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12',
  };

  const PORTRAIT_IMAGE_IDS = ['portrait-w1', 'portrait-m1', 'portrait-w2', 'portrait-m2'];
  const PORTRAIT_IMAGES = PORTRAIT_IMAGE_IDS.map((id) => VERIFIED_IMAGES[id]);
  const unsplashUrl = (baseUrl, width = 1200) => `${baseUrl}?w=${width}&q=80&auto=format&fit=crop`;

  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const num = (v, d = 0) => (typeof v === 'number' && isFinite(v) ? v : d);
  const len = (v, u) => `${v}${u || 'px'}`;
  const urlOf = (m) => {
    if (!m) return '';
    if (typeof m === 'string') {
      if (m.startsWith('img:')) {
        const spec = m.split('|')[0].slice(4);
        const [q, w] = spec.split('@');
        if (VERIFIED_IMAGES[q]) return unsplashUrl(VERIFIED_IMAGES[q], Number(w) || 800);
        return `https://picsum.photos/seed/${encodeURIComponent(q)}/${w || 800}/${Math.round((Number(w) || 800) * 0.65)}`;
      }
      return m;
    }
    return m.url || '';
  };
  const lines = (s) => String(s || '').split('\n').map((l) => l.trim()).filter(Boolean);

  const INDUSTRY_PRESETS = {
    saas: {
      label: 'SaaS & Software',
      shortLabel: 'SaaS',
      brand: 'PulseCloud',
      eyebrow: 'Cloud Platform',
      headlines: [
        'Ship customer workflows 3x faster',
        'Real-time visibility for every team',
        'Automate handoffs from lead to renewal',
        'Built to scale with your workspace',
      ],
      paragraphs: [
        'Connect your billing, product telemetry, and customer ops in a single workspace without brittle scripts.',
        'Start in minutes with role-based permissions, audit trails, and instant team alerts.',
      ],
      ctas: { primary: 'Start free trial', secondary: 'Book a demo' },
      price: '$29/mo',
      imageIds: ['analytics', 'workspace', 'team-laptop', 'laptop'],
      images: [VERIFIED_IMAGES.analytics, VERIFIED_IMAGES.workspace, VERIFIED_IMAGES['team-laptop'], VERIFIED_IMAGES.laptop],
      navLinks: ['Product', 'Solutions', 'Pricing', 'Docs'],
      bullets: [
        'Two-way sync with CRM and billing in 60 seconds',
        'SOC 2 Type II encryption and role-based permissions',
        'Automated Slack and email alerts for key milestones',
        'Unlimited seats on every annual workspace plan',
      ],
      stats: [
        { num: 99.9, suffix: '%', label: 'Platform uptime SLA' },
        { num: 3.4, suffix: 'x', label: 'Faster team onboarding' },
        { num: 14, suffix: 'k+', label: 'Active SaaS workspaces' },
      ],
      faq: [
        { heading: 'How long does workspace setup take?', content: 'Most teams connect their data sources and invite teammates in under ten minutes with zero engineering lift.' },
        { heading: 'Can we switch plans anytime?', content: 'Yes, you can upgrade, downgrade, or add seats mid-cycle with automatic prorated billing.' },
        { heading: 'Do you support SSO and audit logs?', content: 'SAML SSO, SCIM provisioning, and 365-day immutable audit logs are included on Growth and Enterprise.' },
      ],
      tabs: [
        { title: 'Workflows', content: 'Trigger automated handoffs across sales, onboarding, and renewal stages from live product events.' },
        { title: 'Analytics', content: 'Track activation funnels, seat utilization, and net retention in real time without SQL.' },
        { title: 'Security', content: 'Enforce granular workspace roles, IP allowlists, and SOC 2 compliant data residency.' },
      ],
      quote: { text: 'PulseCloud cut our customer onboarding time from two weeks to a single afternoon.', cite: 'Elena Rostova', role: 'VP of Operations, Northbeam' },
      tableRows: 'Plan | Seats | Automation\nStarter | Up to 5 | 1,000 runs/mo\nGrowth | Up to 25 | Unlimited workflows\nEnterprise | Unlimited | Custom SLA & SSO',
      formCta: 'Start free trial',
    },
    ai: {
      label: 'AI & Automation',
      shortLabel: 'AI',
      brand: 'SynthFlow AI',
      eyebrow: 'Autonomous Agents',
      headlines: [
        'Deploy domain-tuned AI copilots in minutes',
        'Turn unstructured docs into instant answers',
        'Human-in-the-loop guardrails by default',
        'Grounded retrieval at production scale',
      ],
      paragraphs: [
        'Orchestrate multi-step reasoning pipelines across your knowledge base with full citation tracking and latency budgets.',
        'Evaluate prompts, compare models, and ship safer AI features with built-in observability.',
      ],
      ctas: { primary: 'Launch playground', secondary: 'Read model docs' },
      price: '$49/mo',
      imageIds: ['abstract3d', 'chip', 'cyber', 'network'],
      images: [VERIFIED_IMAGES.abstract3d, VERIFIED_IMAGES.chip, VERIFIED_IMAGES.cyber, VERIFIED_IMAGES.network],
      navLinks: ['Agents', 'Benchmarks', 'Pricing', 'Docs'],
      bullets: [
        'Sub-300ms grounded retrieval across PDFs and wikis',
        'Zero-data-retention endpoints with PII redaction',
        'Side-by-side prompt evals before production rollout',
        'Automatic fallback across frontier foundation models',
      ],
      stats: [
        { num: 98, suffix: '%', label: 'Citation accuracy score' },
        { num: 240, suffix: 'ms', label: 'Median inference latency' },
        { num: 50, suffix: 'M+', label: 'Daily agent runs' },
      ],
      faq: [
        { heading: 'Are our documents used to train models?', content: 'Never. All workspaces run on zero-retention enterprise endpoints isolated to your tenant.' },
        { heading: 'Which models can we route between?', content: 'Switch seamlessly across leading reasoning and fast-tier models with one unified schema.' },
        { heading: 'How do human approvals work?', content: 'Set confidence thresholds so high-impact tool calls pause for a one-click reviewer sign-off.' },
      ],
      tabs: [
        { title: 'Retrieval', content: 'Hybrid vector and keyword indexing keeps answers anchored to your latest verified source docs.' },
        { title: 'Guardrails', content: 'Block prompt injection, redact sensitive fields, and enforce structured JSON outputs.' },
        { title: 'Evals', content: 'Run regression suites on every prompt change before pushing new agent behaviors live.' },
      ],
      quote: { text: 'SynthFlow resolved 68% of tier-one support tickets with verified citations in week one.', cite: 'Marcus Vance', role: 'Head of AI, Kova Systems' },
      tableRows: 'Tier | Latency | Guardrails\nSandbox | Standard | Built-in PII filter\nProduction | < 250ms | Custom policy engine\nDedicated | Private VPC | Full audit & evals',
      formCta: 'Request API access',
    },
    agency: {
      label: 'Creative Agency',
      shortLabel: 'Agency',
      brand: 'Atelier North',
      eyebrow: 'Brand & Digital Studio',
      headlines: [
        'Design systems that move culture forward',
        'Crafting unmistakable digital flagships',
        'Strategy, identity, and web under one roof',
        'Work built to outlast the trend cycle',
      ],
      paragraphs: [
        'We partner with ambitious founders to shape brand worlds, high-converting sites, and flagship product experiences.',
        'From research sprints to launch day, senior designers and engineers stay hands-on at every step.',
      ],
      ctas: { primary: 'Start a project', secondary: 'View case studies' },
      price: '$4,500',
      imageIds: ['team', 'meeting2', 'desk', 'architecture'],
      images: [VERIFIED_IMAGES.team, VERIFIED_IMAGES.meeting2, VERIFIED_IMAGES.desk, VERIFIED_IMAGES.architecture],
      navLinks: ['Work', 'Studio', 'Services', 'Contact'],
      bullets: [
        'Senior creative directors embedded with your team',
        'Complete brand identity, typography, and motion system',
        'Conversion-tested marketing sites shipped in 4 weeks',
        'Clean Figma-to-production component handoff',
      ],
      stats: [
        { num: 120, suffix: '+', label: 'Brands launched' },
        { num: 4.2, suffix: 'x', label: 'Average conversion lift' },
        { num: 18, suffix: '', label: 'Design industry awards' },
      ],
      faq: [
        { heading: 'What does a typical sprint look like?', content: 'We run focused two-week discovery, identity, and web build sprints with live async previews every Friday.' },
        { heading: 'Do you handle development as well?', content: 'Yes, our creative technologists build responsive sites and reusable design systems end to end.' },
        { heading: 'How far in advance should we book?', content: 'We take on three new flagship partners per quarter; reach out two weeks before your target kickoff.' },
      ],
      tabs: [
        { title: 'Brand Identity', content: 'Positioning, visual language, art direction, and comprehensive brand guidelines.' },
        { title: 'Web Flagships', content: 'Editorial storytelling, interactive product demos, and fast responsive builds.' },
        { title: 'Design Systems', content: 'Tokenized component libraries engineered for clarity across marketing and product.' },
      ],
      quote: { text: 'Atelier North gave our Series B launch an identity our customers still talk about.', cite: 'Clara Lindqvist', role: 'Co-founder, Forma Studio' },
      tableRows: 'Engagement | Timeline | Deliverable\nBrand Sprint | 3 weeks | Identity & guidelines\nFlagship Site | 5 weeks | Design & production build\nRetainer | Monthly | Embedded creative team',
      formCta: 'Start a project',
    },
    ecommerce: {
      label: 'Ecommerce & Retail',
      shortLabel: 'Ecommerce',
      brand: 'Kestrel Goods',
      eyebrow: 'New Season Drop',
      headlines: [
        'Everyday essentials crafted to last decades',
        'Small-batch ceramics, linen, and brass',
        'Free express shipping on orders over $75',
        'Designed for slower mornings at home',
      ],
      paragraphs: [
        'Responsibly sourced materials, honest pricing, and a lifetime repair guarantee on every core piece.',
        'Order before 2 PM for same-day dispatch and hassle-free 30-day exchanges.',
      ],
      ctas: { primary: 'Shop collection', secondary: 'Explore lookbook' },
      price: '$85',
      imageIds: ['store', 'watch', 'fashion', 'shoe', 'headphones'],
      images: [VERIFIED_IMAGES.store, VERIFIED_IMAGES.watch, VERIFIED_IMAGES.fashion, VERIFIED_IMAGES.shoe, VERIFIED_IMAGES.headphones],
      navLinks: ['Shop All', 'New Arrivals', 'Bestsellers', 'Journal'],
      bullets: [
        'Free express shipping on every order over $75',
        'Small-batch craft with traceable natural materials',
        'Hassle-free 30-day returns and instant exchanges',
        'Backed by our lifetime hardware repair promise',
      ],
      stats: [
        { num: 4.9, suffix: '★', label: 'Verified customer rating' },
        { num: 30, suffix: ' days', label: 'Free returns window' },
        { num: 48, suffix: 'k+', label: 'Happy homes worldwide' },
      ],
      faq: [
        { heading: 'How fast does my order ship?', content: 'Orders placed before 2 PM local time ship the same business day with tracked express delivery.' },
        { heading: 'What is your return policy?', content: 'Try any piece at home for 30 days. Prepaid return labels are included in every box.' },
        { heading: 'Are materials ethically sourced?', content: 'Yes, every workshop partner is audited annually for fair wages and low-impact dyeing.' },
      ],
      tabs: [
        { title: 'Materials', content: 'Full-grain vegetable-tanned leather, Belgian flax linen, and solid machined brass.' },
        { title: 'Care Guide', content: 'Simple conditioning and gentle wash instructions keep your pieces looking richer with age.' },
        { title: 'Shipping', content: 'Carbon-neutral courier delivery across North America, Europe, and Australia.' },
      ],
      quote: { text: 'The craftsmanship and weight of every piece feels worlds apart from fast retail.', cite: 'Hannah Park', role: 'Verified Buyer, Portland' },
      tableRows: 'Collection | Material | Dispatch\nEveryday Carry | Waxed canvas | Same-day\nTimepieces | Sapphire & steel | Same-day\nHome Ceramics | Stoneware clay | 24 hours',
      formCta: 'Claim 15% off',
    },
    fintech: {
      label: 'Fintech & Banking',
      shortLabel: 'Fintech',
      brand: 'LedgerPeak',
      eyebrow: 'Treasury & Spend',
      headlines: [
        'Modern business banking without hidden fees',
        'Earn 4.85% APY on idle operating cash',
        'Virtual cards with instant spend controls',
        'Close your monthly books in hours, not weeks',
      ],
      paragraphs: [
        'Issue team cards, automate vendor approvals, and sync categorized transactions straight to your general ledger.',
        'Protected by multi-region encryption, SOC 2 compliance, and insured sweep accounts.',
      ],
      ctas: { primary: 'Open an account', secondary: 'Compare plans' },
      price: '$0/mo',
      imageIds: ['payment', 'charts', 'skyscraper', 'analytics'],
      images: [VERIFIED_IMAGES.payment, VERIFIED_IMAGES.charts, VERIFIED_IMAGES.skyscraper, VERIFIED_IMAGES.analytics],
      navLinks: ['Checking', 'Treasury', 'Cards', 'Pricing'],
      bullets: [
        'Zero monthly minimums or domestic wire fees',
        'Issue single-vendor virtual cards in one click',
        'Real-time QuickBooks, Xero, and NetSuite sync',
        'Up to $5M FDIC sweep coverage via partner banks',
      ],
      stats: [
        { num: 4.85, suffix: '%', label: 'Treasury yield APY' },
        { num: 5, suffix: 'M', label: 'FDIC sweep protection' },
        { num: 12, suffix: ' hrs', label: 'Saved per monthly close' },
      ],
      faq: [
        { heading: 'How is my cash protected?', content: 'Funds are swept across FDIC-insured partner institutions with multi-factor hardware key controls.' },
        { heading: 'Are international wires supported?', content: 'Send USD or local currency wires to 140+ countries at transparent interbank FX rates.' },
        { heading: 'How fast can we issue team cards?', content: 'Approve a team member and generate virtual cards with custom monthly caps in seconds.' },
      ],
      tabs: [
        { title: 'Operating Cash', content: 'Manage incoming wires, ACH payouts, and automated vendor bill pay from one dashboard.' },
        { title: 'Corporate Cards', content: 'Set merchant locks, receipt prompts, and per-project budgets for every cardholder.' },
        { title: 'Accounting', content: 'Auto-match receipts and push clean GL rules straight to your accounting software.' },
      ],
      quote: { text: 'LedgerPeak paid for our entire finance stack through treasury yield alone.', cite: 'David Okafor', role: 'CFO, Beacon Logistics' },
      tableRows: 'Account | Yield | Wires\nBusiness Checking | 0.50% APY | Free domestic ACH\nTreasury Vault | 4.85% APY | Same-day liquidity\nEnterprise | Custom tier | Dedicated FX desk',
      formCta: 'Open free account',
    },
    devtools: {
      label: 'Developer Tools',
      shortLabel: 'DevTools',
      brand: 'StackForge',
      eyebrow: 'Developer Infrastructure',
      headlines: [
        'Zero-config previews for every pull request',
        'Edge compute with sub-20ms cold starts',
        'Typed SDKs, local mocks, and instant rollbacks',
        'Ship faster without babysitting pipelines',
      ],
      paragraphs: [
        'Push a branch and get an isolated environment, seeded database, and live trace logs in under fifteen seconds.',
        'Built for TypeScript, Go, and Python teams who care about clean primitives and predictable pricing.',
      ],
      ctas: { primary: 'Get API key', secondary: 'Read the docs' },
      price: '$19/mo',
      imageIds: ['code', 'laptop-code', 'laptop-code2', 'cyber'],
      images: [VERIFIED_IMAGES.code, VERIFIED_IMAGES['laptop-code'], VERIFIED_IMAGES['laptop-code2'], VERIFIED_IMAGES.cyber],
      navLinks: ['Docs', 'Changelog', 'SDKs', 'Pricing'],
      bullets: [
        'Ephemeral preview URLs spun up on every PR',
        'Full OpenTelemetry traces and structured live logs',
        'One-command instant rollback to any immutable build',
        'Local CLI emulator with zero cloud roundtrips',
      ],
      stats: [
        { num: 18, suffix: 'ms', label: 'Global edge cold start' },
        { num: 99.99, suffix: '%', label: 'API availability' },
        { num: 14, suffix: 's', label: 'Average PR deploy time' },
      ],
      faq: [
        { heading: 'Which runtimes are supported?', content: 'First-class support for Node, Bun, Go, Python, and standard OCI Docker containers.' },
        { heading: 'Can we self-host or bring our cloud?', content: 'Deploy to StackForge Cloud or connect your AWS/GCP account via our Terraform provider.' },
        { heading: 'Is there a generous free tier?', content: 'Yes, hobby projects and open-source maintainers get unlimited preview branches free.' },
      ],
      tabs: [
        { title: 'CLI & SDK', content: 'End-to-end typed clients with autocomplete, local state seeding, and hot reload.' },
        { title: 'Observability', content: 'Inspect distributed traces, tail production logs, and set latency alerts per route.' },
        { title: 'Edge Network', content: 'Deploy stateless functions to 38 global PoPs with automatic TLS and DDoS protection.' },
      ],
      quote: { text: 'Replacing our brittle CI scripts with StackForge cut deploy times by 80%.', cite: 'Priya Nair', role: 'Staff Engineer, RelayGrid' },
      tableRows: 'Plan | Regions | Previews\nHobby | 5 edge PoPs | Unlimited public\nPro | 38 global PoPs | Unlimited private\nScale | Dedicated VPC | SOC 2 & HIPAA BAA',
      formCta: 'Generate API key',
    },
    media: {
      label: 'Media & Podcast',
      shortLabel: 'Media',
      brand: 'Signal Dispatch',
      eyebrow: 'Weekly Audio & Essays',
      headlines: [
        'Deep conversations with builders and editors',
        'Independent reporting without noise or spin',
        'New episodes every Tuesday morning',
        'Listen anywhere, read every full transcript',
      ],
      paragraphs: [
        'Long-form interviews, investigative newsletters, and member-only roundtables covering technology, design, and culture.',
        'Join 85,000 readers who start their week with curated analysis and ad-free audio.',
      ],
      ctas: { primary: 'Listen to latest', secondary: 'Subscribe free' },
      price: '$8/mo',
      imageIds: ['podcast', 'camera', 'music', 'woman-laptop'],
      images: [VERIFIED_IMAGES.podcast, VERIFIED_IMAGES.camera, VERIFIED_IMAGES.music, VERIFIED_IMAGES['woman-laptop']],
      navLinks: ['Episodes', 'Essays', 'Newsletter', 'Members'],
      bullets: [
        'Ad-free private RSS feed for Apple & Spotify',
        'Full searchable transcripts and annotated show notes',
        'Two investigative deep-dives published every week',
        'Live monthly Q&A salons with featured guests',
      ],
      stats: [
        { num: 85, suffix: 'k+', label: 'Weekly newsletter readers' },
        { num: 240, suffix: '', label: 'Published audio episodes' },
        { num: 4.9, suffix: '★', label: 'Apple Podcasts rating' },
      ],
      faq: [
        { heading: 'How do I add the private feed?', content: 'After subscribing, tap one link to open your personalized ad-free feed in any podcast player.' },
        { heading: 'Are transcripts included free?', content: 'Summary notes are free for all; full interactive transcripts and archives unlock for members.' },
        { heading: 'Can teams buy group subscriptions?', content: 'Yes, team passes include bulk billing and shared Slack digest delivery.' },
      ],
      tabs: [
        { title: 'Podcast', content: 'Weekly unhurried interviews recorded in studio with founders, researchers, and authors.' },
        { title: 'Essays', content: 'Reported long-form analysis with primary charts, diagrams, and zero clickbait.' },
        { title: 'Archive', content: 'Browse four years of tagged episodes, book notes, and guest reading lists.' },
      ],
      quote: { text: 'The only tech & culture publication I read and listen to cover-to-cover every week.', cite: 'Jonas Meyer', role: 'Managing Editor, Folio' },
      tableRows: 'Membership | Audio Feed | Archive\nFree Reader | Weekly preview | Last 3 issues\nSupporter | Ad-free private RSS | Full 4-year archive\nTeam Pass | 10 member seats | Shared Slack digest',
      formCta: 'Subscribe free',
    },
    education: {
      label: 'Education & Courses',
      shortLabel: 'Education',
      brand: 'Brightleaf Academy',
      eyebrow: 'Cohort Learning',
      headlines: [
        'Master practical skills with live mentors',
        'Project-based cohorts built for working pros',
        'Learn by shipping real-world capstones',
        'Lifetime access to lessons and community',
      ],
      paragraphs: [
        'Small-group workshops, weekly office hours, and structured feedback from practitioners who have done the work.',
        'Graduate with a verified portfolio project and an active peer network in your field.',
      ],
      ctas: { primary: 'Enroll in cohort', secondary: 'Download syllabus' },
      price: '$240',
      imageIds: ['students', 'education', 'woman-laptop'],
      images: [VERIFIED_IMAGES.students, VERIFIED_IMAGES.education, VERIFIED_IMAGES['woman-laptop']],
      navLinks: ['Courses', 'Cohorts', 'Mentors', 'FAQ'],
      bullets: [
        'Live weekly workshops capped at 25 learners',
        'Line-by-line feedback on every capstone project',
        'Lifetime access to recordings, templates, and updates',
        'Employer reimbursement invoice generated automatically',
      ],
      stats: [
        { num: 94, suffix: '%', label: 'Cohort completion rate' },
        { num: 6, suffix: ' wks', label: 'Structured sprint format' },
        { num: 3200, suffix: '+', label: 'Alumni across 40 countries' },
      ],
      faq: [
        { heading: 'What if I miss a live workshop?', content: 'Every session is recorded in HD and posted within two hours alongside async Q&A threads.' },
        { heading: 'Do companies reimburse tuition?', content: 'Over 70% of students expense their seat using our ready-made L&D approval letter.' },
        { heading: 'How much time is needed weekly?', content: 'Plan for 3 to 4 hours per week including live office hours and hands-on assignments.' },
      ],
      tabs: [
        { title: 'Curriculum', content: 'Six weekly modules moving from core frameworks to a shipped real-world capstone.' },
        { title: 'Mentorship', content: 'Direct code and portfolio critiques from senior practitioners in small breakout pods.' },
        { title: 'Outcomes', content: 'Leave with a verified certificate, case study asset, and lifetime alumni Slack.' },
      ],
      quote: { text: 'My Brightleaf capstone directly led to my promotion to Lead Product Manager.', cite: 'Sofia Alvarez', role: 'Product Lead, Camino' },
      tableRows: 'Track | Format | Support\nSelf-Paced | On-demand video | Community forum\nLive Cohort | 6 weekly workshops | 1:1 mentor reviews\nTeam Bootcamp | Private workshop | Custom company case',
      formCta: 'Download syllabus',
    },
    health: {
      label: 'Health & Dental',
      shortLabel: 'Health',
      brand: 'Harbor Dental',
      eyebrow: 'Clinical Care',
      headlines: [
        'Gentle, modern dentistry for the whole family',
        'Same-week visits and transparent pricing',
        'Preventive care in a calm, welcoming studio',
        'Digital diagnostics with zero guesswork',
      ],
      paragraphs: [
        'Board-certified clinicians delivering unhurried checkups, cosmetic restorations, and emergency care under one roof.',
        'Evening and Saturday appointments available, with direct insurance billing and clear treatment plans upfront.',
      ],
      ctas: { primary: 'Book an appointment', secondary: 'Meet the doctors' },
      price: '$95',
      imageIds: ['dental', 'medical', 'hospital', 'yoga'],
      images: [VERIFIED_IMAGES.dental, VERIFIED_IMAGES.medical, VERIFIED_IMAGES.hospital, VERIFIED_IMAGES.yoga],
      navLinks: ['Services', 'Doctors', 'Insurance', 'Book Visit'],
      bullets: [
        'Low-radiation 3D digital scans included at checkups',
        'Same-day emergency slots reserved every morning',
        'Direct billing to all major PPO & health plans',
        'Warm blankets, noise-canceling audio, zero rush',
      ],
      stats: [
        { num: 4.95, suffix: '★', label: 'Patient comfort rating' },
        { num: 15, suffix: ' yrs', label: 'Serving local families' },
        { num: 100, suffix: '%', label: 'Upfront transparent quotes' },
      ],
      faq: [
        { heading: 'Do you accept my insurance?', content: 'We file claims directly with all major PPO insurers and offer a simple annual membership for uninsured patients.' },
        { heading: 'Are evening or weekend visits open?', content: 'Yes, our clinic stays open until 7 PM Tuesday–Thursday and 9 AM–2 PM every Saturday.' },
        { heading: 'What happens at a first visit?', content: 'Expect a 60-minute unhurried exam, digital imaging, gentle cleaning, and a clear care roadmap.' },
      ],
      tabs: [
        { title: 'Preventive', content: 'Gentle ultrasonic cleanings, oral cancer screenings, and digital cavity detection.' },
        { title: 'Cosmetic', content: 'Natural-shade whitening, custom porcelain veneers, and clear aligner orthodontics.' },
        { title: 'Restorative', content: 'Same-day ceramic crowns, painless root therapy, and guided implant care.' },
      ],
      quote: { text: 'The calmest, most transparent dental visit I have ever had—zero surprise bills.', cite: 'Dr. Hannah Cho', role: 'Patient since 2021' },
      tableRows: 'Visit Type | Duration | Coverage\nNew Patient Exam | 60 mins | 100% most PPO plans\nRoutine Cleaning | 45 mins | Covered twice yearly\nEmergency Care | Same day | Immediate relief slot',
      formCta: 'Request appointment',
    },
    fitness: {
      label: 'Fitness & Gym',
      shortLabel: 'Fitness',
      brand: 'Ironwood Athletics',
      eyebrow: 'Strength & Conditioning',
      headlines: [
        'Train smarter with coach-led small groups',
        'Strength, mobility, and recovery in one club',
        'Your first seven days are on us',
        'Measurable progress every training block',
      ],
      paragraphs: [
        'Structured 12-week programming, lifting platforms, and guided breathwork recovery sessions.',
        'Whether you are chasing a personal record or building a steady routine, our coaches meet you where you are.',
      ],
      ctas: { primary: 'Claim 7-day pass', secondary: 'View schedule' },
      price: '$119/mo',
      imageIds: ['fitness', 'gym', 'yoga'],
      images: [VERIFIED_IMAGES.fitness, VERIFIED_IMAGES.gym, VERIFIED_IMAGES.yoga],
      navLinks: ['Classes', 'Coaching', 'Recovery', 'Pricing'],
      bullets: [
        'Small-group sessions capped at 12 athletes max',
        'Olympic lifting racks, turf sleds, and Wattbikes',
        'Infrared sauna and cold plunge recovery suite',
        'Quarterly body-composition and mobility check-ins',
      ],
      stats: [
        { num: 45, suffix: '+', label: 'Weekly coached classes' },
        { num: 12, suffix: ' max', label: 'Athletes per group' },
        { num: 7, suffix: ' days', label: 'Free trial pass' },
      ],
      faq: [
        { heading: 'Do I need lifting experience to join?', content: 'Not at all—every new member starts with a 1-on-1 foundations session to dial in form and weights.' },
        { heading: 'Are sauna and cold plunge included?', content: 'Full unlimited access to our contrast recovery lounge is included with every membership.' },
        { heading: 'Can I pause my membership when traveling?', content: 'Yes, freeze your billing for up to 60 days per year directly from your member app.' },
      ],
      tabs: [
        { title: 'Strength', content: 'Progressive barbell and kettlebell blocks designed to build lasting power safely.' },
        { title: 'Conditioning', content: 'Interval erg, sled, and metabolic circuits tailored to your heart-rate zones.' },
        { title: 'Recovery', content: 'Guided mobility flows, infrared sauna sessions, and contrast plunge therapy.' },
      ],
      quote: { text: 'Best coaching culture in the city—I hit a deadlift PR and fixed my shoulder pain.', cite: 'Devon Brooks', role: 'Member for 2 years' },
      tableRows: 'Membership | Classes | Recovery Suite\nOpen Gym | Off-peak access | Sauna included\nAll-Access | Unlimited classes | Full sauna & plunge\n1:1 Coaching | Custom program | Weekly coach check-in',
      formCta: 'Claim 7-day pass',
    },
    restaurant: {
      label: 'Restaurant & Cafe',
      shortLabel: 'Restaurant',
      brand: 'Ember Kitchen',
      eyebrow: 'Wood-Fired Dining',
      headlines: [
        'Seasonal plates cooked over white oak',
        'Handmade pasta, local farms, natural wines',
        'Open nightly for dinner & weekend brunch',
        'Reserve a seat at the chef’s counter',
      ],
      paragraphs: [
        'Our menu changes weekly with the harvest, pairing hearth-roasted meats and coastal seafood with small-producer vintages.',
        'Walk-ins are always welcome at the bar, or book ahead for our five-course tasting menu.',
      ],
      ctas: { primary: 'Reserve a table', secondary: 'Explore the menu' },
      price: '$34',
      imageIds: ['restaurant', 'restaurant-table', 'food', 'food-bowl', 'coffee-shop'],
      images: [VERIFIED_IMAGES.restaurant, VERIFIED_IMAGES['restaurant-table'], VERIFIED_IMAGES.food, VERIFIED_IMAGES['food-bowl'], VERIFIED_IMAGES['coffee-shop']],
      navLinks: ['Menu', 'Reservations', 'Private Dining', 'Contact'],
      bullets: [
        'Live-fire white oak hearth in an open kitchen',
        'Daily handmade pasta and sourdough baked at dawn',
        'Curated cellar of 180+ low-intervention wines',
        'Private dining room available for up to 24 guests',
      ],
      stats: [
        { num: 5, suffix: ' courses', label: 'Nightly chef tasting' },
        { num: 180, suffix: '+', label: 'Natural cellar bottles' },
        { num: 4.9, suffix: '★', label: 'Guest dining rating' },
      ],
      faq: [
        { heading: 'Can you accommodate dietary needs?', content: 'Yes, please note allergies when booking—gluten-free pasta and plant-forward tasting menus are always available.' },
        { heading: 'Do you hold tables for walk-ins?', content: 'We save our entire 14-seat hearth bar and patio tables exclusively for walk-in guests nightly.' },
        { heading: 'How do I book private dining?', content: 'Submit your preferred date below and our events host will send seasonal family-style menus within 24 hours.' },
      ],
      tabs: [
        { title: 'Dinner Menu', content: 'Hearth-charred sourdough, line-caught sea bass, dry-aged ribeye, and seasonal sides.' },
        { title: 'Wine & Cocktails', content: 'Small-grower European bottles, orchard aperitifs, and zero-proof botanical infusions.' },
        { title: 'Weekend Brunch', content: 'Wood-oven shakshuka, ricotta pancakes, and single-origin espresso Saturday & Sunday.' },
      ],
      quote: { text: 'Every plate tasted smoky, bright, and effortless—our favorite neighborhood table.', cite: 'Camille Laurent', role: 'Food Critic, City Table' },
      tableRows: 'Service | Hours | Booking\nDinner | Tue–Sun 5–10 PM | Reservations & bar walk-ins\nBrunch | Sat–Sun 10 AM–2 PM | Walk-ins & patio\nPrivate Room | Nightly | Groups of 10–24',
      formCta: 'Reserve a table',
    },
    'real-estate': {
      label: 'Real Estate',
      shortLabel: 'Real Estate',
      brand: 'Meridian Realty',
      eyebrow: 'Architectural Homes',
      headlines: [
        'Thoughtfully curated homes in every neighborhood',
        'Private tours and data-backed market advice',
        'Light-filled residences for your next chapter',
        'Local advisors who know every block',
      ],
      paragraphs: [
        'From mid-century renovations to waterfront estates, we pair neighborhood expertise with seamless closing coordination.',
        'Schedule a private walkthrough or request a complimentary valuation for your current property.',
      ],
      ctas: { primary: 'Browse listings', secondary: 'Schedule a tour' },
      price: '$890,000',
      imageIds: ['modern-house', 'house', 'house2', 'interior', 'architecture'],
      images: [VERIFIED_IMAGES['modern-house'], VERIFIED_IMAGES.house, VERIFIED_IMAGES.house2, VERIFIED_IMAGES.interior, VERIFIED_IMAGES.architecture],
      navLinks: ['Listings', 'Neighborhoods', 'Sell With Us', 'Advisors'],
      bullets: [
        'Private off-market access before public MLS launch',
        'Architectural photography and editorial staging included',
        'Hyper-local comps and renovation ROI modeling',
        'Dedicated closing coordinator from offer to keys',
      ],
      stats: [
        { num: 420, suffix: 'M+', label: 'Closed residential volume' },
        { num: 19, suffix: ' days', label: 'Median days on market' },
        { num: 102, suffix: '%', label: 'Average list-to-sale ratio' },
      ],
      faq: [
        { heading: 'How do private off-market tours work?', content: 'Register your criteria to receive pocket listings and schedule discreet walkthroughs 48 hours early.' },
        { heading: 'What is included when listing my home?', content: 'Complimentary staging consultation, architectural photo & drone film, and targeted buyer outreach.' },
        { heading: 'Can you connect us with local lenders?', content: 'Yes, we introduce buyers to vetted portfolio lenders who close reliably in 21 days.' },
      ],
      tabs: [
        { title: 'Buyers', content: 'Neighborhood scouting, private tour routing, and data-backed offer strategy.' },
        { title: 'Sellers', content: 'Pre-market refresh guidance, editorial marketing, and transparent weekly analytics.' },
        { title: 'New Dev', content: 'Sales gallery launch strategy and inventory positioning for boutique developments.' },
      ],
      quote: { text: 'Meridian found our home off-market and negotiated $45k below appraisal.', cite: 'Nathan & Claire Reed', role: 'Homeowners, Laurelhurst' },
      tableRows: 'Neighborhood | Median Price | Avg Days\nWestwood Hills | $1.15M | 14 days\nHarbor District | $890K | 19 days\nOakridge Park | $740K | 22 days',
      formCta: 'Schedule private tour',
    },
    legal: {
      label: 'Legal & Law Firm',
      shortLabel: 'Legal',
      brand: 'Apex Legal',
      eyebrow: 'Counsel & Advocacy',
      headlines: [
        'Clear legal strategy for complex moments',
        'Corporate, IP, and commercial counsel',
        'Decisive representation with clear retainers',
        'Protecting what you have spent years building',
      ],
      paragraphs: [
        'Senior trial and transactional attorneys advising founders, executives, and family enterprises across high-stakes matters.',
        'Request a confidential 30-minute consultation to review your options and next steps.',
      ],
      ctas: { primary: 'Request consultation', secondary: 'Practice areas' },
      price: '$350/hr',
      imageIds: ['lawyer', 'office', 'skyscraper', 'meeting'],
      images: [VERIFIED_IMAGES.lawyer, VERIFIED_IMAGES.office, VERIFIED_IMAGES.skyscraper, VERIFIED_IMAGES.meeting],
      navLinks: ['Practice Areas', 'Attorneys', 'Case Results', 'Contact'],
      bullets: [
        'Direct partner attention on every active matter',
        'Transparent flat-fee or capped monthly retainers',
        'Rapid 48-hour commercial contract turnaround',
        'Proven courtroom and arbitration track record',
      ],
      stats: [
        { num: 28, suffix: ' yrs', label: 'Combined partner practice' },
        { num: 96, suffix: '%', label: 'Favorable dispute resolutions' },
        { num: 48, suffix: ' hrs', label: 'Contract review SLA' },
      ],
      faq: [
        { heading: 'Is my initial consultation confidential?', content: 'Yes, all inquiry details are protected and conflict-checked before your 30-minute strategy call.' },
        { heading: 'Do you offer flat-fee outside counsel?', content: 'Growing companies can choose predictable monthly retainers covering contracts, employment, and IP.' },
        { heading: 'Which jurisdictions do you serve?', content: 'Our partners are admitted across federal courts and major commercial hubs nationwide.' },
      ],
      tabs: [
        { title: 'Corporate & M&A', content: 'Entity structuring, venture financings, founder agreements, and exit diligence.' },
        { title: 'IP & Licensing', content: 'Trademark prosecution, SaaS licensing, and trade-secret protection.' },
        { title: 'Litigation', content: 'Commercial disputes, partnership resolutions, and responsive injunctive relief.' },
      ],
      quote: { text: 'Apex gave us crisp, commercial answers without billing us for textbook memos.', cite: 'Arthur Chen', role: 'General Counsel, Veloce' },
      tableRows: 'Practice | Billing Model | Turnaround\nFractional GC | Monthly retainer | Same-day slack & 48h redlines\nIP & Trademarks | Fixed package | 5 business days\nCommercial Litigation | Phased scope | Immediate assessment',
      formCta: 'Request consultation',
    },
    events: {
      label: 'Events & Conferences',
      shortLabel: 'Events',
      brand: 'Horizon Summit',
      eyebrow: 'Oct 14–16 · San Francisco',
      headlines: [
        'Three days of talks, workshops, and connection',
        '40+ speakers shaping what comes next',
        'Early-bird passes available through Friday',
        'Unfiltered lessons from practitioners on stage',
      ],
      paragraphs: [
        'Join 1,500 operators, designers, and founders for hands-on sessions, curated dinners, and live product demos.',
        'Every ticket includes full stage access, workshop materials, and on-demand session recordings.',
      ],
      ctas: { primary: 'Get your pass', secondary: 'See lineup' },
      price: '$399',
      imageIds: ['conference', 'conference2', 'party', 'music'],
      images: [VERIFIED_IMAGES.conference, VERIFIED_IMAGES.conference2, VERIFIED_IMAGES.party, VERIFIED_IMAGES.music],
      navLinks: ['Lineup', 'Schedule', 'Workshops', 'Tickets'],
      bullets: [
        '40+ practitioners sharing real post-mortems on stage',
        '12 hands-on deep-dive workshops with limited seating',
        'Curated neighborhood dinners and opening reception',
        'On-demand 4K replays unlocked immediately after',
      ],
      stats: [
        { num: 1500, suffix: '', label: 'Curated attendees' },
        { num: 42, suffix: '', label: 'Keynote & track speakers' },
        { num: 3, suffix: ' days', label: 'Talks, labs & dinners' },
      ],
      faq: [
        { heading: 'Are group discounts available?', content: 'Teams of three or more automatically save 20% at checkout with transferable badges.' },
        { heading: 'Are meals and workshops included?', content: 'Barista coffee, seasonal lunches, evening socials, and general workshops are all covered.' },
        { heading: 'What if my plans change?', content: 'Transfer your pass to a colleague anytime or request a full refund up to 30 days prior.' },
      ],
      tabs: [
        { title: 'Day 1 · Craft', content: 'Opening keynotes, design leadership panels, and waterfront welcome reception.' },
        { title: 'Day 2 · Systems', content: 'Hands-on technical labs, lightning demos, and hosted speaker dinners.' },
        { title: 'Day 3 · Scale', content: 'Founder fireside chats, AMA roundtables, and closing rooftop celebration.' },
      ],
      quote: { text: 'The highest signal conference of the year—every hallway chat turned into a real partnership.', cite: 'Nadia Patel', role: 'VP Design, Waypoint' },
      tableRows: 'Pass Tier | Access | Price\nEarly Bird | All 3 days + replays | $399\nWorkshop Pro | Main stage + 2 labs | $599\nTeam Pack (4x) | Full access + reserved seating | $1,299',
      formCta: 'Reserve your pass',
    },
    travel: {
      label: 'Travel & Hospitality',
      shortLabel: 'Travel',
      brand: 'Solstice Retreats',
      eyebrow: 'Boutique Stays',
      headlines: [
        'Slow-paced escapes along the Pacific coast',
        'Architect-designed cabins tucked in the pines',
        'Wake up to ocean mist and local breakfast',
        'Book direct for flexible dates and perks',
      ],
      paragraphs: [
        'Twelve private suites with cedar soaking tubs, curated trail maps, and wood-burning fireplaces steps from the water.',
        'Stay three nights and enjoy complimentary late checkout plus a guided coastal walk.',
      ],
      ctas: { primary: 'Check availability', secondary: 'Explore suites' },
      price: '$280/night',
      imageIds: ['travel', 'hotel', 'beach', 'mountains'],
      images: [VERIFIED_IMAGES.travel, VERIFIED_IMAGES.hotel, VERIFIED_IMAGES.beach, VERIFIED_IMAGES.mountains],
      navLinks: ['Suites', 'Experiences', 'Dining', 'Book Stay'],
      bullets: [
        'Private cedar soaking tubs overlooking the pine ridge',
        'Daily sourdough & farm breakfast basket delivered',
        'Complimentary e-bikes, tide charts, and trail packs',
        'Direct-booking perk: flexible changes up to 48 hours',
      ],
      stats: [
        { num: 12, suffix: '', label: 'Private architectural cabins' },
        { num: 4.97, suffix: '★', label: 'Guest stay rating' },
        { num: 5, suffix: ' mins', label: 'Walk to hidden cove' },
      ],
      faq: [
        { heading: 'Are pets welcome at the cabins?', content: 'Yes, four of our ridge cabins are dog-friendly with fenced decks and wash stations.' },
        { heading: 'What is included in a direct booking?', content: 'Morning breakfast basket, firewood, e-bike loans, and complimentary 2 PM late checkout.' },
        { heading: 'How far are you from the city?', content: 'Just under two hours up the coastal highway, with EV chargers at every cabin.' },
      ],
      tabs: [
        { title: 'Ocean Cabins', content: 'Floor-to-ceiling glass, outdoor rain showers, and private sunset firepits.' },
        { title: 'Forest Suites', content: 'Nestled under old-growth redwoods with deep soaking tubs and vinyl libraries.' },
        { title: 'Experiences', content: 'Guided tide-pool foraging, sauna-by-the-sea, and fireside winemaker tastings.' },
      ],
      quote: { text: 'Waking up to fog drifting through the pines felt like stepping into another world.', cite: 'Liam & Zoe Carter', role: 'Stayed in Cabin 04' },
      tableRows: 'Suite | Capacity | Nightly Rate\nPine Studio | 2 guests | $280/night\nRidge Glass Cabin | 2–4 guests | $390/night\nCoastal Pavilion | 6 guests | $620/night',
      formCta: 'Check availability',
    },
    nonprofit: {
      label: 'Nonprofit & Charity',
      shortLabel: 'Nonprofit',
      brand: 'Canopy Relief',
      eyebrow: 'Community Impact',
      headlines: [
        'Clean water and solar power for rural clinics',
        '100% of public gifts fund field projects',
        'Partnering directly with local engineers',
        'Help us reach 25,000 families this year',
      ],
      paragraphs: [
        'Every community-led installation is maintained locally and tracked with open impact reporting from day one.',
        'Become a monthly supporter or sponsor a neighborhood microgrid with transparent quarterly updates.',
      ],
      ctas: { primary: 'Donate today', secondary: 'Impact report' },
      price: '$35/mo',
      imageIds: ['nature', 'landscape', 'plant', 'team'],
      images: [VERIFIED_IMAGES.nature, VERIFIED_IMAGES.landscape, VERIFIED_IMAGES.plant, VERIFIED_IMAGES.team],
      navLinks: ['Our Mission', 'Projects', 'Impact', 'Donate'],
      bullets: [
        '100% of public donations go directly to field hardware',
        'Local technicians trained and salaried in every village',
        'Live GPS and flow-sensor telemetry on every well',
        'Independent annual audit with Platinum transparency',
      ],
      stats: [
        { num: 100, suffix: '%', label: 'Direct project funding' },
        { num: 148, suffix: '', label: 'Clinics powered by solar' },
        { num: 24, suffix: 'k', label: 'Families with clean water' },
      ],
      faq: [
        { heading: 'How is overhead funded?', content: 'A dedicated group of private foundation trustees covers 100% of operating and staff expenses.' },
        { heading: 'Are donations tax-deductible?', content: 'Yes, Canopy Relief is a registered 501(c)(3) organization and instant receipts are emailed.' },
        { heading: 'Can we follow the project we fund?', content: 'Every monthly donor receives quarterly GPS photos, maintenance logs, and clinic stories.' },
      ],
      tabs: [
        { title: 'Clean Water', content: 'Solar-pumped boreholes and gravity filtration stations serving rural schools.' },
        { title: 'Clinic Solar', content: 'Reliable battery microgrids keeping vaccine refrigeration and maternity wards lit.' },
        { title: 'Local Training', content: 'Paid apprenticeships ensuring local technicians own long-term upkeep.' },
      ],
      quote: { text: 'Having 24/7 solar power transformed how safely our clinic delivers care at night.', cite: 'Dr. Grace Mensah', role: 'Clinic Director, Northern Region' },
      tableRows: 'Monthly Gift | Impact | Reporting\n$20/mo | Clean water for 4 families | Quarterly field updates\n$50/mo | Clinic battery maintenance | GPS project dashboard\n$250/mo | Sponsor a school filter | Dedicated annual report',
      formCta: 'Donate today',
    },
    personal: {
      label: 'Creator & Portfolio',
      shortLabel: 'Creator',
      brand: 'Maya Lin',
      eyebrow: 'Product Designer & Writer',
      headlines: [
        'Designing calm software for curious teams',
        'Selected product work, essays, and tools',
        'Ten years building zero-to-one interfaces',
        'Available for Q3 advisory & design sprints',
      ],
      paragraphs: [
        'I help early-stage teams clarify their product story, simplify complex workflows, and ship cohesive design systems.',
        'Explore recent case studies or subscribe to my monthly notes on interaction craft.',
      ],
      ctas: { primary: 'View selected work', secondary: 'Get in touch' },
      price: '$150',
      imageIds: ['desk', 'portrait-w1', 'portrait-m1', 'laptop'],
      images: [VERIFIED_IMAGES.desk, VERIFIED_IMAGES['portrait-w1'], VERIFIED_IMAGES['portrait-m1'], VERIFIED_IMAGES.laptop],
      navLinks: ['Work', 'Writing', 'About', 'Contact'],
      bullets: [
        'Zero-to-one product architecture and prototypes',
        'Design system tokens and accessible UI libraries',
        'Weekly hands-on crits with founding engineers',
        'Author of The Quiet Interface newsletter (18k readers)',
      ],
      stats: [
        { num: 10, suffix: ' yrs', label: 'Product design craft' },
        { num: 22, suffix: '', label: 'Products shipped 0 → 1' },
        { num: 18, suffix: 'k', label: 'Newsletter subscribers' },
      ],
      faq: [
        { heading: 'What kind of engagements do you take?', content: 'I partner on 4-to-8 week product sprints or ongoing fractional design leadership for Seed–Series B teams.' },
        { heading: 'Do you write production code?', content: 'Yes, I regularly prototype and ship polish PRs in React, TypeScript, and CSS.' },
        { heading: 'How can I book a quick intro?', content: 'Share a note about what you are building below and I will reply within two days.' },
      ],
      tabs: [
        { title: 'Case Studies', content: 'Deep dives into onboarding redesigns, editor canvases, and mobile banking flows.' },
        { title: 'Essays', content: 'Field notes on visual hierarchy, latency perception, and humane defaults.' },
        { title: 'Advisory', content: 'Async Loom critiques and weekly founder sessions for fast-moving teams.' },
      ],
      quote: { text: 'Maya untangled six months of product complexity in our very first design sprint.', cite: 'Samir Rao', role: 'Founder, Looma Labs' },
      tableRows: 'Format | Scope | Availability\nDesign Sprint | 4 weeks · 0→1 prototype | 1 slot open\nAdvisory | Weekly founder office hours | 2 slots open\nSystem Audit | Full UI & accessibility review | Booking Q3',
      formCta: 'Send a note',
    },
    general: {
      label: 'General Business',
      shortLabel: 'Business',
      brand: 'Northstar Co.',
      eyebrow: 'Trusted Services',
      headlines: [
        'Dependable solutions built around your goals',
        'Practical expertise with measurable results',
        'A responsive team from kickoff to delivery',
        'Simple onboarding, clear milestones, real value',
      ],
      paragraphs: [
        'We help growing organizations streamline operations, serve customers better, and deliver projects on schedule.',
        'Reach out for a tailored proposal and a transparent timeline before you commit.',
      ],
      ctas: { primary: 'Get started', secondary: 'Learn more' },
      price: '$149',
      imageIds: ['office', 'team', 'meeting', 'workspace'],
      images: [VERIFIED_IMAGES.office, VERIFIED_IMAGES.team, VERIFIED_IMAGES.meeting, VERIFIED_IMAGES.workspace],
      navLinks: ['Services', 'About', 'Case Studies', 'Contact'],
      bullets: [
        'Dedicated account lead with weekly progress briefs',
        'Fixed-scope milestones with zero surprise overages',
        'Proven playbooks tailored to your team size',
        'Same-day response guarantee on active projects',
      ],
      stats: [
        { num: 98, suffix: '%', label: 'Client retention rate' },
        { num: 350, suffix: '+', label: 'Projects delivered' },
        { num: 24, suffix: ' hrs', label: 'Proposal turnaround' },
      ],
      faq: [
        { heading: 'How quickly can we get started?', content: 'After a 20-minute scoping call, we deliver a clear milestone plan and can kick off within five business days.' },
        { heading: 'How is pricing structured?', content: 'Choose fixed-price project phases or a flexible monthly partnership with transparent deliverables.' },
        { heading: 'Do you work with distributed teams?', content: 'Yes, we collaborate seamlessly across North American and European time zones.' },
      ],
      tabs: [
        { title: 'Strategy', content: 'Clear roadmaps, operational audits, and measurable KPIs aligned to your goals.' },
        { title: 'Delivery', content: 'Senior specialists executing on predictable weekly sprints with full visibility.' },
        { title: 'Support', content: 'Ongoing optimization, training, and responsive help whenever priorities shift.' },
      ],
      quote: { text: 'Northstar delivered on time, under budget, and immediately elevated how our team operates.', cite: 'Rachel Kim', role: 'COO, Harborline Group' },
      tableRows: 'Package | Cadence | Ideal For\nStarter Audit | 2-week sprint | Fast clarity & roadmap\nCore Partner | Monthly milestone | Growing operations\nEnterprise | Dedicated pod | Multi-team initiatives',
      formCta: 'Request proposal',
    },
  };

  const PREFIX_RE = new RegExp(
    '^(' +
      Object.values(INDUSTRY_PRESETS)
        .map((p) => p.shortLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        .sort((a, b) => b.length - a.length)
        .join('|') +
      ')\\b\\s*',
    'i'
  );

  function adaptCardTitleForIndustry(title, description, industryId) {
    if (!industryId || industryId === 'default') {
      return { title: title || '', description: description || '' };
    }
    const preset = INDUSTRY_PRESETS[industryId];
    if (!preset) return { title: title || '', description: description || '' };

    const rawTitle = String(title || '');
    const rawDesc = String(description || '');
    const nextTitle = PREFIX_RE.test(rawTitle)
      ? rawTitle.replace(PREFIX_RE, preset.shortLabel + ' ')
      : rawTitle
        ? `${preset.shortLabel} · ${rawTitle}`
        : preset.brand;

    let nextDesc = rawDesc;
    if (PREFIX_RE.test(rawDesc)) {
      nextDesc = rawDesc.replace(PREFIX_RE, preset.shortLabel + ' ');
    } else if (rawDesc) {
      nextDesc = `${rawDesc} · Sampled for ${preset.brand}`;
    } else {
      nextDesc = `Sampled for ${preset.brand} (${preset.label})`;
    }
    return { title: nextTitle, description: nextDesc };
  }

  function isPreservedText(text, allowShortWords = false) {
    const s = String(text || '').trim();
    if (!s) return true;
    if (/^[$€£¥]?\s*[\d,.]+(\s*[%+×xKkMmBb★*]|\s*\/\s*[a-zA-Z]+)?$/.test(s)) return true;
    if (/^\d{1,4}\s*[–-]\s*\d{1,4}$/.test(s)) return true;
    if (!allowShortWords && s.length <= 5 && /^[A-Z0-9.+/-]+$/.test(s)) return true;
    return false;
  }

  function adaptTemplateForIndustry(itemData, industryId) {
    if (!itemData || !industryId || industryId === 'default') return itemData;
    const preset = INDUSTRY_PRESETS[industryId];
    if (!preset) return itemData;

    const clone = JSON.parse(JSON.stringify(itemData));
    clone.meta = { ...(clone.meta || {}), brand: preset.brand, previewIndustry: industryId };
    if (clone.meta.title || clone.meta.description) {
      const td = adaptCardTitleForIndustry(clone.meta.title, clone.meta.description, industryId);
      if (clone.meta.title) clone.meta.title = td.title;
      if (clone.meta.description) clone.meta.description = td.description;
    }

    let hIdx = 0;
    let h6Idx = 0;
    let pIdx = 0;
    let bIdx = 0;
    let cIdx = 0;
    let imgIdx = 0;
    let portraitIdx = 0;
    let statIdx = 0;

    const extractWidth = (str, fallback = 1200) => {
      if (typeof str !== 'string') return fallback;
      const qm = str.match(/[?&]w=(\d+)/);
      if (qm) return Number(qm[1]) || fallback;
      const am = str.match(/@(\d+)/);
      if (am) return Number(am[1]) || fallback;
      return fallback;
    };

    const nextVerifiedUrl = (existingWidth = 1200, isPortrait = false) => {
      const pool = isPortrait ? PORTRAIT_IMAGES : preset.images;
      const idx = isPortrait ? (portraitIdx++) : (imgIdx++);
      const base = pool[idx % pool.length];
      return unsplashUrl(base, existingWidth || 1200);
    };

    const replaceMediaValue = (val, altText, isPortrait = false) => {
      if (!val) return val;
      if (Array.isArray(val)) {
        return val.map((item) => replaceMediaValue(item, altText, isPortrait));
      }
      if (typeof val === 'object') {
        const w = extractWidth(val.url, isPortrait ? 400 : 1200);
        return {
          ...val,
          url: nextVerifiedUrl(w, isPortrait),
          alt: altText || val.alt || preset.brand,
        };
      }
      if (typeof val === 'string') {
        if (val.startsWith('http://') || val.startsWith('https://') || val.startsWith('img:')) {
          const w = extractWidth(val, isPortrait ? 400 : 1200);
          return nextVerifiedUrl(w, isPortrait);
        }
      }
      return val;
    };

    const adaptDesignMedia = (d, altText) => {
      if (!d || typeof d !== 'object') return;
      if (d.bgImageUrl) d.bgImageUrl = replaceMediaValue(d.bgImageUrl, altText);
      if (Array.isArray(d.bgSlides)) d.bgSlides = replaceMediaValue(d.bgSlides, altText);
      if (d.bgVideoPoster) d.bgVideoPoster = replaceMediaValue(d.bgVideoPoster, altText);
      if (d.layout && d.layout.display === 'modal' && d.layout.modalLabel) {
        d.layout.modalLabel = preset.formCta || preset.ctas.primary;
      }
    };

    const adaptRichContainer = (rNode, isHeading) => {
      if (!rNode || !Array.isArray(rNode.children)) return;
      let replaced = false;
      const nextChildren = [];
      for (const ch of rNode.children) {
        if (ch && ch.type === 'text') {
          if (isPreservedText(ch.text)) {
            nextChildren.push(ch);
          } else if (!replaced) {
            ch.text = isHeading
              ? preset.headlines[(hIdx++) % preset.headlines.length]
              : preset.paragraphs[(pIdx++) % preset.paragraphs.length];
            replaced = true;
            nextChildren.push(ch);
          }
          continue;
        }
        if (ch && (ch.type === 'link' || ch.type === 'autolink')) {
          adaptRichContainer(ch, isHeading);
        } else if (ch && ch.type === 'list') {
          for (const li of ch.children || []) adaptRichContainer(li, false);
        }
        nextChildren.push(ch);
      }
      rNode.children = nextChildren;
    };

    const walk = (n) => {
      if (!n) return;
      if (Array.isArray(n)) {
        for (const item of n) walk(item);
        return;
      }
      adaptDesignMedia(n.design, preset.brand);

      if (n.blockType === 'form') {
        if (n.heading !== undefined) n.heading = preset.eyebrow;
        if (n.intro !== undefined) n.intro = preset.paragraphs[0];
        n.submitLabel = preset.formCta || preset.ctas.primary;
      }

      if (n.blockType === 'element' || n.elementType) {
        const p = n.props || (n.props = {});
        const d = n.design || {};
        switch (n.elementType) {
          case 'site-logo':
          case 'site-title':
            p.text = preset.brand;
            p.brand = preset.brand;
            break;
          case 'heading':
            if (p.text && !isPreservedText(p.text)) {
              const isEyebrow = p.tag === 'h6' || (d.textTransform === 'uppercase' && num(d.fontSize, 20) <= 15);
              if (isEyebrow) {
                p.text = h6Idx === 0 ? preset.eyebrow : preset.headlines[(hIdx++) % preset.headlines.length];
                h6Idx++;
              } else {
                p.text = preset.headlines[(hIdx++) % preset.headlines.length];
              }
            }
            break;
          case 'dual-heading':
            if (p.first || p.second) {
              const hl = preset.headlines[(hIdx++) % preset.headlines.length];
              const words = hl.split(' ');
              if (words.length >= 3) {
                const split = Math.ceil(words.length / 2);
                p.first = words.slice(0, split).join(' ');
                p.second = words.slice(split).join(' ');
              } else {
                p.first = hl;
                p.second = preset.brand;
              }
            }
            break;
          case 'gradient-text':
          case 'highlight-text':
          case 'outline-text':
          case 'split-text':
          case 'animated-headline':
            if (p.text && !isPreservedText(p.text)) {
              p.text = preset.headlines[(hIdx++) % preset.headlines.length];
            } else if (p.words || p.before || p.after) {
              p.before = '';
              p.words = preset.headlines[(hIdx++) % preset.headlines.length];
              p.after = '';
            }
            break;
          case 'text-editor':
            if (typeof p.content === 'string') {
              if (!isPreservedText(p.content)) {
                p.content = preset.paragraphs[(pIdx++) % preset.paragraphs.length];
              }
            } else if (p.content && p.content.root && Array.isArray(p.content.root.children)) {
              for (const child of p.content.root.children) {
                if (!child) continue;
                if (child.type === 'heading') adaptRichContainer(child, true);
                else if (child.type === 'list') {
                  for (const li of child.children || []) adaptRichContainer(li, false);
                } else {
                  adaptRichContainer(child, false);
                }
              }
            }
            break;
          case 'button':
            if (!isPreservedText(p.text, true)) {
              p.text = (p.variant === 'secondary' || p.variant === 'plain')
                ? preset.ctas.secondary
                : (bIdx % 2 === 0 ? preset.ctas.primary : preset.ctas.secondary);
              bIdx++;
            }
            break;
          case 'card':
            if (p.title && !isPreservedText(p.title)) {
              p.title = preset.headlines[(cIdx++) % preset.headlines.length];
            }
            if (p.text && !isPreservedText(p.text)) {
              p.text = preset.paragraphs[(pIdx++) % preset.paragraphs.length];
            }
            if (p.image) {
              p.image = replaceMediaValue(p.image, p.title || preset.brand);
            }
            break;
          case 'image': {
            const alt = p.alt || (p.image && typeof p.image === 'object' ? p.image.alt : '') || preset.brand;
            if (p.image) p.image = replaceMediaValue(p.image, alt);
            if (p.url) p.url = replaceMediaValue(p.url, alt);
            if (p.alt) p.alt = `${preset.brand} — ${preset.eyebrow}`;
            break;
          }
          case 'image-box': {
            if (p.title && !isPreservedText(p.title)) p.title = preset.headlines[(cIdx++) % preset.headlines.length];
            if (p.text && !isPreservedText(p.text)) p.text = preset.paragraphs[(pIdx++) % preset.paragraphs.length];
            const alt = p.title || preset.brand;
            if (p.image) p.image = replaceMediaValue(p.image, alt);
            if (p.url) p.url = replaceMediaValue(p.url, alt);
            break;
          }
          case 'image-gallery':
          case 'gallery':
          case 'image-carousel':
            if (Array.isArray(p.images)) {
              p.images = replaceMediaValue(p.images, preset.brand);
            }
            break;
          case 'list':
          case 'icon-list':
            if (Array.isArray(p.items) && preset.bullets?.length) {
              p.items = p.items.map((it, i) => ({
                ...(typeof it === 'object' ? it : {}),
                text: preset.bullets[i % preset.bullets.length],
              }));
            }
            break;
          case 'icon-box':
            if (p.title && !isPreservedText(p.title)) p.title = preset.headlines[(cIdx++) % preset.headlines.length];
            if (p.text && !isPreservedText(p.text)) p.text = preset.paragraphs[(pIdx++) % preset.paragraphs.length];
            break;
          case 'table':
            if (preset.tableRows) p.rows = preset.tableRows;
            if (p.caption) p.caption = preset.eyebrow;
            break;
          case 'accordion':
            if (Array.isArray(p.items) && preset.faq?.length) {
              p.items = p.items.map((it, i) => ({
                ...(typeof it === 'object' ? it : {}),
                heading: preset.faq[i % preset.faq.length].heading,
                content: preset.faq[i % preset.faq.length].content,
              }));
            }
            break;
          case 'toggle':
            if (preset.faq?.length) {
              if (typeof p.items === 'string') {
                p.items = preset.faq.map((f) => `${f.heading} | ${f.content}`).join('\n');
              } else if (Array.isArray(p.items)) {
                p.items = p.items.map((it, i) => ({
                  ...(typeof it === 'object' ? it : {}),
                  heading: preset.faq[i % preset.faq.length].heading,
                  content: preset.faq[i % preset.faq.length].content,
                }));
              }
            }
            break;
          case 'tabs':
            if (Array.isArray(p.items) && preset.tabs?.length) {
              p.items = p.items.map((it, i) => ({
                ...(typeof it === 'object' ? it : {}),
                title: preset.tabs[i % preset.tabs.length].title,
                content: preset.tabs[i % preset.tabs.length].content,
              }));
            }
            break;
          case 'counter':
            if (preset.stats?.length) {
              const st = preset.stats[(statIdx++) % preset.stats.length];
              p.title = st.label;
            }
            break;
          case 'count-up':
            if (preset.stats?.length) {
              const st = preset.stats[(statIdx++) % preset.stats.length];
              p.label = st.label;
            }
            break;
          case 'progress-bar':
            if (preset.stats?.length) {
              const st = preset.stats[(statIdx++) % preset.stats.length];
              p.title = st.label;
            }
            break;
          case 'quote':
            if (preset.quote) {
              p.text = preset.quote.text;
              p.cite = preset.quote.role ? `${preset.quote.cite}, ${preset.quote.role}` : preset.quote.cite;
            }
            break;
          case 'pricing-table':
            p.title = preset.eyebrow;
            if (Array.isArray(p.features) && preset.bullets?.length) {
              p.features = p.features.map((f, i) => ({
                ...(typeof f === 'object' ? f : {}),
                text: preset.bullets[i % preset.bullets.length],
              }));
            }
            p.buttonText = preset.ctas.primary;
            break;
          case 'testimonial':
            if (preset.quote) {
              p.quote = preset.quote.text;
              p.name = preset.quote.cite;
              p.role = preset.quote.role;
            }
            if (p.photo) {
              p.photo = replaceMediaValue(p.photo, p.name || preset.brand, true);
            }
            break;
          case 'team-member':
            p.role = preset.eyebrow;
            p.bio = preset.paragraphs[(pIdx++) % preset.paragraphs.length];
            if (p.photo) {
              p.photo = replaceMediaValue(p.photo, p.name || preset.brand, true);
            }
            break;
          case 'nav-menu':
            if (Array.isArray(preset.navLinks)) {
              p.links = [...preset.navLinks];
            }
            break;
          case 'flip-box':
            p.frontTitle = preset.headlines[(cIdx++) % preset.headlines.length];
            p.frontText = preset.paragraphs[(pIdx++) % preset.paragraphs.length];
            if (p.image) p.image = replaceMediaValue(p.image, p.frontTitle);
            break;
          case 'alert':
            p.title = `${preset.eyebrow}:`;
            p.text = preset.paragraphs[0];
            break;
          case 'text-ticker':
            if (Array.isArray(p.items)) {
              p.items = [...preset.headlines];
            } else {
              p.items = [preset.brand, ...preset.headlines].join('\n');
            }
            break;
          case 'call-to-action':
            p.title = preset.headlines[(hIdx++) % preset.headlines.length];
            p.text = preset.paragraphs[(pIdx++) % preset.paragraphs.length];
            p.buttonText = preset.ctas.primary;
            if (p.secondText) p.secondText = preset.ctas.secondary;
            break;
          default:
            break;
        }
      }
      if (Array.isArray(n.columns)) {
        for (const col of n.columns) {
          if (!col) continue;
          adaptDesignMedia(col.design, preset.brand);
          if (Array.isArray(col.blocks)) walk(col.blocks);
        }
      }
      if (Array.isArray(n.blocks)) walk(n.blocks);
    };

    walk(clone.tree);
    if (Array.isArray(clone.pages)) {
      for (const pg of clone.pages) {
        if (pg && pg.tree) walk(pg.tree);
      }
    }
    if (Array.isArray(clone.meta.images) && clone.meta.images.length) {
      clone.meta.images = clone.meta.images.map((im, idx) => ({
        ...(typeof im === 'object' ? im : {}),
        id: preset.imageIds[idx % preset.imageIds.length],
        url: preset.images[idx % preset.images.length],
        source: 'unsplash',
        license: 'Unsplash License',
      }));
    }
    return clone;
  }

  const PALETTE_PRESETS = {
    'shine-light': {
      id: 'shine-light', label: 'Shine Light', theme: 'light',
      colors: { primary: '#4f46e5', onPrimary: '#ffffff', secondary: '#0ea5e9', accent: '#f59e0b', bg: '#ffffff', surface: '#f8fafc', surface2: '#eef2ff', text: '#0f172a', muted: '#64748b', border: '#e2e8f0', dark: '#0b1020' },
      fonts: { heading: 'inter', body: 'inter' }, radius: 12,
    },
    'shine-dark': {
      id: 'shine-dark', label: 'Shine Dark', theme: 'dark',
      colors: { primary: '#818cf8', onPrimary: '#0b1020', secondary: '#22d3ee', accent: '#f472b6', bg: '#0b1020', surface: '#111827', surface2: '#1e1b4b', text: '#f8fafc', muted: '#94a3b8', border: '#1f2937', dark: '#0b1020' },
      fonts: { heading: 'inter', body: 'inter' }, radius: 12,
    },
    ocean: {
      id: 'ocean', label: 'Ocean', theme: 'light',
      colors: { primary: '#0369a1', onPrimary: '#ffffff', secondary: '#14b8a6', accent: '#f97316', bg: '#ffffff', surface: '#f0f9ff', surface2: '#e0f2fe', text: '#0c1a2b', muted: '#475569', border: '#dbeafe', dark: '#0c1a2b' },
      fonts: { heading: 'montserrat', body: 'inter' }, radius: 8,
    },
    sunset: {
      id: 'sunset', label: 'Sunset', theme: 'mixed',
      colors: { primary: '#e11d48', onPrimary: '#ffffff', secondary: '#f97316', accent: '#facc15', bg: '#fff7ed', surface: '#ffffff', surface2: '#ffe4e6', text: '#1c1917', muted: '#78716c', border: '#fed7aa', dark: '#1c1917' },
      fonts: { heading: 'jost', body: 'inter' }, radius: 16,
    },
    forest: {
      id: 'forest', label: 'Forest', theme: 'light',
      colors: { primary: '#166534', onPrimary: '#ffffff', secondary: '#65a30d', accent: '#ca8a04', bg: '#fbfaf5', surface: '#f3f1e7', surface2: '#dcfce7', text: '#1a2e1f', muted: '#57534e', border: '#e7e5d8', dark: '#1a2e1f' },
      fonts: { heading: 'playfair', body: 'inter' }, radius: 6,
    },
    mono: {
      id: 'mono', label: 'Mono', theme: 'light',
      colors: { primary: '#111111', onPrimary: '#ffffff', secondary: '#525252', accent: '#ef4444', bg: '#ffffff', surface: '#f5f5f5', surface2: '#e5e5e5', text: '#0a0a0a', muted: '#737373', border: '#e5e5e5', dark: '#111111' },
      fonts: { heading: 'jost', body: 'inter' }, radius: 0,
    },
    luxe: {
      id: 'luxe', label: 'Luxe', theme: 'dark',
      colors: { primary: '#c8a45d', onPrimary: '#111111', secondary: '#e7d5ae', accent: '#8b5e34', bg: '#0e0d0b', surface: '#1a1815', surface2: '#26221c', text: '#f5efe3', muted: '#a8a29e', border: '#2e2a23', dark: '#0e0d0b' },
      fonts: { heading: 'cormorant', body: 'jost' }, radius: 2,
    },
    candy: {
      id: 'candy', label: 'Candy', theme: 'light',
      colors: { primary: '#9333ea', onPrimary: '#ffffff', secondary: '#ec4899', accent: '#06b6d4', bg: '#ffffff', surface: '#faf5ff', surface2: '#fce7f3', text: '#1e1033', muted: '#6b5b7b', border: '#f3e8ff', dark: '#1e1033' },
      fonts: { heading: 'montserrat', body: 'inter' }, radius: 20,
    },
    yellow: {
      id: 'yellow', label: 'Yellow', theme: 'light',
      colors: { primary: '#eab308', onPrimary: '#1c1917', secondary: '#ca8a04', accent: '#f97316', bg: '#fefce8', surface: '#ffffff', surface2: '#fef9c3', text: '#1c1917', muted: '#713f12', border: '#fde047', dark: '#1c1917' },
      fonts: { heading: 'inter', body: 'inter' }, radius: 12,
    },
    cyan: {
      id: 'cyan', label: 'Cyan', theme: 'light',
      colors: { primary: '#0891b2', onPrimary: '#ffffff', secondary: '#06b6d4', accent: '#6366f1', bg: '#ecfeff', surface: '#ffffff', surface2: '#cffafe', text: '#083344', muted: '#155e75', border: '#a5f3fc', dark: '#083344' },
      fonts: { heading: 'inter', body: 'inter' }, radius: 12,
    },
    navy: {
      id: 'navy', label: 'Navy', theme: 'dark',
      colors: { primary: '#3b82f6', onPrimary: '#ffffff', secondary: '#38bdf8', accent: '#f59e0b', bg: '#0a1628', surface: '#112240', surface2: '#1d3557', text: '#f8fafc', muted: '#94a3b8', border: '#1e3a8a', dark: '#0a1628' },
      fonts: { heading: 'inter', body: 'inter' }, radius: 10,
    },
    brown: {
      id: 'brown', label: 'Brown', theme: 'light',
      colors: { primary: '#92400e', onPrimary: '#ffffff', secondary: '#b45309', accent: '#d97706', bg: '#fdf8f3', surface: '#ffffff', surface2: '#f5ebe0', text: '#2d1b0e', muted: '#785a40', border: '#e6d5c3', dark: '#2d1b0e' },
      fonts: { heading: 'playfair', body: 'inter' }, radius: 8,
    },
    gray: {
      id: 'gray', label: 'Gray', theme: 'light',
      colors: { primary: '#475569', onPrimary: '#ffffff', secondary: '#64748b', accent: '#0f172a', bg: '#f8fafc', surface: '#ffffff', surface2: '#e2e8f0', text: '#0f172a', muted: '#64748b', border: '#cbd5e1', dark: '#0f172a' },
      fonts: { heading: 'inter', body: 'inter' }, radius: 8,
    },
    purple: {
      id: 'purple', label: 'Purple', theme: 'light',
      colors: { primary: '#7c3aed', onPrimary: '#ffffff', secondary: '#a855f7', accent: '#ec4899', bg: '#faf5ff', surface: '#ffffff', surface2: '#f3e8ff', text: '#2e1065', muted: '#6b21a8', border: '#e9d5ff', dark: '#1e1033' },
      fonts: { heading: 'inter', body: 'inter' }, radius: 14,
    },
    blue: {
      id: 'blue', label: 'Blue', theme: 'light',
      colors: { primary: '#2563eb', onPrimary: '#ffffff', secondary: '#0ea5e9', accent: '#f59e0b', bg: '#ffffff', surface: '#eff6ff', surface2: '#dbeafe', text: '#0f172a', muted: '#475569', border: '#bfdbfe', dark: '#0f172a' },
      fonts: { heading: 'inter', body: 'inter' }, radius: 12,
    },
    indigo: {
      id: 'indigo', label: 'Indigo', theme: 'light',
      colors: { primary: '#4f46e5', onPrimary: '#ffffff', secondary: '#6366f1', accent: '#06b6d4', bg: '#ffffff', surface: '#eef2ff', surface2: '#e0e7ff', text: '#1e1b4b', muted: '#4338ca', border: '#c7d2fe', dark: '#1e1b4b' },
      fonts: { heading: 'inter', body: 'inter' }, radius: 12,
    },
    teal: {
      id: 'teal', label: 'Teal', theme: 'light',
      colors: { primary: '#0d9488', onPrimary: '#ffffff', secondary: '#14b8a6', accent: '#f59e0b', bg: '#f0fdfa', surface: '#ffffff', surface2: '#ccfbf1', text: '#134e4a', muted: '#115e59', border: '#99f6e4', dark: '#042f2e' },
      fonts: { heading: 'inter', body: 'inter' }, radius: 12,
    },
    green: {
      id: 'green', label: 'Green', theme: 'light',
      colors: { primary: '#16a34a', onPrimary: '#ffffff', secondary: '#22c55e', accent: '#eab308', bg: '#f0fdf4', surface: '#ffffff', surface2: '#dcfce7', text: '#14532d', muted: '#166534', border: '#bbf7d0', dark: '#052e16' },
      fonts: { heading: 'inter', body: 'inter' }, radius: 12,
    },
    gold: {
      id: 'gold', label: 'Gold', theme: 'dark',
      colors: { primary: '#d4af37', onPrimary: '#111111', secondary: '#facc15', accent: '#fde047', bg: '#12100b', surface: '#1c1912', surface2: '#292418', text: '#fefce8', muted: '#ca8a04', border: '#3f3621', dark: '#12100b' },
      fonts: { heading: 'cormorant', body: 'jost' }, radius: 6,
    },
    orange: {
      id: 'orange', label: 'Orange', theme: 'light',
      colors: { primary: '#ea580c', onPrimary: '#ffffff', secondary: '#f97316', accent: '#eab308', bg: '#fff7ed', surface: '#ffffff', surface2: '#ffedd5', text: '#431407', muted: '#9a3412', border: '#fed7aa', dark: '#431407' },
      fonts: { heading: 'inter', body: 'inter' }, radius: 12,
    },
    red: {
      id: 'red', label: 'Red', theme: 'light',
      colors: { primary: '#dc2626', onPrimary: '#ffffff', secondary: '#ef4444', accent: '#f97316', bg: '#fef2f2', surface: '#ffffff', surface2: '#fee2e2', text: '#450a0a', muted: '#991b1b', border: '#fecaca', dark: '#450a0a' },
      fonts: { heading: 'inter', body: 'inter' }, radius: 10,
    },
    pink: {
      id: 'pink', label: 'Pink', theme: 'light',
      colors: { primary: '#db2777', onPrimary: '#ffffff', secondary: '#ec4899', accent: '#8b5cf6', bg: '#fdf2f8', surface: '#ffffff', surface2: '#fce7f3', text: '#500724', muted: '#9d174d', border: '#fbcfe8', dark: '#500724' },
      fonts: { heading: 'montserrat', body: 'inter' }, radius: 16,
    },
  };

  const COLOR_SWATCH_HEX = {
    purple: '#8b5cf6',
    blue: '#3b82f6',
    indigo: '#4f46e5',
    teal: '#14b8a6',
    cyan: '#06b6d4',
    green: '#22c55e',
    yellow: '#facc15',
    gold: '#eab308',
    orange: '#f97316',
    red: '#ef4444',
    pink: '#ec4899',
    brown: '#92400e',
    navy: '#1e3a8a',
    gray: '#64748b',
    silver: '#cbd5e1',
    white: '#ffffff',
    black: '#0f172a',
  };

  const LIGHT_COLOR_MAP = {
    purple: '#7c3aed',
    blue: '#2563eb',
    indigo: '#4f46e5',
    teal: '#0d9488',
    cyan: '#0891b2',
    green: '#16a34a',
    yellow: '#eab308',
    gold: '#ca8a04',
    orange: '#ea580c',
    red: '#dc2626',
    pink: '#db2777',
    brown: '#92400e',
    navy: '#1e3a8a',
    gray: '#475569',
    silver: '#64748b',
    white: '#0f172a',
    black: '#0f172a',
  };

  const DARK_COLOR_MAP = {
    purple: '#a78bfa',
    blue: '#60a5fa',
    indigo: '#818cf8',
    teal: '#2dd4bf',
    cyan: '#22d3ee',
    green: '#4ade80',
    yellow: '#fde047',
    gold: '#facc15',
    orange: '#fb923c',
    red: '#f87171',
    pink: '#f472b6',
    brown: '#d97706',
    navy: '#60a5fa',
    gray: '#94a3b8',
    silver: '#cbd5e1',
    white: '#f8fafc',
    black: '#f8fafc',
  };

  const HARMONIOUS_ACCENT = {
    purple: 'cyan',
    blue: 'gold',
    indigo: 'cyan',
    teal: 'gold',
    cyan: 'indigo',
    green: 'teal',
    yellow: 'orange',
    gold: 'indigo',
    orange: 'gold',
    red: 'orange',
    pink: 'purple',
    brown: 'gold',
    navy: 'cyan',
    gray: 'blue',
    silver: 'indigo',
    white: 'indigo',
    black: 'indigo',
  };

  function normalizeHex(c) {
    if (typeof c !== 'string') return '';
    const s = c.trim().toLowerCase();
    const m3 = s.match(/^#([0-9a-f]{3})$/);
    if (m3) return '#' + m3[1][0] + m3[1][0] + m3[1][1] + m3[1][1] + m3[1][2] + m3[1][2];
    const m6 = s.match(/^#([0-9a-f]{6})$/);
    return m6 ? s : '';
  }

  function wcagLuminance(hex) {
    const h = normalizeHex(hex);
    if (!h) return 0;
    const toLin = (v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
    const r = toLin(parseInt(h.slice(1, 3), 16) / 255);
    const g = toLin(parseInt(h.slice(3, 5), 16) / 255);
    const b = toLin(parseInt(h.slice(5, 7), 16) / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  function contrastTextFor(hex) {
    return wcagLuminance(hex) > 0.28 ? '#0f172a' : '#ffffff';
  }

  function mixHex(hexA, hexB, t) {
    const a = normalizeHex(hexA) || '#ffffff';
    const b = normalizeHex(hexB) || '#4f46e5';
    const mixCh = (i) => {
      const ca = parseInt(a.slice(i, i + 2), 16);
      const cb = parseInt(b.slice(i, i + 2), 16);
      return Math.round(ca + (cb - ca) * t).toString(16).padStart(2, '0');
    };
    return '#' + mixCh(1) + mixCh(3) + mixCh(5);
  }

  function buildOrderedPalette(selectedColors = [], shade = 'light') {
    const isDark = shade === 'dark';
    const list = Array.isArray(selectedColors)
      ? selectedColors.map((c) => String(c || '').toLowerCase()).filter((c) => COLOR_SWATCH_HEX[c])
      : [];
    const map = isDark ? DARK_COLOR_MAP : LIGHT_COLOR_MAP;

    const resolveAccentColor = (name) => {
      if (!isDark && name === 'white') return '#94a3b8';
      if (isDark && name === 'black') return '#64748b';
      return map[name] || COLOR_SWATCH_HEX[name] || (isDark ? '#22d3ee' : '#0ea5e9');
    };

    let primary;
    let accent;
    let secondary;

    if (list.length === 0) {
      primary = isDark ? '#818cf8' : '#4f46e5';
      secondary = isDark ? '#22d3ee' : '#0ea5e9';
      accent = isDark ? '#f472b6' : '#f59e0b';
    } else {
      const c0 = list[0];
      primary = map[c0] || COLOR_SWATCH_HEX[c0];
      if (list.length >= 2) {
        accent = resolveAccentColor(list[1]);
      } else {
        const harm = HARMONIOUS_ACCENT[c0] || 'cyan';
        accent = resolveAccentColor(harm);
      }
      if (list.length >= 3) {
        secondary = resolveAccentColor(list[2]);
      } else if (list.length === 2) {
        secondary = accent;
      } else {
        secondary = mixHex(primary, accent, 0.38);
      }
    }

    const onPrimary = contrastTextFor(primary);
    const bg = isDark ? '#0b1020' : '#ffffff';
    const surface = isDark ? '#111827' : '#f8fafc';
    const tintTarget = list.length >= 3 ? secondary : primary;
    const surface2 = list.length === 0
      ? (isDark ? '#1e1b4b' : '#eef2ff')
      : (isDark ? mixHex('#0b1020', tintTarget, 0.16) : mixHex('#ffffff', tintTarget, 0.09));
    const text = isDark ? '#f8fafc' : '#0f172a';
    const muted = isDark ? '#94a3b8' : '#475569';
    const border = isDark ? '#1e293b' : '#e2e8f0';
    const dark = isDark ? '#030712' : '#0f172a';
    const theme = isDark ? 'dark' : 'light';

    const colors = { primary, onPrimary, secondary, accent, bg, surface, surface2, text, muted, border, dark };
    const id = 'ordered-' + theme + (list.length ? '-' + list.join('-') : '');
    return {
      id,
      label: list.length ? list.join(' + ') : (isDark ? 'Shine Dark' : 'Shine Light'),
      theme,
      colorCount: list.length,
      ...colors,
      colors,
      fonts: { heading: 'inter', body: 'inter' },
      radius: 12,
    };
  }

  function hexHslLum(hex) {
    const h = normalizeHex(hex);
    if (!h) return null;
    const r = parseInt(h.slice(1, 3), 16) / 255;
    const g = parseInt(h.slice(3, 5), 16) / 255;
    const b = parseInt(h.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    const d = max - min;
    const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    return { s, l, lum };
  }

  function applyPaletteOverride(itemData, paletteOrOverride, stylesList) {
    if (!itemData || !paletteOrOverride) return itemData;
    const findStyle = (id) => (stylesList || []).find((s) => s.id === id) || PALETTE_PRESETS[id];
    let targetPalette = null;
    if (typeof paletteOrOverride === 'string') {
      targetPalette = findStyle(paletteOrOverride);
    } else if (paletteOrOverride && typeof paletteOrOverride === 'object') {
      if (paletteOrOverride.colors) {
        targetPalette = paletteOrOverride;
      } else if (paletteOrOverride.primary || paletteOrOverride.bg) {
        const theme = paletteOrOverride.theme === 'dark' ? 'dark' : 'light';
        const base = theme === 'dark' ? PALETTE_PRESETS['shine-dark'].colors : PALETTE_PRESETS['shine-light'].colors;
        const merged = { ...base, ...paletteOrOverride };
        if (!merged.onPrimary) merged.onPrimary = contrastTextFor(merged.primary);
        targetPalette = {
          id: paletteOrOverride.id || ('custom-' + theme),
          label: paletteOrOverride.label || 'Custom',
          theme,
          colors: merged,
          fonts: paletteOrOverride.fonts || { heading: 'inter', body: 'inter' },
          radius: paletteOrOverride.radius ?? 12,
        };
      }
    }
    if (!targetPalette) return itemData;

    const basePreset = targetPalette.theme === 'dark' ? PALETTE_PRESETS['shine-dark'] : PALETTE_PRESETS['shine-light'];
    const tc = {
      ...basePreset.colors,
      ...(targetPalette.colors || {}),
    };
    if (!tc.dark) tc.dark = targetPalette.theme === 'dark' ? '#030712' : '#0f172a';
    if (!tc.onPrimary) tc.onPrimary = contrastTextFor(tc.primary);
    const resolvedTarget = {
      ...basePreset,
      ...targetPalette,
      colorCount: targetPalette.colorCount ?? 0,
      colors: tc,
    };

    const sourceStyleId = itemData.meta?.style;
    const srcStyle = findStyle(sourceStyleId) || findStyle('shine-light');
    const sc = {
      ...PALETTE_PRESETS['shine-light'].colors,
      ...(srcStyle?.colors || {}),
    };
    if (!sc.dark) sc.dark = srcStyle?.theme === 'dark' ? sc.bg : '#0f172a';

    const tokenOrder = ['bg', 'surface', 'surface2', 'text', 'muted', 'border', 'primary', 'secondary', 'accent', 'dark'];
    const hexMap = new Map();
    for (const tok of tokenOrder) {
      const sh = normalizeHex(sc[tok]);
      const th = normalizeHex(tc[tok]);
      if (sh && th && !hexMap.has(sh)) hexMap.set(sh, th);
    }
    // Baked shine-light & common neutral fallbacks across templates
    const extraMappings = [
      ['#4f46e5', tc.primary],
      ['#6366f1', tc.primary],
      ['#0ea5e9', tc.secondary],
      ['#f59e0b', tc.accent],
      ['#ffffff', tc.bg],
      ['#f8fafc', srcStyle?.theme === 'dark' ? tc.text : tc.surface],
      ['#eef2ff', tc.surface2],
      ['#f1f5f9', tc.surface2],
      ['#0f172a', srcStyle?.theme === 'dark' ? tc.bg : tc.text],
      ['#111827', srcStyle?.theme === 'dark' ? tc.surface : tc.dark],
      ['#0b1020', srcStyle?.theme === 'dark' ? tc.bg : tc.dark],
      ['#475569', tc.muted],
      ['#64748b', tc.muted],
      ['#94a3b8', tc.muted],
      ['#e2e8f0', tc.border],
      ['#cbd5e1', tc.border],
      ['#e5e7eb', tc.border],
    ];
    for (const [k, v] of extraMappings) {
      if (!hexMap.has(k) && v) hexMap.set(k, v);
    }

    const srcOnPrimary = normalizeHex(sc.onPrimary);
    const srcBg = normalizeHex(sc.bg);
    const srcPrimary = normalizeHex(sc.primary);
    const srcSecondary = normalizeHex(sc.secondary);
    const srcAccent = normalizeHex(sc.accent);
    const BG_KEYS = new Set(['bgColor', 'bgColour', 'bgGradientFrom', 'bgGradientTo', 'overlayColor', 'overlayColor2', 'dividerTopColor', 'dividerBottomColor']);
    const TEXT_KEYS = new Set(['textColor', 'color', 'iconColour', 'markerColour']);

    const mapHex = (rawVal, key, parentBgHex, parentDesign) => {
      const h = normalizeHex(rawVal);
      if (!h) return rawVal;

      const isSecondaryRole = key === 'bgEffectColor2' || key === 'overlayColor2' || key === 'bgGradientTo' || key === 'textFxColor2';
      const pBg = normalizeHex(parentBgHex);
      const isMediaBg = parentDesign && (parentDesign.bgType === 'image' || parentDesign.bgType === 'slideshow' || parentDesign.bgType === 'video');

      // Keep gradient second stop distinct when source uses indigo-500 (#6366f1) or primary
      if (isSecondaryRole && (h === '#6366f1' || h === srcPrimary || ((resolvedTarget.colorCount || 0) >= 3 && (h === '#4f46e5' || h === '#8b5cf6' || h === '#3b82f6')))) {
        return tc.secondary || tc.accent || tc.primary;
      }

      // Contextual check for text over media, primary/accent, or dark neutral backgrounds
      if (TEXT_KEYS.has(key)) {
        if (isMediaBg && (h === '#ffffff' || h === '#f8fafc')) {
          return '#ffffff';
        }
        if (pBg) {
          const pIsBrand = pBg === srcPrimary || pBg === srcSecondary || pBg === srcAccent || pBg === '#4f46e5' || pBg === '#6366f1';
          if (pIsBrand && (h === srcOnPrimary || h === '#ffffff' || h === '#f8fafc')) {
            return tc.onPrimary || '#ffffff';
          }
          const pLum = hexHslLum(pBg)?.lum ?? 1;
          if (!pIsBrand && pLum < 0.28 && (h === '#ffffff' || h === '#f8fafc' || h === srcOnPrimary)) {
            return '#ffffff';
          }
        }
      }

      // In light templates, dark neutral bgColor (#0f172a / #111827) stays dark (tc.dark) rather than flipping to tc.text
      if (BG_KEYS.has(key) && srcStyle?.theme !== 'dark' && (h === '#0f172a' || h === '#111827' || h === '#0b1020')) {
        return tc.dark || '#0f172a';
      }

      if (hexMap.has(h)) return hexMap.get(h);

      const info = hexHslLum(h);
      if (!info) return rawVal;
      const { s, lum } = info;

      if (s < 0.16) {
        if (BG_KEYS.has(key)) {
          if (lum > 0.92) return key === 'bgColour' ? tc.surface : tc.bg;
          if (lum > 0.78) return tc.surface2;
          if (lum > 0.5) return tc.border;
          return srcStyle?.theme === 'dark' ? tc.bg : (tc.dark || tc.primary);
        }
        if (key === 'borderColor') return tc.border;
        if (lum > 0.85) return srcStyle?.theme === 'dark' ? tc.text : tc.onPrimary;
        if (lum > 0.35) return tc.muted;
        return tc.text;
      }

      // Chromatic fallback
      if (lum > 0.85) return tc.surface2;
      if (lum < 0.22) {
        if (TEXT_KEYS.has(key)) return tc.text;
        if (key === 'borderColor') return tc.border;
        return srcStyle?.theme === 'dark' ? tc.bg : (tc.dark || tc.primary);
      }
      if (isSecondaryRole) return tc.secondary || tc.accent || tc.primary;
      if (key === 'borderColor') return tc.border;
      return tc.primary;
    };

    const DESIGN_COLOR_KEYS = [
      'bgColor', 'textColor', 'borderColor', 'bgGradientFrom', 'bgGradientTo',
      'overlayColor', 'overlayColor2', 'bgEffectColor', 'bgEffectColor2',
      'borderFxColor', 'dividerTopColor', 'dividerBottomColor',
      'spotlightColor', 'textFxColor', 'textFxColor2',
    ];
    const PROP_COLOR_KEYS = ['bgColour', 'color', 'iconColour', 'markerColour'];

    const recolorDesign = (d, inheritedBg, inheritedDesign) => {
      if (!d || typeof d !== 'object') return { bg: inheritedBg, design: inheritedDesign };
      const origBg = d.bgColor || inheritedBg;
      const ctxDesign = d.bgType ? d : inheritedDesign;
      for (const k of DESIGN_COLOR_KEYS) {
        if (typeof d[k] === 'string' && d[k].trim()) {
          d[k] = mapHex(d[k], k, origBg, ctxDesign);
        }
      }
      if (typeof d.customCss === 'string' && d.customCss.includes('#')) {
        d.customCss = d.customCss.replace(/#[0-9a-fA-F]{6}\b/g, (m) => mapHex(m, 'customCss', origBg, ctxDesign));
      }
      if (d.mobile && typeof d.mobile === 'object') recolorDesign(d.mobile, origBg, ctxDesign);
      return { bg: origBg, design: ctxDesign };
    };

    const clone = JSON.parse(JSON.stringify(itemData));

    const walk = (n, inheritedBg, inheritedDesign) => {
      if (!n) return;
      if (Array.isArray(n)) {
        for (const item of n) walk(item, inheritedBg, inheritedDesign);
        return;
      }
      const res = recolorDesign(n.design, inheritedBg, inheritedDesign);
      const nextBg = res.bg;
      const nextDesign = res.design;
      if (n.props && typeof n.props === 'object') {
        const propBg = n.props.bgColour || nextBg;
        for (const k of PROP_COLOR_KEYS) {
          if (typeof n.props[k] === 'string' && n.props[k].trim()) {
            n.props[k] = mapHex(n.props[k], k, propBg, nextDesign);
          }
        }
        if ((resolvedTarget.colorCount || 0) >= 2 && n.elementType === 'draw-line') {
          n.props.color = tc.accent;
        }
      }
      if ((resolvedTarget.colorCount || 0) >= 2 && n.elementType === 'heading' && n.props?.tag === 'h6' && n.design) {
        const isEyebrow = n.design.textTransform === 'uppercase' || (num(n.design.fontSize, 20) <= 14 && String(n.props.text || '').length <= 36);
        const mappedCol = normalizeHex(n.design.textColor);
        const isWhite = mappedCol === '#ffffff' || mappedCol === '#f8fafc';
        if (isEyebrow && mappedCol && !isWhite && (mappedCol === normalizeHex(tc.primary) || mappedCol === normalizeHex(tc.secondary))) {
          n.design.textColor = tc.accent;
        }
      }
      if (Array.isArray(n.columns)) {
        for (const col of n.columns) {
          if (!col) continue;
          const colRes = recolorDesign(col.design, nextBg, nextDesign);
          if (Array.isArray(col.blocks)) walk(col.blocks, colRes.bg, colRes.design);
        }
      }
      if (Array.isArray(n.blocks)) walk(n.blocks, nextBg, nextDesign);
    };

    walk(clone.tree, sc.bg, null);
    if (Array.isArray(clone.pages)) {
      for (const pg of clone.pages) {
        if (pg && pg.tree) walk(pg.tree, sc.bg, null);
      }
    }
    clone.meta = {
      ...(clone.meta || {}),
      style: resolvedTarget.id,
      theme: resolvedTarget.theme === 'dark' ? 'dark' : 'light',
      _overridePalette: resolvedTarget,
    };
    return clone;
  }

  let CTX = { c: {}, primary: '#4f46e5', radius: 12, brand: 'Brand' };
  const color = (c) => {
    if (!c) return c;
    const s = String(c);
    const tok = s.match(/^\{\{color\.([\w-]+)\}\}$/);
    if (tok && CTX.c[tok[1]]) return CTX.c[tok[1]];
    const m = s.match(/var\(--(?:eg-c|sh|color)-([\w-]+)/);
    return m && CTX.c[m[1]] ? CTX.c[m[1]] : c;
  };
  const shadows = { sm: '0 1px 3px rgba(0,0,0,.12)', md: '0 6px 18px rgba(0,0,0,.14)', lg: '0 14px 36px rgba(0,0,0,.18)' };
  const ph = (label) => `<div class="ph">${esc(label)}</div>`;

  function css(d = {}) {
    const o = [];
    const sides = (pre, unit) => {
      for (const s of ['Top', 'Right', 'Bottom', 'Left']) {
        const v = d[pre + s];
        if (typeof v === 'number') o.push(`${pre}-${s.toLowerCase()}:${len(v, unit)}`);
      }
    };
    sides('padding', d.paddingUnit);
    sides('margin', d.marginUnit);
    if (num(d.minHeight)) o.push(`min-height:${len(d.minHeight, d.minHeightUnit === 'vh' ? 'vh' : d.minHeightUnit)}`);
    if (d.textColor) o.push(`color:${color(d.textColor)}`);
    const ff = fontStack(d.fontFamily);
    if (ff) o.push(`font-family:${ff}`);
    if (d.fontSize) o.push(`font-size:${len(d.fontSize, d.fontSizeUnit)}`);
    if (d.fontWeight) o.push(`font-weight:${d.fontWeight}`);
    if (d.lineHeight) o.push(`line-height:${d.lineHeight}`);
    if (typeof d.letterSpacing === 'number') o.push(`letter-spacing:${len(d.letterSpacing, d.letterSpacingUnit)}`);
    if (d.textTransform) o.push(`text-transform:${d.textTransform}`);
    if (d.textAlign) o.push(`text-align:${d.textAlign}`);
    if (d.fontStyle) o.push(`font-style:${d.fontStyle}`);
    if (d.textDecoration) o.push(`text-decoration:${d.textDecoration}`);
    const radVal = (v) => (v === '{{radius}}' ? CTX.radius : typeof v === 'number' ? v : undefined);
    const r = [d.radiusTl, d.radiusTr, d.radiusBr, d.radiusBl].map((v) => radVal(v) ?? radVal(d.borderRadius));
    if (r.some((v) => typeof v === 'number')) o.push(`border-radius:${r.map((v) => num(v) + 'px').join(' ')}`, 'overflow:hidden');
    if (num(d.borderWidth)) o.push(`border:${d.borderWidth}px ${d.borderStyle || 'solid'} ${color(d.borderColor) || 'currentColor'}`);
    if (shadows[d.boxShadow]) o.push(`box-shadow:${shadows[d.boxShadow]}`);
    if (d.glass) o.push(`background:rgba(255,255,255,${num(d.glassOpacity, 12) > 1 ? num(d.glassOpacity) / 100 : num(d.glassOpacity, 0.12)})`, `backdrop-filter:blur(${num(d.glassBlur, 12)}px)`, 'border:1px solid rgba(255,255,255,.25)');
    if (typeof d.opacity === 'number' && d.opacity < 100) o.push(`opacity:${d.opacity / 100}`);
    if (d.maskShape === 'circle') o.push('clip-path:circle(50%)');
    if (d.maskShape === 'rounded') o.push('border-radius:32px;overflow:hidden');
    if (!d.glass) {
      if (d.bgType === 'color' && d.bgColor) o.push(`background-color:${color(d.bgColor)}`);
      else if (d.bgType === 'gradient') o.push(`background:linear-gradient(${num(d.bgGradientAngle, 180)}deg,${color(d.bgGradientFrom) || '#fff'},${color(d.bgGradientTo) || '#eee'})`);
      else if ((d.bgType === 'image' || d.bgType === 'slideshow' || d.bgType === 'video') && (d.bgImageUrl || d.bgSlides?.[0] || d.bgVideoPoster))
        o.push(`background:url('${esc(urlOf(d.bgImageUrl || d.bgSlides?.[0] || d.bgVideoPoster))}') center/cover no-repeat ${color(d.bgColor) || '#334155'}`);
      else if (d.bgColor && !d.bgType) o.push(`background-color:${color(d.bgColor)}`);
    }
    return o.join(';');
  }

  function layers(d = {}) {
    let h = '';
    if (d.overlayType === 'color' || d.overlayType === 'gradient')
      h += `<div class="layer" style="background:${d.overlayType === 'gradient' ? `linear-gradient(${num(d.overlayAngle, 180)}deg,${color(d.overlayColor) || '#000'},${color(d.overlayColor2) || 'transparent'})` : color(d.overlayColor) || '#000'};opacity:${num(d.overlayOpacity, 50) / 100}"></div>`;
    else if (num(d.bgOverlay) && d.bgType === 'image') h += `<div class="layer" style="background:#000;opacity:${d.bgOverlay / 100}"></div>`;
    const fx = d.bgEffect, c1 = color(d.bgEffectColor) || CTX.primary, c2 = color(d.bgEffectColor2) || CTX.c.secondary, k = num(d.bgEffectIntensity, 50) / 100;
    if (fx === 'aurora' || fx === 'mesh' || fx === 'gradient-shift')
      h += `<div class="layer fx-aurora" style="opacity:${0.3 + k * 0.5};background:radial-gradient(40% 50% at 20% 25%,${c1},transparent 70%),radial-gradient(35% 45% at 80% 30%,${c2},transparent 70%),radial-gradient(40% 50% at 55% 90%,${c1},transparent 70%);filter:blur(30px)"></div>`;
    else if (fx === 'particles') {
      let dots = '';
      for (let i = 0; i < 28; i++) {
        const dur = (5 + (i % 6) * 1.4).toFixed(1);
        const del = (-((i * 0.7) % 6)).toFixed(1);
        const dx = ((i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 6));
        const dy = -(16 + (i % 5) * 8);
        dots += `<i style="left:${(i * 37 + 11) % 97}%;top:${(i * 53 + 7) % 93}%;width:${4 + (i % 3) * 2}px;height:${4 + (i % 3) * 2}px;--dx:${dx}px;--dy:${dy}px;animation-duration:${dur}s;animation-delay:${del}s"></i>`;
      }
      h += `<div class="layer particles fx-particles" style="color:${c1}">${dots}</div>`;
    } else if (fx === 'dots') h += `<div class="layer" style="opacity:.35;background-image:radial-gradient(${c1} 1.5px,transparent 1.5px);background-size:${num(d.dotSpacing, 22)}px ${num(d.dotSpacing, 22)}px"></div>`;
    else if (fx === 'grid') h += `<div class="layer" style="opacity:.25;background-image:linear-gradient(${c1} 1px,transparent 1px),linear-gradient(90deg,${c1} 1px,transparent 1px);background-size:${num(d.gridSize, 48)}px ${num(d.gridSize, 48)}px"></div>`;
    else if (fx === 'grain') h += `<div class="layer" style="opacity:.08;background:repeating-conic-gradient(#000 0 25%,#fff 0 50%) 0 0/3px 3px"></div>`;
    for (const pos of ['Top', 'Bottom']) {
      const shape = d['divider' + pos];
      if (!shape || shape === 'none') continue;
      const hgt = num(d[`divider${pos}Height`], 60), col = color(d[`divider${pos}Color`]) || '#fff';
      const paths = {
        wave: 'M0 60 C200 0 400 120 600 60 S1000 0 1200 60 V120 H0Z', waves: 'M0 70 C150 20 300 110 450 60 S750 10 900 60 S1100 100 1200 50 V120 H0Z',
        tilt: 'M0 120 L1200 0 V120Z', slant: 'M0 120 L1200 0 V120Z', curve: 'M0 120 Q600 -40 1200 120Z', 'curve-asym': 'M0 120 Q400 -20 1200 100 V120Z',
        triangle: 'M0 120 H520 L600 20 L680 120 H1200 V120Z', arrow: 'M0 120 H540 L600 40 L660 120 H1200Z', zigzag: 'M0 120 L100 50 L200 120 L300 50 L400 120 L500 50 L600 120 L700 50 L800 120 L900 50 L1000 120 L1100 50 L1200 120Z',
      };
      const isWave = shape === 'wave' || shape === 'waves';
      const p = paths[shape] || paths.wave, flip = d[`divider${pos}Flip`] ? 'scaleX(-1)' : '';
      if (isWave) {
        const wavePath = shape === 'waves'
          ? 'M0 70 C150 20 300 110 450 60 S750 10 900 60 S1100 100 1200 70 C1350 20 1500 110 1650 60 S1950 10 2100 60 S2300 100 2400 70 V120 H0Z'
          : 'M0 60 C200 0 400 120 600 60 S1000 0 1200 60 C1400 0 1600 120 1800 60 S2200 0 2400 60 V120 H0Z';
        h += `<svg class="div fx-wave" viewBox="0 0 2400 120" preserveAspectRatio="none" style="${pos === 'Top' ? 'top:-1px' : 'bottom:-1px'};height:${hgt}px;width:200%;transform:${pos === 'Top' ? 'rotate(180deg) ' : ''}${flip}"><path d="${wavePath}" fill="${col}"/></svg>`;
      } else {
        h += `<svg class="div" viewBox="0 0 1200 120" preserveAspectRatio="none" style="${pos === 'Top' ? 'top:-1px' : 'bottom:-1px'};height:${hgt}px;transform:${pos === 'Top' ? 'rotate(180deg) ' : ''}${flip}"><path d="${p}" fill="${col}"/></svg>`;
      }
    }
    return h;
  }

  const ICONS = {
    star: '<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.3l1.1-6.2L3 9.7l6.2-.9z"/>',
    heart: '<path d="M12 20s-8-4.9-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6.1-8 11-8 11z"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>', arrow: '<path d="M4 12h16M14 6l6 6-6 6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    phone: '<path d="M6 3h4l2 5-2.5 1.5a11 11 0 005 5L16 12l5 2v4a2 2 0 01-2 2A16 16 0 014 5a2 2 0 012-2z"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5a7 7 0 00-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>', gift: '<rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8c-3 0-5-1-4-3s4 0 4 3zm0 0c3 0 5-1 4-3s-4 0-4 3z"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0116 0"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', leaf: '<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8z"/>',
    truck: '<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.1"/>', home: '<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
  };
  const icon = (name, size = 32, col = 'currentColor') =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${col}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex:none">${ICONS[(name && name.icon) || name] || ICONS.star}</svg>`;

  function lexical(node) {
    if (!node) return '';
    const kids = (node.children || []).map(lexical).join('');
    switch (node.type) {
      case 'root': return kids;
      case 'paragraph': return `<p>${kids || '&nbsp;'}</p>`;
      case 'heading': return `<${node.tag || 'h3'}>${kids}</${node.tag || 'h3'}>`;
      case 'quote': return `<blockquote>${kids}</blockquote>`;
      case 'list': { const t = node.listType === 'number' ? 'ol' : 'ul'; return `<${t}>${kids}</${t}>`; }
      case 'listitem': return `<li>${kids}</li>`;
      case 'linebreak': return '<br>';
      case 'link': case 'autolink': return `<a href="#" class="demo-link">${kids}</a>`;
      case 'text': {
        let t = esc(node.text), f = node.format || 0;
        if (f & 1) t = `<strong>${t}</strong>`;
        if (f & 2) t = `<em>${t}</em>`;
        if (f & 4) t = `<s>${t}</s>`;
        if (f & 8) t = `<u>${t}</u>`;
        return t;
      }
      default: return kids;
    }
  }

  const HSIZE = { h1: 44, h2: 34, h3: 26, h4: 20, h5: 17, h6: 14 };
  const al = (a) => (a ? `text-align:${a === 'centre' ? 'center' : a}` : '');
  const flexAl = (a) => `display:flex;justify-content:${{ center: 'center', centre: 'center', right: 'flex-end' }[a] || 'flex-start'}`;
  const heading = (text, tag = 'h2', d = {}, extra = '') =>
    `<${tag} class="h" style="${extra}font-size:${d.fontSize ? 'inherit' : HSIZE[tag] + 'px'};font-weight:${d.fontWeight ? 'inherit' : 700}">${esc(text)}</${tag}>`;

  const btn = (text, variant = 'primary', size = 'md', extraAttr = '') => {
    const pad = { sm: '8px 16px', md: '12px 24px', lg: '15px 30px' }[size] || '12px 24px';
    const fs = { sm: 14, md: 15, lg: 17 }[size] || 15;
    const p = CTX.primary, on = CTX.c.onPrimary || '#fff';
    const accent = CTX.c.accent || p, sec = CTX.c.secondary || p;
    const useGrad = CTX.colorCount >= 3 && sec && contrastTextFor(sec) === on;
    const st = variant === 'secondary'
      ? `border:2px solid ${CTX.colorCount >= 2 ? accent : 'currentColor'};color:inherit;background:transparent`
      : variant === 'plain'
        ? `color:inherit;background:transparent;padding-left:0;padding-right:0;text-decoration:underline`
        : `${useGrad ? `background:linear-gradient(135deg,${p},${sec})` : `background:${p}`};color:${on};border:2px solid ${p}`;
    return `<button type="button" class="btn demo-btn" ${extraAttr} style="padding:${pad};font-size:${fs}px;${st}">${esc(text)}</button>`;
  };

  const imgBox = (src, ratio = 'auto', fit = 'cover', extra = '') => {
    const ar = /^\d+:\d+$/.test(ratio) ? `aspect-ratio:${ratio.replace(':', '/')};` : '';
    return src ? `<img src="${esc(src)}" style="width:100%;${ar}object-fit:${fit};display:block;${ar ? 'height:auto;' : ''}${extra}">`
      : `<div class="imgph" style="${ar || 'aspect-ratio:16/10;'}${extra}"></div>`;
  };
  const stars = (n, max = 5, col = CTX.c.accent || '#f59e0b') => `<span style="color:${col};letter-spacing:2px;font-size:18px">${'★'.repeat(Math.round(n))}<span style="opacity:.25">${'★'.repeat(Math.max(0, max - Math.round(n)))}</span></span>`;
  const faux = (n = 3, mk) => Array.from({ length: n }, (_, i) => mk(i)).join('');
  const cardBox = (inner, p = {}) => `<div class="card" style="background:${color(p.bgColour) || CTX.c.surface || '#fff'};border-radius:${num(p.borderRadius, CTX.radius)}px;box-shadow:${shadows[p.shadow] || 'none'};${CTX.colorCount >= 3 ? `border-top:3px solid ${CTX.c.secondary};` : ''}${al(p.align)}">${inner}</div>`;
  const accentOrPrimary = () => (CTX.colorCount >= 2 ? CTX.c.accent : CTX.primary);

  const E = {
    heading: (p, d) => {
      const tc = normalizeHex(color(d.textColor));
      const isWhiteOnDark = tc === '#ffffff' || tc === '#f8fafc';
      const isEyebrow = p.tag === 'h6' && (d.textTransform === 'uppercase' || (num(d.fontSize, 20) <= 14 && String(p.text || '').length <= 36));
      const eyebrowCol = CTX.colorCount >= 2 && isEyebrow && !isWhiteOnDark ? `color:${CTX.c.accent};` : '';
      return heading(p.text, p.tag, d, al(p.align) + ';' + eyebrowCol);
    },
    'text-editor': (p) => `<div class="rt" style="${al(p.align)}">${typeof p.content === 'string' ? `<p>${esc(p.content)}</p>` : lexical(p.content?.root)}</div>`,
    button: (p) => `<div style="${flexAl(p.align)}">${btn(p.text || 'Learn more', p.variant, p.size)}</div>`,
    image: (p) => `<figure style="margin:0;${flexAl(p.align)};flex-direction:column;align-items:${p.align === 'center' ? 'center' : p.align === 'right' ? 'flex-end' : 'flex-start'}"><div style="width:${num(p.width, 100)}%">${imgBox(urlOf(p.image) || p.url, p.ratio, p.fit)}</div>${p.caption ? `<figcaption class="muted">${esc(p.caption)}</figcaption>` : ''}</figure>`,
    card: (p) => {
      const cIdx = (CTX.cardIdx = (CTX.cardIdx || 0) + 1) - 1;
      const iconCol = CTX.colorCount >= 3
        ? [CTX.primary, CTX.c.accent, CTX.c.secondary][cIdx % 3]
        : CTX.colorCount >= 2
          ? (cIdx % 2 === 0 ? CTX.primary : CTX.c.accent)
          : CTX.primary;
      return cardBox(`${p.media === 'image' ? imgBox(urlOf(p.image), p.imageRatio === 'auto' ? '16:10' : p.imageRatio, p.imageFit) : ''}<div style="padding:20px">${p.media === 'icon' ? `<div style="color:${iconCol};margin-bottom:12px">${icon(p.icon, 36)}</div>` : ''}${heading(p.title, p.titleTag || 'h3').replace('font-size:26px', 'font-size:20px')}<p class="muted" style="margin:8px 0 0">${esc(p.text)}</p>${p.linkLabel ? `<p style="margin:12px 0 0"><a href="#" class="demo-link" style="color:${CTX.primary};font-weight:600">${esc(p.linkLabel)} →</a></p>` : ''}</div>`, p);
    },
    icon: (p) => `<div style="${flexAl(p.align)};flex-direction:column;align-items:${p.align === 'center' ? 'center' : 'flex-start'};color:${accentOrPrimary()}">${icon(p.icon, num(p.size, 48))}${p.label ? `<span style="color:inherit;font-size:14px;margin-top:6px">${esc(p.label)}</span>` : ''}</div>`,
    'icon-box': (p) => {
      const ibIdx = (CTX.iconBoxIdx = (CTX.iconBoxIdx || 0) + 1) - 1;
      const ibCol = CTX.colorCount >= 2 ? (ibIdx % 2 === 0 ? CTX.c.accent : CTX.primary) : CTX.primary;
      return `<div style="display:flex;gap:16px;flex-direction:${p.layout === 'left' ? 'row' : 'column'};align-items:${p.layout === 'left' ? 'flex-start' : p.align === 'center' ? 'center' : 'flex-start'};${al(p.align)}"><div style="color:${ibCol}">${icon(p.icon, num(p.size, 40))}</div><div>${heading(p.title, p.tag === 'p' ? 'h4' : p.tag || 'h3').replace(/font-size:\d+px/, 'font-size:20px')}<p class="muted" style="margin:6px 0 0">${esc(p.text)}</p></div></div>`;
    },
    list: (p) => {
      const mCol = CTX.colorCount >= 2 ? CTX.c.accent : (color(p.iconColour) || CTX.primary);
      return `<ul class="ul" style="${al(p.align)}">${(p.items || []).map((it, i) => `<li style="margin-bottom:${num(p.gap, 8)}px">${p.marker === 'none' ? '' : ['bullets', 'numbers', undefined].includes(p.marker) || !p.marker ? `<b style="min-width:18px;color:${mCol}">${p.marker === 'numbers' ? i + 1 + '.' : '•'}</b>` : `<b style="color:${mCol}">${{ check: '✓', arrow: '→', dash: '–', icon: '✓' }[p.marker] ?? '•'}</b>`}<span>${esc(it.text)}</span></li>`).join('')}</ul>`;
    },
    'icon-list': (p) => `<ul class="ul" style="${p.layout === 'inline' ? 'flex-direction:row;gap:24px;flex-wrap:wrap;' : ''}${flexAl(p.align)}">${(p.items || []).map((it) => `<li style="gap:10px"><span style="color:${accentOrPrimary()};display:flex">${icon(p.icon || 'check', 20)}</span><span>${esc(it.text)}</span></li>`).join('')}</ul>`,
    counter: (p, d) => {
      const idx = (CTX.counterIdx = (CTX.counterIdx || 0) + 1) - 1;
      const tc = normalizeHex(color(d.textColor));
      const isWhiteOnDark = tc === '#ffffff' || tc === '#f8fafc';
      const statCol = isWhiteOnDark ? '' : CTX.colorCount >= 3
        ? `color:${[CTX.primary, CTX.c.secondary, CTX.c.accent][idx % 3]};`
        : CTX.colorCount >= 2
          ? `color:${idx % 2 === 1 ? CTX.c.accent : CTX.primary};`
          : '';
      return `<div style="${al(p.align || 'center')}"><div class="big" style="${statCol}${d.fontSize ? 'font-size:inherit;' : ''}">${esc(p.prefix)}${Number(p.number ?? 0).toLocaleString('en-US', { useGrouping: !!p.separator, minimumFractionDigits: num(p.decimals), maximumFractionDigits: num(p.decimals) })}${esc(p.suffix)}</div><div class="muted lbl">${esc(p.title)}</div></div>`;
    },
    'count-up': (p, d) => {
      const idx = (CTX.counterIdx = (CTX.counterIdx || 0) + 1) - 1;
      const tc = normalizeHex(color(d.textColor));
      const isWhiteOnDark = tc === '#ffffff' || tc === '#f8fafc';
      const statCol = isWhiteOnDark ? '' : CTX.colorCount >= 3
        ? `color:${[CTX.primary, CTX.c.secondary, CTX.c.accent][idx % 3]};`
        : CTX.colorCount >= 2
          ? `color:${idx % 2 === 1 ? CTX.c.accent : CTX.primary};`
          : '';
      return `<div style="text-align:center"><div class="big" style="${statCol}${d.fontSize ? 'font-size:inherit;' : ''}">${esc(p.prefix)}${Number(p.end ?? 0).toFixed(Number(p.decimals) || 0)}${esc(p.suffix)}</div><div class="muted lbl">${esc(p.label)}</div></div>`;
    },
    'pricing-table': (p) => {
      const ribBg = CTX.c.accent || '#f59e0b';
      const checkCol = CTX.colorCount >= 2 && !p.highlight ? `color:${CTX.c.accent};` : '';
      const secTop = CTX.colorCount >= 3 && !p.highlight ? `border-top:3px solid ${CTX.c.secondary};` : '';
      return `<div class="card" style="padding:32px 28px;text-align:center;background:${p.highlight ? CTX.primary : CTX.c.surface || '#fff'};color:${p.highlight ? CTX.c.onPrimary || '#fff' : 'inherit'};border:${p.highlight ? 0 : '1px'} solid ${CTX.c.border || '#e5e7eb'};${secTop}box-shadow:${p.highlight ? shadows.lg : 'none'};border-radius:${CTX.radius}px;position:relative">${p.ribbon ? `<span style="position:absolute;top:12px;right:12px;background:${ribBg};color:${contrastTextFor(ribBg)};font-size:11px;font-weight:700;padding:3px 10px;border-radius:99px">${esc(p.ribbon)}</span>` : ''}<h3 class="h" style="font-size:20px">${esc(p.title)}</h3><div style="margin:16px 0"><span style="font-size:44px;font-weight:800">${esc(p.currency)}${esc(p.price)}</span> <span style="opacity:.7">${esc(p.period)}</span></div><ul class="ul" style="text-align:left;margin-bottom:24px">${(p.features || []).map((f) => `<li style="margin-bottom:8px;gap:10px;opacity:${f.included === false ? 0.4 : 1}"><b style="${checkCol}">${f.included === false ? '×' : '✓'}</b><span>${esc(f.text)}</span></li>`).join('')}</ul><button type="button" class="btn demo-btn" style="display:block;width:100%;padding:12px;${p.highlight ? `background:${CTX.c.onPrimary || '#fff'};color:${CTX.primary}` : `background:${CTX.primary};color:${CTX.c.onPrimary || '#fff'}`}">${esc(p.buttonText || 'Choose')}</button></div>`;
    },
    testimonial: (p) => `<div style="${al(p.align)}">${p.stars ? `<div style="margin-bottom:12px">${stars(p.stars)}</div>` : ''}<p style="font-size:1.15em;margin:0 0 16px;line-height:1.5">“${esc(p.quote)}”</p><div style="display:flex;gap:12px;align-items:center;justify-content:${p.align === 'center' ? 'center' : 'flex-start'}">${urlOf(p.photo) ? `<img src="${esc(urlOf(p.photo))}" style="width:44px;height:44px;border-radius:50%;object-fit:cover">` : ''}<div style="text-align:left"><b>${esc(p.name)}</b><div class="muted" style="font-size:14px">${esc(p.role)}</div></div></div></div>`,
    'team-member': (p) => `<div style="${al(p.align || 'center')}">${imgBox(urlOf(p.photo), '1:1', 'cover', `border-radius:${CTX.radius}px`)}<h4 class="h" style="font-size:20px;margin-top:14px">${esc(p.name)}</h4><div style="color:${accentOrPrimary()};font-size:14px;font-weight:600">${esc(p.role)}</div><p class="muted" style="margin:8px 0">${esc(p.bio)}</p></div>`,
    accordion: (p) => `<div class="acc">${(p.items || []).map((it, i) => `<details class="accitem"${i === 0 && p.openFirst !== false ? ' open' : ''}><summary class="acch"><span>${esc(it.heading)}</span><span class="acc-icon"></span></summary><div class="muted" style="padding:0 0 16px">${esc(it.content)}</div></details>`).join('')}</div>`,
    tabs: (p) => `<div class="live-tabs"><div class="tabbar">${(p.items || []).map((it, i) => `<button type="button" class="tab-btn${i ? '' : ' on'}" data-tab="${i}">${esc(it.title)}</button>`).join('')}</div>${(p.items || []).map((it, i) => `<div class="tab-panel" data-panel="${i}" style="${i ? 'display:none' : ''}"><p class="muted" style="margin:0">${esc(it.content)}</p></div>`).join('')}</div>`,
    toggle: (p) => E.accordion({ openFirst: p.openFirst, items: lines(p.items).map((l) => ({ heading: l.split('|')[0], content: l.split('|')[1] })) }),
    'social-icons': (p) => `<div style="${flexAl(p.align)};gap:10px">${(p.items || []).map((it, i) => {
      const bgCol = p.shape === 'plain' ? 'transparent' : (CTX.colorCount >= 3 && i % 3 === 2 ? CTX.c.secondary : CTX.colorCount >= 2 && i % 2 === 1 ? CTX.c.accent : CTX.primary);
      const fgCol = p.shape === 'plain' ? (CTX.colorCount >= 2 && i % 2 === 1 ? CTX.c.accent : CTX.primary) : contrastTextFor(bgCol);
      return `<a href="#" class="demo-link" style="width:${num(p.size, 20) + 20}px;height:${num(p.size, 20) + 20}px;border-radius:${p.shape === 'square' ? 6 : 50}%;background:${bgCol};color:${fgCol};display:flex;align-items:center;justify-content:center;font-weight:700;font-size:${num(p.size, 20) * 0.7}px;text-decoration:none">${esc((it.network || '?')[0].toUpperCase())}</a>`;
    }).join('')}</div>`,
    'nav-menu': (p) => {
      const defaultMenu = [
        { label: 'Products', children: ['Overview', 'Pricing', 'Integrations', 'Changelog'] },
        { label: 'Solutions', children: ['Teams', 'Agencies', 'Enterprise'] },
        { label: 'Resources', children: ['Docs', 'Guides', 'Blog'] },
        { label: 'Contact' },
      ];
      const rawItems = Array.isArray(p.menuItems) && p.menuItems.length
        ? p.menuItems
        : (Array.isArray(p.links) && p.links.length ? p.links : (CTX.preset?.navLinks || ['Home', 'Features', 'Pricing', 'Contact']));
      const items = rawItems.map((it) => typeof it === 'string' ? { label: it } : it);
      const mode = p.drawer || p.menuMode || '';
      const hasDropdown = items.some((it) => Array.isArray(it.children) && it.children.length);

      const desktopNav = (useDropdown, cls = 'live-nav') => `<nav class="${cls}" style="display:flex;gap:${p.layout === 'vertical' ? 10 : 24}px;flex-direction:${p.layout === 'vertical' ? 'column' : 'row'};font-weight:500;align-items:${p.layout === 'vertical' ? 'stretch' : 'center'};flex-wrap:wrap">${items.map((it) => {
        if (useDropdown && Array.isArray(it.children) && it.children.length) {
          return `<div class="live-dd"><button type="button" class="live-dd-btn" aria-expanded="false">${esc(it.label)} <span class="live-dd-caret">▾</span></button><div class="live-dd-panel" hidden>${it.children.map((c) => `<a href="#" class="demo-link live-dd-link">${esc(typeof c === 'string' ? c : c.label)}</a>`).join('')}</div></div>`;
        }
        return `<a href="#" class="demo-link" style="color:inherit;text-decoration:none">${esc(it.label)}</a>`;
      }).join('')}</nav>`;

      const renderDrawerBody = (list) => list.map((it) => {
        if (Array.isArray(it.children) && it.children.length) {
          return `<details class="live-m-acc"><summary class="live-m-acc-h"><span>${esc(it.label)}</span><span class="acc-icon"></span></summary><div class="live-m-acc-body">${it.children.map((c) => `<a href="#" class="demo-link live-m-sub">${esc(typeof c === 'string' ? c : c.label)}</a>`).join('')}</div></details>`;
        }
        return `<a href="#" class="demo-link live-m-link">${esc(it.label)}</a>`;
      }).join('');

      const drawerTitle = p.drawerTitle || (CTX.brand || 'Menu');
      const hamburgerSvg = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';

      if (!mode) {
        if (p.layout === 'vertical') return desktopNav(hasDropdown);
        return `<div class="live-menu-wrap live-nav-responsive" style="display:flex;align-items:center;justify-content:flex-end;gap:14px">${desktopNav(hasDropdown, 'live-nav live-nav-desktop')}<button type="button" class="live-menu-trigger live-mobile-only" data-open-menu aria-label="Open menu">${hamburgerSvg}</button><div class="live-drawer-backdrop" hidden><aside class="live-drawer pos-right size-partial" role="dialog" aria-modal="true" aria-label="${esc(drawerTitle)}"><div class="live-drawer-head"><strong>${esc(drawerTitle)}</strong><button type="button" class="live-drawer-close" data-close-menu aria-label="Close menu">×</button></div><div class="live-drawer-body">${renderDrawerBody(items)}</div></aside></div></div>`;
      }

      const panelItems = (Array.isArray(p.menuItems) && p.menuItems.length ? p.menuItems : defaultMenu).map((it) => typeof it === 'string' ? { label: it } : it);
      const isLeft = mode.startsWith('left');
      const isTop = mode.startsWith('top');
      const isFull = mode.endsWith('full');
      const posCls = isTop ? 'pos-top' : isLeft ? 'pos-left' : 'pos-right';
      const sizeCls = isFull ? 'size-full' : 'size-partial';
      const triggerAria = p.triggerAria || 'Open menu';
      const inlineLinks = p.showInline !== false && !isTop ? desktopNav(hasDropdown, 'live-nav live-nav-desktop') : (p.showInline === true ? desktopNav(hasDropdown, 'live-nav live-nav-desktop') : '');
      const triggerBtn = `<button type="button" class="live-menu-trigger" data-open-menu aria-label="${esc(triggerAria)}">${hamburgerSvg}</button>`;
      const wrapJustify = isLeft ? 'flex-start' : 'flex-end';
      const wrapContent = isLeft ? `${triggerBtn}${inlineLinks}` : `${inlineLinks}${triggerBtn}`;

      return `<div class="live-menu-wrap${isLeft ? ' is-left' : ''}" style="display:flex;align-items:center;gap:18px;justify-content:${wrapJustify}">${wrapContent}<div class="live-drawer-backdrop" hidden><aside class="live-drawer ${posCls} ${sizeCls}" role="dialog" aria-modal="true" aria-label="${esc(drawerTitle)}"><div class="live-drawer-head"><strong>${esc(drawerTitle)}</strong><button type="button" class="live-drawer-close" data-close-menu aria-label="Close menu">×</button></div><div class="live-drawer-body">${renderDrawerBody(panelItems)}</div>${p.drawerCta ? `<div class="live-drawer-foot">${btn(p.drawerCta, 'primary', 'md')}</div>` : ''}</aside></div></div>`;
    },
    'site-logo': (p) => {
      const markBg = CTX.colorCount >= 3
        ? `linear-gradient(135deg,${CTX.primary},${CTX.c.secondary})`
        : CTX.colorCount >= 2
          ? `linear-gradient(135deg,${CTX.primary},${CTX.c.accent})`
          : CTX.primary;
      const dot = CTX.colorCount >= 2 ? `<span style="width:8px;height:8px;border-radius:50%;background:${CTX.c.accent};display:inline-block;margin-left:-4px"></span>` : '';
      return `<div class="logo"><span style="background:${markBg};width:28px;height:28px;border-radius:8px;display:inline-block"></span>${dot}${esc(p.text || p.brand || CTX.brand || 'Brand')}</div>`;
    },
    'site-title': (p) => `<div class="logo">${CTX.colorCount >= 2 ? `<span style="width:8px;height:8px;border-radius:50%;background:${CTX.c.accent};display:inline-block"></span>` : ''}${esc(p.text || p.brand || CTX.brand || 'Brand')}</div>`,
    map: () => `<div class="imgph" style="min-height:240px;display:flex;align-items:center;justify-content:center;border-radius:${CTX.radius}px;color:${CTX.c.muted || '#64748b'}">${icon('pin', 44, accentOrPrimary())}</div>`,
    'post-featured-image': (p, d) => {
      const idx = (CTX.postImgIdx = (CTX.postImgIdx || 0) + 1) - 1;
      const pool = CTX.preset?.images || [VERIFIED_IMAGES.office, VERIFIED_IMAGES.workspace, VERIFIED_IMAGES.team];
      const src = unsplashUrl(pool[idx % pool.length], 800);
      return imgBox(src, p.ratio || '16:10', p.fit || 'cover', `border-radius:${num(d.borderRadius, Math.max(4, CTX.radius - 4))}px`);
    },
    'post-meta': () => `<div class="muted" style="font-size:13px;font-weight:600;letter-spacing:.02em">${CTX.colorCount >= 2 ? `<span style="color:${CTX.c.accent}">${esc(CTX.preset ? CTX.preset.eyebrow : 'Editorial')}</span>` : esc(CTX.preset ? CTX.preset.eyebrow : 'Editorial')} · 4 min read</div>`,
    'post-title': (p, d) => {
      const idx = (CTX.postTitleIdx = (CTX.postTitleIdx || 0) + 1) - 1;
      const title = CTX.preset
        ? CTX.preset.headlines[idx % CTX.preset.headlines.length]
        : ['Designing calm, resilient interfaces', 'Inside our spring product architecture', 'Notes on accessible typography'][idx % 3];
      return heading(title, p.level || p.tag || 'h3', d, 'font-size:20px;');
    },
    'post-excerpt': () => {
      const idx = (CTX.postExcerptIdx = (CTX.postExcerptIdx || 0) + 1) - 1;
      const text = CTX.preset
        ? CTX.preset.paragraphs[idx % CTX.preset.paragraphs.length]
        : 'Practical notes on layout rhythm, accessible contrast, and shipping cohesive component systems.';
      return `<p class="muted" style="margin:0;font-size:14px;line-height:1.55">${esc(text)}</p>`;
    },
    'post-list': () => {
      const imgs = CTX.preset?.images || [VERIFIED_IMAGES.office, VERIFIED_IMAGES.workspace, VERIFIED_IMAGES.team];
      const heads = CTX.preset?.headlines || ['Designing calm interfaces', 'Building resilient workflows', 'Shipping faster with clarity'];
      const paras = CTX.preset?.paragraphs || [
        'Practical notes on layout rhythm, accessible contrast, and shipping cohesive component systems.',
        'How small teams streamline customer onboarding and eliminate manual handoffs.',
      ];
      const eyeCol = CTX.colorCount >= 2 ? `color:${CTX.c.accent};` : '';
      return `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px">${faux(3, (i) => cardBox(`${imgBox(unsplashUrl(imgs[i % imgs.length], 800), '16:10')}<div style="padding:16px"><div class="muted" style="${eyeCol}font-size:12px;font-weight:700;margin-bottom:6px;text-transform:uppercase;letter-spacing:.04em">${esc(CTX.preset?.eyebrow || 'Featured')}</div><h4 class="h" style="font-size:18px">${esc(heads[i % heads.length])}</h4><p class="muted" style="margin:6px 0 0;font-size:14px">${esc(paras[i % paras.length])}</p><p style="margin:10px 0 0;font-size:13px;font-weight:600"><a href="#" class="demo-link" style="color:${CTX.primary};text-decoration:none">Read more →</a></p></div>`))}</div>`;
    },
    'price-list': (p) => `<div>${(p.items || []).map((it) => `<div style="display:flex;gap:12px;align-items:baseline;padding:10px 0;border-bottom:1px dashed ${CTX.c.border || '#ddd'}"><div style="flex:1"><b>${esc(it.name)}</b><div class="muted" style="font-size:14px">${esc(it.description)}</div></div><b style="color:${accentOrPrimary()}">${esc(it.price)}</b></div>`).join('')}</div>`,
    'logo-strip': (p) => `<div style="display:flex;gap:32px;align-items:center;justify-content:center;flex-wrap:wrap;opacity:.75">${(p.items || []).map((it, i) => (urlOf(it.image) || it.url ? `<img src="${esc(urlOf(it.image) || it.url)}" style="height:${num(p.height, 40)}px;${p.grayscale === false ? '' : 'filter:grayscale(1)'}">` : `<b style="font-size:18px;letter-spacing:1px">${esc(it.alt || 'LOGO ' + (i + 1))}</b>`)).join('')}</div>`,
    'image-gallery': (p) => {
      const imgs = (p.images || []).map(urlOf).filter(Boolean).concat(lines(p.urls).map((l) => l.split('|')[0].trim()));
      const n = imgs.length || 6;
      return `<div style="display:grid;grid-template-columns:repeat(${num(p.columns, 3)},1fr);gap:${num(p.gap, 12)}px">${faux(n, (i) => imgBox(imgs[i], p.ratio || '1:1', p.fit))}</div>`;
    },
    'business-hours': (p) => `<div>${p.title ? `<h4 class="h" style="font-size:20px;margin-bottom:10px">${esc(p.title)}</h4>` : ''}${(p.rows || []).map((r) => `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid ${CTX.c.border || '#eee'}"><span style="text-transform:capitalize">${esc(r.day)}</span><span style="color:${r.closed ? CTX.c.muted : accentOrPrimary()};font-weight:600">${r.closed ? 'Closed' : esc(r.open) + ' – ' + esc(r.close)}</span></div>`).join('')}</div>`,
    'star-rating': (p) => `<div style="${al(p.align)}">${p.title ? `<div class="muted">${esc(p.title)}</div>` : ''}${stars(num(p.rating, 5), num(p.scale, 5))}</div>`,
    'call-to-action': (p) => {
      const bg = p.tone === 'light'
        ? CTX.c.surface
        : p.tone === 'dark'
          ? CTX.c.dark || '#111827'
          : CTX.colorCount >= 3
            ? `linear-gradient(135deg,${CTX.primary},${CTX.c.secondary})`
            : CTX.primary;
      const secBtnBorder = CTX.colorCount >= 2 ? CTX.c.accent : 'currentColor';
      return `<div style="${al(p.align || 'center')};padding:36px;border-radius:${CTX.radius}px;background:${bg};color:${p.tone === 'light' ? CTX.c.text : p.tone === 'dark' ? '#fff' : CTX.c.onPrimary || '#fff'}">${heading(p.title, 'h3')}<p style="margin:10px 0 20px;opacity:.85">${esc(p.text)}</p><div style="${flexAl(p.align || 'center')};gap:12px">${p.buttonText ? `<button type="button" class="btn demo-btn" style="background:#fff;color:#111;padding:12px 24px">${esc(p.buttonText)}</button>` : ''}${p.secondText ? `<button type="button" class="btn demo-btn" style="border:2px solid ${secBtnBorder};background:transparent;color:inherit;padding:10px 22px">${esc(p.secondText)}</button>` : ''}</div></div>`;
    },
    quote: (p) => `<blockquote style="margin:0;padding-left:20px;border-left:4px solid ${accentOrPrimary()};${al(p.align)}"><p style="font-size:1.2em;font-style:italic;margin:0 0 8px">${esc(p.text)}</p>${p.cite ? `<cite style="color:${CTX.colorCount >= 2 ? CTX.primary : CTX.c.muted};font-style:normal;font-weight:600">${esc(p.cite)}</cite>` : ''}</blockquote>`,
    alert: (p) => `<div style="padding:14px 18px;border-radius:8px;background:${CTX.c.surface2 || '#eef'};border-left:4px solid ${accentOrPrimary()}"><b>${esc(p.title)}</b> ${esc(p.text)}</div>`,
    'progress-bar': (p) => {
      const pbIdx = (CTX.pbIdx = (CTX.pbIdx || 0) + 1) - 1;
      const barCol = CTX.colorCount >= 3
        ? [CTX.c.accent, CTX.primary, CTX.c.secondary][pbIdx % 3]
        : CTX.colorCount >= 2
          ? (pbIdx % 2 === 0 ? CTX.c.accent : CTX.primary)
          : CTX.primary;
      return `<div><div style="display:flex;justify-content:space-between;font-size:14px;margin-bottom:6px"><span>${esc(p.title)}</span><span>${p.showPercent === false ? '' : num(p.percent) + '%'}</span></div><div style="height:8px;border-radius:9px;background:${CTX.c.border || '#e5e7eb'}"><div style="width:${num(p.percent)}%;height:100%;border-radius:9px;background:${barCol}"></div></div></div>`;
    },
    'image-box': (p) => `<div style="${al(p.align)}">${imgBox(urlOf(p.image) || p.url, '4:3')}<h3 class="h" style="font-size:20px;margin-top:12px">${esc(p.title)}</h3><p class="muted" style="margin:6px 0 0">${esc(p.text)}</p></div>`,
    countdown: () => `<div class="live-countdown" data-secs="1068330" style="display:flex;gap:16px;justify-content:center">${['Days', 'Hours', 'Mins', 'Secs'].map((u, i) => `<div style="text-align:center;padding:14px 18px;border-radius:10px;background:${CTX.c.surface2 || '#eee'};color:${CTX.c.text || '#0f172a'};${CTX.colorCount >= 3 ? `border-top:3px solid ${CTX.c.secondary};` : ''}"><div class="big cd-val" data-unit="${i}" style="font-size:32px;color:${CTX.colorCount >= 2 ? (i % 2 === 1 ? CTX.c.accent : CTX.primary) : (CTX.primary || CTX.c.text || '#0f172a')}">${String([12, 8, 45, 30][i]).padStart(2, '0')}</div><div class="muted" style="font-size:12px">${u}</div></div>`).join('')}</div>`,
    table: (p) => `<table class="tbl">${lines(p.rows).map((r, i) => `<tr>${r.split('|').map((c) => (i === 0 && p.headerRow !== false ? `<th>${esc(c.trim())}</th>` : `<td>${esc(c.trim())}</td>`)).join('')}</tr>`).join('')}</table>`,
    timeline: (p) => `<div style="border-left:2px solid ${CTX.colorCount >= 3 ? CTX.c.secondary : CTX.primary};padding-left:20px">${(p.items || []).map((it) => `<div style="margin-bottom:20px"><b style="color:${accentOrPrimary()}">${esc(it.date)}</b><div style="font-weight:700">${esc(it.title)}</div><div class="muted">${esc(it.text)}</div></div>`).join('')}</div>`,
    reviews: (p) => `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">${(p.items || []).map((it) => cardBox(`<div style="padding:18px">${stars(Number(it.rating))}<p style="margin:8px 0">${esc(it.text)}</p><b>${esc(it.name)}</b></div>`)).join('')}</div>`,
    video: () => `<div style="aspect-ratio:16/9;background:#0f172a;border-radius:${CTX.radius}px;display:flex;align-items:center;justify-content:center"><button type="button" class="demo-btn" aria-label="Play video" style="width:64px;height:64px;border-radius:50%;border:${CTX.colorCount >= 2 ? `3px solid ${CTX.c.accent}` : 0};background:rgba(255,255,255,.92);display:flex;align-items:center;justify-content:center;color:#111;font-size:24px;cursor:pointer">▶</button></div>`,
    'dual-heading': (p) => `<${p.tag || 'h2'} class="h" style="${al(p.align)};font-size:${HSIZE[p.tag || 'h2']}px">${esc(p.first)} <span style="color:${CTX.colorCount >= 2 ? CTX.c.accent : (color(p.color) || CTX.primary)}">${esc(p.second)}</span></${p.tag || 'h2'}>`,
    'flip-box': (p) => cardBox(`<div style="padding:32px;text-align:center;min-height:${num(p.height, 220)}px;color:${accentOrPrimary()}">${icon(p.icon, 40)}<h3 class="h" style="font-size:20px;color:${CTX.c.text}">${esc(p.frontTitle)}</h3><p class="muted">${esc(p.frontText)}</p></div>`, p),
    'image-carousel': (p) => {
      const pv = Math.max(1, num(p.visible, 1));
      const imgs = (p.images || []).map(urlOf).filter(Boolean);
      const total = Math.max(imgs.length, pv + 2, 3);
      return `<div class="live-carousel" data-per-view="${pv}" data-idx="0" style="position:relative;overflow:hidden"><div class="carousel-track" style="display:flex;gap:12px;transition:transform .35s ease">${faux(total, (i) => `<div style="flex:0 0 calc((100% - ${(pv - 1) * 12}px) / ${pv});min-width:0">${imgBox(imgs[i % Math.max(imgs.length, 1)], p.ratio || '16:9')}</div>`)}</div><button type="button" class="arrow arrow-prev" style="left:10px" aria-label="Previous slide">‹</button><button type="button" class="arrow arrow-next" style="right:10px" aria-label="Next slide">›</button></div>`;
    },
    'text-ticker': (p) => {
      const items = lines(p.items);
      const sep = CTX.colorCount >= 2
        ? `<span style="color:${CTX.c.accent};margin:0 14px">•</span>`
        : '<span style="margin:0 14px;opacity:.6">•</span>';
      const chunk = items.map((it) => `<span>${esc(it)}</span>`).join(sep) + sep;
      return `<div class="fx-marquee" style="overflow:hidden;white-space:nowrap;font-weight:600"><div class="fx-marquee-track">${chunk}${chunk}</div></div>`;
    },
    breadcrumbs: () => `<div class="muted" style="font-size:14px">Home / Section / <span style="color:${accentOrPrimary()};font-weight:600">Page</span></div>`,
    'search-box': () => `<input class="field" type="search" placeholder="Search…" style="width:100%">`,
    'share-buttons': () => E['social-icons']({ items: [{ network: 'facebook' }, { network: 'x' }, { network: 'linkedin' }], shape: 'circle' }),
    divider: (p) => {
      const lineCol = CTX.colorCount >= 3 ? CTX.c.secondary : (CTX.c.border || '#ccc');
      const lineW = CTX.colorCount >= 3 ? Math.max(num(p.weight, 1), 2) : num(p.weight, 1);
      return `<div style="display:flex;align-items:center;gap:12px;padding:${num(p.gap, 16)}px 0;width:${num(p.width, 100)}%;margin:${p.align === 'center' ? '0 auto' : '0'}">${p.showLine === false ? '' : `<hr style="flex:1;border:0;border-top:${lineW}px ${p.style || 'solid'} ${lineCol}">`}${p.label ? `<span class="muted">${esc(p.label)}</span><hr style="flex:1;border:0;border-top:${lineW}px ${p.style || 'solid'} ${lineCol}">` : ''}</div>`;
    },
    spacer: (p) => `<div style="height:${num(p.height, 32)}px"></div>`,
    'product-price': (p) => {
      const cur = p.currency || '';
      const rawPrice = p.price || '$49';
      const priceText = cur && !String(rawPrice).startsWith(cur) ? cur + rawPrice : rawPrice;
      const cmpText = p.compareAt ? (cur && !String(p.compareAt).startsWith(cur) ? cur + p.compareAt : p.compareAt) : '';
      return `<div style="${flexAl(p.align)};align-items:baseline;gap:8px;flex-wrap:wrap"><span style="font-size:24px;font-weight:800;color:${CTX.primary}">${esc(priceText)}</span>${cmpText ? `<span class="muted" style="font-size:15px;font-weight:500;text-decoration:line-through">${esc(cmpText)}</span>` : ''}</div>`;
    },
    'product-rating': (p) => `<div style="${flexAl(p.align)};align-items:center;gap:6px">${stars(num(p.rating, 4.8), 5, CTX.c.accent)}<span class="muted" style="font-size:13px;font-weight:600">${esc(p.count ? '(' + p.count + ')' : '(128)')}</span></div>`,
    'add-to-cart': (p) => {
      const qty = p.showQuantity || p.quantity != null
        ? `<span style="display:inline-flex;align-items:center;gap:8px;border:1px solid ${CTX.c.border || '#cbd5e1'};border-radius:${CTX.radius}px;padding:10px 14px;font-size:14px;font-weight:600;background:${CTX.c.surface || '#f8fafc'}"><span style="opacity:.6">−</span><span>${num(p.quantity, 1)}</span><span style="opacity:.6">+</span></span>`
        : '';
      return `<div style="${flexAl(p.align)};align-items:center;gap:10px;flex-wrap:wrap">${qty}${btn(p.label || p.text || 'Add to cart', 'primary', p.size || 'md')}</div>`;
    },
    'code-highlight': (p) => {
      const lang = p.language || 'bash';
      const code = p.code || p.text || 'npm install @asticore/shine';
      const badgeBg = CTX.colorCount >= 2 ? CTX.c.accent : CTX.primary;
      return `<div style="background:#0f172a;color:#e2e8f0;border-radius:${CTX.radius}px;overflow:hidden;border:1px solid rgba(255,255,255,.12)"><div style="display:flex;justify-content:space-between;align-items:center;padding:8px 14px;background:rgba(255,255,255,.06);border-bottom:1px solid rgba(255,255,255,.08);font-size:12px"><span style="background:${badgeBg};color:${contrastTextFor(badgeBg)};font-weight:700;padding:2px 8px;border-radius:99px;text-transform:uppercase;letter-spacing:.04em">${esc(lang)}</span>${p.copy === false ? '' : '<button type="button" class="demo-btn" style="background:transparent;border:1px solid rgba(255,255,255,.2);color:#e2e8f0;border-radius:6px;padding:2px 8px;font-size:11px;cursor:pointer">Copy</button>'}</div><pre style="margin:0;padding:14px 16px;overflow-x:auto;font:13px/1.6 ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace"><code>${esc(code)}</code></pre></div>`;
    },
    'draw-line': (p) => {
      const col = CTX.colorCount >= 2 ? CTX.c.accent : (color(p.color) || CTX.c.accent || CTX.primary);
      const sw = num(p.strokeWidth, 3);
      const w = num(p.width, 160);
      const shape = p.shape === 'zigzag'
        ? 'M2 12 L18 4 L34 12 L50 4 L66 12 L82 4 L98 12 L114 4 L130 12 L146 4 L158 10'
        : p.shape === 'line'
          ? 'M2 8 H158'
          : 'M2 8 Q22 2 42 8 T82 8 T122 8 T158 8';
      return `<div style="${flexAl(p.align)}"><svg viewBox="0 0 160 16" width="${w}" height="16" fill="none" stroke="${esc(col)}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="display:block;max-width:100%"><path d="${shape}"/></svg></div>`;
    },
    'ff-address': (p) => `<div style="margin-bottom:4px"><label style="display:block;font-size:14px;font-weight:600;margin-bottom:6px">${esc(p.label || 'Address')}</label><div style="display:flex;flex-direction:column;gap:8px"><input class="field" type="text" placeholder="Street address"><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><input class="field" type="text" placeholder="City"><input class="field" type="text" placeholder="Postcode"></div></div></div>`,
    anchor: (p) => `<div id="${esc(p.id || 'section')}" style="height:0;overflow:hidden"></div>`,
    audio: (p) => {
      const trackFill = CTX.colorCount >= 2 ? `linear-gradient(90deg,${CTX.primary},${CTX.c.accent})` : CTX.primary;
      return `<div style="display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:${CTX.radius}px;background:${CTX.c.surface || '#f8fafc'};border:1px solid ${CTX.c.border || '#e2e8f0'}"><button type="button" class="demo-btn" aria-label="Play audio" style="width:38px;height:38px;border-radius:50%;border:0;background:${CTX.primary};color:${CTX.c.onPrimary || '#fff'};display:flex;align-items:center;justify-content:center;font-size:14px;cursor:pointer;flex:none">▶</button><div style="flex:1;min-width:0">${p.title ? `<div style="font-size:13px;font-weight:600;margin-bottom:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(p.title)}</div>` : ''}<div style="height:6px;border-radius:99px;background:${CTX.c.border || '#e2e8f0'};overflow:hidden"><div style="width:${num(p.progress, 42)}%;height:100%;border-radius:99px;background:${trackFill}"></div></div></div><span class="muted" style="font-size:12px;font-weight:600;flex:none">${esc(p.duration || '12:34')}</span></div>`;
    },
    'sticky-bar': (p) => {
      const bg = CTX.colorCount >= 3 ? `linear-gradient(135deg,${CTX.primary},${CTX.c.secondary})` : CTX.primary;
      return `<div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:10px 18px;border-radius:${CTX.radius}px;background:${bg};color:${CTX.c.onPrimary || '#fff'}"><span style="font-size:14px;font-weight:600">${esc(p.text || p.title || 'Special announcement — limited time offer')}</span>${p.buttonText || p.label ? `<button type="button" class="btn demo-btn" style="padding:6px 14px;font-size:13px;background:${CTX.colorCount >= 2 ? CTX.c.accent : '#fff'};color:${CTX.colorCount >= 2 ? contrastTextFor(CTX.c.accent) : '#111'};border:0">${esc(p.buttonText || p.label)}</button>` : ''}</div>`;
    },
    'coupon-code': (p) => {
      const code = p.code || p.placeholder || 'SAVE20';
      return `<div style="display:inline-flex;align-items:center;gap:8px;padding:6px 10px;border-radius:${CTX.radius}px;border:1px dashed ${accentOrPrimary()};background:${CTX.c.surface || '#f8fafc'}"><span style="font:700 13px/1 ui-monospace,monospace;letter-spacing:.06em;color:${CTX.primary}">${esc(code)}</span><button type="button" class="btn demo-btn" style="padding:4px 10px;font-size:12px;background:${accentOrPrimary()};color:${contrastTextFor(accentOrPrimary())};border:0">${esc(p.buttonText || 'Apply')}</button></div>`;
    },
    'cart-link': (p) => {
      const count = p.count ?? 2;
      const badgeBg = CTX.colorCount >= 2 ? CTX.c.accent : CTX.primary;
      return `<a href="#" class="demo-link" style="display:inline-flex;align-items:center;gap:8px;font-weight:600;color:inherit;text-decoration:none"><span>🛒</span><span>${esc(p.label || 'Cart')}</span><span style="min-width:20px;height:20px;padding:0 6px;border-radius:99px;background:${badgeBg};color:${contrastTextFor(badgeBg)};font-size:11px;font-weight:700;display:inline-flex;align-items:center;justify-content:center">${esc(String(count))}</span></a>`;
    },
    'ff-calculation': (p) => {
      const val = p.value || p.defaultValue || '$2,450 / mo';
      return `<div style="padding:14px 16px;border-radius:${CTX.radius}px;background:${CTX.c.surface2 || CTX.c.surface || '#f1f5f9'};border-left:4px solid ${accentOrPrimary()};display:flex;align-items:baseline;justify-content:space-between;gap:12px"><span style="font-size:14px;font-weight:600">${esc(p.label || 'Estimated total')}</span><span style="font-size:24px;font-weight:800;color:${CTX.primary}">${esc(val)}</span></div>`;
    },
    'video-playlist': (p) => {
      const list = Array.isArray(p.items) && p.items.length ? p.items : [
        { title: '01 · Getting started overview', duration: '04:12' },
        { title: '02 · Core workflow walkthrough', duration: '08:45' },
        { title: '03 · Advanced tips & templates', duration: '06:30' },
      ];
      return `<div style="display:flex;flex-direction:column;gap:8px">${list.map((it, i) => `<div class="demo-btn" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;border-radius:${CTX.radius}px;background:${i === 0 ? (CTX.c.surface2 || CTX.c.surface || '#eef2ff') : (CTX.c.surface || '#f8fafc')};border:1px solid ${i === 0 ? accentOrPrimary() : (CTX.c.border || '#e2e8f0')};cursor:pointer"><div style="display:flex;align-items:center;gap:10px"><span style="width:26px;height:26px;border-radius:50%;background:${i === 0 ? CTX.primary : accentOrPrimary()};color:${contrastTextFor(i === 0 ? CTX.primary : accentOrPrimary())};display:flex;align-items:center;justify-content:center;font-size:11px">▶</span><span style="font-size:14px;font-weight:${i === 0 ? 700 : 500}">${esc(it.title || `Episode ${i + 1}`)}</span></div><span class="muted" style="font-size:12px">${esc(it.duration || '05:00')}</span></div>`).join('')}</div>`;
    },
    'content-switcher': (p) => {
      const a = p.leftLabel || p.labelA || 'Monthly', b = p.rightLabel || p.labelB || 'Annual';
      return `<div style="${flexAl(p.align || 'center')}"><div style="display:inline-flex;gap:4px;padding:4px;border-radius:99px;background:${CTX.c.surface2 || '#eef2ff'};border:1px solid ${CTX.c.border || '#e2e8f0'}"><button type="button" class="btn demo-btn" style="padding:6px 16px;font-size:13px;border:0;border-radius:99px;background:${CTX.primary};color:${CTX.c.onPrimary || '#fff'}">${esc(a)}</button><button type="button" class="btn demo-btn" style="padding:6px 16px;font-size:13px;border:0;border-radius:99px;background:transparent;color:inherit">${esc(b)}</button></div></div>`;
    },
    'archive-filter': (p) => {
      const cats = Array.isArray(p.categories) && p.categories.length ? p.categories : ['All', 'Guides', 'Product', 'Engineering'];
      return `<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center">${cats.map((c, i) => `<button type="button" class="btn demo-btn" style="padding:6px 14px;font-size:13px;border-radius:99px;border:1px solid ${i === 0 ? CTX.primary : (CTX.c.border || '#cbd5e1')};background:${i === 0 ? CTX.primary : 'transparent'};color:${i === 0 ? (CTX.c.onPrimary || '#fff') : 'inherit'}">${esc(c)}</button>`).join('')}</div>`;
    },
    'archive-grid': () => E['post-list'](),
    pagination: () => `<nav style="display:flex;justify-content:center;gap:6px;align-items:center">${['‹', '1', '2', '3', '›'].map((t, i) => `<button type="button" class="btn demo-btn" style="min-width:34px;height:34px;padding:0 10px;border-radius:8px;border:1px solid ${i === 1 ? CTX.primary : (CTX.c.border || '#cbd5e1')};background:${i === 1 ? CTX.primary : 'transparent'};color:${i === 1 ? (CTX.c.onPrimary || '#fff') : 'inherit'};font-size:13px">${t}</button>`).join('')}</nav>`,
    'author-box': (p) => `<div style="display:flex;align-items:center;gap:14px;padding:16px;border-radius:${CTX.radius}px;background:${CTX.c.surface || '#f8fafc'};border:1px solid ${CTX.c.border || '#e2e8f0'}"><img src="${esc(unsplashUrl(VERIFIED_IMAGES['portrait-w1'], 200))}" style="width:52px;height:52px;border-radius:50%;object-fit:cover;flex:none"><div><div style="font-weight:700;font-size:15px">${esc(p.name || 'Alex Rivera')}</div><div class="muted" style="font-size:13px">${esc(p.bio || 'Product & editorial lead sharing practical guides.')}</div></div></div>`,
    toc: (p) => {
      const items = Array.isArray(p.items) && p.items.length ? p.items : ['Overview', 'Key concepts', 'Implementation', 'Next steps'];
      return `<div style="padding:16px;border-radius:${CTX.radius}px;background:${CTX.c.surface || '#f8fafc'};border:1px solid ${CTX.c.border || '#e2e8f0'}"><div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:${accentOrPrimary()};margin-bottom:8px">${esc(p.title || 'On this page')}</div><ul class="ul" style="gap:6px;font-size:13px">${items.map((t, i) => `<li><a href="#" class="demo-link" style="color:${i === 0 ? CTX.primary : 'inherit'};text-decoration:none;font-weight:${i === 0 ? 600 : 400}">${esc(typeof t === 'string' ? t : t.label)}</a></li>`).join('')}</ul></div>`;
    },
    'bento-grid': () => `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px">${['Fast setup', 'Modular blocks', 'Live palettes'].map((t, i) => cardBox(`<div style="padding:18px"><div style="color:${[CTX.primary, CTX.c.accent || CTX.primary, CTX.c.secondary || CTX.primary][i]};margin-bottom:8px">${icon(['bolt', 'sparkle', 'shield'][i], 26)}</div><h4 class="h" style="font-size:16px">${t}</h4><p class="muted" style="margin:6px 0 0;font-size:13px">Consistent structure that adapts cleanly.</p></div>`)).join('')}</div>`,
    chart: () => `<div style="padding:18px;border-radius:${CTX.radius}px;background:${CTX.c.surface || '#f8fafc'};border:1px solid ${CTX.c.border || '#e2e8f0'}"><div style="display:flex;align-items:flex-end;gap:12px;height:120px;padding-top:12px">${[42, 68, 54, 86, 74, 96].map((h, i) => `<div style="flex:1;height:${h}%;border-radius:6px 6px 2px 2px;background:${[CTX.primary, CTX.c.accent || CTX.primary, CTX.c.secondary || CTX.primary][i % 3]}"></div>`).join('')}</div></div>`,
  };
  E['loop-grid'] = E.loop = E['post-list'];
  E.gallery = E['image-gallery'];
  for (const k of ['gradient-text', 'highlight-text', 'outline-text', 'split-text', 'animated-headline'])
    E[k] = (p, d) => heading(p.text || [p.before, (p.words || '').split('\n')[0], p.after].filter(Boolean).join(' '), p.tag || 'h2', d);
  E['image-accordion'] = E.slides = () => E['image-carousel']({ visible: 1, ratio: '21:9' });
  const FIELD_TYPES = ['ff-text', 'ff-email', 'ff-phone', 'ff-textarea', 'ff-select', 'ff-number', 'ff-date', 'ff-checkbox', 'ff-radio', 'ff-consent', 'ff-time', 'ff-datetime', 'ff-file'];
  for (const t of FIELD_TYPES) {
    E[t] = (p) => `<div style="margin-bottom:4px"><label style="display:block;font-size:14px;font-weight:600;margin-bottom:6px">${esc(p.label || t.slice(3))}</label>${t === 'ff-textarea' ? `<textarea class="field" rows="3" placeholder="${esc(p.placeholder || '')}"></textarea>` : `<input class="field" type="${t === 'ff-email' ? 'email' : t === 'ff-number' ? 'number' : 'text'}" placeholder="${esc(p.placeholder || '')}">`}</div>`;
  }

  function element(n) {
    const p = n.props || {}, d = n.design || {};
    if (n.elementType === 'anchor') return E.anchor(p);
    let inner;
    try { inner = E[n.elementType] ? E[n.elementType](p, d) : ph(n.elementType); }
    catch (e) { inner = ph(`${n.elementType} (render error)`); }
    const w = d.selfWidth === 'full' ? 'width:100%;' : d.selfWidth === 'custom' ? `width:${num(d.selfWidthPercent, 100)}%;` : '';
    const as = d.selfAlign ? `align-self:${{ start: 'flex-start', end: 'flex-end', center: 'center', stretch: 'stretch' }[d.selfAlign]};` : '';
    return `<div class="el" style="${w}${as}${css(d)}">${inner}${layers(d)}</div>`;
  }

  const SIDE = { start: 'flex-start', end: 'flex-end', center: 'center', stretch: 'stretch', between: 'space-between', around: 'space-around', evenly: 'space-evenly' };
  const gapOf = (l) => num(l?.gap?.desktop ?? (typeof l?.gap === 'number' ? l.gap : undefined), 16);

  function colWidth(c, k, g) {
    const wd = c.widthDesktop || { value: c.width || 12, unit: 'fraction' };
    const share = (f) => `calc((100% - ${(k - 1) * g}px) * ${f})`;
    switch (wd.unit) {
      case 'px': return `flex:0 1 ${wd.value}px`;
      case 'auto': return 'flex:0 1 auto';
      case 'fill': return 'flex:1 1 0';
      case 'percent': return `flex:0 1 ${share(wd.value / 100)}`;
      default: return `flex:0 1 ${share((wd.value || 12) / 12)}`;
    }
  }

  function column(c, extra = '', extraCls = '', extraAttr = '') {
    const l = c.layout || {}, d = c.design || {};
    const pad = l.padding ? `padding:${['top', 'right', 'bottom', 'left'].map((s) => num(l.padding[s]) + 'px').join(' ')};` : '';
    const jc = { top: 'flex-start', middle: 'center', bottom: 'flex-end', between: 'space-between' }[l.vAlign] || 'flex-start';
    const self = l.alignSelf ? `align-self:${SIDE[l.alignSelf]};` : '';
    const body = (c.blocks || []).map(node).join('');
    return `<div class="col ${extraCls}" ${extraAttr} style="${extra};${self}${pad}justify-content:${jc};gap:${num(l.gap, 16)}px;${css(d)}">${body}${layers(d)}</div>`;
  }

  function section(n, nested = false) {
    const d = n.design || {}, l = d.layout || {}, cols = n.columns || [];
    const g = gapOf(l), k = cols.length || 1, disp = l.display || 'columns';
    const dir = l.direction?.desktop || 'row';
    const boxed = l.contentWidth !== 'full' && !nested;
    let inner;
    if (disp === 'grid') {
      const gc = l.gridMinWidth ? `repeat(auto-fit,minmax(${l.gridMinWidth}px,1fr))` : `repeat(${num(l.gridColumns, 3)},minmax(0,1fr))`;
      inner = `<div style="display:grid;grid-template-columns:${gc};gap:${num(l.gridGap, 16)}px;align-items:${SIDE[l.gridAlign] || 'stretch'}">${cols.map((c) => column(c)).join('')}</div>`;
    } else if (disp === 'carousel') {
      const pv = num(l.carouselPerView, 1), cg = num(l.carouselGap, 16);
      inner = `<div class="live-carousel" data-per-view="${pv}" style="position:relative;overflow:hidden"><div class="carousel-track" style="display:flex;gap:${cg}px;transition:transform .3s ease">${cols.map((c) => column(c, `flex:0 0 calc((100% - ${(pv - 1) * cg}px) / ${pv})`)).join('')}</div>${l.carouselArrows === false ? '' : '<button type="button" class="arrow arrow-prev" aria-label="Previous" style="left:8px">‹</button><button type="button" class="arrow arrow-next" aria-label="Next" style="right:8px">›</button>'}</div>`;
    } else if (disp === 'tabs') {
      inner = `<div class="live-tabs"><div class="tabbar" style="justify-content:${SIDE[l.tabsAlign] || 'flex-start'}">${cols.map((c, i) => `<button type="button" class="tab-btn${i ? '' : ' on'}" data-tab="${i}" ${i === 0 && l.tabsColor && CTX.colorCount < 2 ? `style="border-color:${color(l.tabsColor)}"` : ''}>${esc(c.label || 'Tab ' + (i + 1))}</button>`).join('')}</div>${cols.map((c, i) => column(c, i ? 'display:none' : '', 'tab-panel', `data-panel="${i}"`)).join('')}</div>`;
    } else if (disp === 'accordion') {
      inner = `<div class="acc">${cols.map((c, i) => `<details class="accitem"${i === 0 ? ' open' : ''}><summary class="acch"><span>${esc(c.label || 'Panel ' + (i + 1))}</span><span class="acc-icon"></span></summary><div style="padding-bottom:16px">${column(c)}</div></details>`).join('')}</div>`;
    } else if (disp === 'modal') {
      const modalBody = `<div style="display:flex;flex-direction:${dir};flex-wrap:wrap;gap:${g}px;align-items:${SIDE[l.alignItems] || 'stretch'}">${cols.map((c) => column(c, dir.startsWith('column') ? 'flex:0 0 auto;width:100%' : colWidth(c, k, g))).join('')}</div>`;
      inner = `<div class="live-modal-wrap"><div style="display:flex;justify-content:center">${btn(l.modalLabel || 'Open Popup', 'primary', 'md', 'data-open-popup="1"')}</div><div class="live-popup-overlay" hidden><div class="live-popup-card" style="max-width:${num(l.modalWidth, 560)}px;background:${color(d.bgColor) || CTX.c.bg || '#fff'};color:${color(d.textColor) || CTX.c.text || '#111'};border-radius:${CTX.radius}px"><button type="button" class="live-popup-close" aria-label="Close">×</button>${modalBody}</div></div></div>`;
    } else if (disp === 'sticky-steps') {
      const isMedia = (b) => b.elementType === 'image' || b.elementType === 'video';
      const media = cols.flatMap((c) => (c.blocks || []).filter(isMedia))[0];
      const steps = cols.map((c) => column({ ...c, blocks: (c.blocks || []).filter((b) => !isMedia(b)) }, 'flex:0 0 auto')).join('');
      const side = `<div style="flex:1 1 0;min-width:0">${media ? node(media) : ''}</div>`;
      inner = `<div style="display:flex;gap:${num(l.stickyStepsGap, 48)}px;align-items:flex-start;flex-direction:${l.stickyStepsSide === 'left' ? 'row-reverse' : 'row'}"><div style="flex:1 1 0;display:flex;flex-direction:column;gap:${Math.max(g, 32)}px">${steps}</div>${side}</div>`;
    } else if (disp === 'stack' || disp === 'hscroll') {
      inner = disp === 'hscroll'
        ? `<div style="display:flex;gap:${g}px;overflow-x:auto">${cols.map((c) => column(c, 'flex:0 0 60%')).join('')}</div>`
        : `<div style="display:flex;flex-direction:column;gap:${g}px">${cols.map((c) => column(c)).join('')}</div>`;
    } else {
      const vert = dir.startsWith('column');
      const items = vert ? cols.map((c) => column(c, 'flex:0 0 auto;width:100%')) : cols.map((c) => column(c, colWidth(c, k, g)));
      inner = `<div style="display:flex;flex-direction:${dir};flex-wrap:${l.wrap === false ? 'nowrap' : 'wrap'};gap:${g}px;justify-content:${SIDE[l.justify] || 'flex-start'};align-items:${SIDE[l.alignItems] || 'stretch'}">${items.join('')}</div>`;
    }
    const bw = boxed ? `max-width:${num(l.boxedWidth, 1200)}px;margin:0 auto;` : '';
    const primaryGrad = !nested && CTX.colorCount >= 3 && d.bgType === 'color' && normalizeHex(color(d.bgColor)) === normalizeHex(CTX.primary) && contrastTextFor(CTX.c.secondary) === (CTX.c.onPrimary || '#ffffff')
      ? `;background:linear-gradient(135deg,${CTX.primary},${CTX.c.secondary})`
      : '';
    return `<section class="blk" style="${css(d)}${primaryGrad}${nested ? '' : ';width:100%'}"><div style="position:relative;${bw}">${inner}</div>${layers(d)}</section>`;
  }

  function formStub(n) {
    const submitLabel = n.submitLabel || CTX.preset?.formCta || 'Submit';
    return `<form class="el demo-form" style="display:flex;flex-direction:column;gap:12px;${css(n.design)}">${n.heading ? heading(n.heading, 'h3') : ''}${n.intro ? `<p class="muted" style="margin:0">${esc(n.intro)}</p>` : ''}<div style="display:flex;gap:12px;flex-wrap:wrap"><div style="flex:1;min-width:160px"><label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px">Name</label><input class="field" type="text" placeholder="Your name"></div><div style="flex:1;min-width:160px"><label style="display:block;font-size:13px;font-weight:600;margin-bottom:4px">Email</label><input class="field" type="email" placeholder="you@example.com"></div></div><div><button type="submit" class="btn" style="padding:11px 22px;background:${CTX.primary};color:${CTX.c.onPrimary || '#fff'};border:2px solid ${CTX.primary}">${esc(submitLabel)}</button></div></form>`;
  }

  function node(n) {
    if (!n) return '';
    if (n.blockType === 'section') return section(n, true);
    if (n.blockType === 'element') return element(n);
    if (n.blockType === 'form') return formStub(n);
    return ph(n.blockType || 'block');
  }

  global.renderLiveTemplate = function (item, stylesList) {
    const rawSt = item.meta?._overridePalette || (stylesList || []).find((s) => s.id === item.meta?.style) || PALETTE_PRESETS[item.meta?.style] || (stylesList && stylesList[0]) || PALETTE_PRESETS['shine-light'];
    const st = rawSt && rawSt.colors ? rawSt : {
      id: rawSt?.id || 'custom',
      theme: rawSt?.theme || 'light',
      colors: { ...PALETTE_PRESETS['shine-light'].colors, ...(rawSt || {}) },
      fonts: rawSt?.fonts || { heading: 'inter', body: 'inter' },
      radius: rawSt?.radius ?? 12,
    };
    const brand = item.meta?.brand || item.brand || 'Brand';
    const preset = item.meta?.previewIndustry ? INDUSTRY_PRESETS[item.meta.previewIndustry] : null;
    const colorCount = st.colorCount || 0;
    CTX = { c: st.colors, primary: st.colors.primary, radius: st.radius ?? 12, brand, preset, colorCount, postImgIdx: 0, postTitleIdx: 0, postExcerptIdx: 0, counterIdx: 0, cardIdx: 0, iconBoxIdx: 0, pbIdx: 0 };
    const isMultiPage = Array.isArray(item.pages) && item.pages.length > 1;
    const body = isMultiPage
      ? `<div class="site-page-bar"><strong>Pages:</strong> ${item.pages.map((pg, i) => `<button type="button" class="site-page-btn${i === 0 ? ' on' : ''}" data-site-page="${i}">${esc(pg.title || ('Page ' + (i + 1)))}${pg.pageType ? `<span class="site-page-type">${esc(pg.pageType)}</span>` : ''}</button>`).join('')}</div>` +
        item.pages.map((pg, i) => `<div class="site-page-view" data-site-page-view="${i}"${i ? ' hidden' : ''}>${(pg.tree || []).map((s) => section(s)).join('')}</div>`).join('')
      : (item.tree || []).map((s) => section(s)).join('');
    const kind = item.kind || item.meta?.kind || '';
    const centerV = !isMultiPage && kind !== 'page' && kind !== 'site-template';
    const bodyFont = fontStack(st.fonts?.body) || fontStack('inter');
    const fieldBg = st.theme === 'dark' ? (st.colors.surface || '#111827') : '#fff';
    const fieldCol = st.theme === 'dark' ? (st.colors.text || '#f8fafc') : '#0f172a';
    return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="${fontsUrl}"><link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/asticore/shine@main/dist/shine.min.css"><script src="https://cdn.jsdelivr.net/gh/asticore/spark@main/dist/spark.auto.min.js" defer></script><style>
*{box-sizing:border-box}html,body{margin:0}body{width:100%;font-family:${bodyFont};background:${st.colors.bg};color:${st.colors.text};line-height:1.55;font-size:16px}
body.center-v{min-height:100vh;display:flex;flex-direction:column;justify-content:center;justify-content:safe center}
.blk{position:relative;overflow:hidden}.blk>div:first-child,.col>*{position:relative;z-index:1}
.layer{position:absolute;inset:0;pointer-events:none;z-index:0}.div{position:absolute;left:0;width:100%;z-index:0;display:block}
.particles i{position:absolute;border-radius:50%;background:currentColor;opacity:.55}
.fx-aurora{animation:fxAurora 12s ease-in-out infinite alternate;transform-origin:center}
@keyframes fxAurora{0%{transform:scale(1) translate3d(-2%,-2%,0) rotate(0deg)}100%{transform:scale(1.16) translate3d(3%,2%,0) rotate(4deg)}}
.fx-particles i{animation:fxFloat 7s ease-in-out infinite alternate}
@keyframes fxFloat{0%{transform:translate3d(0,0,0) scale(.9);opacity:.35}100%{transform:translate3d(var(--dx,14px),var(--dy,-24px),0) scale(1.25);opacity:.85}}
.fx-wave{animation:fxWave 10s linear infinite}
@keyframes fxWave{0%{margin-left:0}100%{margin-left:-100%}}
.fx-marquee-track{display:inline-flex;align-items:center;animation:fxMarquee 22s linear infinite}
.fx-marquee:hover .fx-marquee-track{animation-play-state:paused}
@keyframes fxMarquee{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
.el:hover .card{transition:transform .2s ease,box-shadow .2s ease}
@media (prefers-reduced-motion:reduce){.fx-aurora,.fx-particles i,.fx-wave,.fx-marquee-track{animation:none}}
.col{display:flex;flex-direction:column;min-width:0}.el{position:relative}
.h{margin:0;font-family:inherit;color:inherit;line-height:inherit;letter-spacing:inherit;text-transform:inherit}
.el .h{line-height:1.2}.el [style*="font-size:inherit"]{line-height:inherit}
.rt p{margin:0 0 .8em}.rt p:last-child{margin:0}.rt ul,.rt ol{padding-left:1.4em}
.btn{display:inline-block;border-radius:${st.radius ?? 12}px;font-weight:600;white-space:nowrap;cursor:pointer;transition:transform .15s ease,opacity .15s ease}
.btn:hover{transform:translateY(-1px);opacity:.92}.btn:active{transform:translateY(0)}
.muted{color:${st.colors.muted}}.ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column}.ul li{display:flex;gap:10px;align-items:flex-start}
.big{font-size:40px;font-weight:800;line-height:1.1}.lbl{font-size:15px;line-height:1.4;font-weight:400;letter-spacing:0;text-transform:none;margin-top:6px}.logo{font-weight:800;font-size:22px;display:flex;gap:8px;align-items:center}
.ph{border:2px dashed #94a3b8;color:#64748b;padding:18px;text-align:center;font:600 13px monospace;border-radius:8px;background:rgba(148,163,184,.1)}
.imgph{background:linear-gradient(135deg,#e2e8f0,#cbd5e1);width:100%}
.field{width:100%;border:1px solid ${st.colors.border};background:${fieldBg};color:${fieldCol};border-radius:8px;padding:10px 12px;font-size:14px;font-family:inherit}
.card{overflow:hidden}.tbl{border-collapse:collapse;width:100%}.tbl td,.tbl th{border-bottom:1px solid ${st.colors.border};padding:8px 10px;text-align:left}${colorCount >= 3 ? `.tbl th{border-bottom:2px solid ${st.colors.secondary};color:${st.colors.primary}}` : colorCount >= 2 ? `.tbl th{border-bottom:2px solid ${st.colors.accent}}` : ''}
.acc,.accitem{width:100%}.accitem{border-bottom:1px solid ${st.colors.border}}
.acch{display:flex;justify-content:space-between;align-items:center;padding:14px 0;font-weight:600;cursor:pointer;list-style:none}
.acch::-webkit-details-marker{display:none}.acc-icon::before{content:'+';font-size:18px}.accitem[open] .acc-icon::before{content:'−'}
.tabbar{display:flex;gap:6px;border-bottom:1px solid ${st.colors.border};margin-bottom:18px;flex-wrap:wrap}
.tab-btn{background:none;border:0;border-bottom:3px solid transparent;padding:10px 16px;font-weight:600;opacity:.6;cursor:pointer;color:inherit;font:inherit}
.tab-btn.on{opacity:1;border-color:${colorCount >= 2 ? st.colors.accent : st.colors.primary}}
.arrow{position:absolute;top:50%;transform:translateY(-50%);width:36px;height:36px;border:0;border-radius:50%;background:rgba(255,255,255,.92);color:#111;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,.2);z-index:2;cursor:pointer;font-size:20px}
.live-popup-overlay{position:fixed;inset:0;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;padding:20px;z-index:50}
.live-popup-overlay[hidden]{display:none}
.live-popup-card{position:relative;width:100%;padding:28px;box-shadow:0 24px 60px rgba(0,0,0,.35);max-height:90vh;overflow-y:auto}
.live-popup-close{position:absolute;top:10px;right:12px;background:none;border:0;font-size:24px;line-height:1;cursor:pointer;color:inherit;opacity:.7}
.demo-toast{position:fixed;bottom:14px;right:14px;background:#0f172a;color:#fff;padding:8px 14px;border-radius:8px;font-size:13px;z-index:99;box-shadow:0 6px 20px rgba(0,0,0,.25);opacity:0;transition:opacity .2s}
.demo-toast.show{opacity:1}
.site-page-bar{position:sticky;top:0;z-index:40;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 16px;background:${st.colors.surface};color:${st.colors.text};border-bottom:1px solid ${st.colors.border};font-size:13px}
.site-page-btn{background:transparent;border:1px solid ${st.colors.border};color:${st.colors.text};border-radius:999px;padding:4px 12px;font-size:13px;font-weight:600;cursor:pointer;font-family:inherit;transition:background .15s ease,color .15s ease,border-color .15s ease}
.site-page-btn:hover{border-color:${st.colors.primary}}
.site-page-btn.on{background:${st.colors.primary};color:${st.colors.onPrimary || '#fff'};border-color:${st.colors.primary}}
.site-page-view[hidden]{display:none}
.live-dd{position:relative;display:inline-flex;align-items:center}
.live-dd-btn{background:none;border:0;color:inherit;font:inherit;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px;padding:4px 2px}
.live-dd-btn:hover{color:${st.colors.primary}}
.live-dd-caret{font-size:11px;transition:transform .15s ease}
.live-dd-btn[aria-expanded="true"] .live-dd-caret{transform:rotate(180deg)}
.live-dd-panel{position:absolute;top:calc(100% + 8px);left:0;min-width:190px;background:${st.colors.surface || '#fff'};color:${st.colors.text};border:1px solid ${st.colors.border};border-radius:${Math.max(8, st.radius ?? 10)}px;box-shadow:0 12px 28px rgba(15,23,42,.16);padding:6px;z-index:60;display:flex;flex-direction:column;gap:2px}
.live-dd-panel[hidden]{display:none}
.live-dd-link{padding:8px 12px;border-radius:6px;color:inherit;text-decoration:none;font-size:14px;font-weight:500}
.live-dd-link:hover{background:${st.colors.surface2 || 'rgba(79,70,229,.08)'};color:${st.colors.primary}}
.live-menu-trigger{display:inline-flex;align-items:center;justify-content:center;flex:none;background:transparent;border:1.5px solid ${st.colors.border};color:inherit;border-radius:8px;padding:7px 9px;min-width:38px;min-height:38px;font:inherit;cursor:pointer;line-height:1}
.live-menu-trigger:hover{border-color:${st.colors.primary};color:${st.colors.primary}}
.live-drawer-backdrop{position:fixed;inset:0;background:rgba(15,23,42,.52);z-index:80;display:flex}
.live-drawer-backdrop[hidden]{display:none}
.live-drawer{background:${st.colors.bg};color:${st.colors.text};display:flex;flex-direction:column;box-shadow:0 20px 50px rgba(0,0,0,.32);overflow-y:auto;animation:drawerIn .2s ease}
.live-drawer.pos-left{margin-right:auto;height:100%}
.live-drawer.pos-right{margin-left:auto;height:100%}
.live-drawer.pos-top{width:100%;align-self:flex-start;border-bottom:1px solid ${st.colors.border}}
.live-drawer.pos-left.size-partial,.live-drawer.pos-right.size-partial{width:320px;max-width:85vw}
.live-drawer.pos-left.size-full,.live-drawer.pos-right.size-full{width:100%}
.live-drawer.pos-top.size-partial{max-height:60vh}
.live-drawer.pos-top.size-full{height:100%}
@keyframes drawerIn{from{opacity:.5;transform:scale(.98)}to{opacity:1;transform:none}}
.live-drawer-head{display:flex;align-items:center;justify-content:space-between;padding:16px 20px;border-bottom:1px solid ${st.colors.border};font-size:18px}
.live-drawer-close{background:none;border:1px solid ${st.colors.border};border-radius:8px;width:36px;height:36px;font-size:22px;line-height:1;cursor:pointer;color:inherit;display:flex;align-items:center;justify-content:center}
.live-drawer-close:hover{border-color:${st.colors.primary};color:${st.colors.primary}}
.live-drawer-body{padding:16px 20px;display:flex;flex-direction:column;gap:4px;flex:1}
.live-drawer-foot{padding:16px 20px;border-top:1px solid ${st.colors.border}}
.live-m-link{padding:12px 4px;border-bottom:1px solid ${st.colors.border};color:inherit;text-decoration:none;font-size:16px;font-weight:600}
.live-m-acc{border-bottom:1px solid ${st.colors.border}}
.live-m-acc-h{display:flex;justify-content:space-between;align-items:center;padding:12px 4px;font-size:16px;font-weight:600;cursor:pointer;list-style:none}
.live-m-acc-h::-webkit-details-marker{display:none}
.live-m-acc[open] .acc-icon::before{content:'−'}
.live-m-acc-body{display:flex;flex-direction:column;padding:0 0 10px 14px;gap:4px}
.live-m-sub{padding:6px 4px;color:${st.colors.muted};text-decoration:none;font-size:14px;font-weight:500}
.live-m-sub:hover{color:${st.colors.primary}}
.blk:has(.live-dd){overflow:visible!important}
.el:has(.live-dd){overflow:visible!important}
.site-page-type{font-size:10px;opacity:.7;margin-left:5px;font-weight:500}
.live-mobile-only{display:none}
@media (max-width:768px){
  body{overflow-x:hidden}
  .live-nav-desktop{display:none!important}
  .live-mobile-only{display:inline-flex!important;align-items:center;justify-content:center}
  .blk>div>div[style*="display:flex"]:not(:has(.live-menu-wrap)){flex-direction:column!important;align-items:stretch!important}
  .blk:has(.live-menu-wrap)>div>div[style*="display:flex"]{flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;justify-content:space-between!important;gap:12px!important}
  .blk:has(.live-menu-wrap) .col{flex:0 1 auto!important;width:auto!important;max-width:none!important;min-width:0!important}
  .blk:has(.live-menu-wrap) .col:has(.live-menu-wrap){flex:0 0 auto!important}
  .blk:has(.live-menu-wrap) .col:has(.search-box),.blk:has(.live-menu-wrap) .col:has(input[type="search"]),.blk:has(.live-menu-wrap) .col:has(.btn-primary){display:none!important}
  .blk:has(.live-menu-wrap) .logo{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .col:not(.blk:has(.live-menu-wrap) .col){flex:1 1 100%!important;width:100%!important;max-width:100%!important}
  [style*="grid-template-columns:repeat(3"],[style*="grid-template-columns:repeat(4"],[style*="grid-template-columns: repeat(3"],[style*="grid-template-columns: repeat(4"]{grid-template-columns:1fr!important}
  h1,.h[style*="font-size:4"],.h[style*="font-size:5"],.h[style*="font-size:6"]{font-size:clamp(26px,7vw,36px)!important}
  .tbl{display:block;overflow-x:auto}
}
</style></head><body${centerV ? ' class="center-v"' : ''}>${body}<div id="demo-toast" class="demo-toast"></div><script>
const toast = (msg) => {
  const el = document.getElementById('demo-toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window.__tt);
  window.__tt = setTimeout(() => el.classList.remove('show'), 1800);
};
const switchSitePage = (idx) => {
  const idxStr = String(idx);
  const views = document.querySelectorAll('.site-page-view');
  if (!views.length) return false;
  let found = false;
  views.forEach((v) => {
    const match = v.dataset.sitePageView === idxStr;
    v.hidden = !match;
    if (match) found = true;
  });
  if (!found) return false;
  document.querySelectorAll('.site-page-btn').forEach((b) => {
    b.classList.toggle('on', b.dataset.sitePage === idxStr);
  });
  window.scrollTo(0, 0);
  return true;
};
document.addEventListener('click', (e) => {
  const sitePageBtn = e.target.closest('.site-page-btn');
  if (sitePageBtn) {
    switchSitePage(sitePageBtn.dataset.sitePage);
    return;
  }
  const tab = e.target.closest('.tab-btn');
  if (tab) {
    const wrap = tab.closest('.live-tabs');
    const idx = tab.dataset.tab;
    wrap.querySelectorAll('.tab-btn').forEach((b) => b.classList.toggle('on', b === tab));
    wrap.querySelectorAll('.tab-panel').forEach((p) => { p.style.display = p.dataset.panel === idx ? '' : 'none'; });
    return;
  }
  const prev = e.target.closest('.arrow-prev, .arrow-next');
  if (prev) {
    const car = prev.closest('.live-carousel');
    const track = car.querySelector('.carousel-track');
    const total = track.children.length;
    const pv = Number(car.dataset.perView || 1);
    const maxIdx = Math.max(0, total - pv);
    let idx = Number(car.dataset.idx || 0) + (prev.classList.contains('arrow-next') ? 1 : -1);
    if (idx < 0) idx = maxIdx;
    if (idx > maxIdx) idx = 0;
    car.dataset.idx = idx;
    track.style.transform = 'translateX(-' + (idx * (100 / pv)) + '%)';
    return;
  }
  const openPop = e.target.closest('[data-open-popup]');
  if (openPop) {
    openPop.closest('.live-modal-wrap').querySelector('.live-popup-overlay').hidden = false;
    return;
  }
  const ddBtn = e.target.closest('.live-dd-btn');
  if (ddBtn) {
    const dd = ddBtn.closest('.live-dd');
    const panel = dd.querySelector('.live-dd-panel');
    const willOpen = panel.hidden;
    document.querySelectorAll('.live-dd-panel').forEach((p) => { p.hidden = true; });
    document.querySelectorAll('.live-dd-btn').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    panel.hidden = !willOpen;
    ddBtn.setAttribute('aria-expanded', String(willOpen));
    return;
  }
  if (!e.target.closest('.live-dd')) {
    document.querySelectorAll('.live-dd-panel').forEach((p) => { p.hidden = true; });
    document.querySelectorAll('.live-dd-btn').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  }
  const openMenu = e.target.closest('[data-open-menu]');
  if (openMenu) {
    const wrap = openMenu.closest('.live-menu-wrap');
    let bd = wrap._drawerEl || wrap.querySelector('.live-drawer-backdrop');
    if (bd) {
      wrap._drawerEl = bd;
      if (bd.parentElement !== document.body) document.body.appendChild(bd);
      bd.hidden = false;
    }
    return;
  }
  const closeMenu = e.target.closest('[data-close-menu]');
  if (closeMenu || e.target.classList.contains('live-drawer-backdrop')) {
    const bd = closeMenu ? closeMenu.closest('.live-drawer-backdrop') : e.target;
    if (bd) bd.hidden = true;
    return;
  }
  const closePop = e.target.closest('.live-popup-close');
  if (closePop || e.target.classList.contains('live-popup-overlay')) {
    (closePop ? closePop.closest('.live-popup-overlay') : e.target).hidden = true;
    return;
  }
  const btn = e.target.closest('.demo-btn');
  if (btn) { toast('Clicked: ' + (btn.textContent.trim() || btn.getAttribute('aria-label') || 'Action')); return; }
  const link = e.target.closest('.demo-link');
  if (link) {
    e.preventDefault();
    if (link.closest('nav')) {
      const label = link.textContent.trim().toLowerCase();
      const matchBtn = Array.from(document.querySelectorAll('.site-page-btn')).find(
        (b) => b.textContent.trim().toLowerCase() === label
      );
      if (matchBtn && switchSitePage(matchBtn.dataset.sitePage)) {
        return;
      }
    }
    toast('Link: ' + (link.textContent.trim() || 'Navigate'));
  }
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  toast('Form submitted (interactive preview)');
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.live-drawer-backdrop').forEach((bd) => { bd.hidden = true; });
    document.querySelectorAll('.live-dd-panel').forEach((p) => { p.hidden = true; });
    document.querySelectorAll('.live-dd-btn').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  }
});
setInterval(() => {
  document.querySelectorAll('.live-countdown').forEach((cd) => {
    let s = Math.max(0, Number(cd.dataset.secs || 0) - 1);
    cd.dataset.secs = String(s);
    const d = Math.floor(s / 86400); s %= 86400;
    const h = Math.floor(s / 3600); s %= 3600;
    const m = Math.floor(s / 60); s %= 60;
    const vals = [d, h, m, s];
    cd.querySelectorAll('.cd-val').forEach((el) => {
      const i = Number(el.dataset.unit);
      if (vals[i] !== undefined) el.textContent = String(vals[i]).padStart(2, '0');
    });
  });
}, 1000);
</script></body></html>`;
  };

  global.INDUSTRY_PRESETS = INDUSTRY_PRESETS;
  global.PALETTE_PRESETS = PALETTE_PRESETS;
  global.COLOR_SWATCH_HEX = COLOR_SWATCH_HEX;
  global.VERIFIED_IMAGES = VERIFIED_IMAGES;
  global.buildOrderedPalette = buildOrderedPalette;
  global.adaptTemplateForIndustry = adaptTemplateForIndustry;
  global.adaptCardTitleForIndustry = adaptCardTitleForIndustry;
  global.applyPaletteOverride = applyPaletteOverride;
})(window);
