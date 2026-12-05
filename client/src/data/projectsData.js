export const PROJECTS_DATA = [
  {
    id: 'prj-01',
    code: 'PRJ-01',
    title: 'Autonomous Hypervisor Kernel Isolation & Syscall Sandboxing',
    category: 'KERNEL & CLOUD',
    clientSector: 'Global Financial Cloud · 40,000+ Nodes',
    summary: 'Engineered an in-kernel eBPF security telemetry and syscall interception mesh to eliminate rootkit persistence and zero-day privilege escalations across sovereign hypervisors.',
    bullets: [
      'Intercepted unauthorized ring-0 syscall modifications in real time',
      'Immutable container runtime memory attestation via SPIFFE/SPIRE',
      'Zero hypervisor CPU latency overhead verified under peak load'
    ],
    impact: '100% Rootkit & Privilege Escalation Neutralization',
    stack: ['eBPF', 'Rust', 'Linux Ring-0', 'Kubernetes', 'mTLS'],
    fullDetails: {
      challenge: 'The client operates 40,000+ multi-tenant financial transaction hypervisors vulnerable to ring-0 kernel container breakouts and hardware-assisted side-channel attacks.',
      solution: 'Deployed custom eBPF probes integrated with kernel LSM (Linux Security Modules) to enforce strict syscall integrity and autonomous execution isolation.',
      results: 'Over 14,000 synthetic red-team break-out payloads neutralized with zero false-positives and zero downtime across production nodes.'
    }
  },
  {
    id: 'prj-02',
    code: 'PRJ-02',
    title: 'Automated Continuous Purple Teaming & Atomic Attack Pipelines',
    category: 'RED TEAM & EMULATION',
    clientSector: 'Defense Systems Integrator · Enterprise Mesh',
    summary: 'Constructed an automated adversary emulation pipeline translating MITRE ATT&CK adversary TTPs directly into production SIEM/EDR detection engineering rules.',
    bullets: [
      'Atomic adversary emulations executed continuously in canary sandboxes',
      'Automated translation of telemetry into Sigma & Yara detection signatures',
      'Closed the feedback loop between offensive testers and blue team analysts'
    ],
    impact: 'Reduced MTTD from 24 Days to < 3.8 Minutes',
    stack: ['MITRE ATT&CK', 'Sigma Rules', 'Atomic Red Team', 'Python', 'Elastic SIEM'],
    fullDetails: {
      challenge: 'Traditional annual penetration test PDF reports left security operations blind to newly emerging TTPs for months between audit cycles.',
      solution: 'Built an automated orchestrator dispatching scheduled safe attack payloads against canary infrastructure to continuously validate EDR telemetry.',
      results: 'Detection coverage expanded from 42% to 94% of enterprise MITRE ATT&CK techniques with verified SIEM alerting within 230 seconds.'
    }
  },
  {
    id: 'prj-03',
    code: 'PRJ-03',
    title: 'Post-Quantum Cryptographic Migration & Lattice-Based Key Mesh',
    category: 'CRYPTOGRAPHY',
    clientSector: 'Sovereign Banking Consortium · Cross-Border Clearing',
    summary: 'Led the cryptographic architectural transformation from legacy RSA/ECDSA to NIST-standardized quantum-resilient lattice algorithms across core financial messaging switches.',
    bullets: [
      'Implemented ML-KEM (Kyber-1024) hybrid key encapsulation in mTLS 1.3',
      'Automated post-quantum certificate authority rotation with HSM backing',
      'Forward secrecy guaranteed against "Harvest Now, Decrypt Later" adversaries'
    ],
    impact: 'NIST FIPS 203/204 Compliant Quantum Defense',
    stack: ['ML-KEM / Kyber', 'mTLS 1.3', 'Go', 'PKI', 'Hardware HSM'],
    fullDetails: {
      challenge: 'Long-term financial records required durable protection against adversary data-harvesting campaigns anticipating quantum decryption breakthroughs.',
      solution: 'Architected and validated hybrid classical/quantum cipher suites without degrading inter-bank transaction throughput.',
      results: 'Successfully migrated 18 core clearing switches processing $42B daily without transaction disruption.'
    }
  },
  {
    id: 'prj-04',
    code: 'PRJ-04',
    title: 'Sovereign LLM Guardrail & Semantic Prompt Injection Firewall',
    category: 'AI SECURITY',
    clientSector: 'Healthcare Intelligence Provider · Autonomous AI Agents',
    summary: 'Designed and deployed a dual-model semantic isolation firewall neutralizing indirect prompt injection, data exfiltration, and unauthorized tool invocation in enterprise LLMs.',
    bullets: [
      'Zero-trust sanitization of untrusted patient records and multi-modal feeds',
      'Dual-model intent classification isolating adversarial instruction strings',
      'Strict JSON schema validation gating all external database & API tool calls'
    ],
    impact: '99.8% OWASP LLM01 Threat Vector Neutralization',
    stack: ['OWASP LLM Top 10', 'Semantic Firewalls', 'Vector DB', 'FastAPI', 'Python'],
    fullDetails: {
      challenge: 'Autonomous AI agents consuming untrusted clinical feeds were vulnerable to hidden indirect prompt injection payloads causing unauthorized data disclosures.',
      solution: 'Implemented architectural boundary separation between unverified input parsing and autonomous tool execution with human-in-the-loop validation.',
      results: 'Neutralized 2,400+ targeted indirect injection tests with zero leakage of protected health information (PHI).'
    }
  },
  {
    id: 'prj-05',
    code: 'PRJ-05',
    title: 'Zero-Trust Workload Identity & Ephemeral Micro-Perimeter Mesh',
    category: 'KERNEL & CLOUD',
    clientSector: 'Tier-1 Telecommunications · 12,000 Microservices',
    summary: 'Eliminated static credential sprawl and long-lived service account secrets by deploying short-lived cryptographic SPIFFE workload identities across hybrid Kubernetes clusters.',
    bullets: [
      'SPIFFE/SPIRE cryptographic workload attestation with 15-minute token TTLs',
      'Mutual TLS micro-segmentation enforcing least-privilege service communication',
      'Automated AWS IAM Roles Anywhere integration replacing static access keys'
    ],
    impact: '100% Elimination of Static Credential Replay Vectors',
    stack: ['SPIFFE/SPIRE', 'Envoy Proxy', 'OIDC', 'AWS IAM', 'Terraform'],
    fullDetails: {
      challenge: 'Over 12,000 microservices shared static cloud credentials and cross-zone trust boundaries, exposing the internal network to lateral adversary movement.',
      solution: 'Deployed an automated identity attestation control plane issuing ephemeral, cryptographically verifiable tokens with strictly scoped micro-perimeters.',
      results: 'Lateral movement attack paths completely eliminated in independent third-party red team validation.'
    }
  },
  {
    id: 'prj-06',
    code: 'PRJ-06',
    title: 'Connected EV Telematics Fleet API & Reverse Engineering Audit',
    category: 'RED TEAM & EMULATION',
    clientSector: 'Electric Vehicle Manufacturer · 500,000+ Vehicles',
    summary: 'Conducted rigorous black-box reverse engineering and API authorization audits of connected vehicle cellular telematics units and mobile command gateways.',
    bullets: [
      'Discovered and patched 14 BOLA/IDOR object reference authorization flaws',
      'Hardened CAN-bus gateway controller firmware against OTA injection',
      'Implemented cryptographic hardware signing on all remote telematics commands'
    ],
    impact: 'Zero Remote Fleet Exploitation Vulnerabilities',
    stack: ['CAN-Bus', 'Firmware RE', 'Protobuf', 'OAuth2/mTLS', 'Ghidra'],
    fullDetails: {
      challenge: 'Mobile application vehicle commands (remote unlock, climate, telematics) communicated with cloud endpoints vulnerable to broken object-level authorization.',
      solution: 'Simulated adversary exploitation of telematics protocols and hardened the gateway with end-to-end cryptographic challenge-response tokens.',
      results: 'All 14 critical telematics vulnerabilities remediated before global commercial vehicle production.'
    }
  }
];

