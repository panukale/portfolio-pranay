/**
 * All portfolio content lives here. Edit this file to change text, links,
 * projects and the flow diagrams — components only render what's below.
 */

export const PROFILE = {
  name: 'Pranay Kale',
  role: 'Java Backend Engineer',
  company: 'Route Mobile (Proximus Global)',
  location: 'Mumbai, India',
  email: 'pranaykale06@gmail.com',
  linkedin: 'https://www.linkedin.com/in/pranay-kale-1a89a6293',
  github: 'https://github.com/',
  resume: 'resume/PranayKale-Resume.pdf',
  resumeShort: 'resume/Pranay_Kale_M.pdf',
  dailyRequests: 5_500_000,
};

export interface Capability {
  title: string;
  detail: string;
  proof: string;
  tools: string[];
}

export const CAPABILITIES: Capability[] = [
  {
    title: 'High-throughput REST APIs',
    detail:
      'Spring Boot services that validate, price and route requests in milliseconds, with pooled connections and tuned thread pools.',
    proof: 'RcsJioSubmitter handles 5–6 million requests a day in production.',
    tools: ['Java', 'Spring Boot', 'REST', 'Tomcat'],
  },
  {
    title: 'Telecom message routing',
    detail:
      'Operator-aware routing for SMS and RCS: building operator URLs, handing off to delivery boxes and reconciling delivery reports.',
    proof: 'BulkSMS API delivers to Jio, Vi, Airtel and BSNL.',
    tools: ['SMPP', 'Kannel', 'DLR', 'RCS'],
  },
  {
    title: 'Retry and fallback engines',
    detail:
      'Partition-based polling, scheduled retries and automatic fallback routes so a failing dependency never drops a message.',
    proof: 'HLR poller moves records through retry partitions until a terminal state.',
    tools: ['Multithreading', 'Scheduling', 'MySQL partitions'],
  },
  {
    title: 'Caching and data design',
    detail:
      'Redis as the fast path, MySQL or Oracle as the record of truth, and config preloaded at startup to keep hot paths off the database.',
    proof: 'Startup preload removed per-request config queries in BulkSMS API.',
    tools: ['Redis', 'MySQL', 'Oracle', 'PostgreSQL'],
  },
  {
    title: 'Secure message exchange',
    detail:
      'Public/private key signing and encryption with PEM and CER keys, so partners can verify every payload they receive.',
    proof: 'Used for government and banking clients including LIC and ICICI.',
    tools: ['RSA', 'PEM', 'CER'],
  },
  {
    title: 'Production operations',
    detail:
      'Deploying behind HAProxy, reading Log4j2 trails during incidents, and automating chores with shell scripts and cron.',
    proof: 'Root-cause analysis on live telecom traffic, and a backup/DR tool that rebuilds an app server in one command.',
    tools: ['HAProxy', 'Linux', 'Shell', 'Jenkins'],
  },
];

/* ---------------- Flow diagrams ---------------- */

export type NodeKind = 'client' | 'service' | 'store' | 'external' | 'worker' | 'terminal';

export interface FlowNode {
  id: string;
  label: string;
  sub: string;
  x: number;
  y: number;
  kind: NodeKind;
  explain: string;
}

export interface FlowEdge {
  from: string;
  to: string;
  kind?: 'main' | 'alt' | 'return';
  label?: string;
}

export interface FlowScenario {
  name: string;
  path: string[];
  outcome: string;
  tone: 'ok' | 'warn' | 'fail';
}

export interface Flow {
  id: string;
  title: string;
  summary: string;
  stack: string[];
  metric: { value: string; label: string };
  nodes: FlowNode[];
  edges: FlowEdge[];
  scenarios: FlowScenario[];
}

export const FLOWS: Flow[] = [
  {
    id: 'bulksms',
    title: 'BulkSMS API',
    summary:
      'An enterprise customer posts a batch of SMS. The API checks it, charges credit, asks the router which operator to use and hands it to the delivery box.',
    stack: ['Java', 'Spring Boot', 'MySQL', 'Redis', 'Tomcat'],
    metric: { value: '4', label: 'operators reached' },
    nodes: [
      { id: 'client', label: 'Enterprise app', sub: 'POST /sms/send', x: 80, y: 200, kind: 'client',
        explain: 'A bank or insurer submits messages over HTTPS with an API key and a list of numbers.' },
      { id: 'api', label: 'BulkSMS API', sub: 'Spring Boot, Tomcat', x: 265, y: 200, kind: 'service',
        explain: 'Config and reference data were preloaded from MySQL at startup, so validation never waits on a query.' },
      { id: 'credit', label: 'Credit check', sub: 'Redis balance', x: 450, y: 90, kind: 'store',
        explain: 'Credit is deducted in real time against a Redis balance; MySQL keeps the ledger.' },
      { id: 'router', label: 'SmsRouter', sub: 'operator URL', x: 635, y: 200, kind: 'service',
        explain: 'Routing rules pick the operator for each number and build an operator-specific delivery URL.' },
      { id: 'box', label: 'Box app', sub: 'SMPP / Kannel', x: 820, y: 200, kind: 'worker',
        explain: 'The Box application owns the SMPP binds and pushes submit_sm to the operator.' },
      { id: 'operator', label: 'Operator', sub: 'Jio Vi Airtel BSNL', x: 995, y: 200, kind: 'external',
        explain: 'The operator accepts the message and later sends a delivery report (DLR).' },
      { id: 'dlr', label: 'DLR update', sub: 'status to MySQL', x: 995, y: 330, kind: 'store',
        explain: 'Delivery reports are matched to the original message id and the status is written back.' },
      { id: 'reject', label: 'Rejected', sub: 'insufficient credit', x: 450, y: 320, kind: 'terminal',
        explain: 'If the balance is short, the request is refused immediately with a clear error. Nothing is sent.' },
    ],
    edges: [
      { from: 'client', to: 'api' },
      { from: 'api', to: 'credit' },
      { from: 'credit', to: 'router' },
      { from: 'router', to: 'box' },
      { from: 'box', to: 'operator' },
      { from: 'operator', to: 'dlr', kind: 'return', label: 'DLR' },
      { from: 'api', to: 'reject', kind: 'alt' },
    ],
    scenarios: [
      { name: 'Delivered', path: ['client', 'api', 'credit', 'router', 'box', 'operator', 'dlr'],
        outcome: 'Message delivered and the DLR is stored against the request.', tone: 'ok' },
      { name: 'Low credit', path: ['client', 'api', 'reject'],
        outcome: 'Request refused before any operator is contacted. No credit lost.', tone: 'fail' },
    ],
  },
  {
    id: 'rcs',
    title: 'RcsJioSubmitter',
    summary:
      'Rich (RCS) messages for Jio at 5–6 million requests a day. HAProxy spreads load, Redis absorbs the burst, and a fallback route takes over when RCS fails.',
    stack: ['Java', 'Spring Boot', 'Redis', 'MySQL', 'HAProxy'],
    metric: { value: '5–6M', label: 'requests a day' },
    nodes: [
      { id: 'clients', label: 'Clients', sub: 'RCS submit', x: 80, y: 200, kind: 'client',
        explain: 'Brands submit rich messages: cards, buttons and media for Jio subscribers.' },
      { id: 'haproxy', label: 'HAProxy', sub: 'load balancer', x: 255, y: 200, kind: 'service',
        explain: 'Spreads traffic across Tomcat nodes and removes unhealthy ones automatically.' },
      { id: 'tomcat', label: 'Submitter nodes', sub: 'Tomcat x N', x: 430, y: 200, kind: 'service',
        explain: 'Stateless nodes validate requests and write them to Redis, keeping response times flat under bursts.' },
      { id: 'redis', label: 'Redis', sub: 'fast store, cache', x: 605, y: 90, kind: 'store',
        explain: 'Primary fast-access store. Workers read from here instead of hitting MySQL on the hot path.' },
      { id: 'workers', label: 'Worker pool', sub: 'pooled HTTP threads', x: 780, y: 200, kind: 'worker',
        explain: 'A tuned thread pool with connection pooling drains Redis and calls the Jio RCS API in parallel.' },
      { id: 'jio', label: 'Jio RCS', sub: 'operator API', x: 990, y: 110, kind: 'external',
        explain: 'Jio’s RCS endpoint. Errors and timeouts are retried before fallback is considered.' },
      { id: 'fallback', label: 'Fallback route', sub: 'SMS / alternate', x: 990, y: 300, kind: 'worker',
        explain: 'When RCS keeps failing, the message is rerouted automatically so the user still gets it.' },
      { id: 'mysql', label: 'MySQL', sub: 'persistent record', x: 605, y: 320, kind: 'store',
        explain: 'Every request and final status is persisted for reporting and reconciliation.' },
    ],
    edges: [
      { from: 'clients', to: 'haproxy' },
      { from: 'haproxy', to: 'tomcat' },
      { from: 'tomcat', to: 'redis' },
      { from: 'redis', to: 'workers' },
      { from: 'workers', to: 'jio' },
      { from: 'workers', to: 'fallback', kind: 'alt', label: 'on failure' },
      { from: 'tomcat', to: 'mysql', kind: 'return' },
    ],
    scenarios: [
      { name: 'RCS delivered', path: ['clients', 'haproxy', 'tomcat', 'redis', 'workers', 'jio'],
        outcome: 'Delivered as a rich message on the first attempt.', tone: 'ok' },
      { name: 'RCS down', path: ['clients', 'haproxy', 'tomcat', 'redis', 'workers', 'fallback'],
        outcome: 'Jio RCS failed after retries, so the fallback route delivered it.', tone: 'warn' },
    ],
  },
  {
    id: 'hlr',
    title: 'HLR poller retry engine',
    summary:
      'Numbers waiting for an HLR lookup sit in MySQL partitions. Workers poll a partition, call the HLR plugin, and either finish the record or push it to the next retry partition.',
    stack: ['Java', 'HttpClient', 'MySQL', 'Threads'],
    metric: { value: 'p0→pM', label: 'retry ladder' },
    nodes: [
      { id: 'p0', label: 'p0', sub: 'fresh records', x: 100, y: 110, kind: 'store',
        explain: 'New lookups land in partition p0 and are picked up on the next poll.' },
      { id: 'worker', label: 'Poll worker', sub: 'pollPartition()', x: 340, y: 200, kind: 'worker',
        explain: 'Each worker thread owns a partition, reads a batch and processes it without locking other workers.' },
      { id: 'plugin', label: 'HLR plugin', sub: 'HTTP call', x: 600, y: 200, kind: 'external',
        explain: 'Calls the HLR provider to check whether the number is live and which network it is on.' },
      { id: 'next', label: 'p1, p2…', sub: 'moveToNextRetry()', x: 340, y: 330, kind: 'store',
        explain: 'On a failure the record moves to the next partition with a longer delay, set in config.' },
      { id: 'done', label: 'pD', sub: 'resolved, archived', x: 880, y: 110, kind: 'terminal',
        explain: 'Successful results are written back and the record is archived out of the hot tables.' },
      { id: 'max', label: 'pM', sub: 'retries exhausted', x: 880, y: 300, kind: 'terminal',
        explain: 'After the last configured retry the record is parked as terminal so it never loops forever.' },
    ],
    edges: [
      { from: 'p0', to: 'worker' },
      { from: 'worker', to: 'plugin' },
      { from: 'plugin', to: 'done', label: 'success' },
      { from: 'plugin', to: 'next', kind: 'alt', label: 'fail' },
      { from: 'next', to: 'worker', kind: 'return', label: 'after delay' },
      { from: 'plugin', to: 'max', kind: 'alt', label: 'last try' },
    ],
    scenarios: [
      { name: 'First try', path: ['p0', 'worker', 'plugin', 'done'],
        outcome: 'Resolved on the first poll and archived.', tone: 'ok' },
      { name: 'Retry then OK', path: ['p0', 'worker', 'plugin', 'next', 'worker', 'plugin', 'done'],
        outcome: 'Failed once, waited in p1, succeeded on retry.', tone: 'warn' },
      { name: 'Gives up', path: ['p0', 'worker', 'plugin', 'next', 'worker', 'plugin', 'max'],
        outcome: 'Every retry failed, so the record stops in pM instead of looping.', tone: 'fail' },
    ],
  },
  {
    id: 'secure',
    title: 'Signed message exchange',
    summary:
      'For government and banking partners, every payload is signed with our private key and verified on their side with our public certificate.',
    stack: ['Java', 'RSA', 'PEM', 'CER'],
    metric: { value: '0', label: 'unsigned payloads' },
    nodes: [
      { id: 'payload', label: 'Payload', sub: 'message + metadata', x: 100, y: 200, kind: 'client',
        explain: 'The outgoing message body plus the fields the partner needs to verify it.' },
      { id: 'sign', label: 'Sign', sub: 'private key (PEM)', x: 325, y: 200, kind: 'service',
        explain: 'A digest of the payload is signed with our private key loaded from a PEM file.' },
      { id: 'send', label: 'Transport', sub: 'HTTPS', x: 550, y: 200, kind: 'worker',
        explain: 'Payload and signature travel together over HTTPS.' },
      { id: 'verify', label: 'Verify', sub: 'public cert (CER)', x: 775, y: 200, kind: 'external',
        explain: 'The partner checks the signature with our public CER certificate.' },
      { id: 'accept', label: 'Accepted', sub: 'integrity proven', x: 990, y: 110, kind: 'terminal',
        explain: 'Signature matches: the message is genuine and unchanged.' },
      { id: 'refuse', label: 'Refused', sub: 'tampered or bad key', x: 990, y: 300, kind: 'terminal',
        explain: 'Any change in transit breaks the signature, so the partner rejects it.' },
    ],
    edges: [
      { from: 'payload', to: 'sign' },
      { from: 'sign', to: 'send' },
      { from: 'send', to: 'verify' },
      { from: 'verify', to: 'accept' },
      { from: 'verify', to: 'refuse', kind: 'alt' },
    ],
    scenarios: [
      { name: 'Genuine', path: ['payload', 'sign', 'send', 'verify', 'accept'],
        outcome: 'Signature verified. Partner accepts the message.', tone: 'ok' },
      { name: 'Tampered', path: ['payload', 'sign', 'send', 'verify', 'refuse'],
        outcome: 'Payload changed in transit, so verification fails and it is refused.', tone: 'fail' },
    ],
  },
  {
    id: 'backup',
    title: 'App backup and DR',
    summary:
      'A Bash kit that finds every application on a Linux server by itself, backs each one up to secure cloud storage, and rebuilds them in the right order on a new server when disaster strikes.',
    stack: ['Bash', 'Linux', 'Cloud storage', 'systemd'],
    metric: { value: '1', label: 'command to restore' },
    nodes: [
      { id: 'apps', label: 'App server', sub: 'Linux host', x: 80, y: 200, kind: 'client',
        explain: 'A production Linux server running Java apps, web servers, scheduled scripts and system services.' },
      { id: 'discover', label: 'Discover', sub: 'finds every app', x: 260, y: 200, kind: 'service',
        explain: 'Looks at running processes, services and scheduled jobs to work out what the server runs. New apps are picked up automatically; logs and database data are left out by rule.' },
      { id: 'backup', label: 'Backup', sub: 'pack, check, upload', x: 440, y: 200, kind: 'worker',
        explain: 'Packs each app as its own set, adds a checksum, and uploads it without filling the local disk. Unchanged sets are skipped. Runs every night on a timer, and monitoring alerts if a run is missed.' },
      { id: 'store', label: 'Backup store', sub: 'encrypted, locked', x: 625, y: 200, kind: 'store',
        explain: 'Backups are encrypted and locked for a fixed period, so nobody can change or delete them during that time.' },
      { id: 'locked', label: 'Refused', sub: 'write-only access', x: 625, y: 330, kind: 'terminal',
        explain: 'Each server can only add its own backups. It cannot read, change or delete anything, so a hacked server cannot destroy its backups.' },
      { id: 'dr', label: 'DR copy', sub: 'second location', x: 810, y: 200, kind: 'store',
        explain: 'Every backup is copied automatically to a second location, so a full outage of the first one loses nothing.' },
      { id: 'restore', label: 'Restore', sub: 'new server, in order', x: 995, y: 200, kind: 'service',
        explain: 'Shows what it will do first, then restores the apps in the right order: users, packages, files, then services. It also checks the new server for anything that will not run on a newer OS version.' },
      { id: 'up', label: 'Apps running', sub: 'as before', x: 995, y: 330, kind: 'terminal',
        explain: 'The apps start exactly as they ran on the old server, and a final summary lists anything that still needs a person.' },
    ],
    edges: [
      { from: 'apps', to: 'discover' },
      { from: 'discover', to: 'backup' },
      { from: 'backup', to: 'store' },
      { from: 'store', to: 'dr', label: 'copy' },
      { from: 'dr', to: 'restore', kind: 'return' },
      { from: 'restore', to: 'up' },
      { from: 'store', to: 'locked', kind: 'alt', label: 'delete' },
    ],
    scenarios: [
      { name: 'Nightly run', path: ['apps', 'discover', 'backup', 'store', 'dr'],
        outcome: 'Every app on the server is found, backed up and copied to a second location.', tone: 'ok' },
      { name: 'Disaster', path: ['dr', 'restore', 'up'],
        outcome: 'The main site is down; the copy is restored onto a new server and the apps come back.', tone: 'warn' },
      { name: 'Server hacked', path: ['apps', 'discover', 'backup', 'store', 'locked'],
        outcome: 'A hacked server tries to delete its backups. It only has write access, so it is refused.', tone: 'fail' },
    ],
  },
];

/* ---------------- Experience ---------------- */

export interface Milestone {
  when: string;
  title: string;
  where: string;
  points: string[];
}

export const TIMELINE: Milestone[] = [
  {
    when: 'Mar 2024 – now',
    title: 'Software Engineer',
    where: 'Route Mobile Ltd (Proximus Global), Mumbai',
    points: [
      'Java backends for LIC, ICICI, Jio and telecom regulators in KSA and Bangladesh.',
      'Built and run standalone processors: RcsJioSubmitter, RevokeJioApp, Mail Alert, BTRC DLR, SmsPlus, QueueProcessor.',
      'Deploy and operate on Tomcat behind HAProxy; root-cause production incidents.',
      'Built a backup and disaster-recovery tool for app servers: finds apps automatically, keeps locked backups, restores in one command.',
      'RCS Team Award for RcsJioSubmitter. Rated a top performer in annual reviews.',
    ],
  },
  {
    when: '2024',
    title: 'PG Diploma in Advanced Computing',
    where: 'MET-IIT, Mumbai',
    points: ['Switched tracks from mechanical engineering into software: Java, data structures, databases, web.'],
  },
  {
    when: 'Before',
    title: 'B.E., Mechanical Engineering',
    where: 'Zeal College of Engineering and Research, Pune',
    points: ['Machine design, flow mechanics and failure analysis. The habits that now shape how I design systems.'],
  },
];

/* ---------------- Projects ---------------- */

export interface Project {
  title: string;
  blurb: string;
  tags: string[];
  area: 'Telecom' | 'Platform' | 'Web';
  flowId?: string;
  link?: string;
}

export const PROJECTS: Project[] = [
  { title: 'RcsJioSubmitter', area: 'Telecom', flowId: 'rcs',
    blurb: 'High-throughput RCS submission for Jio with Redis buffering and automatic fallback routing.',
    tags: ['Spring Boot', 'Redis', 'HAProxy'] },
  { title: 'BulkSMS API', area: 'Telecom', flowId: 'bulksms',
    blurb: 'Enterprise SMS API with real-time credit deduction and operator-aware routing.',
    tags: ['Spring Boot', 'MySQL', 'SmsRouter'] },
  { title: 'HLR Poller Retry Engine', area: 'Platform', flowId: 'hlr',
    blurb: 'Partition-based polling with worker threads, configurable retry ladder and terminal states.',
    tags: ['HttpClient', 'MySQL', 'Threads'] },
  { title: 'App backup and DR', area: 'Platform', flowId: 'backup',
    blurb: 'Finds every app on a Linux server by itself, keeps encrypted, locked backups in the cloud, and restores them on a new server with one command.',
    tags: ['Bash', 'Linux', 'Cloud', 'systemd'] },
  { title: 'BTRC DLR processor', area: 'Telecom',
    blurb: 'Delivery-report pipeline for the Bangladesh regulator’s reporting requirements.',
    tags: ['Java', 'Oracle', 'DLR'] },
  { title: 'Notification platform', area: 'Platform',
    blurb: 'Queued notifications with retry processing, API integration and status updates.',
    tags: ['Java', 'Queues', 'REST'] },
  { title: 'Anuradha Chit Funds', area: 'Web',
    blurb: 'Members, slots, monthly collections, payment status and lucky-draw management for a chit fund.',
    tags: ['Java', 'MySQL', 'Web'] },
  { title: 'This portfolio', area: 'Web',
    blurb: 'Angular 21, zoneless signals, self-hosted fonts, data-driven SVG diagrams. No 3D runtime.',
    tags: ['Angular', 'SVG', 'Vercel'] },
];

/* ---------------- Mechanical → software ---------------- */

export const TRANSLATIONS = [
  { mech: 'Gear trains', soft: 'Thread coordination',
    why: 'Meshing gears only work at matched speeds. Thread pools and connection pools are sized the same way.' },
  { mech: 'Flow mechanics', soft: 'Queue processing',
    why: 'Pipes have capacity and pressure. So do queues: watch the backlog, not just the throughput.' },
  { mech: 'Load distribution', soft: 'Load balancing',
    why: 'Spread the load across members so no single one yields. HAProxy does that for Tomcat nodes.' },
  { mech: 'Failure analysis', soft: 'Retry engines',
    why: 'Design for the failure mode first. Every retry ladder ends in a terminal state.' },
  { mech: 'Factor of safety', soft: 'Capacity headroom',
    why: 'Never run a part at its limit. Leave room for the 9 a.m. burst.' },
];
