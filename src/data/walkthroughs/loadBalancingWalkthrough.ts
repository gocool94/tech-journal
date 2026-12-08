import type { SystemWalkthrough } from './walkthroughTypes';

export const loadBalancingWalkthrough: SystemWalkthrough = {
  mode: 'system',
  id: 'load-balancing',
  title: 'Load Balancing & Health Checks',
  subtitle: 'Spread requests evenly, drain unhealthy nodes automatically, and scale horizontally.',
  metrics: [
    { key: 'rps', label: 'Traffic', icon: 'activity' },
    { key: 'healthy', label: 'Healthy Nodes', icon: 'shield' },
    { key: 'p95', label: 'p95 Latency', icon: 'gauge' },
    { key: 'errors', label: 'Error Rate', icon: 'trendingUp' },
  ],
  legend: ['req', 'fail'],
  goals: [
    { text: 'Single server hits CPU limit under growth', step: 1 },
    { text: 'Add L7 Load Balancer + 3 backend replicas', step: 2 },
    { text: 'Health checks isolate a crashed node', step: 3 },
    { text: 'Scale out cleanly by adding a 4th server', step: 4 },
  ],
  steps: [
    {
      short: 'Single node',
      chapter: 'problem',
      title: 'One server becomes a bottleneck',
      body: [
        'All client traffic hits a single IP address. Once traffic passes that machine’s capacity, request queues grow and p95 latency spikes.',
        'Worse: if that single process crashes or reboots for a deploy, 100% of users see downtime.',
      ],
      callout: {
        kind: 'warn',
        text: 'A single server is both a throughput ceiling and a single point of failure (SPOF).',
      },
      metrics: {
        rps: { value: '2,400/s', tone: 'warn' },
        healthy: { value: '1 / 1', tone: 'warn' },
        p95: { value: '920 ms', tone: 'bad' },
        errors: { value: '18%', tone: 'bad' },
      },
      scene: {
        entities: [
          { id: 'users', kind: 'crowd', x: -5, y: 0, label: 'Clients', sub: '2,400 req/s', tone: 'slate' },
          {
            id: 's1',
            kind: 'server',
            x: 1,
            y: 0,
            label: 'Server 1',
            sub: 'Saturated',
            tone: 'orange',
            cpu: 0.98,
            heat: true,
            tag: { text: '98% CPU', tone: 'bad' },
          },
        ],
        links: [{ id: 'u-s1', from: 'users', to: 's1', fail: 0.18 }],
        flows: [{ links: ['u-s1'], rate: 4.0, kind: 'req' }],
        formulaCard: {
          title: 'Single server risk',
          lines: [
            '1 node max = ~2,000 req/s',
            'incoming = **2,400 req/s**',
            'no failover → **SPOF**',
          ],
        },
      },
    },
    {
      short: 'L7 Balancer',
      chapter: 'solution',
      title: 'Split traffic across a fleet',
      body: [
        'Place a reverse-proxy Load Balancer in front of three stateless servers. Clients talk to one virtual IP, and the balancer spreads requests via Least Connections or Round Robin.',
        'Each node now carries ~800 req/s, dropping p95 latency back under 45 ms.',
      ],
      callout: {
        kind: 'tip',
        text: 'Stateless web servers make horizontal scaling trivial—any node can serve any request.',
      },
      changes: ['+ L7 Load Balancer', '+ 3 stateless backend nodes'],
      metrics: {
        rps: { value: '2,400/s', tone: 'good' },
        healthy: { value: '3 / 3', tone: 'good' },
        p95: { value: '42 ms', tone: 'good' },
        errors: { value: '0%', tone: 'good' },
      },
      scene: {
        entities: [
          { id: 'users', kind: 'crowd', x: -5.5, y: 0, label: 'Clients', sub: '2,400 req/s', tone: 'slate' },
          { id: 'lb', kind: 'balancer', x: -1.5, y: 0, label: 'Load Balancer', sub: 'Round Robin', tone: 'orange', cpu: 0.3 },
          { id: 'zone', kind: 'zone', x: 2.5, y: 0, w: 3.2, d: 5.4, label: 'APP FLEET · 3 NODES', tone: 'blue' },
          { id: 's1', kind: 'server', x: 2.5, y: -1.8, label: 'App 1', sub: '800 req/s', tone: 'blue', cpu: 0.4 },
          { id: 's2', kind: 'server', x: 2.5, y: 0, label: 'App 2', sub: '800 req/s', tone: 'blue', cpu: 0.4 },
          { id: 's3', kind: 'server', x: 2.5, y: 1.8, label: 'App 3', sub: '800 req/s', tone: 'blue', cpu: 0.4 },
        ],
        links: [
          { id: 'u-lb', from: 'users', to: 'lb' },
          { id: 'lb-s1', from: 'lb', to: 's1' },
          { id: 'lb-s2', from: 'lb', to: 's2' },
          { id: 'lb-s3', from: 'lb', to: 's3' },
        ],
        flows: [
          { links: ['u-lb', 'lb-s1'], rate: 2.2, kind: 'req' },
          { links: ['u-lb', 'lb-s2'], rate: 2.2, kind: 'req' },
          { links: ['u-lb', 'lb-s3'], rate: 2.2, kind: 'req' },
        ],
        formulaCard: {
          title: 'Balanced load',
          lines: [
            '2,400 ÷ 3 nodes = **800 req/s** each',
            'L4: fast TCP/IP routing',
            'L7: inspects HTTP path & headers',
          ],
        },
      },
    },
    {
      short: 'Failover',
      chapter: 'insight',
      title: 'Health checks route around a dead node',
      body: [
        'Suppose App 2 crashes. Active health checks (/healthz every 5s) detect consecutive failures and immediately pull App 2 out of rotation.',
        'App 1 and App 3 absorb 1,200 req/s each—users experience zero downtime while App 2 restarts.',
      ],
      callout: {
        kind: 'insight',
        text: 'Health checks turn a server crash from a customer outage into a background recovery event.',
      },
      changes: ['~ App 2 failed health check → drained', '~ Remaining nodes handle 1,200 req/s'],
      metrics: {
        rps: { value: '2,400/s', tone: 'good' },
        healthy: { value: '2 / 3', tone: 'warn' },
        p95: { value: '58 ms', tone: 'good' },
        errors: { value: '0%', tone: 'good' },
      },
      scene: {
        entities: [
          { id: 'users', kind: 'crowd', x: -5.5, y: 0, label: 'Clients', sub: '2,400 req/s', tone: 'slate' },
          { id: 'lb', kind: 'balancer', x: -1.5, y: 0, label: 'Load Balancer', sub: '/healthz probe', tone: 'orange', cpu: 0.35 },
          { id: 'zone', kind: 'zone', x: 2.5, y: 0, w: 3.2, d: 5.4, label: 'ACTIVE POOL · 2 UP', tone: 'blue' },
          { id: 's1', kind: 'server', x: 2.5, y: -1.8, label: 'App 1', sub: '1,200 req/s', tone: 'blue', cpu: 0.62 },
          { id: 's2', kind: 'server', x: 2.5, y: 0, label: 'App 2', sub: 'Unhealthy', tone: 'slate', dead: true, tag: { text: 'DOWN', tone: 'bad' } },
          { id: 's3', kind: 'server', x: 2.5, y: 1.8, label: 'App 3', sub: '1,200 req/s', tone: 'blue', cpu: 0.62 },
        ],
        links: [
          { id: 'u-lb', from: 'users', to: 'lb' },
          { id: 'lb-s1', from: 'lb', to: 's1' },
          { id: 'lb-s2', from: 'lb', to: 's2', dashed: true },
          { id: 'lb-s3', from: 'lb', to: 's3' },
        ],
        flows: [
          { links: ['u-lb', 'lb-s1'], rate: 3.0, kind: 'req' },
          { links: ['u-lb', 'lb-s3'], rate: 3.0, kind: 'req' },
        ],
        formulaCard: {
          title: 'Automatic failover',
          lines: [
            'GET /healthz ≠ 200 (×3)',
            '→ App 2 removed from pool',
            '2,400 ÷ 2 = **1,200 req/s** on survivors',
          ],
        },
      },
    },
    {
      short: 'Scale out',
      chapter: 'solution',
      title: 'Add capacity without downtime',
      body: [
        'As traffic grows to 3,600 req/s, autoscaling spins up App 4. Once it passes its readiness probe, the balancer includes it seamlessly.',
        'Consistent hashing or sticky-free design ensures adding nodes doesn’t break sessions—unless you cache locally without a hash ring.',
      ],
      callout: {
        kind: 'tip',
        text: 'For stateful caches, use Consistent Hashing so adding a 4th node only remaps ~1/4 of keys instead of all keys.',
      },
      changes: ['+ App 2 recovered + App 4 joined', '+ 3,600 req/s @ 45% CPU'],
      metrics: {
        rps: { value: '3,600/s', tone: 'good' },
        healthy: { value: '4 / 4', tone: 'good' },
        p95: { value: '39 ms', tone: 'good' },
        errors: { value: '0%', tone: 'good' },
      },
      scene: {
        entities: [
          { id: 'users', kind: 'crowd', x: -5.5, y: 0, label: 'Clients', sub: '3,600 req/s', tone: 'slate' },
          { id: 'lb', kind: 'balancer', x: -1.5, y: 0, label: 'Load Balancer', sub: 'Consistent Hash', tone: 'orange', cpu: 0.42 },
          { id: 's1', kind: 'server', x: 2.6, y: -2.4, label: 'App 1', sub: '900 req/s', tone: 'blue', cpu: 0.45 },
          { id: 's2', kind: 'server', x: 2.6, y: -0.8, label: 'App 2', sub: '900 req/s', tone: 'blue', cpu: 0.45 },
          { id: 's3', kind: 'server', x: 2.6, y: 0.8, label: 'App 3', sub: '900 req/s', tone: 'blue', cpu: 0.45 },
          { id: 's4', kind: 'server', x: 2.6, y: 2.4, label: 'App 4', sub: '900 req/s', tone: 'green', cpu: 0.45, tag: { text: 'NEW', tone: 'good' } },
        ],
        links: [
          { id: 'u-lb', from: 'users', to: 'lb' },
          { id: 'lb-s1', from: 'lb', to: 's1' },
          { id: 'lb-s2', from: 'lb', to: 's2' },
          { id: 'lb-s3', from: 'lb', to: 's3' },
          { id: 'lb-s4', from: 'lb', to: 's4' },
        ],
        flows: [
          { links: ['u-lb', 'lb-s1'], rate: 2.1, kind: 'req' },
          { links: ['u-lb', 'lb-s2'], rate: 2.1, kind: 'req' },
          { links: ['u-lb', 'lb-s3'], rate: 2.1, kind: 'req' },
          { links: ['u-lb', 'lb-s4'], rate: 2.1, kind: 'req' },
        ],
        formulaCard: {
          title: 'Horizontal scale-out',
          lines: [
            'hash(key) % N → ~100% cache churn',
            'Consistent hash ring → only **~1/N** moves',
            '3,600 ÷ 4 = **900 req/s** per node',
          ],
        },
      },
    },
  ],
};
