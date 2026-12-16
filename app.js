(() => {
  'use strict';

  // ---------- data (single source for the page and the shell) ----------
  const START = new Date(2023, 1, 1); // first role: Feb 2023

  const AREAS = {
    iac: { title: 'Infrastructure as code', tags: ['Terraform', 'Terraform Cloud', 'ARM Templates', 'Azure', 'App Service', 'Azure SQL', 'Blob Storage'] },
    pipelines: { title: 'Pipelines and workflows', tags: ['Azure DevOps', 'Azure Pipelines', 'GitHub Enterprise', 'GitHub Actions', 'TeamCity', 'Helm', 'YAML', 'Bash', 'PowerShell', 'Python'] },
    runtime: { title: 'Runtime', tags: ['Kubernetes', 'AKS', 'Docker', 'Helm', 'Rancher', 'ACI'] },
    reliability: { title: 'Reliability and observability', tags: ['Disaster recovery', 'Active-passive failover', 'Datadog APM', 'Datadog Logs', 'Azure Monitor', 'Application Insights', 'MongoDB Atlas PITR', 'Azure SQL', 'MySQL'] },
    identity: { title: 'Identity and security', tags: ['Azure AD', 'RBAC', 'Keycloak', 'OAuth 2.0 / OIDC', 'Key Vault', 'Disk Encryption', 'Azure Defender', 'SOC2'] },
  };

  const TF_MODULES = [
    ['module.network', 'private virtual network and endpoints'],
    ['module.aks_private', 'private AKS cluster, Azure AD RBAC'],
    ['module.sql_private', 'private Azure SQL Server'],
    ['module.key_vault', 'purge protection on'],
    ['module.rbac', 'least-privilege role assignments'],
    ['module.dr_region', 'active-passive standby'],
  ];

  const STAGES = [
    ['build', '.NET · Node.js · Java', 900],
    ['test', 'unit and integration', 800],
    ['package', 'Docker image, Helm chart', 700],
    ['deploy staging', 'helm upgrade', 900],
    ['deploy prod', 'approval, then rollout', 1000],
  ];

  const PODS = ['aks', 'kubernetes', 'docker', 'helm', 'rancher', 'aci', 'app-service'];

  const ROLES = [
    {
      role: 'Senior DevOps Engineer', org: 'Optym', when: 'Jan 2026 – Present',
      points: [
        ['Disaster recovery', 'Architected end-to-end DR pipelines and led quarterly multi-region failover drills.'],
        ['High availability', 'Engineered active-passive configurations and automated failover for IaaS and PaaS services across Azure regions, holding 99.9%+ uptime.'],
        ['Platform migration', 'Working on the move from Azure DevOps to GitHub Enterprise, taking pipelines to GitHub Actions workflows.'],
        ['Database reliability', 'Governed MongoDB Atlas with continuous backup clusters and point-in-time recovery.'],
        ['Incident management', 'Led critical production recovery efforts and cut mean time to recovery.'],
        ['Security hardening', 'Enforced least-privilege RBAC and applied Azure Defender recommendations across all production subscriptions.'],
      ],
    },
    {
      role: 'DevOps Engineer', org: 'Optym', when: 'Aug 2023 – Jan 2026',
      points: [
        ['CI/CD', 'Designed delivery pipelines for .NET, Node.js and Java applications with Azure DevOps and Helm charts.'],
        ['Platform migration', 'Led a zero-downtime migration from TeamCity to Azure DevOps.'],
        ['Infrastructure as code', 'Built a Terraform framework for private AKS clusters with Azure AD RBAC and private SQL Servers.'],
        ['Kubernetes', 'Administered AKS environments of 40+ nodes and 1,000+ pods across multiple regions.'],
        ['Identity', 'Deployed Keycloak for centralized IAM with OAuth 2.0 and OpenID Connect across all application tenants.'],
        ['Observability', 'Implemented Datadog dashboards for Kubernetes clusters, Azure infrastructure and APM.'],
        ['Compliance', 'Applied Azure Disk Encryption and Key Vault purge protection to uphold SOC2.'],
      ],
    },
    {
      role: 'Software Engineer Intern', org: 'Optym', when: 'Feb 2023 – Aug 2023',
      points: [
        ['Security monitoring', 'Built a full-stack SSL certificate monitoring platform with ReactJS and Node.js.'],
        ['Containerization', 'Containerized legacy applications and deployed them to on-premises Rancher clusters via Azure Pipelines.'],
        ['Terraform', 'Automated and standardized infrastructure provisioning.'],
      ],
    },
    {
      role: 'Data Analyst Intern', org: 'Inflow Technologies', when: 'Jun 2022 – Aug 2022',
      points: [
        ['Traffic analysis', 'Ran time series analysis on web traffic patterns to surface anomalies.'],
        ['Dashboards', 'Built interactive dashboards in Python and Tableau.'],
      ],
    },
  ];

  const CERTS = [
    ['Certified Kubernetes Application Developer (CKAD)', 'Cloud Native Computing Foundation'],
    ['Azure DevOps Engineer Expert (AZ-400)', 'Microsoft'],
    ['HashiCorp Certified: Terraform Associate', 'HashiCorp'],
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
  const goTo = (id) => $(id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });

  const uptime = () => {
    const now = new Date();
    const m = (now.getFullYear() - START.getFullYear()) * 12 + now.getMonth() - START.getMonth();
    return `${Math.floor(m / 12)}y ${m % 12}mo`;
  };
  $('uptime').textContent = uptime();

  // ---------- tag rows ----------
  document.querySelectorAll('[data-tags]').forEach((row) => {
    row.append(el('span', 'tags-l', 'stack'));
    AREAS[row.dataset.tags].tags.forEach((t) => row.append(el('span', '', t)));
  });

  // ---------- terraform ----------
  const tfOut = $('tf-out'), tfBtn = $('tf-btn');
  const w = Math.max(...TF_MODULES.map((m) => m[0].length)) + 2;
  const planText = () => 'Terraform will perform the following actions:\n\n'
    + TF_MODULES.map(([m, d]) => `  + ${pad(m, w)}${d}`).join('\n')
    + `\n\nPlan: ${TF_MODULES.length} to add, 0 to change, 0 to destroy.`;
  tfOut.textContent = planText();
  let tfBusy = false, tfApplied = false;

  const tfApply = () => {
    if (tfBusy) return false;
    tfBusy = true;
    tfBtn.disabled = true;
    if (tfApplied) {
      tfOut.textContent = 'No changes. Your infrastructure matches the configuration.\n\nApply complete! Resources: 0 added, 0 changed, 0 destroyed.';
      setTimeout(() => { tfBusy = false; tfBtn.disabled = false; }, T(600));
      return true;
    }
    tfOut.textContent = '';
    let t = 0;
    TF_MODULES.forEach(([m], i) => {
      setTimeout(() => { tfOut.textContent += `${m}: Creating...\n`; }, T(t));
      t += 350;
      const secs = 2 + i * 3;
      setTimeout(() => { tfOut.textContent += `${m}: Creation complete after ${secs}s\n`; tfOut.scrollTop = tfOut.scrollHeight; }, T(t));
      t += 250;
    });
    setTimeout(() => {
      tfOut.textContent += `\nApply complete! Resources: ${TF_MODULES.length} added, 0 changed, 0 destroyed.`;
      tfOut.scrollTop = tfOut.scrollHeight;
      tfApplied = true; tfBusy = false; tfBtn.disabled = false;
      tfBtn.textContent = 'terraform apply (again)';
    }, T(t + 200));
    return true;
  };
  tfBtn.addEventListener('click', tfApply);

  // ---------- pipeline ----------
  const pipeBtn = $('pipe-btn'), pipeStatus = $('pipe-status');
  let runNo = 0, pipeBusy = false;
  const stageEls = STAGES.map(([name, sub]) => {
    const li = el('li', 'stage-box');
    li.dataset.s = 'idle';
    li.append(el('b', '', name), el('span', '', sub));
    $('stages').append(li);
    return li;
  });

  const runPipeline = () => {
    if (pipeBusy) return false;
    pipeBusy = true;
    pipeBtn.disabled = true;
    runNo++;
    stageEls.forEach((s) => { s.dataset.s = 'idle'; });
    pipeStatus.textContent = `run #${runNo} in progress`;
    let t = 0;
    STAGES.forEach(([, , ms], i) => {
      setTimeout(() => { stageEls[i].dataset.s = 'running'; }, T(t));
      t += ms;
      setTimeout(() => { stageEls[i].dataset.s = 'done'; }, T(t));
    });
    setTimeout(() => {
      pipeStatus.textContent = `run #${runNo} succeeded`;
      pipeBusy = false; pipeBtn.disabled = false;
      pipeBtn.textContent = 'Run again';
    }, T(t + 100));
    return true;
  };
  pipeBtn.addEventListener('click', runPipeline);

  // ---------- pods ----------
  const pods = [];
  let kills = 0;

  const renderPod = (p) => {
    const b = el('button', 'pod');
    b.type = 'button';
    b.dataset.s = 'Running';
    b.dataset.pod = p.name;
    b.append(document.createTextNode(p.name), el('small', '', '-' + p.id));
    b.title = `kubectl delete pod ${p.name}-${p.id}`;
    b.setAttribute('aria-label', `${p.name}, running. Delete pod`);
    b.addEventListener('click', () => killPod(p));
    return b;
  };

  const killPod = (p) => {
    if (p.busy) return false;
    p.busy = true;
    kills++;
    $('kills').textContent = kills;
    const old = document.querySelector(`[data-pod="${p.name}"]`);
    old.dataset.s = 'Terminating';
    setTimeout(() => {
      p.id = suffix();
      p.restarts++;
      const fresh = renderPod(p);
      fresh.dataset.s = 'ContainerCreating';
      old.replaceWith(fresh);
      setTimeout(() => { fresh.dataset.s = 'Running'; p.busy = false; }, T(900));
    }, T(700));
    return true;
  };

  PODS.forEach((name) => {
    const p = { name, id: suffix(), restarts: 0 };
    pods.push(p);
    $('pods').append(renderPod(p));
  });
  $('pod-count').textContent = pods.length;

  // ---------- career, certs, highlights ----------
  ROLES.forEach((r, i) => {
    const li = el('li', 'rev' + (i === 0 ? ' current' : ''));
    const meta = el('div', 'rev-meta');
    meta.append(el('span', '', r.when));
    if (i === 0) meta.append(el('span', 'live', '● HEAD'));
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
  CERTS.forEach(([name, issuer]) => {
    const tr = el('tr');
    tr.append(el('td', '', name), el('td', '', issuer));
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
    [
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
    ].forEach(([ms, fn]) => setTimeout(fn, T(ms)));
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
    '  skills [area]                 iac, pipelines, runtime, reliability, identity',
    '  terraform plan | apply        infrastructure as code',
    '  gh workflow run deploy.yml    run the pipeline',
    '  kubectl get pods              the runtime',
    '  kubectl delete pod <name>     try it',
    '  ./failover.sh                 run the failover drill',
    '  az role assignment list       identity and security',
    '  git log                       career',
    '  certs · contact · whoami · clear · help',
  ].join('\n');

  const run = (raw) => {
    const cmd = raw.trim().replace(/\s+/g, ' ');
    if (!cmd) return;
    print('$ ' + cmd, 'in');
    const a = cmd.replace(/^k /, 'kubectl ').replace(/^tf /, 'terraform ').split(' ');
    const [c0, c1, c2] = a;

    if (cmd === 'clear') { out.textContent = ''; return; }
    if (cmd === 'help') return print(HELP);
    if (cmd === 'whoami') return print('visitor (Reader role, least privilege applies)');
    if (cmd === 'contact') return print('email     sagarsheera@gmail.com\nlinkedin  linkedin.com/in/sagar-s-heera\ngithub    github.com/Sagar-S-Heera');
    if (cmd === 'certs') return print(table([['CREDENTIAL', 'ISSUER'], ...CERTS]));
    if (/^(sudo|rm) /.test(cmd)) return print('AuthorizationFailed: nice try. RBAC says no.', 'err');

    if (c0 === 'skills') {
      if (c1 && !AREAS[c1]) return print(`unknown area "${c1}". Areas: ${Object.keys(AREAS).join(', ')}`, 'err');
      const keys = c1 ? [c1] : Object.keys(AREAS);
      return print(keys.map((k) => `${pad(k, 13)}${AREAS[k].tags.join(', ')}`).join('\n'));
    }
    if (c0 === 'terraform') {
      if (c1 === 'plan') return print(tfApplied ? 'No changes. Your infrastructure matches the configuration.' : planText());
      if (c1 === 'apply') {
        if (!tfApply()) return print('Error: workspace is locked by a run in progress', 'err');
        goTo('iac');
        return print('run queued in Terraform Cloud, scrolling to the plan stage');
      }
      if (c1 === 'destroy') return print('Error: Sentinel policy check failed. Nobody destroys prod from a portfolio.', 'err');
      return print('Usage: terraform plan | apply', 'err');
    }
    if (c0 === 'gh') {
      if (c1 === 'workflow' && c2 === 'run') {
        if (!runPipeline()) return print('a run is already in progress', 'err');
        goTo('pipelines');
        return print(`✓ Created workflow_dispatch event for deploy.yml (run #${runNo})`);
      }
      if (c1 === 'run' && c2 === 'list') {
        return print(runNo ? table([['STATUS', 'WORKFLOW', 'RUN'], ...Array.from({ length: runNo }, (_, i) => [i + 1 === runNo && pipeBusy ? 'in_progress' : 'success', 'deploy.yml', '#' + (i + 1)]).reverse()])
          : 'no runs yet. Try "gh workflow run deploy.yml".');
      }
      return print('Usage: gh workflow run deploy.yml | gh run list', 'err');
    }
    if (c0 === 'az') {
      return print(table([['PRINCIPAL', 'ROLE', 'SCOPE'],
        ['platform-team', 'Contributor', 'production subscriptions'],
        ['developers', 'AKS Cluster User', 'aks clusters (Azure AD group)'],
        ['pipelines', 'scoped service principal', 'per environment'],
        ['everyone else', 'Reader, or nothing', 'least privilege']]) + '\n\n(illustrative)');
    }
    if (c0 === 'git' && c1 === 'log') {
      return print(ROLES.map((r, i) => `${pad(r.when, 22)}${r.role}, ${r.org}${i === 0 ? '  (HEAD)' : ''}`).join('\n'));
    }
    if (/^(\.\/)?failover(\.sh)?( .*)?$/.test(cmd)) {
      if (drBtn.disabled) return print('a drill is already running', 'err');
      runDrill();
      goTo('reliability');
      return print('drill started, scrolling to the failover panel');
    }
    if (c0 === 'kubectl') {
      if (c1 === 'get' && /^(pods?|po)$/.test(c2)) {
        return print(table([['NAME', 'READY', 'STATUS', 'RESTARTS'],
          ...pods.map((p) => [`${p.name}-${p.id}`, '1/1', p.busy ? 'ContainerCreating' : 'Running', p.restarts])]));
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
      return print('Usage: kubectl get pods | kubectl delete pod <name>', 'err');
    }
    return print(`sh: ${c0}: command not found. Try "help".`, 'err');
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

  ['skills', 'terraform apply', 'gh workflow run deploy.yml', 'kubectl delete pod helm',
    './failover.sh', 'az role assignment list', 'git log', 'help'].forEach((c) => {
    const b = el('button', '', c);
    b.type = 'button';
    b.addEventListener('click', () => run(c));
    $('chips').append(b);
  });

  print('Connected. Type "help" to see what you can run.');
})();
