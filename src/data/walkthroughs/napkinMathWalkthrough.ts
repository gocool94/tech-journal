import type { SystemWalkthrough } from './walkthroughTypes';

export const napkinMathWalkthrough: SystemWalkthrough = {
  mode: 'system',
  id: 'napkin-math',
  title: 'Napkin Math: Sizing PhotoShare',
  subtitle: 'Turn a product idea into servers, storage, bandwidth, and cache budgets.',
  metrics: [
    { key: 'dau', label: 'DAU', icon: 'users' },
    { key: 'avg', label: 'Avg RPS', icon: 'activity' },
    { key: 'peak', label: 'Peak RPS', icon: 'trendingUp' },
    { key: 'servers', label: 'Servers', icon: 'server' },
    { key: 'storage', label: 'Storage / yr', icon: 'database' },
  ],
  legend: ['req', 'fail', 'push'],
  goals: [
    { text: 'Daily users → requests per second', step: 1 },
    { text: 'Size for the peak, not the average', step: 2 },
    { text: 'Estimate web servers with headroom', step: 3 },
    { text: 'Project yearly & replicated storage', step: 4 },
    { text: 'Check read bandwidth & cache memory', step: 6 },
  ],
  steps: [
    {
      short: 'The brief',
      chapter: 'problem',
      title: 'Will one server do?',
      body: [
        'You are designing PhotoShare: 10M daily active users, ~20 requests each per day, and 1M photo uploads/day at 2 MB each.',
        'Before choosing databases or Kubernetes, get the order of magnitude right. Is this one machine, or a fleet?',
      ],
      callout: {
        kind: 'insight',
        text: 'Architects and interviewers both start here: rough numbers first, then pick an architecture that fits them.',
      },
      metrics: {
        dau: { value: '10M', tone: 'neutral' },
        avg: { value: '?', tone: 'neutral' },
        peak: { value: '?', tone: 'neutral' },
        servers: { value: '?', tone: 'neutral' },
        storage: { value: '?', tone: 'neutral' },
      },
      scene: {
        entities: [
          { id: 'users', kind: 'crowd', x: -5, y: 0, label: '10M DAU', sub: '~20 req / day', tone: 'slate' },
          {
            id: 'srv1',
            kind: 'server',
            x: 1,
            y: 0,
            label: 'App Server',
            sub: '1 machine',
            tone: 'blue',
            cpu: 0.25,
            tag: { text: 'enough?', tone: 'info' },
          },
        ],
        links: [{ id: 'u-s', from: 'users', to: 'srv1' }],
        flows: [{ links: ['u-s'], rate: 1.4, kind: 'req' }],
        formulaCard: {
          title: 'The brief',
          lines: [
            'PhotoShare: **10M** daily active users',
            'each makes **~20** requests/day',
            'uploads: **1M** photos/day × 2 MB',
            '# Will 1 server cope? How much disk?',
          ],
        },
      },
    },
    {
      short: 'Avg RPS',
      chapter: 'technique',
      title: 'Daily users → requests per second',
      body: [
        'Multiply users by daily actions: 10M users × 20 requests = 200M requests per day.',
        'A day has 86,400 seconds—round to 100,000 for mental math. Dividing gives roughly 2,300 requests/second on average.',
      ],
      callout: {
        kind: 'tip',
        text: 'Handy shortcut: 1M requests per day ≈ 12 requests per second.',
      },
      changes: ['+ Average load ≈ 2,300 req/s'],
      metrics: {
        dau: { value: '10M', tone: 'neutral' },
        avg: { value: '2,300/s', tone: 'good' },
        peak: { value: '?', tone: 'neutral' },
        servers: { value: '?', tone: 'neutral' },
        storage: { value: '?', tone: 'neutral' },
      },
      scene: {
        entities: [
          { id: 'users', kind: 'crowd', x: -5, y: 0, label: '10M DAU', sub: '200M req / day', tone: 'slate' },
          {
            id: 'srv1',
            kind: 'server',
            x: 1,
            y: 0,
            label: 'App Server',
            sub: '2,300 req/s',
            tone: 'blue',
            cpu: 0.78,
            tag: { text: '78% CPU', tone: 'warn' },
          },
        ],
        links: [{ id: 'u-s', from: 'users', to: 'srv1' }],
        flows: [{ links: ['u-s'], rate: 2.6, kind: 'req' }],
        formulaCard: {
          title: 'Requests per second',
          lines: [
            '10M × 20 = **200M** req/day',
            '1 day = 86,400 s  (≈ 100k)',
            '= 200M ÷ 86,400 ≈ **2,300 req/s**',
          ],
        },
      },
    },
    {
      short: 'Peak 3×',
      chapter: 'insight',
      title: 'Plan for the peak, not the average',
      body: [
        'Traffic is never flat: evening spikes and viral posts routinely hit 2–3× the daily average.',
        'At ~7,000 req/s, the single server saturates CPU, queues back up, and roughly 35% of requests time out or drop.',
      ],
      callout: {
        kind: 'warn',
        text: 'A system sized for its daily average goes down at the exact moment most people try to use it.',
      },
      changes: ['+ Peak ≈ 3 × average ≈ 7,000 req/s', '~ Single server: overloaded (drops)'],
      metrics: {
        dau: { value: '10M', tone: 'neutral' },
        avg: { value: '2,300/s', tone: 'neutral' },
        peak: { value: '7,000/s', tone: 'bad' },
        servers: { value: '1 (full)', tone: 'bad' },
        storage: { value: '?', tone: 'neutral' },
      },
      scene: {
        entities: [
          { id: 'users', kind: 'crowd', x: -5, y: 0, label: '10M DAU', sub: '7,000 req/s peak', tone: 'slate' },
          {
            id: 'srv1',
            kind: 'server',
            x: 1,
            y: 0,
            label: 'App Server',
            sub: '1,000 req/s cap',
            tone: 'orange',
            cpu: 1,
            heat: true,
            tag: { text: 'OVERLOAD', tone: 'bad' },
          },
        ],
        links: [{ id: 'u-s', from: 'users', to: 'srv1', fail: 0.35 }],
        flows: [{ links: ['u-s'], rate: 4.5, kind: 'req' }],
        formulaCard: {
          title: 'Peak traffic',
          lines: [
            'evenings run ~3× the average',
            '= 2,300 × 3 ≈ **7,000 req/s**',
            '# 1 server handles ~1,000 req/s → drops',
          ],
        },
      },
    },
    {
      short: 'Servers',
      chapter: 'solution',
      title: 'How many servers?',
      body: [
        'If a benchmark shows one server handles ~1,000 req/s, a 7,000 req/s peak requires 7 machines just to break even.',
        'Add ~30% headroom for deploys, sudden spikes, and a failed node: call it 10 servers behind a load balancer.',
      ],
      callout: {
        kind: 'tip',
        text: 'Each node now runs around ~70% busy at peak, leaving breathing room for rolling restarts.',
      },
      changes: ['+ Load Balancer + 10-server Web Tier', '~ ~70% peak load per node'],
      metrics: {
        dau: { value: '10M', tone: 'neutral' },
        avg: { value: '2,300/s', tone: 'neutral' },
        peak: { value: '7,000/s', tone: 'warn' },
        servers: { value: '10', tone: 'good' },
        storage: { value: '?', tone: 'neutral' },
      },
      scene: {
        entities: [
          { id: 'users', kind: 'crowd', x: -5.5, y: 0, label: '10M DAU', sub: '7,000 req/s', tone: 'slate' },
          { id: 'lb', kind: 'balancer', x: -1.5, y: 0, label: 'Load Balancer', sub: 'L7 router', tone: 'orange', cpu: 0.4 },
          { id: 'zone-web', kind: 'zone', x: 2.5, y: 0, w: 3.4, d: 5.4, label: 'WEB TIER · 10 SERVERS', tone: 'blue' },
          { id: 'w1', kind: 'server', x: 2.5, y: -1.8, label: 'Web 1..3', sub: '700 req/s', tone: 'blue', cpu: 0.7 },
          { id: 'w2', kind: 'server', x: 2.5, y: 0, label: 'Web 4..7', sub: '700 req/s', tone: 'blue', cpu: 0.7 },
          { id: 'w3', kind: 'server', x: 2.5, y: 1.8, label: 'Web 8..10', sub: '700 req/s', tone: 'blue', cpu: 0.7 },
        ],
        links: [
          { id: 'u-lb', from: 'users', to: 'lb' },
          { id: 'lb-w1', from: 'lb', to: 'w1' },
          { id: 'lb-w2', from: 'lb', to: 'w2' },
          { id: 'lb-w3', from: 'lb', to: 'w3' },
        ],
        flows: [
          { links: ['u-lb', 'lb-w1'], rate: 2.5, kind: 'req' },
          { links: ['u-lb', 'lb-w2'], rate: 2.5, kind: 'req' },
          { links: ['u-lb', 'lb-w3'], rate: 2.5, kind: 'req' },
        ],
        formulaCard: {
          title: 'Servers',
          lines: [
            '1 server ≈ **1,000 req/s** (load test)',
            '7,000 ÷ 1,000 = 7 servers',
            '+ ~30% headroom for spikes & failure',
            '= **10 servers**',
          ],
        },
      },
    },
    {
      short: 'Storage',
      chapter: 'technique',
      title: 'How much storage?',
      body: [
        '1M photo uploads/day × 2 MB = 2 TB every single day. Over 365 days that compounds to ~730 TB per year.',
        'With standard 3× replication so a dead disk never loses data, plan for ~2.2 PB in year one—ruling out a single database disk immediately.',
      ],
      callout: {
        kind: 'insight',
        text: 'Requests per second reset every second; stored bytes accumulate every day and never reset.',
      },
      changes: ['+ Object Storage Tier', '+ 2 TB/day → ~730 TB/yr (×3 ≈ 2.2 PB)'],
      metrics: {
        dau: { value: '10M', tone: 'neutral' },
        avg: { value: '2,300/s', tone: 'neutral' },
        peak: { value: '7,000/s', tone: 'neutral' },
        servers: { value: '10', tone: 'good' },
        storage: { value: '730 TB', tone: 'warn' },
      },
      scene: {
        entities: [
          { id: 'users', kind: 'crowd', x: -5.5, y: 0, label: '10M DAU', sub: '1M uploads/d', tone: 'slate' },
          { id: 'lb', kind: 'balancer', x: -1.8, y: 0, label: 'Load Balancer', tone: 'orange', cpu: 0.4 },
          { id: 'zone-web', kind: 'zone', x: 1.6, y: -0.6, w: 2.8, d: 4.2, label: 'WEB TIER · 10', tone: 'blue' },
          { id: 'w1', kind: 'server', x: 1.6, y: -1.5, label: 'Web 1..5', tone: 'blue', cpu: 0.65 },
          { id: 'w2', kind: 'server', x: 1.6, y: 0.5, label: 'Web 6..10', tone: 'blue', cpu: 0.65 },
          { id: 'db', kind: 'db', x: 5.5, y: -0.5, label: 'Object Store', sub: '2.2 PB (×3)', tone: 'violet', tag: { text: '+2 TB/d', tone: 'info' } },
        ],
        links: [
          { id: 'u-lb', from: 'users', to: 'lb' },
          { id: 'lb-w1', from: 'lb', to: 'w1' },
          { id: 'lb-w2', from: 'lb', to: 'w2' },
          { id: 'w1-db', from: 'w1', to: 'db' },
          { id: 'w2-db', from: 'w2', to: 'db' },
        ],
        flows: [
          { links: ['u-lb', 'lb-w1', 'w1-db'], rate: 2.2, kind: 'req' },
          { links: ['u-lb', 'lb-w2', 'w2-db'], rate: 2.2, kind: 'req' },
        ],
        formulaCard: {
          title: 'Storage',
          lines: [
            '1M photos × 2 MB = **2 TB/day**',
            '× 365 days ≈ **730 TB/year**',
            '× 3 replicas ≈ **2.2 PB**',
          ],
        },
      },
    },
    {
      short: 'Bandwidth',
      chapter: 'technique',
      title: 'How much network?',
      body: [
        'Uploads are small (~20 MB/s ingress), but reads dominate: 10M users × 100 thumbnail views/day × 200 KB = 200 TB/day egress.',
        '200 TB ÷ 100,000 s ≈ 2 GB/s (16 Gbit/s average, ~48 Gbit/s peak). Offload image delivery to a CDN instead of burning app-server NICs.',
      ],
      callout: {
        kind: 'insight',
        text: 'Read-heavy media apps saturate network bandwidth long before CPU. Always estimate bytes out, not just RPS.',
      },
      changes: ['+ Edge CDN for media reads', '+ ~16 Gbit/s average egress'],
      metrics: {
        dau: { value: '10M', tone: 'neutral' },
        avg: { value: '2,300/s', tone: 'neutral' },
        peak: { value: '7,000/s', tone: 'neutral' },
        servers: { value: '10', tone: 'good' },
        storage: { value: '730 TB', tone: 'neutral' },
      },
      scene: {
        entities: [
          { id: 'users', kind: 'crowd', x: -5.5, y: 0, label: '10M DAU', sub: '100 views/d', tone: 'slate' },
          { id: 'cdn', kind: 'cdn', x: -2.2, y: 2.5, label: 'Edge CDN', sub: '16 Gbit/s out', tone: 'teal', tag: { text: '95% hit', tone: 'good' } },
          { id: 'lb', kind: 'balancer', x: -1.6, y: -1.0, label: 'Load Balancer', tone: 'orange', cpu: 0.35 },
          { id: 'w1', kind: 'server', x: 1.8, y: -1.6, label: 'Web Tier (10)', tone: 'blue', cpu: 0.55 },
          { id: 'db', kind: 'db', x: 5.2, y: 0.2, label: 'Object Store', sub: 'Origin', tone: 'violet' },
        ],
        links: [
          { id: 'u-lb', from: 'users', to: 'lb' },
          { id: 'lb-w1', from: 'lb', to: 'w1' },
          { id: 'w1-db', from: 'w1', to: 'db' },
          { id: 'db-cdn', from: 'db', to: 'cdn', dashed: true },
          { id: 'cdn-u', from: 'cdn', to: 'users' },
        ],
        flows: [
          { links: ['u-lb', 'lb-w1', 'w1-db'], rate: 1.8, kind: 'req' },
          { links: ['db-cdn', 'cdn-u'], rate: 3.4, kind: 'push' },
        ],
        formulaCard: {
          title: 'Bytes per second',
          lines: [
            'in:  2 TB/d ÷ 100k s ≈ 20 MB/s',
            'out: 10M × 100 × 200 KB = **200 TB/d**',
            '     ≈ 2 GB/s = **16 Gbit/s** → CDN',
          ],
        },
      },
    },
    {
      short: 'Cache RAM',
      chapter: 'solution',
      title: 'Will hot metadata fit in memory?',
      body: [
        'Feeds constantly read user profiles and today’s fresh photo metadata. Profiles: 10M × 2 KB = 20 GB. Today’s uploads: 1M × 1 KB = 1 GB.',
        '21 GB total fits comfortably inside the RAM of a single Redis instance (plus one replica for failover). No exotic distributed cache needed.',
      ],
      callout: {
        kind: 'tip',
        text: 'Napkin math often proves a component is smaller than you feared—saving months of premature over-engineering.',
      },
      changes: ['+ Cache Tier: ~21 GB hot RAM', '+ Complete starter architecture'],
      metrics: {
        dau: { value: '10M', tone: 'neutral' },
        avg: { value: '2,300/s', tone: 'neutral' },
        peak: { value: '7,000/s', tone: 'neutral' },
        servers: { value: '10 + 2', tone: 'good' },
        storage: { value: '21 GB RAM', tone: 'good' },
      },
      scene: {
        entities: [
          { id: 'users', kind: 'crowd', x: -5.5, y: 0, label: '10M DAU', tone: 'slate' },
          { id: 'cdn', kind: 'cdn', x: -2.2, y: 2.6, label: 'Edge CDN', sub: '200 TB/d', tone: 'teal' },
          { id: 'lb', kind: 'balancer', x: -1.6, y: -1.0, label: 'Load Balancer', tone: 'orange', cpu: 0.35 },
          { id: 'w1', kind: 'server', x: 1.6, y: -1.4, label: 'Web Tier (10)', tone: 'blue', cpu: 0.5 },
          { id: 'cache', kind: 'cache', x: 4.5, y: -2.3, label: 'Redis Cache', sub: '21 GB RAM', tone: 'green', tag: { text: 'fits 1 box', tone: 'good' } },
          { id: 'db', kind: 'db', x: 5.2, y: 0.6, label: 'DB + Store', sub: '2.2 PB/yr', tone: 'violet' },
        ],
        links: [
          { id: 'u-lb', from: 'users', to: 'lb' },
          { id: 'lb-w1', from: 'lb', to: 'w1' },
          { id: 'w1-cache', from: 'w1', to: 'cache' },
          { id: 'w1-db', from: 'w1', to: 'db' },
          { id: 'db-cdn', from: 'db', to: 'cdn', dashed: true },
          { id: 'cdn-u', from: 'cdn', to: 'users' },
        ],
        flows: [
          { links: ['u-lb', 'lb-w1', 'w1-cache'], rate: 2.8, kind: 'req' },
          { links: ['w1-db'], rate: 1.2, kind: 'req' },
          { links: ['db-cdn', 'cdn-u'], rate: 3.0, kind: 'push' },
        ],
        formulaCard: {
          title: 'Hot cache memory',
          lines: [
            'profiles: 10M × 2 KB = **20 GB**',
            'new photos: 1M × 1 KB = **1 GB**',
            '= **21 GB** → fits in 1 cache node (+1 replica)',
          ],
        },
      },
    },
  ],
};
