export type CertCompanyId = 'snowflake' | 'databricks' | 'microsoft' | 'aws' | 'dbt' | 'cloud-native';
export type CertLevel = 'Foundational' | 'Associate / Core' | 'Specialty' | 'Advanced';

export interface CertSubtopic {
  label: string;
  pattern: RegExp;
}

export interface CertDomain {
  name: string;
  weight: number;
  label: string;
  summary: string;
  subtopics: CertSubtopic[];
}

export interface CertCheatSheet {
  title: string;
  domain: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
}

export interface CertCompany {
  id: CertCompanyId;
  name: string;
  tagline: string;
  badgeColor: string;
  accentGradient: string;
  pathwayHint: string;
}

export interface CertConfig {
  slug: string;
  companyId: CertCompanyId;
  company: string;
  title: string;
  shortTitle: string;
  examCode: string;
  level: CertLevel;
  prerequisite?: string;
  description: string;
  dataUrl: string;
  storageKey: string;
  legacyStorageKeys?: string[];
  historySlugPrefix: string;
  mockQuestionCount: number;
  mockDurationMinutes: number;
  passPct: number;
  scaledMax: number;
  passScaledTarget: number;
  heroTags: string[];
  domains: CertDomain[];
  cheatSheets: CertCheatSheet[];
}

export const CERT_COMPANIES: CertCompany[] = [
  {
    id: 'snowflake',
    name: 'Snowflake',
    tagline: 'Complete SnowPro Certification Program — Foundational, Core, Advanced Role-Based & Specialty Tracks.',
    badgeColor: '#0074a6',
    accentGradient: 'from-[#0f172a] via-[#141b2d] to-[#0b3a66]',
    pathwayHint: 'Recommended Path: Associate (SOL-C01) → Core (COF-C03) → Advanced Role or Specialty',
  },
  {
    id: 'databricks',
    name: 'Databricks',
    tagline: 'Lakehouse Data Engineering, Delta Live Tables, Unity Catalog & Generative AI on Databricks.',
    badgeColor: '#b83200',
    accentGradient: 'from-[#1f1614] via-[#2b1713] to-[#6b2210]',
    pathwayHint: 'Recommended Path: Data Engineer Associate → Generative AI Engineer Associate',
  },
  {
    id: 'microsoft',
    name: 'Microsoft',
    tagline: 'Unified Fabric Lakehouse, OneLake, Direct Lake Semantic Models & Real-Time Intelligence.',
    badgeColor: '#005fb8',
    accentGradient: 'from-[#0f1c2e] via-[#13294b] to-[#0a4b78]',
    pathwayHint: 'Recommended Path: Fabric Analytics Engineer (DP-600) & Fabric Data Engineer (DP-700)',
  },
  {
    id: 'aws',
    name: 'Amazon Web Services (AWS)',
    tagline: 'Cloud Architecture, Scalable Data Pipelines, Analytics & Applied Generative AI on AWS.',
    badgeColor: '#b45309',
    accentGradient: 'from-[#161e2e] via-[#232f3e] to-[#37475a]',
    pathwayHint: 'Core Cloud Tracks: Solutions Architect (SAA-C03), Data Engineer (DEA-C01) & AI Practitioner',
  },
  {
    id: 'dbt',
    name: 'dbt Labs',
    tagline: 'Analytics Engineering, Modular SQL/Jinja Modeling, Testing, Governance & Slim CI Workflows.',
    badgeColor: '#c2410c',
    accentGradient: 'from-[#1f1916] via-[#2f1e17] to-[#7c2d12]',
    pathwayHint: 'Credential Focus: Production dbt Cloud/Core Development, Testing & Cross-Project Mesh',
  },
  {
    id: 'cloud-native',
    name: 'HashiCorp & CNCF',
    tagline: 'Infrastructure-as-Code with Terraform and Cloud-Native Application Delivery on Kubernetes.',
    badgeColor: '#5b21b6',
    accentGradient: 'from-[#181629] via-[#241b42] to-[#3730a3]',
    pathwayHint: 'Infrastructure & Container Credentials: Terraform Associate (TA-003) & CKAD',
  },
];

const SNOWFLAKE_CORE_CHEAT_SHEETS: CertCheatSheet[] = [
  {
    title: 'Snowflake Editions Matrix',
    domain: 'Domain 1 · Architecture',
    columns: ['Feature', 'Standard', 'Enterprise', 'Business Critical', 'VPS'],
    rows: [
      ['Time Travel Retention', '0–1 day', 'Up to 90 days', 'Up to 90 days', 'Up to 90 days'],
      ['Multi-Cluster Warehouses', 'No', 'Yes (1–10 clusters)', 'Yes', 'Yes'],
      ['Materialized Views & Search Opt', 'No', 'Yes', 'Yes', 'Yes'],
      ['Dynamic Data Masking & Row Access', 'No', 'Yes', 'Yes', 'Yes'],
      ['Tri-Secret Secure (CMK) & PrivateLink', 'No', 'No', 'Yes', 'Yes'],
      ['Dedicated Single-Tenant Virtual Env', 'No', 'No', 'No', 'Yes'],
    ],
  },
  {
    title: 'Table Types & Data Protection',
    domain: 'Domain 4 · Transformations',
    columns: ['Table Type', 'Max Time Travel', 'Fail-safe', 'Scope & Use Case'],
    rows: [
      ['Permanent', '0–90 days (Enterprise+)', '7 days', 'Default durable production tables; zero-copy clonable'],
      ['Transient', '0–1 day', '0 days', 'ETL staging / scratch persisted across sessions without Fail-safe cost'],
      ['Temporary', '0–1 day', '0 days', 'Session-scoped only; dropped automatically at session end'],
      ['External Table', 'None', 'None', 'Read-only metadata pointer over cloud object storage files'],
      ['Apache Iceberg Table', 'Configured via catalog', '0 days (Parquet)', 'Open table format in external cloud bucket with Snowflake or external catalog'],
      ['Hybrid Table (Unistore)', 'Managed transactional', '7 days', 'Row-level locking, enforced PK/FK/unique constraints, OLTP point lookups'],
    ],
  },
  {
    title: 'Warehouse Sizing, Gen 2 & Caching Layers',
    domain: 'Domain 1 & 4 · Compute & Performance',
    columns: ['Layer / Policy', 'Where Stored & Lifecycle', 'Key Exam Rule'],
    rows: [
      ['Result Cache (Cloud Services)', 'Cloud Services tier · 24h TTL (resets on reuse up to 31d)', 'Requires identical SQL, unchanged micro-partitions, no volatile functions, USE_CACHED_RESULT = TRUE'],
      ['Local Disk Cache (SSD)', 'Active Virtual Warehouse SSD · cleared on suspend', 'Speeds subsequent scans of the same table data; lost when warehouse suspends'],
      ['Metadata Cache', 'Cloud Services tier · Always warm', 'Serves COUNT(*), MIN/MAX, and table row counts without starting a warehouse'],
      ['Multi-Cluster Scaling', 'STANDARD vs ECONOMY policies', 'STANDARD spins up immediately on queuing; ECONOMY waits until load stays above 6 minutes'],
      ['Gen 2 & Snowpark-Optimized', 'Hardware tiers on warehouse creation', 'Gen 2 boosts analytical DML/scan speed; Snowpark-Optimized gives 16x memory for ML/DataFrames'],
    ],
  },
  {
    title: 'Ingestion & CDC Decision Matrix',
    domain: 'Domain 3 & 4 · Loading & Pipelines',
    columns: ['Method', 'Latency & Compute', 'Best Fit Exam Scenario'],
    rows: [
      ['COPY INTO <table>', 'Batch · User Virtual Warehouse', 'Scheduled bulk file loads; keeps 64-day load metadata to prevent duplicates'],
      ['Snowpipe (REST / Auto-Ingest)', 'Micro-batch (~seconds–minutes) · Serverless', 'Continuous event-driven files from S3/GCS/Azure Blob using cloud event notifications'],
      ['Snowpipe Streaming', 'Sub-second row-level · Serverless', 'High-throughput Kafka/SDK streaming rows directly without intermediate stage files'],
      ['Snowflake Openflow', 'BYOC / Managed multimodal pipeline', 'Unstructured + structured connectors (databases, SaaS, PDFs, Slack, SharePoint) via NiFi runtime'],
      ['Streams + Dynamic Tables', 'Declarative CDC · TARGET_LAG driven', 'Streams track offset DML changes; Dynamic Tables auto-refresh incremental SQL with TARGET_LAG'],
    ],
  },
  {
    title: 'Governance, Policies & Telemetry Views',
    domain: 'Domain 2 · Security & Observability',
    columns: ['Schema / Feature', 'Retention & Latency', 'Access & Key Behaviour'],
    rows: [
      ['INFORMATION_SCHEMA', '7–14 days · Real-time', 'Present in every database; no latency; includes dropped objects within retention'],
      ['SNOWFLAKE.ACCOUNT_USAGE', '365 days · 45 min–3 hr latency', 'Account-wide historical telemetry (QUERY_HISTORY, ACCESS_HISTORY, METERING); needs IMPORTED PRIVILEGES'],
      ['Policy Evaluation Order', 'Precedence hierarchy', 'Projection / Masking / Row Access policies override direct SELECT grants; parameter precedence: Account < User < Session < Object'],
      ['Network & Auth Policies', 'ACCOUNT / SECURITYADMIN', 'Key-pair, SAML/SSO, MFA, OAuth, and Programmatic Access Tokens (PATs); Account & User Network Policies govern IP allowlists'],
      ['Horizon & Trust Center', 'Account Governance Hub', 'CIS Benchmarks scanner, automated sensitive data classification, object tagging & lineage tracking'],
    ],
  },
];

export const CERTIFICATIONS: CertConfig[] = [
  // =========================================================
  // SNOWFLAKE — COMPLETE SNOWPRO CERTIFICATION ECOSYSTEM
  // =========================================================
  {
    slug: 'snowflake-associate-sol-c01',
    companyId: 'snowflake',
    company: 'Snowflake',
    title: 'SnowPro Associate: Platform',
    shortTitle: 'SnowPro Associate',
    examCode: 'SOL-C01',
    level: 'Foundational',
    description:
      'Entry-level certification validating core Snowflake AI Data Cloud concepts, Snowsight navigation, SQL basics, virtual warehouses, data loading, and access control.',
    dataUrl: '/data/certs/snowflake-associate-sol-c01.json',
    storageKey: 'tj:cert:snowflake-associate:v1',
    historySlugPrefix: 'cert-snowflake-associate',
    mockQuestionCount: 65,
    mockDurationMinutes: 85,
    passPct: 75,
    scaledMax: 1000,
    passScaledTarget: 750,
    heroTags: ['Foundational', 'SOL-C01 Blueprint', 'No Prerequisites'],
    domains: [
      {
        name: 'Cloud Platform & AI Architecture Basics',
        weight: 30,
        label: 'Domain 1 · 30%',
        summary: 'Three-layer architecture, Snowsight workspaces, warehouses, databases/schemas/tables, and AI Data Cloud overview.',
        subtopics: [
          { label: 'Storage, Compute & Cloud Services', pattern: /(three-layer|storage|compute|cloud services|micro-partition)/i },
          { label: 'Snowsight & Object Hierarchy', pattern: /(snowsight|database|schema|worksheet|table type)/i },
          { label: 'Virtual Warehouses & Scaling', pattern: /(virtual warehouse|auto_suspend|auto_resume|credit|x-small)/i },
        ],
      },
      {
        name: 'Account, Role & Data Governance Fundamentals',
        weight: 25,
        label: 'Domain 2 · 25%',
        summary: 'System-defined roles, basic RBAC grants, authentication essentials, and Time Travel basics.',
        subtopics: [
          { label: 'System Roles & Grants', pattern: /(accountadmin|sysadmin|securityadmin|public|grant|role)/i },
          { label: 'Time Travel & Data Protection', pattern: /(time travel|undrop|clone|fail-safe)/i },
          { label: 'Authentication & Security', pattern: /(mfa|sso|password|network policy|encryption)/i },
        ],
      },
      {
        name: 'Data Loading, Unloading & SQL Querying',
        weight: 25,
        label: 'Domain 3 · 25%',
        summary: 'Loading CSV/JSON via Snowsight & COPY INTO, internal vs external stages, VARIANT basics, and SQL querying.',
        subtopics: [
          { label: 'Stages, File Formats & COPY INTO', pattern: /(stage|copy into|file format|put|snowpipe)/i },
          { label: 'SQL Querying & Functions', pattern: /(select|join|aggregate|query|cte|view)/i },
          { label: 'Semi-Structured JSON Basics', pattern: /(json|variant|parse_json|flatten|parquet)/i },
        ],
      },
      {
        name: 'Data Collaboration & Marketplace Basics',
        weight: 20,
        label: 'Domain 4 · 20%',
        summary: 'Zero-copy data sharing concepts, Snowflake Marketplace listings, provider vs consumer responsibilities.',
        subtopics: [
          { label: 'Secure Data Sharing Concepts', pattern: /(share|provider|consumer|reader account)/i },
          { label: 'Snowflake Marketplace & Listings', pattern: /(marketplace|listing|exchange|clean room)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'Snowflake System Roles Quick Guide',
        domain: 'Domain 2 · Access Control',
        columns: ['Role', 'Primary Responsibility', 'Exam Key Rule'],
        rows: [
          ['ORGADMIN', 'Organization-level account & billing management', 'Creates/manages accounts across cloud regions'],
          ['ACCOUNTADMIN', 'Top account administrator (SECURITYADMIN + SYSADMIN)', 'Restrict to a few users with mandatory MFA'],
          ['SECURITYADMIN', 'Manage grants globally + inherit USERADMIN', 'Holds MANAGE GRANTS privilege'],
          ['USERADMIN', 'Create and manage users & roles', 'Cannot query data objects without grants'],
          ['SYSADMIN', 'Create warehouses, databases & custom object roles', 'Recommended parent of all custom RBAC hierarchies'],
        ],
      },
      {
        title: 'Foundational Stage & Table Comparison',
        domain: 'Domain 1 & 3 · Objects & Loading',
        columns: ['Object', 'Scope & Persistence', 'Common Use Case'],
        rows: [
          ['User Stage (@~)', 'Private to a single user across DBs', 'Ad-hoc developer file staging before COPY INTO'],
          ['Table Stage (@%tbl)', 'Automatically bound to one table', 'Quick single-table staging using COPY INTO'],
          ['Named Stage (@stg)', 'Reusable DB/Schema object (internal or cloud)', 'Production pipelines shared across roles & pipes'],
          ['Permanent Table', 'Time Travel (0–90d) + 7d Fail-safe', 'Durable production business tables'],
          ['Temporary Table', 'Session-scoped, 0–1d Time Travel, 0 Fail-safe', 'Intermediate session calculations dropped on disconnect'],
        ],
      },
    ],
  },

  {
    slug: 'snowflake-core-cof-c03',
    companyId: 'snowflake',
    company: 'Snowflake',
    title: 'SnowPro Core Certification',
    shortTitle: 'SnowPro Core (COF-C03)',
    examCode: 'COF-C03',
    level: 'Associate / Core',
    description:
      'Flagship SnowPro certification across all 5 COF-C03 blueprint domains: AI Data Cloud & Cortex, Governance & Horizon, Loading & Openflow, Performance & Dynamic Tables, and Collaboration.',
    dataUrl: '/data/snowflake-exam.json',
    storageKey: 'tj:cert:snowflake-core-cof-c03:v1',
    legacyStorageKeys: ['tj:snowpro:v1'],
    historySlugPrefix: 'snowflake',
    mockQuestionCount: 100,
    mockDurationMinutes: 115,
    passPct: 75,
    scaledMax: 1000,
    passScaledTarget: 750,
    heroTags: ['Flagship Core', 'COF-C03 Syllabus', 'Prereq for Advanced'],
    domains: [
      {
        name: 'Architecture & AI Data Cloud',
        weight: 31,
        label: 'Domain 1 · 31%',
        summary:
          'Three-layer architecture, Editions, Gen 1/Gen 2 virtual warehouses, Cortex AI/ML functions, Iceberg & Hybrid tables, Notebooks, Workspaces & connectors.',
        subtopics: [
          { label: '3-Layer Architecture & Editions', pattern: /(cloud services|three-layer|3-layer|micro-partition|shared-data|snowflake edition|business critical|enterprise edition|vps)/i },
          { label: 'Gen 2 Warehouses & Multi-Cluster', pattern: /(gen ?2|gen2|multi-cluster|scaling policy|economy|standard|snowpark-optimized|query acceleration|qas|warehouse size)/i },
          { label: 'Cortex AI, Document AI & ML', pattern: /(cortex|llm|complete|embed|sentiment|summarize|translate|document ai|copilot|analyst|search service|forecast|anomaly|ml functions)/i },
          { label: 'Apache Iceberg & Hybrid Tables', pattern: /(iceberg|unistore|hybrid table|catalog-linked|open catalog|polaris|external volume)/i },
          { label: 'Notebooks, Streamlit, Snowpark & Git', pattern: /(notebook|workspace|streamlit|snowpark|spcs|container services|git repository|snowflake cli|sql api)/i },
          { label: 'Parameters & Connectors', pattern: /(parameter|jdbc|odbc|python connector|spark connector|statement_timeout|timezone)/i },
        ],
      },
      {
        name: 'Account Management & Governance',
        weight: 20,
        label: 'Domain 2 · 20%',
        summary:
          'RBAC/DAC/UBAC access control, secondary roles, masking & row access policies, Horizon catalog, Trust Center, authentication, resource monitors & budgets.',
        subtopics: [
          { label: 'RBAC, DAC & Future Grants', pattern: /(rbac|future grant|secondary role|ownership|access control|ubac|sysadmin|securityadmin|accountadmin|useradmin)/i },
          { label: 'Masking, Row & Projection Policies', pattern: /(masking|row access|projection policy|aggregation policy|tag-based|object tagging|privacy policy)/i },
          { label: 'Auth, MFA, Key Pair, OAuth & Network', pattern: /(mfa|network policy|key-pair|key pair|oauth|saml|sso|scim|authentication policy|programmatic access|pat\b|tri-secret)/i },
          { label: 'Horizon, Trust Center & Access History', pattern: /(horizon|trust center|access history|classification|lineage|cis benchmark|object dependencies)/i },
          { label: 'Resource Monitors & Budgets', pattern: /(resource monitor|budget|credit quota|auto_suspend|auto_resume|suspend_immediate|cost management)/i },
        ],
      },
      {
        name: 'Data Loading & Connectivity',
        weight: 18,
        label: 'Domain 3 · 18%',
        summary:
          'Internal/external stages, storage integrations, COPY INTO, Snowpipe, Snowpipe Streaming, Openflow, unloading, and semi-structured VARIANT/Iceberg ingestion.',
        subtopics: [
          { label: 'Stages, File Formats & COPY INTO', pattern: /(copy into|internal stage|external stage|storage integration|file format|purge|on_error|validation_mode|user stage|table stage)/i },
          { label: 'Snowpipe & Streaming / Openflow', pattern: /(snowpipe|auto_ingest|streaming|ingest_sdk|openflow|kafka|event notification)/i },
          { label: 'Data Unloading & Cloud Exports', pattern: /(unload|get @|copy into @|partition by|max_file_size|single = true|header = true)/i },
          { label: 'Semi-Structured VARIANT & FLATTEN', pattern: /(variant|parse_json|flatten|lateral|semi-structured|parquet|avro|orc|infer_schema|schema detection|object_construct)/i },
        ],
      },
      {
        name: 'Performance, Querying & Transformations',
        weight: 21,
        label: 'Domain 4 · 21%',
        summary:
          'Micro-partition pruning, clustering keys, search optimization, caching layers, Query Profile, Streams, Tasks, Dynamic Tables, Time Travel, Fail-safe & cloning.',
        subtopics: [
          { label: 'Clustering & Search Optimization', pattern: /(cluster|recluster|clustering_depth|search optimization|micro-partition|pruning)/i },
          { label: 'Caching Layers & Query Profile', pattern: /(result cache|warehouse cache|ssd cache|metadata cache|query profile|spilling|spill|query_history)/i },
          { label: 'Streams, Tasks & Dynamic Tables', pattern: /(stream|task|dynamic table|target_lag|serverless task|alert|system\$stream_has_data)/i },
          { label: 'Time Travel, Fail-safe & Cloning', pattern: /(time travel|fail-safe|failsafe|zero-copy|clone|transient|temporary|data_retention|undrop|at\(|before\()/i },
          { label: 'Views, Materialized Views & UDFs', pattern: /(materialized view|secure view|udf|udtf|stored procedure|caller.*rights|owner.*rights|asof join|qualify)/i },
        ],
      },
      {
        name: 'Data Collaboration',
        weight: 10,
        label: 'Domain 5 · 10%',
        summary:
          'Direct shares, Reader Accounts, Snowflake Marketplace listings, Cross-Cloud Auto-Fulfillment, Data Clean Rooms, and Account Replication / Failover Groups.',
        subtopics: [
          { label: 'Direct Shares & Reader Accounts', pattern: /(direct share|secure share|reader account|share object|reference_usage)/i },
          { label: 'Marketplace, Listings & Clean Rooms', pattern: /(marketplace|listing|data exchange|clean room|auto-fulfillment|cross-cloud|internal marketplace)/i },
          { label: 'Replication & Failover Groups', pattern: /(replication|failover group|account replication|client redirect|organization|business continuity|rpo|rto)/i },
        ],
      },
    ],
    cheatSheets: SNOWFLAKE_CORE_CHEAT_SHEETS,
  },

  {
    slug: 'snowflake-architect-ara-c01',
    companyId: 'snowflake',
    company: 'Snowflake',
    title: 'SnowPro Advanced: Architect',
    shortTitle: 'Advanced: Architect (ARA-C01)',
    examCode: 'ARA-C01',
    level: 'Advanced',
    prerequisite: 'Requires active SnowPro Core Certification',
    description:
      'Scenario-driven architecture exam covering multi-account topologies, org governance, security boundaries, cross-cloud DR, Lakehouse/Iceberg design, and cost optimization at scale.',
    dataUrl: '/data/certs/snowflake-architect-ara-c01.json',
    storageKey: 'tj:cert:snowflake-architect:v1',
    historySlugPrefix: 'cert-snowflake-architect',
    mockQuestionCount: 65,
    mockDurationMinutes: 115,
    passPct: 75,
    scaledMax: 1000,
    passScaledTarget: 750,
    heroTags: ['Advanced', 'ARA-C01', '65 Scenarios'],
    domains: [
      {
        name: 'Account & Security Architecture',
        weight: 30,
        label: 'Domain 1 · 30%',
        summary: 'Multi-account design vs single-account isolation, ORGADMIN, PrivateLink, Tri-Secret Secure, OAuth/SCIM, and policy governance.',
        subtopics: [
          { label: 'Multi-Account & Organization Topology', pattern: /(orgadmin|multi-account|organization|environment|isolation|business critical)/i },
          { label: 'Network Isolation & Tri-Secret Secure', pattern: /(privatelink|private link|psc|tri-secret|cmk|network policy|security integration)/i },
          { label: 'Enterprise RBAC & Tag-Based Governance', pattern: /(rbac|database role|masking|row access|projection|tag-based|scim|oauth)/i },
        ],
      },
      {
        name: 'Snowflake Architecture Solutions',
        weight: 30,
        label: 'Domain 2 · 30%',
        summary: 'Apache Iceberg, Unistore Hybrid Tables, Data Mesh, Marketplace & Cross-Cloud Auto-Fulfillment, Failover Groups, and Client Redirect.',
        subtopics: [
          { label: 'Failover Groups, DR & Client Redirect', pattern: /(failover|replication|rpo|rto|client redirect|disaster recovery|connection)/i },
          { label: 'Iceberg, Hybrid Tables & Native Apps', pattern: /(iceberg|hybrid table|unistore|native app|spcs|external volume|catalog)/i },
          { label: 'Data Mesh & Cross-Cloud Sharing', pattern: /(share|clean room|auto-fulfillment|marketplace|reader account|reference_usage)/i },
        ],
      },
      {
        name: 'Data Engineering Architecture',
        weight: 20,
        label: 'Domain 3 · 20%',
        summary: 'Medallion pipelines, Dynamic Tables vs Streams+Tasks, Snowpipe Streaming, Openflow, Snowpark, and Cortex integration patterns.',
        subtopics: [
          { label: 'Streaming, Openflow & Ingestion Design', pattern: /(snowpipe|streaming|openflow|copy into|stage|external table)/i },
          { label: 'Dynamic Tables, DAGs & Snowpark', pattern: /(dynamic table|stream|task|snowpark|cortex|stored procedure)/i },
        ],
      },
      {
        name: 'Performance Optimization & Cost Controls',
        weight: 20,
        label: 'Domain 4 · 20%',
        summary: 'Workload isolation, Gen 2 / Multi-Cluster sizing, QAS, Search Optimization vs Clustering, Budgets & FinOps observability.',
        subtopics: [
          { label: 'Pruning, Clustering & Search Opt', pattern: /(clustering|search optimization|micro-partition|materialized view|spilling)/i },
          { label: 'FinOps, Budgets & Warehouse Sizing', pattern: /(budget|resource monitor|credit|metering|gen ?2|qas|scaling)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'Multi-Account vs Single-Account Decision Criteria',
        domain: 'Domain 1 · Account Topology',
        columns: ['Driver', 'Recommended Topology', 'Architectural Rationale'],
        rows: [
          ['Strict Prod / Non-Prod Blast Radius', 'Separate Accounts per Environment', 'Isolates ACCOUNTADMIN/ORGADMIN blast radius, network policies, and cost centers'],
          ['Business Unit Cross-Cloud Latency', 'Multi-Account + Auto-Fulfillment / Replication', 'Keep compute local to cloud region while syncing governed data products'],
          ['High Joint Ad-Hoc Joins Across Teams', 'Single Account with Database + Role Isolation', 'Avoids cross-account replication lag & enables zero-copy joins inside one region'],
          ['HIPAA / PCI Compliance Scope', 'Dedicated Business Critical Account', 'Enforces PrivateLink, Tri-Secret Secure & strict CMK isolation'],
        ],
      },
      {
        title: 'DR Continuity Matrix (RPO / RTO)',
        domain: 'Domain 2 · Business Continuity',
        columns: ['Capability', 'Min Edition', 'Supports Account Objects & Failover Promotion'],
        rows: [
          ['Replication Group (Read-Only)', 'Standard', 'Replicates DBs/shares read-only; no automatic R/W promotion'],
          ['Failover Group', 'Business Critical', 'Snapshots DBs + Users/Roles/Grants/Policies together; supports PRIMARY promotion'],
          ['Client Redirect', 'Business Critical', 'Seamless DNS connection endpoint failover without changing BI/ETL URLs'],
        ],
      },
    ],
  },

  {
    slug: 'snowflake-data-engineer-dea-c02',
    companyId: 'snowflake',
    company: 'Snowflake',
    title: 'SnowPro Advanced: Data Engineer',
    shortTitle: 'Advanced: Data Engineer (DEA-C02)',
    examCode: 'DEA-C02',
    level: 'Advanced',
    prerequisite: 'Requires active SnowPro Core Certification',
    description:
      'Advanced pipeline design covering Snowpipe Streaming, Openflow, Dynamic Tables, Streams & Tasks DAGs, Snowpark Python/Scala, Iceberg, CI/CD, and large-scale SQL tuning.',
    dataUrl: '/data/certs/snowflake-data-engineer-dea-c02.json',
    storageKey: 'tj:cert:snowflake-de:v1',
    historySlugPrefix: 'cert-snowflake-de',
    mockQuestionCount: 65,
    mockDurationMinutes: 115,
    passPct: 75,
    scaledMax: 1000,
    passScaledTarget: 750,
    heroTags: ['Advanced', 'DEA-C02', 'Pipelines & Snowpark'],
    domains: [
      {
        name: 'Data Movement & Streaming Ingestion',
        weight: 28,
        label: 'Domain 1 · 28%',
        summary: 'COPY INTO optimization, Snowpipe REST/event automation, Snowpipe Streaming SDK/Kafka, Openflow & External Tables.',
        subtopics: [
          { label: 'Snowpipe & Snowpipe Streaming', pattern: /(snowpipe|streaming|offset_token|ingest|kafka|openflow)/i },
          { label: 'Stages, Schemas & Bulk Loading', pattern: /(copy into|infer_schema|schema_evolution|storage integration|stage|partition by)/i },
        ],
      },
      {
        name: 'Performance Optimization & Storage',
        weight: 24,
        label: 'Domain 2 · 24%',
        summary: 'Query Profile bottlenecks, spilling, clustering keys, Search Optimization, Materialized Views & Apache Iceberg tradeoffs.',
        subtopics: [
          { label: 'Query Profile, Spilling & Joins', pattern: /(spilling|query profile|exploding join|pruning|qas|gen ?2)/i },
          { label: 'Clustering, SOS & Iceberg Storage', pattern: /(clustering|search optimization|materialized view|iceberg|micro-partition)/i },
        ],
      },
      {
        name: 'Data Transformation, Snowpark & Pipelines',
        weight: 32,
        label: 'Domain 3 · 32%',
        summary: 'Dynamic Tables, Streams & Task DAGs, Snowpark DataFrames, UDFs/UDTFs, Stored Procedures, semi-structured ETL & Git CI/CD.',
        subtopics: [
          { label: 'Dynamic Tables, Streams & Task DAGs', pattern: /(dynamic table|target_lag|stream|task|finalize|alert|stale)/i },
          { label: 'Snowpark, UDFs & Stored Procedures', pattern: /(snowpark|udf|udtf|stored procedure|caller|owner|vectorized|pandas|modin)/i },
          { label: 'Semi-Structured ETL & SQL Constructs', pattern: /(flatten|variant|asof|qualify|merge|pivot|git|snowflake cli)/i },
        ],
      },
      {
        name: 'Data Security, Monitoring & Governance',
        weight: 16,
        label: 'Domain 4 · 16%',
        summary: 'Pipeline RBAC, masking/row access policies in ETL, Data Metric Functions, Access History lineage & cost attribution.',
        subtopics: [
          { label: 'Data Quality DMFs & Lineage', pattern: /(dmf|data metric|access_history|lineage|copy_history|task_history)/i },
          { label: 'Pipeline Governance & Cost Attribution', pattern: /(masking|row access|future grant|credit|serverless|query_attribution)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'Snowflake Pipeline Orchestration Selector',
        domain: 'Domain 3 · Transformations',
        columns: ['Construct', 'Execution Model', 'Best Exam Use Case'],
        rows: [
          ['Dynamic Table', 'Declarative SQL + TARGET_LAG', 'Medallion pipelines needing automatic incremental joins/aggregations without manual Stream/Task glue'],
          ['Stream + Task', 'Imperative CDC + Schedule/DAG', 'Complex procedural stored-proc/MERGE logic, external notifications, or multi-target conditional branching'],
          ['Materialized View', 'Single-table pre-computed index', 'Transparent BI query rewrite over one base table with aggregations/filters'],
          ['Snowpipe Streaming', 'Row-level channel API', 'Continuous sub-5s ingestion from Kafka/Spark without writing intermediate files'],
        ],
      },
    ],
  },

  {
    slug: 'snowflake-admin-ada-c01',
    companyId: 'snowflake',
    company: 'Snowflake',
    title: 'SnowPro Advanced: Administrator',
    shortTitle: 'Advanced: Administrator (ADA-C01)',
    examCode: 'ADA-C01',
    level: 'Advanced',
    prerequisite: 'Requires active SnowPro Core Certification',
    description:
      'Deep platform administration covering RBAC/DAC/UBAC, Horizon Trust Center, Network & Auth Policies, Tri-Secret Secure, Replication/Failover, and Account Usage auditing.',
    dataUrl: '/data/certs/snowflake-admin-ada-c01.json',
    storageKey: 'tj:cert:snowflake-admin:v1',
    historySlugPrefix: 'cert-snowflake-admin',
    mockQuestionCount: 65,
    mockDurationMinutes: 115,
    passPct: 75,
    scaledMax: 1000,
    passScaledTarget: 750,
    heroTags: ['Advanced', 'ADA-C01', 'Security & Ops'],
    domains: [
      {
        name: 'Security, Authentication & Network Controls',
        weight: 30,
        label: 'Domain 1 · 30%',
        summary: 'Authentication policies, MFA/Passkeys, OAuth, SAML SSO, SCIM, Key-Pair/PATs, Network Rules & Policies, PrivateLink, and Tri-Secret Secure.',
        subtopics: [
          { label: 'Auth Policies, OAuth, SCIM & PATs', pattern: /(authentication policy|oauth|scim|saml|sso|mfa|key-pair|pat\b|programmatic access)/i },
          { label: 'Network Rules, PrivateLink & Encryption', pattern: /(network rule|network policy|privatelink|tri-secret|rekey|tls|ocsp)/i },
        ],
      },
      {
        name: 'Account Management & Access Governance',
        weight: 30,
        label: 'Domain 2 · 30%',
        summary: 'RBAC hierarchy, Managed Access Schemas, Ownership transfers, Secondary roles, Masking/Row Access/Projection policies, Tags, and Trust Center.',
        subtopics: [
          { label: 'RBAC, Ownership & Future Grants', pattern: /(rbac|ownership|copy current grants|future grant|managed access|secondary role|database role)/i },
          { label: 'Horizon Policies, Tags & Trust Center', pattern: /(masking|row access|projection|aggregation|tag|trust center|classify)/i },
        ],
      },
      {
        name: 'Cost Management, Monitoring & Observability',
        weight: 22,
        label: 'Domain 3 · 22%',
        summary: 'Resource Monitors, Budgets, WAREHOUSE_METERING_HISTORY, QUERY_ATTRIBUTION_HISTORY, ACCESS_HISTORY & Event Tables.',
        subtopics: [
          { label: 'Resource Monitors & Budgets', pattern: /(resource monitor|budget|suspend_immediate|credit|metering|query_attribution)/i },
          { label: 'Account Usage & Event Auditing', pattern: /(account_usage|access_history|login_history|information_schema|event table|query_history)/i },
        ],
      },
      {
        name: 'Data Protection, Replication & Continuity',
        weight: 18,
        label: 'Domain 4 · 18%',
        summary: 'Time Travel retention floors, Fail-safe, Zero-Copy Clone grant preservation, Account/Failover Groups, and Organization operations.',
        subtopics: [
          { label: 'Failover Groups & Client Redirect', pattern: /(failover|replication|client redirect|orgadmin|organization)/i },
          { label: 'Time Travel, Locks & Cloning Grants', pattern: /(time travel|min_data_retention|fail-safe|clone|copy grants|parameter)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'Parameter & Policy Precedence Rules',
        domain: 'Domain 1 & 2 · Governance',
        columns: ['Control Type', 'Precedence Order (Lowest -> Highest)', 'Admin Gotcha'],
        rows: [
          ['Network Policies', 'Account -> Security Integration -> User', 'A user-level Network Policy completely overrides the Account policy for that user'],
          ['System Parameters', 'Account -> User -> Session -> Object', 'Object-level MIN_DATA_RETENTION_TIME_IN_DAYS acts as a floor overriding lower settings'],
          ['Future Grants', 'Database-Level -> Schema-Level', 'Schema-level future grants take precedence over DB-level future grants on objects created in that schema'],
        ],
      },
    ],
  },

  {
    slug: 'snowflake-analyst-daa-c01',
    companyId: 'snowflake',
    company: 'Snowflake',
    title: 'SnowPro Advanced: Data Analyst',
    shortTitle: 'Advanced: Data Analyst (DAA-C01)',
    examCode: 'DAA-C01',
    level: 'Advanced',
    prerequisite: 'Requires active SnowPro Core Certification',
    description:
      'Advanced SQL analytics, statistical & window functions, Cortex Analyst, Snowsight dashboards, Streamlit apps, data preparation, and BI query tuning.',
    dataUrl: '/data/certs/snowflake-analyst-daa-c01.json',
    storageKey: 'tj:cert:snowflake-analyst:v1',
    historySlugPrefix: 'cert-snowflake-analyst',
    mockQuestionCount: 65,
    mockDurationMinutes: 115,
    passPct: 75,
    scaledMax: 1000,
    passScaledTarget: 750,
    heroTags: ['Advanced', 'DAA-C01', 'BI & Analytics'],
    domains: [
      {
        name: 'SQL Data Preparation & Transformation',
        weight: 30,
        label: 'Domain 1 · 30%',
        summary: 'Window functions, QUALIFY, ASOF JOIN, GROUPING SETS/ROLLUP/CUBE, PIVOT/UNPIVOT, LATERAL FLATTEN, and data cleaning.',
        subtopics: [
          { label: 'Window Functions, QUALIFY & ASOF JOIN', pattern: /(qualify|window|row_number|rank|lag|lead|asof|match_recognize|frame)/i },
          { label: 'Semi-Structured & Reshaping SQL', pattern: /(flatten|variant|pivot|unpivot|grouping sets|rollup|cube|try_cast)/i },
        ],
      },
      {
        name: 'Data Analysis, Statistics & Time-Series',
        weight: 28,
        label: 'Domain 2 · 28%',
        summary: 'Approximate cardinality (HLL), percentiles, statistical correlations, anomaly/forecasting ML functions, and Cortex AI analytics.',
        subtopics: [
          { label: 'Descriptive Stats & Approx Functions', pattern: /(approx_count_distinct|hll|percentile|stddev|corr|covar|ratio_to_report|sample)/i },
          { label: 'Cortex Analyst & ML Insights', pattern: /(cortex analyst|forecast|anomaly|top_insights|copilot|sentiment)/i },
        ],
      },
      {
        name: 'Visualization, Snowsight & Streamlit Apps',
        weight: 24,
        label: 'Domain 3 · 24%',
        summary: 'Snowsight interactive filters, dashboards, scheduled alerts, Streamlit in Snowflake apps, and BI connector performance.',
        subtopics: [
          { label: 'Snowsight Dashboards & Filters', pattern: /(snowsight|dashboard|filter|chart|tile|alert|role)/i },
          { label: 'Streamlit & BI Connectors', pattern: /(streamlit|power bi|tableau|directquery|jdbc|odbc|result cache)/i },
        ],
      },
      {
        name: 'Governance, Performance & Data Quality',
        weight: 18,
        label: 'Domain 4 · 18%',
        summary: 'Result caching for BI concurrency, Dynamic/Materialized views, masking/aggregation policy impact on analytics, and DMFs.',
        subtopics: [
          { label: 'BI Caching & Query Acceleration', pattern: /(result cache|multi-cluster|materialized view|dynamic table|clustering|search optimization)/i },
          { label: 'Masking, Aggregation Policies & Privacy', pattern: /(masking|aggregation policy|row access|projection policy|secure view|dmf)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'High-Yield Snowflake Analytics SQL Clauses',
        domain: 'Domain 1 · SQL Analytics',
        columns: ['Clause / Function', 'Purpose', 'Exam Tip'],
        rows: [
          ['QUALIFY', 'Filters results after window functions compute', 'Replaces subquery wrappers around ROW_NUMBER()/RANK()'],
          ['ASOF JOIN', 'Matches each row to nearest preceding/following timestamp', 'Ideal for IoT ticks, financial quotes & feature backfill'],
          ['GROUP BY ALL', 'Automatically groups by all non-aggregate SELECT expressions', 'Simplifies wide BI queries cleanly'],
          ['MIN_BY / MAX_BY', 'Returns value of col A from row where col B is min/max', 'Avoids extra window sort for top/bottom attribute lookups'],
        ],
      },
    ],
  },

  {
    slug: 'snowflake-datascience-mlops',
    companyId: 'snowflake',
    company: 'Snowflake',
    title: 'SnowPro Advanced: Data Scientist & MLOps',
    shortTitle: 'Advanced: Data Science / MLOps',
    examCode: 'DSA-C03',
    level: 'Advanced',
    prerequisite: 'Requires active SnowPro Core Certification',
    description:
      'End-to-end ML engineering in Snowflake: Feature Store, Model Registry, Snowpark ML, Notebooks on Container Runtime, SPCS GPU inference, Experiment Tracking & monitoring.',
    dataUrl: '/data/certs/snowflake-datascience-mlops.json',
    storageKey: 'tj:cert:snowflake-mlops:v1',
    historySlugPrefix: 'cert-snowflake-mlops',
    mockQuestionCount: 65,
    mockDurationMinutes: 115,
    passPct: 75,
    scaledMax: 1000,
    passScaledTarget: 750,
    heroTags: ['Advanced', 'DSA-C03 / MLOps', 'MLOps & Snowpark ML'],
    domains: [
      {
        name: 'Data Preparation & Feature Store Engineering',
        weight: 28,
        label: 'Domain 1 · 28%',
        summary: 'Snowpark DataFrames, Pandas on Snowflake (Modin), Snowflake Feature Store (Entities, FeatureViews, Dynamic Tables), and ASOF training generation.',
        subtopics: [
          { label: 'Feature Store, Entities & Training Sets', pattern: /(feature store|entity|featureview|feature_view|generate_training_set|asof|dynamic table)/i },
          { label: 'Snowpark ML & Pandas on Snowflake', pattern: /(snowpark|modin|pandas on snowflake|preprocessing|onehot|standardscaler|imputation)/i },
        ],
      },
      {
        name: 'Model Training, Notebooks & Compute Runtimes',
        weight: 26,
        label: 'Domain 2 · 26%',
        summary: 'Snowflake Notebooks (Warehouse vs Container Runtime), Snowpark-Optimized Warehouses, distributed XGBoost/PyTorch, and Hyperparameter tuning.',
        subtopics: [
          { label: 'Notebooks & Snowpark-Optimized Compute', pattern: /(notebook|container runtime|snowpark-optimized|gpu|compute pool|anaconda)/i },
          { label: 'Built-in ML Functions & Tuning', pattern: /(forecast|anomaly|classification|top_insights|xgboost|cross_validation|gridsearch)/i },
        ],
      },
      {
        name: 'Model Registry, Inference & SPCS Deployment',
        weight: 28,
        label: 'Domain 3 · 28%',
        summary: 'Snowflake Model Registry versioning, batch SQL inference, SPCS real-time REST endpoints, Vectorized Python UDFs & Cortex Fine-Tuning.',
        subtopics: [
          { label: 'Model Registry & Versioning', pattern: /(model registry|log_model|version|predict|alias|artifact)/i },
          { label: 'SPCS, Batch UDFs & Real-Time Serving', pattern: /(spcs|container services|endpoint|vectorized|udf|fine-tune|finetune)/i },
        ],
      },
      {
        name: 'Model Monitoring, Governance & MLOps CI/CD',
        weight: 18,
        label: 'Domain 4 · 18%',
        summary: 'ML Observability, drift detection, Experiment Tracking, Git integration, RBAC on models/stages, and data privacy.',
        subtopics: [
          { label: 'Drift Detection & ML Observability', pattern: /(drift|observability|monitor|experiment|lineage|metric|psi|accuracy)/i },
          { label: 'ML Governance, Security & Git CI/CD', pattern: /(git|rbac|network|external access|secret|snowflake cli)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'Snowflake Compute Options for ML Workloads',
        domain: 'Domain 2 & 3 · Compute Runtimes',
        columns: ['Compute Tier', 'Hardware Advantage', 'Best ML / MLOps Workload'],
        rows: [
          ['Snowpark-Optimized Warehouse', '16x memory-to-CPU ratio (Medium+)', 'Single-node scikit-learn / XGBoost training on large in-memory datasets'],
          ['Notebooks Container Runtime', 'Preinstalled PyTorch/ML stack + GPU/CPU pools', 'Distributed deep learning, custom pip packages & interactive GPU experiments'],
          ['SPCS Compute Pool', 'Custom Docker/OCI containers on CPU or NVIDIA GPUs', 'Real-time HTTP inference endpoints, vLLM serving & custom microservices'],
        ],
      },
    ],
  },

  {
    slug: 'snowflake-genai-specialty',
    companyId: 'snowflake',
    company: 'Snowflake',
    title: 'SnowPro Specialty: Generative AI',
    shortTitle: 'Specialty: Generative AI (GES-C02)',
    examCode: 'GES-C02',
    level: 'Specialty',
    description:
      'Specialized Snowflake GenAI credential covering Cortex LLM functions, Cortex Search RAG, Cortex Analyst semantic models, Document AI, Cortex Guard, Agents & Governance.',
    dataUrl: '/data/certs/snowflake-genai-specialty.json',
    storageKey: 'tj:cert:snowflake-genai:v1',
    historySlugPrefix: 'cert-snowflake-genai',
    mockQuestionCount: 60,
    mockDurationMinutes: 85,
    passPct: 75,
    scaledMax: 1000,
    passScaledTarget: 750,
    heroTags: ['Specialty', 'GES-C02', 'Cortex & RAG'],
    domains: [
      {
        name: 'Snowflake Cortex LLM & Multimodal Functions',
        weight: 32,
        label: 'Domain 1 · 32%',
        summary: 'COMPLETE / AI_COMPLETE, structured JSON outputs, multimodal TO_FILE, EMBED_TEXT, PARSE_DOCUMENT, CLASSIFY_TEXT, TRANSLATE & Fine-Tuning.',
        subtopics: [
          { label: 'COMPLETE, Multimodal & Structured Outputs', pattern: /(complete|to_file|response_format|temperature|max_tokens|multimodal)/i },
          { label: 'Embeddings, Document AI & Parse Docs', pattern: /(embed|document ai|parse_document|summarize|translate|classify_text|finetune)/i },
        ],
      },
      {
        name: 'Cortex Search, RAG & Cortex Analyst',
        weight: 30,
        label: 'Domain 2 · 30%',
        summary: 'Hybrid vector + keyword indexing, chunking, VECTOR data type & distance metrics, Cortex Analyst YAML semantic models, Verified Queries & Cortex Agents.',
        subtopics: [
          { label: 'Cortex Search & Vector RAG', pattern: /(cortex search|vector|cosine|l2|rag|chunk|target_lag|attributes)/i },
          { label: 'Cortex Analyst, Semantic Models & Agents', pattern: /(cortex analyst|semantic model|yaml|verified quer|agent|copilot)/i },
        ],
      },
      {
        name: 'AI Governance, Security & Guardrails',
        weight: 22,
        label: 'Domain 3 · 22%',
        summary: 'CORTEX_USER role, RBAC on Search/Models, Cortex Guard safety filtering, cross-region inference controls, zero-retention guarantees & prompt privacy.',
        subtopics: [
          { label: 'Cortex RBAC, Cross-Region & Privacy', pattern: /(cortex_user|cross_region|model_allowlist|rbac|masking|row access|zero)/i },
          { label: 'Cortex Guard & Responsible AI', pattern: /(guard|guardrails|hallucination|pii|safety|injection)/i },
        ],
      },
      {
        name: 'GenAI Apps, Evaluation & Cost Controls',
        weight: 16,
        label: 'Domain 4 · 16%',
        summary: 'Streamlit conversational UIs, SPCS self-hosted LLMs, TruLens/AI Observability evals, token metering (`CORTEX_FUNCTIONS_USAGE_HISTORY`).',
        subtopics: [
          { label: 'LLM Cost Metering & Evaluation', pattern: /(token|usage_history|metering|eval|groundedness|observability|latency)/i },
          { label: 'Streamlit & SPCS Model Hosting', pattern: /(streamlit|spcs|vllm|huggingface|model registry|compute pool)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'Snowflake Cortex AI Building Blocks',
        domain: 'Domain 1 & 2 · Cortex Architecture',
        columns: ['Service / Function', 'Input Type', 'Best Exam Use Case'],
        rows: [
          ['CORTEX.COMPLETE / AI_COMPLETE', 'Prompt + optional JSON schema or TO_FILE image', 'Reasoning, extraction, classification & structured JSON generation'],
          ['Cortex Search', 'Unstructured text + filter columns', 'Managed hybrid vector + keyword RAG engine kept fresh via TARGET_LAG'],
          ['Cortex Analyst', 'Structured Snowflake tables + YAML semantic model', 'High-accuracy natural-language-to-SQL over governed business metrics'],
          ['Document AI / PARSE_DOCUMENT', 'PDFs / images / DOCX on stage', 'OCR + layout/key-value extraction from invoices, contracts & forms'],
        ],
      },
    ],
  },

  {
    slug: 'snowflake-native-apps',
    companyId: 'snowflake',
    company: 'Snowflake',
    title: 'SnowPro Specialty: Native Apps',
    shortTitle: 'Specialty: Native Apps (NAS-C02)',
    examCode: 'NAS-C02',
    level: 'Specialty',
    description:
      'Specialized credential on designing, securing, testing, distributing, and monetizing applications built with the Snowflake Native App Framework and SPCS.',
    dataUrl: '/data/certs/snowflake-native-apps.json',
    storageKey: 'tj:cert:snowflake-native-apps:v1',
    historySlugPrefix: 'cert-snowflake-native-apps',
    mockQuestionCount: 60,
    mockDurationMinutes: 85,
    passPct: 75,
    scaledMax: 1000,
    passScaledTarget: 750,
    heroTags: ['Specialty', 'NAS-C02', 'Apps & Monetization'],
    domains: [
      {
        name: 'Native App Architecture & Manifest Design',
        weight: 30,
        label: 'Domain 1 · 30%',
        summary: 'Application Package, Application object, manifest.yml, setup.sql lifecycle, versioned releases/patches, and Streamlit/Snowpark bundling.',
        subtopics: [
          { label: 'Application Package, Manifest & Setup', pattern: /(application package|manifest\.yml|setup\.sql|version|patch|release directive)/i },
          { label: 'Streamlit & Snowpark Inside Apps', pattern: /(streamlit|stored procedure|udf|snowpark|stage|reference_usage)/i },
        ],
      },
      {
        name: 'Security, Permissions & Consumer Trust',
        weight: 28,
        label: 'Domain 2 · 28%',
        summary: 'Privilege requests, Object References, Application Roles, owner-side IP protection, automated security scan & Event Table telemetry.',
        subtopics: [
          { label: 'Application Roles, References & Privileges', pattern: /(application role|reference|privileges|grant|consumer|provider)/i },
          { label: 'Security Scan, Telemetry & Logs', pattern: /(security scan|event table|telemetry|logging|trace|external access)/i },
        ],
      },
      {
        name: 'Native Apps with Snowpark Container Services',
        weight: 20,
        label: 'Domain 3 · 20%',
        summary: 'Apps with containers (`containers` manifest block), image registries, consumer compute pools, service endpoints & GPU specs.',
        subtopics: [
          { label: 'SPCS Containers & Image Registry', pattern: /(spcs|container|image repository|compute pool|service|endpoint|spec)/i },
        ],
      },
      {
        name: 'Distribution, Upgrades & Marketplace Monetization',
        weight: 22,
        label: 'Domain 4 · 22%',
        summary: 'Private vs Public listings, Cross-Cloud Auto-Fulfillment, upgrade rollover/state preservation, Snowflake CLI (`snow app`), pricing & trials.',
        subtopics: [
          { label: 'Listings, Auto-Fulfillment & Billing', pattern: /(marketplace|listing|auto-fulfillment|monetiz|billing|pricing|trial)/i },
          { label: 'Deployment, Upgrades & Snow CLI', pattern: /(snow app|upgrade|release|schema|rollback|state)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'Provider vs Consumer Boundary in Native Apps',
        domain: 'Domain 1 & 2 · App Lifecycle',
        columns: ['Component', 'Who Controls It', 'Key Security Rule'],
        rows: [
          ['Application Package & Code', 'Provider', 'SQL/Python logic & Streamlit code live inside package versions; consumer cannot inspect protected source'],
          ['Application Database & Compute', 'Consumer', 'Runs inside consumer account using consumer virtual warehouses / compute pools'],
          ['Object Access & Privileges', 'Consumer-approved via Manifest', 'Consumer explicitly grants table/warehouse references and assigns Application Roles'],
        ],
      },
    ],
  },

  // =========================================================
  // DATABRICKS
  // =========================================================
  {
    slug: 'databricks-de-associate',
    companyId: 'databricks',
    company: 'Databricks',
    title: 'Databricks Certified Data Engineer Associate',
    shortTitle: 'Databricks DE Associate',
    examCode: 'DEB-Assoc',
    level: 'Associate / Core',
    description:
      'Lakehouse architecture, Apache Spark SQL/PySpark, Delta Lake ACID transactions & liquid clustering, Lakeflow Jobs / DLT, Auto Loader, and Unity Catalog governance.',
    dataUrl: '/data/certs/databricks-de-associate.json',
    storageKey: 'tj:cert:databricks-de-assoc:v1',
    historySlugPrefix: 'cert-databricks-de',
    mockQuestionCount: 45,
    mockDurationMinutes: 90,
    passPct: 70,
    scaledMax: 100,
    passScaledTarget: 70,
    heroTags: ['Databricks', 'Delta Lake & Unity Catalog', 'Lakehouse'],
    domains: [
      {
        name: 'Databricks Intelligence Platform & Delta Lake',
        weight: 22,
        label: 'Domain 1 · 22%',
        summary: 'Lakehouse control vs data plane, cluster types (All-Purpose vs Job Compute), Delta Lake ACID log, Time Travel, OPTIMIZE/VACUUM & Liquid Clustering.',
        subtopics: [
          { label: 'Control vs Data Plane & Clusters', pattern: /(all-purpose|job cluster|serverless|photon|control plane|data plane)/i },
          { label: 'Delta Lake Log, Vacuum & Clustering', pattern: /(delta|_delta_log|vacuum|optimize|zorder|liquid clustering|time travel)/i },
        ],
      },
      {
        name: 'Data Ingestion & Incremental Processing',
        weight: 26,
        label: 'Domain 2 · 26%',
        summary: 'COPY INTO, Auto Loader (`cloudFiles`), Structured Streaming (`availableNow`, checkpoints), Managed vs External tables & Medallion Bronze/Silver/Gold.',
        subtopics: [
          { label: 'Auto Loader & COPY INTO', pattern: /(auto loader|cloudfiles|copy into|schema evolution|rescue|_rescued_data)/i },
          { label: 'Streaming, Medallion & Table Types', pattern: /(streaming|availablenow|checkpoint|medallion|bronze|silver|gold|managed table|external table)/i },
        ],
      },
      {
        name: 'Data Transformation, DLT & Lakeflow Jobs',
        weight: 30,
        label: 'Domain 3 · 30%',
        summary: 'PySpark/Spark SQL transformations, Views/UDFs, Delta Live Tables (Streaming Tables, Materialized Views, Expectations), and Lakeflow Workflow orchestration.',
        subtopics: [
          { label: 'Delta Live Tables & Expectations', pattern: /(delta live|dlt|expect|drop row|fail update|streaming table|materialized view)/i },
          { label: 'Lakeflow Workflows, DABs & PySpark', pattern: /(workflow|lakeflow|job|task|asset bundle|dab|pyspark|merge into|cdf)/i },
        ],
      },
      {
        name: 'Unity Catalog Governance & Security',
        weight: 22,
        label: 'Domain 4 · 22%',
        summary: 'Three-level namespace (`catalog.schema.table`), metastores, external locations, service principals, row filters/column masks, and Databricks SQL Warehouses.',
        subtopics: [
          { label: 'Unity Catalog 3-Level Governance', pattern: /(unity catalog|metastore|three-level|external location|storage credential|grant|lineage)/i },
          { label: 'Databricks SQL, Alerts & Serverless', pattern: /(sql warehouse|dashboard|alert|system tables|ci\/cd|git folder)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'Auto Loader vs COPY INTO vs DLT',
        domain: 'Domain 2 & 3 · Ingestion',
        columns: ['Tool', 'Scale & File Discovery', 'Best Exam Choice'],
        rows: [
          ['COPY INTO', 'Directory listing · Idempotent batch SQL', 'Small-to-medium batches (~thousands of files) in pure SQL'],
          ['Auto Loader (cloudFiles)', 'Notification / incremental RocksDB state', 'Millions of cloud files, automatic schema inference & rescue column'],
          ['Delta Live Tables (DLT)', 'Declarative Bronze/Silver/Gold pipeline', 'Managed quality expectations, lineage & automated cluster scaling'],
        ],
      },
    ],
  },

  {
    slug: 'databricks-genai-associate',
    companyId: 'databricks',
    company: 'Databricks',
    title: 'Databricks Certified Generative AI Engineer Associate',
    shortTitle: 'Databricks GenAI Associate',
    examCode: 'GenAI-Assoc',
    level: 'Associate / Core',
    description:
      'Production RAG systems, Vector Search, Mosaic AI Model Serving, Agent Framework tool calling, MLflow LLM Evaluation & Unity Catalog AI governance.',
    dataUrl: '/data/certs/databricks-genai-associate.json',
    storageKey: 'tj:cert:databricks-genai:v1',
    historySlugPrefix: 'cert-databricks-genai',
    mockQuestionCount: 45,
    mockDurationMinutes: 90,
    passPct: 70,
    scaledMax: 100,
    passScaledTarget: 70,
    heroTags: ['Databricks', 'Mosaic AI & RAG', 'MLflow Eval'],
    domains: [
      {
        name: 'Design & Prepare Data for RAG Applications',
        weight: 26,
        label: 'Domain 1 · 26%',
        summary: 'Document parsing/chunking strategies, embedding models, Databricks Vector Search indexes (Delta Sync vs Direct Vector Access) & metadata filtering.',
        subtopics: [
          { label: 'Chunking, Parsing & Embeddings', pattern: /(chunk|overlap|embedding|pdf|token|context window)/i },
          { label: 'Mosaic AI Vector Search', pattern: /(vector search|delta sync|direct vector|hybrid search|rerank)/i },
        ],
      },
      {
        name: 'Application Development & Agents',
        weight: 30,
        label: 'Domain 2 · 30%',
        summary: 'Prompt engineering, LangChain/Mosaic AI Agent Framework, Unity Catalog SQL/Python tool calling, guardrails & `ai_query()`.',
        subtopics: [
          { label: 'Prompts, Chain Design & ai_query()', pattern: /(prompt|few-shot|ai_query|system prompt|temperature|structured)/i },
          { label: 'Tool-Calling Agents & Guardrails', pattern: /(agent|tool|uc function|guardrail|safety|langchain)/i },
        ],
      },
      {
        name: 'Assembling & Deploying LLM Pipelines',
        weight: 22,
        label: 'Domain 3 · 22%',
        summary: 'Mosaic AI Model Serving endpoints, Foundation Model APIs vs External Models vs Provisioned Throughput, AI Gateway & MLflow model logging.',
        subtopics: [
          { label: 'Model Serving, Provisioned Throughput & Gateway', pattern: /(model serving|provisioned throughput|foundation model|ai gateway|rate limit|external model)/i },
          { label: 'MLflow Registration & PyFunc', pattern: /(mlflow|unity catalog|pyfunc|signature|trace|log_model)/i },
        ],
      },
      {
        name: 'Evaluation, Monitoring & Governance',
        weight: 22,
        label: 'Domain 4 · 22%',
        summary: 'MLflow LLM Evaluation, LLM-as-a-Judge metrics (faithfulness, groundedness, relevance), Inference Tables, Review App & PII security.',
        subtopics: [
          { label: 'MLflow LLM Evaluation & Judges', pattern: /(evaluate|groundedness|faithfulness|relevance|review app|llm-as-a-judge)/i },
          { label: 'Inference Tables, PII & Cost', pattern: /(inference table|pii|payload logging|latency|token cost)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'Databricks Model Serving Endpoint Types',
        domain: 'Domain 3 · Serving',
        columns: ['Endpoint Type', 'Billing Model', 'When to Choose'],
        rows: [
          ['Foundation Model Pay-per-Token', 'Per input/output token', 'Prototyping & burst workloads on Meta Llama / BGE / DBRX'],
          ['Provisioned Throughput', 'Dedicated tokens/sec capacity', 'Production SLAs, predictable latency & fine-tuned/large weights'],
          ['External Model Endpoint', 'Pass-through via AI Gateway', 'Centralized rate-limiting/governance for OpenAI, Anthropic or Azure OpenAI'],
        ],
      },
    ],
  },

  // =========================================================
  // MICROSOFT
  // =========================================================
  {
    slug: 'microsoft-dp-600',
    companyId: 'microsoft',
    company: 'Microsoft',
    title: 'Microsoft Fabric Analytics Engineer Associate',
    shortTitle: 'Fabric Analytics Engineer (DP-600)',
    examCode: 'DP-600',
    level: 'Associate / Core',
    description:
      'End-to-end analytics on Microsoft Fabric: OneLake shortcuts, Lakehouse vs Warehouse, Power Query & PySpark/SQL prep, Direct Lake semantic models, DAX & ALM.',
    dataUrl: '/data/certs/microsoft-dp-600.json',
    storageKey: 'tj:cert:microsoft-dp-600:v1',
    historySlugPrefix: 'cert-microsoft-dp600',
    mockQuestionCount: 50,
    mockDurationMinutes: 100,
    passPct: 70,
    scaledMax: 1000,
    passScaledTarget: 700,
    heroTags: ['Microsoft Fabric', 'DP-600', 'Direct Lake & DAX'],
    domains: [
      {
        name: 'Prepare & Transform Data in Fabric',
        weight: 45,
        label: 'Domain 1 · 45%',
        summary: 'OneLake, Lakehouse vs Data Warehouse selection, Shortcuts, Dataflows Gen2, Pipelines, T-SQL, PySpark/Delta Parquet optimization & V-Order.',
        subtopics: [
          { label: 'OneLake, Shortcuts & Lakehouse vs Warehouse', pattern: /(onelake|shortcut|lakehouse|warehouse|sql analytics endpoint|mirroring)/i },
          { label: 'Dataflows Gen2, Pipelines & Notebooks', pattern: /(dataflow|pipeline|notebook|pyspark|t-sql|v-order|delta)/i },
        ],
      },
      {
        name: 'Implement & Manage Semantic Models',
        weight: 30,
        label: 'Domain 2 · 30%',
        summary: 'Import vs DirectQuery vs Direct Lake storage modes, framing/fallback behavior, star schema relationships, DAX calculations, Calculation Groups, RLS & OLS.',
        subtopics: [
          { label: 'Direct Lake, Import & Fallback Rules', pattern: /(direct lake|directquery|import mode|fallback|framing|star schema|cardinality)/i },
          { label: 'DAX, Calculation Groups & VertiPaq Tuning', pattern: /(dax|calculate|calculation group|vertipaq|tabular editor|field parameter|incremental refresh)/i },
        ],
      },
      {
        name: 'Maintain, Secure & Deploy Analytics Solutions',
        weight: 25,
        label: 'Domain 3 · 25%',
        summary: 'Workspace roles, RLS/OLS/CLS, Purview sensitivity labels, Git integration, Deployment Pipelines, and Capacity Metrics tuning.',
        subtopics: [
          { label: 'Security (Workspace Roles, RLS & OLS)', pattern: /(rls|row-level|ols|object-level|workspace role|sensitivity label|purview)/i },
          { label: 'Git Integration, ALM & Capacity Metrics', pattern: /(git|deployment pipeline|alm|xmla|capacity metrics|cu\b)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'Fabric Semantic Model Storage Modes',
        domain: 'Domain 2 · Semantic Models',
        columns: ['Mode', 'Where Data Lives', 'Key Exam Catch'],
        rows: [
          ['Direct Lake', 'OneLake Delta Parquet columns loaded straight into VertiPaq memory', 'Falls back to DirectQuery if SQL views or unsupported T-SQL rules exist unless configured'],
          ['Import', 'Cached snapshot inside Power BI model', 'Fastest DAX queries but requires scheduled refreshes and duplicates OneLake storage'],
          ['DirectQuery', 'Zero copy; sends live SQL per visual', 'Highest latency & source load; useful only for real-time requirements'],
        ],
      },
    ],
  },

  {
    slug: 'microsoft-dp-700',
    companyId: 'microsoft',
    company: 'Microsoft',
    title: 'Microsoft Fabric Data Engineer Associate',
    shortTitle: 'Fabric Data Engineer (DP-700)',
    examCode: 'DP-700',
    level: 'Associate / Core',
    description:
      'Production data engineering in Microsoft Fabric: Eventhouse & KQL real-time intelligence, Eventstreams, Spark/Data Factory orchestration, CI/CD, security & monitoring.',
    dataUrl: '/data/certs/microsoft-dp-700.json',
    storageKey: 'tj:cert:microsoft-dp-700:v1',
    historySlugPrefix: 'cert-microsoft-dp700',
    mockQuestionCount: 50,
    mockDurationMinutes: 100,
    passPct: 70,
    scaledMax: 1000,
    passScaledTarget: 700,
    heroTags: ['Microsoft Fabric', 'DP-700', 'Spark & KQL Streaming'],
    domains: [
      {
        name: 'Implement & Manage Analytics Data Solutions',
        weight: 35,
        label: 'Domain 1 · 35%',
        summary: 'Workspace governance, OneLake security, Private Link, Git/Deployment pipelines, REST APIs, and Fabric lifecycle/capacity controls.',
        subtopics: [
          { label: 'OneLake Governance, Security & Networking', pattern: /(onelake|workspace|private link|managed identity|rls|cls|dynamic data masking|endorsement)/i },
          { label: 'CI/CD, Deployment Pipelines & Lifecycle', pattern: /(git|deployment pipeline|fabric-cicd|api|parameter rule|workspace variable)/i },
        ],
      },
      {
        name: 'Ingest, Transform & Stream Data',
        weight: 40,
        label: 'Domain 2 · 40%',
        summary: 'Data Factory Copy Activity, Mirroring, Eventstreams, Real-Time Intelligence Eventhouse & KQL, Spark Structured Streaming, T-SQL & Medallion patterns.',
        subtopics: [
          { label: 'Eventhouse, KQL & Eventstreams', pattern: /(eventhouse|eventstream|kql|real-time|update policy|activator)/i },
          { label: 'Spark, Data Factory Pipelines & Mirroring', pattern: /(spark|copy activity|mirroring|watermark|cdc|shortcut|medallion)/i },
        ],
      },
      {
        name: 'Monitor & Optimize Data Engineering',
        weight: 25,
        label: 'Domain 3 · 25%',
        summary: 'Monitoring Hub, Spark UI/autotune/resource profiles, Delta compaction/V-Order, Warehouse QPI/statistics & pipeline error handling.',
        subtopics: [
          { label: 'Spark & Delta Performance Tuning', pattern: /(v-order|optimize|vacuum|liquid clustering|skew|broadcast|native execution|shuffle)/i },
          { label: 'Monitoring Hub, Alerts & Diagnostics', pattern: /(monitoring hub|capacity metrics|throttling|retry|query insights|dmv)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'Fabric Compute Engine Selection (DP-700)',
        domain: 'Domain 2 · Ingestion & Compute',
        columns: ['Store / Engine', 'Query Language', 'Best Workload Fit'],
        rows: [
          ['Fabric Lakehouse', 'PySpark / Spark SQL / T-SQL Read-Only Endpoint', 'Unstructured + structured Medallion engineering & ML notebooks'],
          ['Fabric Data Warehouse', 'Full Transactional T-SQL (DML + DDL)', 'Enterprise SQL warehousing, multi-table ACID transactions & stored procs'],
          ['Eventhouse (KQL DB)', 'KQL (Kusto Query Language) & T-SQL subset', 'High-velocity telemetry, JSON logs & sub-second time-series streaming'],
        ],
      },
    ],
  },

  // =========================================================
  // AMAZON WEB SERVICES (AWS)
  // =========================================================
  {
    slug: 'aws-dea-c01',
    companyId: 'aws',
    company: 'Amazon Web Services (AWS)',
    title: 'AWS Certified Data Engineer – Associate',
    shortTitle: 'AWS Data Engineer (DEA-C01)',
    examCode: 'DEA-C01',
    level: 'Associate / Core',
    description:
      'Ingesting, transforming, modeling, operating, and securing petabyte-scale data on AWS using Glue, EMR, Kinesis, Redshift, Athena, S3 & Lake Formation.',
    dataUrl: '/data/certs/aws-dea-c01.json',
    storageKey: 'tj:cert:aws-dea-c01:v1',
    historySlugPrefix: 'cert-aws-dea',
    mockQuestionCount: 65,
    mockDurationMinutes: 130,
    passPct: 72,
    scaledMax: 1000,
    passScaledTarget: 720,
    heroTags: ['AWS', 'DEA-C01', 'Glue, Redshift & Kinesis'],
    domains: [
      {
        name: 'Data Ingestion and Transformation',
        weight: 34,
        label: 'Domain 1 · 34%',
        summary: 'Kinesis Data Streams/Firehose, MSK, DMS CDC, AppFlow, AWS Glue ETL & DataBrew, EMR/Spark, Lambda & Step Functions orchestration.',
        subtopics: [
          { label: 'Streaming & CDC (Kinesis, MSK, DMS)', pattern: /(kinesis|firehose|msk|kafka|dms|cdc|shard|appflow)/i },
          { label: 'Batch ETL & Orchestration (Glue, EMR, MWAA)', pattern: /(glue|emr|spark|step functions|mwaa|airflow|databrew|dynamicframe)/i },
        ],
      },
      {
        name: 'Data Store Management',
        weight: 26,
        label: 'Domain 2 · 26%',
        summary: 'Amazon S3 partitioning/storage tiers, Apache Iceberg on S3, Redshift distribution/sort keys & Serverless, DynamoDB & Glue Data Catalog schemas.',
        subtopics: [
          { label: 'S3 Data Lake, Parquet & Iceberg', pattern: /(s3|parquet|iceberg|lifecycle|partition|athena|glue catalog|crawler)/i },
          { label: 'Redshift, DynamoDB & Modeling', pattern: /(redshift|distkey|sortkey|spectrum|zero-etl|dynamodb|ttl)/i },
        ],
      },
      {
        name: 'Data Operations and Support',
        weight: 22,
        label: 'Domain 3 · 22%',
        summary: 'EventBridge automation, CloudWatch metrics & DLQs, Glue Data Quality (DQDL), Athena query tuning & replayable pipeline recovery.',
        subtopics: [
          { label: 'Monitoring, CloudWatch & Resilience', pattern: /(cloudwatch|eventbridge|dlq|dead-letter|bookmark|retry|cloudtrail)/i },
          { label: 'Data Quality, Tuning & Replay', pattern: /(data quality|dqdl|compaction|small file|shuffle|wlm|concurrency scaling)/i },
        ],
      },
      {
        name: 'Data Security and Governance',
        weight: 18,
        label: 'Domain 4 · 18%',
        summary: 'IAM roles & S3 policies, AWS Lake Formation fine-grained row/column/cell access, KMS encryption, Macie PII discovery & VPC endpoints.',
        subtopics: [
          { label: 'Lake Formation, IAM & KMS', pattern: /(lake formation|lf-tag|kms|iam|macie|row-level|column-level|vpc endpoint)/i },
          { label: 'Audit Logging & Secrets Manager', pattern: /(secrets manager|cloudtrail|tls|s3 block public|cross-account)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'AWS Ingestion & Warehouse Distribution Matrix',
        domain: 'Domain 1 & 2 · AWS Data Engineering',
        columns: ['AWS Service', 'Core Strength', 'Exam Gotcha'],
        rows: [
          ['Kinesis Data Streams vs Firehose', 'Streams = custom real-time consumers (24h–365d retention); Firehose = zero-code delivery to S3/Redshift', 'Firehose buffers by size (1–128 MB) or time (0–900s), not sub-100ms'],
          ['AWS Glue Job Bookmarks', 'Tracks previously processed S3 objects / JDBC keys', 'Requires `job.init()` / `job.commit()` and DynamicFrames to skip processed files'],
          ['Redshift Distribution Styles', 'KEY (colocate joins), ALL (small dims), EVEN / AUTO', 'Use KEY on the largest common join key with high cardinality to avoid broadcast/redistribution'],
        ],
      },
    ],
  },

  {
    slug: 'aws-saa-c03',
    companyId: 'aws',
    company: 'Amazon Web Services (AWS)',
    title: 'AWS Certified Solutions Architect – Associate',
    shortTitle: 'AWS Solutions Architect (SAA-C03)',
    examCode: 'SAA-C03',
    level: 'Associate / Core',
    description:
      'Designing secure, resilient, high-performing, and cost-optimized distributed cloud architectures across VPC, IAM, EC2, Containers, Serverless, S3, RDS & CloudFront.',
    dataUrl: '/data/certs/aws-saa-c03.json',
    storageKey: 'tj:cert:aws-saa-c03:v1',
    historySlugPrefix: 'cert-aws-saa',
    mockQuestionCount: 65,
    mockDurationMinutes: 130,
    passPct: 72,
    scaledMax: 1000,
    passScaledTarget: 720,
    heroTags: ['AWS', 'SAA-C03', 'Cloud Architecture'],
    domains: [
      {
        name: 'Design Secure Architectures',
        weight: 30,
        label: 'Domain 1 · 30%',
        summary: 'IAM roles/policies, Organizations SCPs, VPC Security Groups vs NACLs, PrivateLink/NAT/Gateway endpoints, KMS, Secrets Manager & WAF/Shield.',
        subtopics: [
          { label: 'IAM, Organizations, SCPs & KMS', pattern: /(iam|scp|organizations|kms|sts|cognito|secrets manager|waf|shield)/i },
          { label: 'VPC, Security Groups, NACLs & Endpoints', pattern: /(vpc|security group|nacl|privatelink|nat gateway|vpc endpoint|transit gateway|vpn)/i },
        ],
      },
      {
        name: 'Design Resilient Architectures',
        weight: 26,
        label: 'Domain 2 · 26%',
        summary: 'Multi-AZ vs Multi-Region failover, Route 53 routing policies, SQS/SNS/EventBridge decoupling, Auto Scaling, RDS Multi-AZ/Read Replicas & Backup/DR.',
        subtopics: [
          { label: 'Decoupling, Multi-AZ & DR Strategies', pattern: /(multi-az|sqs|sns|eventbridge|pilot light|warm standby|backup|route 53)/i },
          { label: 'Auto Scaling, ELB & Stateful Resilience', pattern: /(alb|nlb|auto scaling|read replica|aurora|dynamodb|global table)/i },
        ],
      },
      {
        name: 'Design High-Performing Architectures',
        weight: 24,
        label: 'Domain 3 · 24%',
        summary: 'CloudFront & Global Accelerator, ElastiCache/DAX, EFS vs EBS vs FSx storage selection, Lambda vs ECS/Fargate, and DynamoDB/RDS tuning.',
        subtopics: [
          { label: 'Storage Selection (EBS, EFS, FSx, S3)', pattern: /(ebs|efs|fsx|s3 transfer|s3 express|iops|gp3|throughput)/i },
          { label: 'Caching, Edge & Compute Performance', pattern: /(cloudfront|elasticache|dax|global accelerator|lambda|fargate|ecs|placement group)/i },
        ],
      },
      {
        name: 'Design Cost-Optimized Architectures',
        weight: 20,
        label: 'Domain 4 · 20%',
        summary: 'EC2 Savings Plans vs Spot vs Reserved, S3 Intelligent-Tiering & Glacier classes, Serverless right-sizing, NAT/egress reduction & Budgets.',
        subtopics: [
          { label: 'Compute Purchasing & S3 Tiering', pattern: /(spot|savings plan|reserved|intelligent-tiering|glacier|lifecycle|graviton)/i },
          { label: 'Networking Costs & FinOps Controls', pattern: /(nat gateway|gateway endpoint|egress|cost explorer|budgets|compute optimizer)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'AWS VPC Connectivity & Storage Quick Picker',
        domain: 'Domain 1 & 3 · Architecture Trade-offs',
        columns: ['Requirement', 'Best AWS Service', 'Why'],
        rows: [
          ['Private S3 / DynamoDB access with zero data-processing fee', 'Gateway VPC Endpoint', 'Free routing inside VPC route table; avoids NAT Gateway GB charges'],
          ['Cross-account private SaaS endpoint exposure', 'AWS PrivateLink (Interface Endpoint)', 'Exposes service IP privately without VPC peering CIDR overlap'],
          ['Shared POSIX Linux file system across multi-AZ EC2', 'Amazon EFS', 'Elastic NFS mounted concurrently across multiple AZs'],
          ['High-performance SMB Windows file server', 'Amazon FSx for Windows File Server', 'Native NTFS, Active Directory & SMB support'],
        ],
      },
    ],
  },

  {
    slug: 'aws-aif-c01',
    companyId: 'aws',
    company: 'Amazon Web Services (AWS)',
    title: 'AWS Certified AI Practitioner',
    shortTitle: 'AWS AI Practitioner (AIF-C01)',
    examCode: 'AIF-C01',
    level: 'Foundational',
    description:
      'Foundational AI, ML, and Generative AI credential covering Amazon Bedrock, Knowledge Bases RAG, Agents, Guardrails, SageMaker, prompt engineering & responsible AI.',
    dataUrl: '/data/certs/aws-aif-c01.json',
    storageKey: 'tj:cert:aws-aif-c01:v1',
    historySlugPrefix: 'cert-aws-aif',
    mockQuestionCount: 65,
    mockDurationMinutes: 90,
    passPct: 70,
    scaledMax: 1000,
    passScaledTarget: 700,
    heroTags: ['AWS', 'AIF-C01', 'Bedrock & Responsible AI'],
    domains: [
      {
        name: 'Fundamentals of AI, ML & Generative AI',
        weight: 30,
        label: 'Domain 1 · 30%',
        summary: 'Supervised/unsupervised/RL fundamentals, precision/recall/F1, tokens/transformers/diffusion models, and AWS managed AI services (Rekognition, Comprehend, Textract).',
        subtopics: [
          { label: 'ML Lifecycle, Metrics & Transformers', pattern: /(supervised|unsupervised|precision|recall|overfitting|transformer|token|diffusion)/i },
          { label: 'Managed AWS AI Services', pattern: /(rekognition|comprehend|textract|polly|transcribe|translate|kendra|personalize)/i },
        ],
      },
      {
        name: 'Foundation Models & Amazon Bedrock',
        weight: 36,
        label: 'Domain 2 · 36%',
        summary: 'Prompt engineering (zero/few-shot, CoT), RAG with Bedrock Knowledge Bases, Fine-Tuning vs Continued Pre-training, Bedrock Agents & SageMaker JumpStart.',
        subtopics: [
          { label: 'Bedrock Knowledge Bases, RAG & Agents', pattern: /(bedrock|knowledge base|rag|agent|opensearch|titan|claude)/i },
          { label: 'Prompting, Fine-Tuning & SageMaker', pattern: /(prompt|zero-shot|few-shot|fine-tun|temperature|top-p|sagemaker|jumpstart)/i },
        ],
      },
      {
        name: 'Responsible AI, Security & Governance',
        weight: 34,
        label: 'Domain 3 · 34%',
        summary: 'Bedrock Guardrails, prompt injection prevention, bias/explainability (`SageMaker Clarify`), Model Cards, data privacy (`zero data training`), and compliance.',
        subtopics: [
          { label: 'Guardrails, Privacy & Security', pattern: /(guardrail|prompt injection|pii|kms|vpc|privacy|iam)/i },
          { label: 'Fairness, Explainability & Evaluation', pattern: /(clarify|model card|bias|hallucination|rouge|bertscore|human-in-the-loop)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'Customizing LLMs on AWS: Decision Guide',
        domain: 'Domain 2 · Bedrock & SageMaker',
        columns: ['Approach', 'Cost & Effort', 'When to Pick on the Exam'],
        rows: [
          ['Prompt Engineering', 'Lowest', 'Task already solvable by changing instructions/examples without updating weights'],
          ['RAG (Bedrock Knowledge Bases)', 'Low–Medium', 'Need up-to-date private company facts, citations & reduced hallucination'],
          ['Fine-Tuning (Labeled Data)', 'Medium', 'Need specialized tone, format compliance, or domain classification'],
          ['Continued Pre-Training', 'High', 'Massive unlabeled domain corpus (legal, biotech) to teach vocabulary'],
        ],
      },
    ],
  },

  // =========================================================
  // DBT LABS
  // =========================================================
  {
    slug: 'dbt-analytics-engineer',
    companyId: 'dbt',
    company: 'dbt Labs',
    title: 'dbt Analytics Engineering Certification',
    shortTitle: 'dbt Analytics Engineer',
    examCode: 'dbt-AE',
    level: 'Associate / Core',
    description:
      'Modular SQL modeling, incremental strategies, Jinja/macros, generic/singular/unit tests, source freshness, Mesh cross-project refs, state deferral & Slim CI.',
    dataUrl: '/data/certs/dbt-analytics-engineer.json',
    storageKey: 'tj:cert:dbt-ae:v1',
    historySlugPrefix: 'cert-dbt-ae',
    mockQuestionCount: 65,
    mockDurationMinutes: 120,
    passPct: 65,
    scaledMax: 100,
    passScaledTarget: 65,
    heroTags: ['dbt Labs', 'SQL & Jinja Modeling', 'Slim CI & Mesh'],
    domains: [
      {
        name: 'Developing & Optimizing dbt Models',
        weight: 35,
        label: 'Domain 1 · 35%',
        summary: 'Materializations (`view`, `table`, `incremental`, `ephemeral`, `materialized_view`), incremental strategies (`merge`, `append`, `delete+insert`), Jinja, `is_incremental()` & packages.',
        subtopics: [
          { label: 'Materializations & Incremental Strategies', pattern: /(materializ|incremental|is_incremental|unique_key|ephemeral|merge|delete\+insert|full-refresh)/i },
          { label: 'Jinja, Macros, Hooks & Packages', pattern: /(jinja|macro|hook|on-run-start|var\(|ref\(|source\(|dbt_utils|packages\.yml)/i },
        ],
      },
      {
        name: 'Implementing Tests & Data Contracts',
        weight: 25,
        label: 'Domain 2 · 25%',
        summary: 'Generic tests (`unique`, `not_null`, `accepted_values`, `relationships`), singular tests, unit tests, severity/store_failures, and model contracts.',
        subtopics: [
          { label: 'Generic, Singular & Unit Tests', pattern: /(test|unit test|singular|generic|severity|warn|store_failures|relationships)/i },
          { label: 'Sources, Freshness & Data Contracts', pattern: /(freshness|loaded_at_field|contract|enforce|access|public|private)/i },
        ],
      },
      {
        name: 'Debugging, Lineage & Project Governance',
        weight: 22,
        label: 'Domain 3 · 22%',
        summary: 'DAG graph selectors (`+model`, `model+`, `@model`), compiled SQL vs target artifacts (`manifest.json`), documentation, exposures & dbt Mesh cross-project `ref()`.',
        subtopics: [
          { label: 'Node Selectors, Artifacts & Debugging', pattern: /(selector|manifest\.json|run_results|compiled|target\/|exposure|mesh|version)/i },
        ],
      },
      {
        name: 'State Operations, Snapshots & Slim CI',
        weight: 18,
        label: 'Domain 4 · 18%',
        summary: 'SCD Type 2 Snapshots (`timestamp` vs `check`), `--state` & `--defer`, `state:modified+` Slim CI jobs, and dbt Cloud / Git CI workflows.',
        subtopics: [
          { label: 'Snapshots, State Deferral & Slim CI', pattern: /(snapshot|scd|state:modified|defer|--state|slim ci|dbt retry|clone)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'dbt Materializations & Node Selectors',
        domain: 'Domain 1 & 3 · Core dbt Concepts',
        columns: ['Syntax / Type', 'Behavior', 'Common Exam Question'],
        rows: [
          ['ephemeral', 'Compiled as a CTE inside downstream models; no warehouse object', 'Cannot be selected directly by BI tools or referenced via `dbt show` easily'],
          ['incremental + --full-refresh', 'Drops/replaces target table ignoring `is_incremental()` blocks', 'Required after adding new columns without `on_schema_change`'],
          ['state:modified+ --defer', 'Runs modified models & their downstream children, resolving untouched parents from prod manifest', 'Core mechanism behind Slim CI cost savings'],
          ['dbt snapshot', 'Captures Type-2 SCD history (`dbt_valid_from`, `dbt_valid_to`)', 'Prefer `timestamp` strategy over `check` when a reliable `updated_at` column exists'],
        ],
      },
    ],
  },

  // =========================================================
  // HASHICORP & CNCF
  // =========================================================
  {
    slug: 'hashicorp-terraform-003',
    companyId: 'cloud-native',
    company: 'HashiCorp & CNCF',
    title: 'HashiCorp Certified: Terraform Associate',
    shortTitle: 'Terraform Associate (TA-003)',
    examCode: 'TA-003',
    level: 'Associate / Core',
    description:
      'Infrastructure as Code with HCL: core workflow (`init/plan/apply/destroy`), remote state & locking, modules, workspaces, dynamic blocks, `moved`/`import`, and HCP Terraform.',
    dataUrl: '/data/certs/hashicorp-terraform-003.json',
    storageKey: 'tj:cert:hashicorp-terraform:v1',
    historySlugPrefix: 'cert-hashicorp-terraform',
    mockQuestionCount: 57,
    mockDurationMinutes: 60,
    passPct: 70,
    scaledMax: 100,
    passScaledTarget: 70,
    heroTags: ['HashiCorp', 'TA-003 / IaC', 'State & Modules'],
    domains: [
      {
        name: 'IaC Concepts & Core Terraform Workflow',
        weight: 28,
        label: 'Domain 1 · 28%',
        summary: 'Declarative IaC, idempotency, provider plugins & `.terraform.lock.hcl`, `init`, `fmt`, `validate`, `plan`, `apply`, `destroy`, and `replace`.',
        subtopics: [
          { label: 'Core CLI Workflow & Lock Files', pattern: /(terraform init|terraform plan|terraform apply|lock\.hcl|validate|fmt|taint|replace)/i },
          { label: 'Providers & Multi-Region Aliasing', pattern: /(provider|alias|required_providers|version constraint|~>|plugin)/i },
        ],
      },
      {
        name: 'Terraform State & Remote Backends',
        weight: 28,
        label: 'Domain 2 · 28%',
        summary: 'State purpose, sensitive plaintext state risks, remote state locking (`S3` / HCP Terraform), `terraform state` commands, `import` blocks & `moved` refactoring.',
        subtopics: [
          { label: 'State Locking, Secrets & Backends', pattern: /(state|backend|locking|sensitive|terraform_remote_state|refresh)/i },
          { label: 'Import, Moved Blocks & Workspaces', pattern: /(import|moved|workspace|state mv|state rm|drift)/i },
        ],
      },
      {
        name: 'HCL Configuration, Variables & Modules',
        weight: 30,
        label: 'Domain 3 · 30%',
        summary: 'Variables/precedence, outputs, `for_each` vs `count`, `dynamic` blocks, lifecycle rules (`create_before_destroy`, `prevent_destroy`), functions & child modules.',
        subtopics: [
          { label: 'Variables, Outputs & Expressions', pattern: /(variable|tfvars|output|locals|for_each|count|dynamic|splat|sensitive)/i },
          { label: 'Modules & Lifecycle Meta-Arguments', pattern: /(module|source|lifecycle|create_before_destroy|prevent_destroy|ignore_changes|depends_on)/i },
        ],
      },
      {
        name: 'HCP Terraform & Enterprise Governance',
        weight: 14,
        label: 'Domain 4 · 14%',
        summary: 'HCP Terraform workspaces, Private Registry, Sentinel/OPA policy-as-code, Run Tasks, RBAC teams & VCS-driven workflows.',
        subtopics: [
          { label: 'HCP Terraform, Sentinel & Private Registry', pattern: /(hcp terraform|terraform cloud|sentinel|opa|private registry|vcs|run task)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'Terraform Meta-Arguments & Refactoring',
        domain: 'Domain 2 & 3 · State & HCL',
        columns: ['Construct', 'Behavior', 'Exam Best Practice'],
        rows: [
          ['count vs for_each', 'count indexes by integer list position; for_each indexes by map/set key', 'Prefer `for_each` to prevent cascading recreate when a middle item is removed'],
          ['moved { ... } block', 'Updates resource address inside state cleanly during refactor', 'Safer declarative alternative to manual `terraform state mv` across teams'],
          ['import { ... } block', 'Generates config (`-generate-config-out`) and adopts existing cloud resources', 'Brings unmanaged cloud resources into state cleanly during `plan/apply`'],
        ],
      },
    ],
  },

  {
    slug: 'cncf-ckad',
    companyId: 'cloud-native',
    company: 'HashiCorp & CNCF',
    title: 'Certified Kubernetes Application Developer',
    shortTitle: 'Kubernetes Developer (CKAD)',
    examCode: 'CKAD',
    level: 'Associate / Core',
    description:
      'Kubernetes workload engineering: Pods, multi-container sidecars/init, ConfigMaps/Secrets, RBAC & SecurityContexts, Services/Ingress/NetworkPolicies, Deployments, Jobs & Probes.',
    dataUrl: '/data/certs/cncf-ckad.json',
    storageKey: 'tj:cert:cncf-ckad:v1',
    historySlugPrefix: 'cert-cncf-ckad',
    mockQuestionCount: 40,
    mockDurationMinutes: 120,
    passPct: 66,
    scaledMax: 100,
    passScaledTarget: 66,
    heroTags: ['CNCF / Kubernetes', 'CKAD', 'Cloud-Native Apps'],
    domains: [
      {
        name: 'Application Design, Build & Multi-Container Pods',
        weight: 20,
        label: 'Domain 1 · 20%',
        summary: 'Container images, init containers, sidecars, Jobs/CronJobs, PersistentVolumeClaims & ephemeral emptyDir volumes.',
        subtopics: [
          { label: 'Multi-Container Pods, Init & Jobs', pattern: /(initcontainer|sidecar|ambassador|job|cronjob|emptydir|pvc|persistentvolume)/i },
          { label: 'Container Images, Commands & Args', pattern: /(entrypoint|command|args|dockerfile|multi-stage|distroless)/i },
        ],
      },
      {
        name: 'Application Deployment & Rollouts',
        weight: 20,
        label: 'Domain 2 · 20%',
        summary: 'Deployments (`RollingUpdate` vs `Recreate`), rollbacks, Blue/Green & Canary traffic patterns, Helm charts & Kustomize overlays.',
        subtopics: [
          { label: 'Deployments, Rollbacks & Strategies', pattern: /(deployment|rollout|maxsurge|maxunavailable|blue\/green|canary|helm|kustomize)/i },
        ],
      },
      {
        name: 'Application Environment, Configuration & Security',
        weight: 25,
        label: 'Domain 3 · 25%',
        summary: 'ConfigMaps, Secrets, Resource Requests/Limits/QoS, ServiceAccounts, RBAC (`Role/RoleBinding`), SecurityContext, and CRDs/Operators.',
        subtopics: [
          { label: 'ConfigMaps, Secrets & Resources/QoS', pattern: /(configmap|secret|requests|limits|qos|guaranteed|oomkilled|crd|quota)/i },
          { label: 'RBAC, ServiceAccounts & SecurityContext', pattern: /(serviceaccount|rbac|rolebinding|securitycontext|runasnonroot|capabilities|readonlyroot)/i },
        ],
      },
      {
        name: 'Services, Ingress & Network Policies',
        weight: 20,
        label: 'Domain 4 · 20%',
        summary: 'ClusterIP, NodePort, LoadBalancer, Headless services, DNS lookup formats, Ingress paths/TLS, and NetworkPolicy ingress/egress selectors.',
        subtopics: [
          { label: 'Services, DNS & Ingress Routing', pattern: /(clusterip|nodeport|loadbalancer|headless|ingress|dns|service)/i },
          { label: 'NetworkPolicies (Ingress & Egress)', pattern: /(networkpolicy|podselector|namespaceselector|cidr|ingress|egress)/i },
        ],
      },
      {
        name: 'Observability & Troubleshooting',
        weight: 15,
        label: 'Domain 5 · 15%',
        summary: 'Startup, Readiness & Liveness probes, `kubectl logs`/`exec`/`events`/`debug`, CrashLoopBackOff diagnostics & API deprecations.',
        subtopics: [
          { label: 'Probes & Pod Troubleshooting', pattern: /(liveness|readiness|startup|crashloopbackoff|imagepullbackoff|kubectl|logs|events)/i },
        ],
      },
    ],
    cheatSheets: [
      {
        title: 'Kubernetes Probes & NetworkPolicy Pitfalls',
        domain: 'Domain 4 & 5 · CKAD Essentials',
        columns: ['Feature', 'What Happens on Failure / Rule', 'Exam Trap'],
        rows: [
          ['livenessProbe', 'Kubelet restarts the container', 'Do NOT use slow DB checks here or crash loops occur; use startupProbe first'],
          ['readinessProbe', 'Pod stays running but is removed from Service Endpoints', 'Essential during warmup or temporary dependency loss'],
          ['NetworkPolicy OR vs AND', 'Multiple items in `- from:` list = OR; fields inside same item = AND', 'Combining podSelector + namespaceSelector under one `-` requires BOTH to match'],
        ],
      },
    ],
  },
];

export function getCertBySlug(slug: string): CertConfig | undefined {
  return CERTIFICATIONS.find((c) => c.slug === slug);
}
