(() => {
  'use strict';

  // ---------- data (single source for the page and the shell) ----------
  const START = new Date(2023, 1, 1); // first role: Feb 2023

  const NAMESPACES = [
    { ns: 'cloud-infra', title: 'Cloud & Infrastructure', pods: ['azure', 'aks', 'app-service', 'key-vault', 'blob-storage', 'terraform', 'arm-templates'] },
    { ns: 'containers', title: 'Containers & Orchestration', pods: ['kubernetes', 'docker', 'helm', 'rancher'] },
    { ns: 'cicd', title: 'CI/CD & GitOps', pods: ['azure-devops', 'azure-pipelines', 'github-actions', 'teamcity'] },
    { ns: 'observability', title: 'Monitoring & Observability', pods: ['datadog-apm', 'datadog-logs', 'azure-monitor', 'app-insights'] },
    { ns: 'data', title: 'Databases', pods: ['mongodb-atlas', 'azure-sql', 'mysql'] },
    { ns: 'security', title: 'Security & Compliance', pods: ['azure-ad-rbac', 'keycloak', 'oauth2-oidc', 'disk-encryption', 'soc2'] },
    { ns: 'scripting', title: 'Languages & Scripting', pods: ['bash', 'python', 'yaml', 'powershell'] },
  ];

  const REVISIONS = [
    {
      rev: 4, role: 'Senior DevOps Engineer', org: 'Optym', when: 'Jan 2026 – Present', cause: 'promote: senior',
      points: [
        ['Disaster recovery', 'Architected end-to-end DR pipelines and led quarterly multi-region failover drills.'],
        ['High availability', 'Engineered active-passive configurations and automated failover for IaaS and PaaS services across Azure regions, holding 99.9%+ uptime.'],
        ['Database reliability', 'Governed MongoDB Atlas with continuous backup clusters and point-in-time recovery.'],
        ['Incident management', 'Led critical production recovery efforts and cut mean time to recovery.'],
        ['Security hardening', 'Enforced least-privilege RBAC and applied Azure Defender recommendations across all production subscriptions.'],
      ],
    },
    {
      rev: 3, role: 'DevOps Engineer', org: 'Optym', when: 'Aug 2023 – Jan 2026', cause: 'scale: full-time',
      points: [
        ['Kubernetes', 'Administered AKS environments of 40+ nodes and 1,000+ pods across multiple regions.'],
        ['CI/CD', 'Designed delivery pipelines for .NET, Node.js and Java applications with Azure DevOps and Helm charts.'],
        ['Infrastructure as code', 'Built a Terraform framework for private AKS clusters with Azure AD RBAC and private SQL Servers.'],
        ['Identity', 'Deployed Keycloak for centralized IAM with OAuth 2.0 and OpenID Connect across all application tenants.'],
        ['Observability', 'Implemented Datadog dashboards for Kubernetes clusters, Azure infrastructure and APM.'],
        ['Platform migration', 'Led a zero-downtime migration from TeamCity to Azure DevOps.'],
        ['Compliance', 'Applied Azure Disk Encryption and Key Vault purge protection to uphold SOC2.'],
      ],
    },
    {
      rev: 2, role: 'Software Engineer Intern', org: 'Optym', when: 'Feb 2023 – Aug 2023', cause: 'init: devops',
      points: [
        ['Security monitoring', 'Built a full-stack SSL certificate monitoring platform with ReactJS and Node.js.'],
        ['Containerization', 'Containerized legacy applications and deployed them to on-premises Rancher clusters via Azure Pipelines.'],
        ['Terraform', 'Automated and standardized infrastructure provisioning.'],
      ],
    },
    {
      rev: 1, role: 'Data Analyst Intern', org: 'Inflow Technologies', when: 'Jun 2022 – Aug 2022', cause: 'bootstrap',
      points: [
        ['Traffic analysis', 'Ran time series analysis on web traffic patterns to surface anomalies.'],
        ['Dashboards', 'Built interactive dashboards in Python and Tableau.'],
      ],
    },
  ];

  const CERTS = [
    { name: 'ckad', issuer: 'Cloud Native Computing Foundation', full: 'Certified Kubernetes Application Developer (CKAD)' },
    { name: 'az-400', issuer: 'Microsoft', full: 'Azure DevOps Engineer Expert (AZ-400)' },
    { name: 'terraform-associate', issuer: 'HashiCorp', full: 'HashiCorp Certified: Terraform Associate' },
  ];

  const EVENTS = [
    ['Optym', 'Promoted', 'Senior DevOps Engineer, January 2026.'],
    ['Optym', 'DRAutomated', 'Fully automated disaster recovery and business continuity workflows, reaching near-zero RTO across Azure regions.'],
    ['Optym', 'TopPerformer', 'Recognized as Optym Top Performer 2024 for work on mission-critical infrastructure.'],
    ['Optym', 'MigrationComplete', 'Led the zero-downtime CI/CD migration from TeamCity to Azure DevOps.'],
    ['RNSIT', 'Graduated', 'B.E. in Computer Science, RNS Institute of Technology. GPA 9.24 / 10, First Class with Distinction.'],
    ['NCCT', 'BestProject', 'Best Project Award at NCCT-2023 for solar panel detection and segmentation (EfficientNet-B7 + U-Net, accuracy 0.96, IoU 0.82).'],
  ];

  // ---------- helpers ----------
  const $ = (id) => document.getElementById(id);
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const suffix = () => {
    const c = 'bcdfghjklmnpqrstvwxz2456789';
    let s = '';
    for (let i = 0; i < 5; i++) s += c[Math.floor(Math.random() * c.length)];
    return s;
  };
  const pad = (s, n) => String(s).padEnd(n);
  const table = (rows) => {
    const w = rows[0].map((_, i) => Math.max(...rows.map((r) => String(r[i]).length)) + 3);
    return rows.map((r) => r.map((c, i) => pad(c, w[i])).join('').trimEnd()).join('\n');
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const T = (ms) => (reduced ? Math.min(ms, 60) : ms);

  // ---------- uptime ----------
  const uptime = () => {
    const now = new Date();
    let m = (now.getFullYear() - START.getFullYear()) * 12 + now.getMonth() - START.getMonth();
    return `${Math.floor(m / 12)}y ${m % 12}mo`;
  };
  $('uptime').textContent = uptime();

  // ---------- pods ----------
  const pods = []; // {ns, name, id, restarts, node}
  let kills = 0;

  const renderPod = (p) => {
    const b = el('button', 'pod');
    b.type = 'button';
    b.dataset.s = 'Running';
    b.append(document.createTextNode(p.name), el('small', '', '-' + p.id));
    b.title = `kubectl delete pod ${p.name}-${p.id} -n ${p.ns}`;
    b.setAttribute('aria-label', `${p.name}, running. Delete pod`);
    b.addEventListener('click', () => killPod(p));
    p.node = b;
    return b;
  };

  const killPod = (p) => {
    if (p.busy) return false;
    p.busy = true;
    kills++;
    $('kills').textContent = kills;
    p.node.dataset.s = 'Terminating';
    setTimeout(() => {
      p.id = suffix();
      p.restarts++;
      const fresh = renderPod(p);
      fresh.dataset.s = 'ContainerCreating';
      document.querySelector(`[data-pod="${p.ns}/${p.name}"]`).replaceWith(fresh);
      fresh.dataset.pod = `${p.ns}/${p.name}`;
      setTimeout(() => { fresh.dataset.s = 'Running'; p.busy = false; }, T(900));
    }, T(700));
    return true;
  };

  const grid = $('ns-grid');
  NAMESPACES.forEach((n) => {
    const card = el('div', 'ns');
    card.append(el('h3', '', n.title), el('p', 'ns-name', 'namespace/' + n.ns));
    const wrap = el('div', 'pods');
    n.pods.forEach((name) => {
      const p = { ns: n.ns, name, id: suffix(), restarts: 0 };
      pods.push(p);
      const b = renderPod(p);
      b.dataset.pod = `${p.ns}/${p.name}`;
      wrap.append(b);
    });
    card.append(wrap);
    grid.append(card);
  });
  $('pod-count').textContent = pods.length;

  // ---------- rollout history ----------
  REVISIONS.forEach((r, i) => {
    const li = el('li', 'rev' + (i === 0 ? ' current' : ''));
    const meta = el('div', 'rev-meta');
    meta.append(el('span', '', 'REVISION ' + r.rev), el('span', '', r.when));
    if (i === 0) meta.append(el('span', 'live', '● live'));
    const h = el('h3', '', r.role + ' ');
    h.append(el('span', '', '· ' + r.org));
    const ul = el('ul');
    r.points.forEach(([lead, text]) => {
      const item = el('li');
      item.append(el('b', '', lead + '. '), document.createTextNode(text));
      ul.append(item);
    });
    li.append(meta, h, ul);
    $('revs').append(li);
  });

  // ---------- certificates + events ----------
  CERTS.forEach((c) => {
    const tr = el('tr');
    const ready = el('td');
    ready.append(el('span', 'true', 'True'));
    tr.append(el('td', 'mono', c.name), ready, el('td', '', c.issuer), el('td', '', c.full));
    $('cert-rows').append(tr);
  });
  EVENTS.forEach(([when, reason, msg]) => {
    const li = el('li');
    li.append(el('span', 'when', when), el('span', 'reason', reason), el('span', '', msg));
    $('event-list').append(li);
  });

  // ---------- failover drill ----------
  const regA = $('reg-a'), regB = $('reg-b'), traffic = $('traffic');
  const drBtn = $('dr-btn'), drLog = $('dr-log');
  let failedOver = false;

  const runDrill = () => {
    drBtn.disabled = true;
    const from = failedOver ? regB : regA;
    const to = failedOver ? regA : regB;
    const toKey = failedOver ? 'a' : 'b';
    const names = failedOver ? ['region-dr', 'region-primary'] : ['region-primary', 'region-dr'];
    drLog.textContent = '';
    $('rto').textContent = '…';
    $('rpo').textContent = '…';
    const t0 = performance.now();
    const log = (s) => {
      const t = ((performance.now() - t0) / 1000).toFixed(1).padStart(4);
      drLog.textContent += `${t}s  ${s}\n`;
    };
    const steps = [
      [0, () => { from.dataset.state = 'down'; traffic.dataset.to = 'none'; log(`outage injected in ${names[0]}`); }],
      [600, () => log('health probes failing (3/3)')],
      [1200, () => { to.dataset.state = 'promoting'; log(`promoting database in ${names[1]}`); }],
      [1900, () => log('scaling standby workloads')],
      [2500, () => log(`switching traffic to ${names[1]}`)],
      [3100, () => {
        to.dataset.state = 'active';
        traffic.dataset.to = toKey;
        log('health checks passing, drill complete');
        $('rto').textContent = ((performance.now() - t0) / 1000).toFixed(1) + 's';
        $('rpo').textContent = '0';
      }],
      [4200, () => {
        from.dataset.state = 'standby';
        log(`${names[0]} recovered, now standby`);
        failedOver = !failedOver;
        drBtn.textContent = failedOver ? 'Fail back to primary' : 'Simulate region outage';
        drBtn.disabled = false;
      }],
    ];
    steps.forEach(([ms, fn]) => setTimeout(fn, T(ms)));
  };
  drBtn.addEventListener('click', runDrill);

  // ---------- shell ----------
  const out = $('term-out'), input = $('term-input');
  const history = [];
  let hIdx = 0;

  const print = (text, cls = 'out') => {
    out.append(el('div', cls, text));
    out.scrollTop = out.scrollHeight;
  };

  const HELP = [
    'Available commands:',
    '  kubectl get pods [-n <namespace>]     skills',
    '  kubectl get ns                        skill groups',
    '  kubectl get certificates              certifications',
    '  kubectl get events                    achievements and education',
    '  kubectl rollout history deploy/career roles',
    '  kubectl describe engineer sagar       summary',
    '  kubectl delete pod <name>             try it',
    '  ./failover.sh                         run the failover drill',
    '  contact · whoami · clear · help',
  ].join('\n');

  const getPods = (ns) => {
    const list = ns ? pods.filter((p) => p.ns === ns) : pods;
    if (!list.length) return [`No resources found in ${ns} namespace.`, 'err'];
    return [table([['NAMESPACE', 'NAME', 'READY', 'STATUS', 'RESTARTS'],
      ...list.map((p) => [p.ns, `${p.name}-${p.id}`, '1/1', p.busy ? 'ContainerCreating' : 'Running', p.restarts])])];
  };

  const run = (raw) => {
    const cmd = raw.trim().replace(/\s+/g, ' ');
    if (!cmd) return;
    print('$ ' + cmd, 'in');
    const a = cmd.replace(/^k /, 'kubectl ').split(' ');
    const [c0, c1, c2] = a;

    if (cmd === 'clear') { out.textContent = ''; return; }
    if (cmd === 'help' || cmd === 'kubectl' || cmd === 'kubectl --help') return print(HELP);
    if (cmd === 'whoami') return print('visitor (cluster-admin, somehow)');
    if (cmd === 'contact') return print('email     sagarsheera@gmail.com\nlinkedin  linkedin.com/in/sagar-s-heera\ngithub    github.com/Sagar-S-Heera');
    if (/^(\.\/)?failover(\.sh)?$/.test(cmd) || cmd.startsWith('./run-failover-drill.sh')) {
      if (drBtn.disabled) return print('a drill is already running', 'err');
      runDrill();
      $('dr').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      return print('drill started, scrolling to the failover panel');
    }
    if (/^(sudo|rm) /.test(cmd)) return print('nice try. RBAC says no.', 'err');
    if (c0 !== 'kubectl') return print(`sh: ${c0}: command not found. Try "help".`, 'err');

    if (c1 === 'get') {
      if (/^(pods?|po)$/.test(c2)) {
        const i = a.indexOf('-n');
        return print(...getPods(i > -1 ? a[i + 1] : null));
      }
      if (/^(ns|namespaces?)$/.test(c2)) {
        return print(table([['NAME', 'STATUS', 'PODS'], ...NAMESPACES.map((n) => [n.ns, 'Active', n.pods.length])]));
      }
      if (/^(certificates?|certs?)$/.test(c2)) {
        return print(table([['NAME', 'READY', 'ISSUER'], ...CERTS.map((c) => [c.name, 'True', c.issuer])]));
      }
      if (/^(events?|ev)$/.test(c2)) {
        return print(EVENTS.map(([w, r, m]) => `${pad(w, 6)} Normal  ${pad(r, 18)} ${m}`).join('\n'));
      }
      if (/^(deploy|deployments?)$/.test(c2)) {
        return print(table([['NAME', 'READY', 'UP-TO-DATE', 'AGE'], ['career', '1/1', '1', uptime()]]));
      }
      if (/^engineers?$/.test(c2)) {
        return print(table([['NAME', 'ROLE', 'STATUS', 'AGE'], ['sagar-s-heera', 'senior-devops', 'Running', uptime()]]));
      }
      return print(`error: the server doesn't have a resource type "${c2 || ''}"`, 'err');
    }
    if (c1 === 'rollout' && c2 === 'history') {
      return print('deployment.apps/career\n' + table([['REVISION', 'ROLE', 'ORG', 'PERIOD', 'CHANGE-CAUSE'],
        ...[...REVISIONS].reverse().map((r) => [r.rev, r.role, r.org, r.when, r.cause])]));
    }
    if (c1 === 'rollout' && c2 === 'undo') return print('error: rollback refused. Career only rolls forward.', 'err');
    if (c1 === 'describe') {
      return print([
        'Name:         sagar-s-heera',
        'Kind:         Engineer',
        'Role:         Senior DevOps Engineer',
        'Employer:     Optym',
        'Location:     Bengaluru, India',
        'Age:          ' + uptime(),
        'Status:       Running',
        'Focus:        Azure, Kubernetes (AKS), Terraform, disaster recovery',
        'Certs:        CKAD, AZ-400, Terraform Associate',
        'Events:       run "kubectl get events"',
      ].join('\n'));
    }
    if (c1 === 'delete' && /^pods?$/.test(c2)) {
      const q = (a[3] || '').toLowerCase();
      const p = pods.find((x) => q && (`${x.name}-${x.id}` === q || x.name === q));
      if (!p) return print(`Error from server (NotFound): pods "${a[3] || ''}" not found`, 'err');
      const old = `${p.name}-${p.id}`;
      if (!killPod(p)) return print(`pod "${old}" is already restarting`, 'err');
      print(`pod "${old}" deleted`);
      setTimeout(() => print(`replicaset recreated ${p.name}-${p.id} (1/1 Running)`), T(1700));
      return;
    }
    if (c1 === 'logs') return print('all quiet. No errors in the last ' + uptime() + '.');
    return print(`error: unknown command "${a.slice(1).join(' ')}". Try "help".`, 'err');
  };

  $('term-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value;
    if (v.trim()) { history.push(v); hIdx = history.length; }
    input.value = '';
    run(v);
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && hIdx > 0) { e.preventDefault(); input.value = history[--hIdx]; }
    else if (e.key === 'ArrowDown' && hIdx < history.length) { e.preventDefault(); input.value = history[++hIdx] || ''; }
  });

  ['kubectl get pods -n security', 'kubectl rollout history deploy/career', 'kubectl get certificates',
    'kubectl describe engineer sagar', 'kubectl delete pod terraform', './failover.sh', 'help'].forEach((c) => {
    const b = el('button', '', c);
    b.type = 'button';
    b.addEventListener('click', () => run(c));
    $('chips').append(b);
  });

  print('Connected to sagar-prod. Type "help" to see what you can run.');
})();
