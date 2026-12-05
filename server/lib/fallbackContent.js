import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../..');

export const fallbackServices = [
  {
    title: 'Adversary Emulation & Red Team Operations',
    slug: 'red-team-adversary-simulation',
    category: 'Offensive Simulation',
    summary: 'Realistic multi-stage attack simulations modeled after relevant threat actors to test detection, response, and operational resilience across your environment.',
    bullets: ['Full-scope objective-driven emulation', 'Active Directory, cloud, and hybrid paths', 'Actionable executive and technical debriefs'],
    number: '01',
    published: true
  },
  {
    title: 'Vulnerability Assessment & Penetration Testing',
    slug: 'vulnerability-assessment-pentesting',
    category: 'Assessment & Validation',
    summary: 'In-depth manual and automated testing of web apps, mobile APIs, network perimeters, and internal segments to identify and eliminate security weaknesses.',
    bullets: ['OWASP Top 10 & business-logic flaw analysis', 'External perimeter & cloud asset discovery', 'Remediation re-testing and guidance'],
    number: '02',
    published: true
  },
  {
    title: 'Application Security & Architecture Audits',
    slug: 'security-audits-appsec',
    category: 'Secure Architecture',
    summary: 'Rigorous architecture reviews, threat modeling, and code security assessments to find design flaws before they become production vulnerabilities.',
    bullets: ['STRIDE threat modeling and design analysis', 'Automated and expert manual code review', 'Zero-trust architecture alignment'],
    number: '03',
    published: true
  },
  {
    title: 'Cloud & Infrastructure Hardening',
    slug: 'networking-cloud-infrastructure',
    category: 'Infrastructure & Cloud',
    summary: 'Lock down AWS, Azure, GCP, and Kubernetes environments with defense-in-depth posture reviews, least-privilege IAM, and immutable infrastructure patterns.',
    bullets: ['Cloud security posture review (CSPM/CIEM)', 'Kubernetes cluster and container hardening', 'Network segmentation and micro-perimeters'],
    number: '04',
    published: true
  },
  {
    title: 'Secure API & Microservices Engineering',
    slug: 'secure-web-api-engineering',
    category: 'Engineering & Defense',
    summary: 'Build robust, auditable microservices and APIs with built-in defense against authorization bypasses, injection attacks, and logic flaws.',
    bullets: ['BOLA, IDOR, and broken auth prevention', 'Rate limiting, mTLS, and API gateway policy', 'CI/CD pipeline security & SBOM integration'],
    number: '05',
    published: true
  },
  {
    title: 'AI Security & Automation Consulting',
    slug: 'ai-security-automation',
    category: 'Intelligent Workflows',
    summary: 'Use AI thoughtfully to support security analysis, workflow automation, code review, and threat modeling while protecting IP and customer data.',
    bullets: ['Prompt injection & LLM guardrails assessment', 'Automated security workflow pipelines', 'Responsible AI policy & secrets governance'],
    number: '06',
    published: true
  }
];

export const fallbackResearch = [
  {
    title: 'Continuous Purple Teaming: Translating Adversary Emulation into High-Fidelity Detections',
    slug: 'continuous-purple-teaming-telemetry',
    category: 'RED TEAM',
    summary: 'Closing the feedback loop between red-team simulation findings and SIEM/EDR detection engineering using automated validation pipelines.',
    tags: ['Red Team', 'Blue Team', 'Detection Engineering', 'MITRE ATT&CK', 'Sigma'],
    keyFindings: [
      'Over 68% of standard compliance pentest findings fail to produce durable detection signatures because blue teams receive static PDF reports weeks after execution.',
      'Automating atomic adversary emulations against canary hosts reveals telemetry blindspots in real time.',
      'Translating atomic TTP execution telemetry directly into Sigma detection rules reduces Mean Time to Detect from 24 days to under 4 hours.'
    ],
    readTimeMinutes: 12,
    publishedAt: new Date('2026-03-15T00:00:00.000Z'),
    status: 'published'
  },
  {
    title: 'Mitigating Indirect Prompt Injection in Autonomous Security Assistants',
    slug: 'indirect-prompt-injection-mitigation',
    category: 'AI SECURITY',
    summary: 'Evaluating threat vectors when LLMs consume untrusted user inquiry feeds and database payloads, and formalizing semantic isolation guardrails.',
    tags: ['AI Security', 'LLM Guardrails', 'Offensive AI', 'Prompt Injection', 'OWASP LLM01'],
    keyFindings: [
      'Direct prompt guardrails offer near-zero defense against indirect prompt injections hidden within parsed documents.',
      'Autonomous agents with tool-calling capabilities transform simple text injection into arbitrary tool misuse.',
      'Implementing strict JSON schema validation, dual-model semantic classifiers, and human-in-the-loop gates eliminates automated compromise.'
    ],
    readTimeMinutes: 14,
    publishedAt: new Date('2026-04-02T00:00:00.000Z'),
    status: 'published'
  },
  {
    title: 'Zero-Trust Kernel Telemetry: Auditing Ring-0 Syscall Hooks in Cloud Hypervisors',
    slug: 'zero-trust-kernel-telemetry-hypervisors',
    category: 'KERNEL & CLOUD',
    summary: 'Architecting tamper-evident eBPF sensor probes to detect DKOM rootkits and container escapes in multi-tenant Kubernetes clusters.',
    tags: ['eBPF', 'Rootkits', 'Kernel Security', 'Kubernetes Escape', 'Container Security'],
    keyFindings: [
      'Standard userspace container security agents fail to detect DKOM rootkits operating inside kernel space.',
      'Hardware-assisted virtualization extensions enable verified tamper-evident syscall hook detection.',
      'Deploying immutable eBPF telemetry pipelines guarantees 100% forensic survivability.'
    ],
    readTimeMinutes: 16,
    publishedAt: new Date('2026-05-18T00:00:00.000Z'),
    status: 'published'
  }
];

export const fallbackCourses = [
  {
    _id: '507f1f77bcf86cd799439011',
    slug: 'cyber-foundations',
    title: 'Enterprise Cybersecurity Engineering & Threat Modeling',
    category: 'Foundations',
    level: 'Beginner',
    duration: '4 weeks',
    summary: 'Core principles of modern offensive security, risk analysis, STRIDE threat modeling, and defensive engineering.',
    published: true,
    lessons: [
      { _id: '507f1f77bcf86cd799439012', title: 'Adversary Perspectives: The Unified Kill Chain', durationMinutes: 20, summary: 'Understanding reconnaissance, initial access, and lateral movement.', content: 'Comprehensive guide to adversary emulation.' },
      { _id: '507f1f77bcf86cd799439013', title: 'Application Threat Modeling with STRIDE', durationMinutes: 25, summary: 'Deconstructing architectures and mapping threat vectors.', content: 'Detailed analysis of threat vectors and mitigations.' }
    ]
  },
  {
    _id: '507f1f77bcf86cd799439021',
    slug: 'web-appsec',
    title: 'Web Application Security & OWASP Top 10 Deep Dive',
    category: 'Application Security',
    level: 'Intermediate',
    duration: '6 weeks',
    summary: 'Master identification, exploitation, and deterministic code-level remediation of critical web vulnerabilities.',
    published: true,
    lessons: [
      { _id: '507f1f77bcf86cd799439022', title: 'Modern Injections: SQL, NoSQL, and GraphQL', durationMinutes: 30, summary: 'Finding and fixing data-plane injection vulnerabilities.', content: 'Comprehensive breakdown of parameterization.' },
      { _id: '507f1f77bcf86cd799439023', title: 'Server-Side Request Forgery in Cloud Environments', durationMinutes: 35, summary: 'Exploiting and hardening cloud webhook infrastructure.', content: 'Techniques for isolating outbound calls.' }
    ]
  },
  {
    _id: '507f1f77bcf86cd799439031',
    slug: 'red-team',
    title: 'Adversary Emulation & Advanced Red Team Operations',
    category: 'Offensive Security',
    level: 'Advanced',
    duration: '8 weeks',
    summary: 'Executing objective-driven cyber simulations modeled after sophisticated APT groups with active defense evasion.',
    published: true,
    lessons: [
      { _id: '507f1f77bcf86cd799439032', title: 'Living-off-the-Land (LotL) and Process Injection', durationMinutes: 40, summary: 'Executing payloads without dropping unapproved binaries.', content: 'Techniques for memory evasion.' },
      { _id: '507f1f77bcf86cd799439033', title: 'Active Directory Kerberos Attacks & Delegation', durationMinutes: 45, summary: 'Kerberoasting, AS-REP roasting, and unconstrained delegation.', content: 'Hardening modern enterprise identity domains.' }
    ]
  }
];

export const fallbackLabs = [
  {
    slug: 'lab-bola-api',
    title: 'Broken Object-Level Authorization (BOLA/IDOR) in REST APIs',
    level: 'Beginner',
    estimatedMinutes: 20,
    objective: 'Identify and exploit horizontal privilege escalation via insecure direct object references in an e-commerce API gateway.',
    safety: 'Authorized sandbox environment only.',
    steps: '1. Intercept account profile request.\n2. Modify user ID parameter.\n3. Validate unauthorized record retrieval.',
    challenge: 'Retrieve the flag hidden within account ID 1337.',
    published: true
  },
  {
    slug: 'lab-ssrf-cloud-metadata',
    title: 'Server-Side Request Forgery & Cloud Metadata Extraction',
    level: 'Intermediate',
    estimatedMinutes: 35,
    objective: 'Bypass input filtering on a web webhook processor to query the 169.254.169.254 instance metadata service.',
    safety: 'Simulated cloud perimeter sandbox.',
    steps: '1. Analyze webhook endpoint.\n2. Bypass DNS / IP filters.\n3. Extract IAM role credentials.',
    challenge: 'Exfiltrate the AWS STS temporary session token.',
    published: true
  },
  {
    slug: 'lab-jwt-algorithm-confusion',
    title: 'JWT Algorithm Confusion (RS256 to HS256 Key Confusion)',
    level: 'Intermediate',
    estimatedMinutes: 30,
    objective: 'Re-sign an asymmetric JSON Web Token using the server public key as an HMAC secret to forge an administrator identity.',
    safety: 'Ephemeral token validation container.',
    steps: '1. Extract public key certificate.\n2. Change algorithm to HS256.\n3. Sign with public key bytes.',
    challenge: 'Forge role: administrator token to access the root console.',
    published: true
  },
  {
    slug: 'lab-k8s-rbac-privesc',
    title: 'Kubernetes RBAC Privilege Escalation & Container Escape',
    level: 'Advanced',
    estimatedMinutes: 45,
    objective: 'Leverage misconfigured pod service account tokens to bind cluster-admin permissions and execute host namespaces escape.',
    safety: 'Dedicated non-destructive Kubernetes node.',
    steps: '1. Query Kubernetes API with mounted token.\n2. Escalate via create clusterrolebinding.\n3. Deploy privileged daemonset to read host root filesystem.',
    challenge: 'Capture the host flag from /var/log/flag.txt on node worker-01.',
    published: true
  }
];

export const fallbackInquiries = [
  {
    _id: '507f1f77bcf86cd799439201',
    name: 'Elena Vance',
    email: 'e.vance@apexfintech.io',
    company: 'Apex Global Financial Group',
    service: 'Red Teaming',
    message: 'Requesting Q1 full-scope external adversary emulation and Active Directory privilege escalation simulation for our primary AWS core banking VPC and hybrid cloud endpoints.',
    authorized: true,
    status: 'new',
    createdAt: new Date('2026-11-05T14:32:00.000Z')
  },
  {
    _id: '507f1f77bcf86cd799439202',
    name: 'Dr. Marcus Wei',
    email: 'm.wei@biohealth-sys.org',
    company: 'BioHealth Cloud Systems',
    service: 'Security Audit',
    message: 'Comprehensive zero-trust architecture review and HIPAA compliance penetration testing across our patient microservices API cluster before federal rollout.',
    authorized: true,
    status: 'in_review',
    createdAt: new Date('2026-11-03T09:15:00.000Z')
  },
  {
    _id: '507f1f77bcf86cd799439203',
    name: 'Sarah Lindqvist',
    email: 'slindqvist@nordictelecom.se',
    company: 'Nordic Telecom Infrastructure',
    service: 'VAPT',
    message: 'External attack surface perimeter assessment and carrier-grade API gateway penetration testing across hybrid cloud interconnects.',
    authorized: true,
    status: 'new',
    createdAt: new Date('2026-11-06T11:45:00.000Z')
  },
  {
    _id: '507f1f77bcf86cd799439204',
    name: 'Devon Patel',
    email: 'devon@quantumledger.ai',
    company: 'QuantumLedger Technologies',
    service: 'AI Security',
    message: 'Audit LLM orchestration pipelines for indirect prompt injection and proprietary vector embeddings data leakage vulnerabilities.',
    authorized: false,
    status: 'closed',
    createdAt: new Date('2026-10-28T16:20:00.000Z')
  }
];

export const fallbackOrders = [
  {
    _id: '607f1f77bcf86cd799439101',
    user: {
      _id: '000000000000000000000003',
      name: 'Nexguard Demo Student',
      email: 'student@nexguard.io'
    },
    items: [
      {
        type: 'course',
        itemId: '507f1f77bcf86cd799439011',
        title: 'Enterprise Cybersecurity Engineering & Threat Modeling',
        price: 199,
        slug: 'cyber-foundations'
      }
    ],
    totalAmount: 199,
    currency: 'USD',
    status: 'completed',
    paymentMethod: 'demo',
    paidAt: new Date('2026-11-01T12:00:00.000Z'),
    createdAt: new Date('2026-11-01T11:58:00.000Z')
  },
  {
    _id: '607f1f77bcf86cd799439102',
    user: {
      _id: '000000000000000000000003',
      name: 'Nexguard Demo Student',
      email: 'student@nexguard.io'
    },
    items: [
      {
        type: 'course',
        itemId: '507f1f77bcf86cd799439021',
        title: 'Web Application Security & OWASP Top 10 Deep Dive',
        price: 249,
        slug: 'web-appsec'
      }
    ],
    totalAmount: 249,
    currency: 'USD',
    status: 'completed',
    paymentMethod: 'demo',
    paidAt: new Date('2026-11-04T15:20:00.000Z'),
    createdAt: new Date('2026-11-04T15:19:00.000Z')
  }
];

export function getFallbackCourses() {
  return fallbackCourses;
}

