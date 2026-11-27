#!/usr/bin/env node
/**
 * GILGAL-REA-Swarm CLI
 * Protocolo de confiança + análise REA + workers isolados
 */

import { execSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createHash } from 'node:crypto';

const GILGAL_DIR = '.gilgal';

function sh(cmd, opts = {}) {
  try {
    const result = execSync(cmd, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'], timeout: 180000, ...opts });
    return { ok: true, stdout: result.trim(), stderr: '' };
  } catch (e) {
    return {
      ok: false,
      stdout: (e.stdout || '').toString().trim(),
      stderr: (e.stderr || e.message || '').toString().trim().slice(0, 1000)
    };
  }
}

function gitHead() {
  const r = sh('git rev-parse HEAD');
  return r.ok ? r.stdout : 'no-git';
}

function gitCwd() {
  return process.cwd();
}

function ensureGilgal() {
  const dir = join(process.cwd(), GILGAL_DIR);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  if (!existsSync(join(dir, 'evidence'))) mkdirSync(join(dir, 'evidence'), { recursive: true });
  return dir;
}

function loadJson(file, fallback = {}) {
  const p = join(process.cwd(), GILGAL_DIR, file);
  if (!existsSync(p)) return fallback;
  try { return JSON.parse(readFileSync(p, 'utf8')); } catch { return fallback; }
}

function saveJson(file, data) {
  const p = join(process.cwd(), GILGAL_DIR, file);
  writeFileSync(p, JSON.stringify(data, null, 2) + '\n');
}

function loadState() {
  return loadJson('state.json', {
    schemaVersion: 1,
    stableSha: null,
    candidate: null
  });
}

function loadContracts() {
  return loadJson('contracts.json', { schemaVersion: 1, contracts: [] });
}

function loadMemory() {
  return loadJson('memory.json', { schemaVersion: 1, entries: [] });
}

function loadWorktrees() {
  return loadJson('worktrees.json', {});
}

function getChangedFiles() {
  // Prefer uncommitted changes, then last commit, then tracked files
  const dirty = sh('git status --porcelain');
  if (dirty.ok && dirty.stdout) {
    return dirty.stdout.split('\n')
      .map(l => l.slice(3).trim())
      .filter(Boolean)
      .filter(f => !f.startsWith('.gilgal/'));
  }
  const diff = sh('git diff --name-only HEAD~1 2>/dev/null');
  if (diff.ok && diff.stdout) {
    return diff.stdout.split('\n').filter(Boolean).filter(f => !f.startsWith('.gilgal/'));
  }
  const ls = sh('git ls-files');
  if (ls.ok && ls.stdout) {
    return ls.stdout.split('\n').filter(Boolean).filter(f => !f.startsWith('.gilgal/')).slice(0, 40);
  }
  return [];
}

function runContractChecks(contracts) {
  const results = [];
  for (const c of contracts) {
    if (!c.checks || !c.checks.length) continue;
    for (const check of c.checks) {
      if (check.kind === 'command' && check.run) {
        console.log(`  rodando check do contrato ${c.id}: ${check.run}`);
        const r = sh(check.run);
        results.push({
          contract: c.id,
          command: check.run,
          ok: r.ok,
          stderr: r.ok ? undefined : r.stderr
        });
      }
    }
  }
  return results;
}

// --- REA Analysis ---
function runReaAnalysis(workingSha) {
  const cwd = process.cwd();
  const fileList = getChangedFiles();

  const map = {
    analyzedAt: new Date().toISOString(),
    workingTreeSha: workingSha,
    source: 'fallback',
    files: fileList,
    contractsAffected: [],
    criticalPaths: [],
    reaAvailable: false,
    note: ''
  };

  const hasPackageJson = existsSync(join(cwd, 'package.json'));
  const isJsProject = hasPackageJson || existsSync(join(cwd, 'src')) || fileList.some(f => /\.(js|ts|mjs|jsx|tsx)$/.test(f));

  if (isJsProject) {
    console.log('  tentando npx rea-agents analyze-javascript-application...');
    const reaCmd = `npx -y rea-agents@latest analyze-javascript-application "${cwd}" --json`;
    const rea = sh(reaCmd);
    if (rea.ok && rea.stdout) {
      try {
        const parsed = JSON.parse(rea.stdout);
        map.source = 'rea-agents';
        map.reaAvailable = true;
        map.reaResult = parsed;
        map.note = 'Análise REA real (analyze-javascript-application)';
      } catch {
        map.source = 'rea-agents-raw';
        map.reaAvailable = true;
        map.reaRaw = rea.stdout.slice(0, 4000);
        map.note = 'REA retornou saída não-JSON';
      }
    } else {
      map.note = `REA não disponível ou falhou. ${rea.stderr || 'sem detalhes'}`;
    }
  } else {
    map.note = 'Projeto não parece JS/Electron. REA analyze-javascript-application não aplicado.';
  }

  const contracts = loadContracts().contracts || [];
  for (const c of contracts) {
    if (c.paths && c.paths.some(p => {
      const prefix = p.replace(/\/\*\*$/, '').replace(/\/\*$/, '');
      return fileList.some(f => f.includes(prefix) || f === prefix);
    })) {
      map.contractsAffected.push(c.id);
    }
  }

  return map;
}

// --- Commands ---
function cmdStart(hypothesis) {
  ensureGilgal();
  const state = loadState();
  const head = gitHead();

  state.candidate = {
    baseStableSha: state.stableSha || head,
    workSha: head,
    status: 'open',
    hypothesis: hypothesis || 'sem hipótese',
    startedAt: new Date().toISOString()
  };
  state.stableSha = state.stableSha || head;

  saveJson('state.json', state);
  console.log(`✓ WORK iniciado`);
  console.log(`  hipótese: ${state.candidate.hypothesis}`);
  console.log(`  SHA: ${head}`);
  console.log(`  cwd: ${gitCwd()}`);
}

function cmdCheck() {
  const state = loadState();
  if (!state.candidate) {
    console.error('Nenhum WORK ativo. Rode: gilgal start "hipótese"');
    process.exit(1);
  }

  const head = gitHead();
  const contracts = loadContracts().contracts || [];
  const memory = loadMemory();

  console.log(`Check no SHA ${head}`);

  const exhausted = (memory.entries || []).filter(e => e.status === 'EXHAUSTED');
  if (exhausted.length) {
    console.log(`\n⚠  Memory: ${exhausted.length} família(s) EXHAUSTED`);
  }

  console.log('\n→ Rodando checks dos contratos...');
  const contractResults = runContractChecks(contracts);
  const contractsOk = contractResults.every(r => r.ok);

  console.log('\n→ Chamando REA para análise...');
  const reaMap = runReaAnalysis(head);
  console.log(`  fonte: ${reaMap.source}`);
  console.log(`  arquivos: ${reaMap.files.length}`);
  if (reaMap.contractsAffected.length) {
    console.log(`  contratos atingidos: ${reaMap.contractsAffected.join(', ')}`);
  }
  if (reaMap.note) console.log(`  nota: ${reaMap.note}`);

  const evidence = {
    sha: head,
    checkedAt: new Date().toISOString(),
    cwd: gitCwd(),
    hypothesis: state.candidate.hypothesis,
    workingTreeDirty: sh('git status --porcelain').stdout.length > 0,
    rea_map: reaMap,
    contractChecks: contractResults,
    contractsOk,
    contracts: contracts.map(c => ({ id: c.id, risk: c.risk })),
    status: contractsOk ? 'checked' : 'checked-with-failures'
  };

  const evidencePath = join(GILGAL_DIR, 'evidence', `${head}.json`);
  writeFileSync(evidencePath, JSON.stringify(evidence, null, 2) + '\n');
  console.log(`\n✓ Evidência salva em ${evidencePath}`);

  state.candidate.workSha = head;
  state.candidate.status = evidence.status;
  saveJson('state.json', state);
}

function cmdStatus() {
  const state = loadState();
  const head = gitHead();
  const worktrees = loadWorktrees();

  console.log('GILGAL-REA-Swarm status');
  console.log('----------------------');
  console.log(`cwd:  ${gitCwd()}`);
  console.log(`HEAD: ${head}`);
  console.log(`STABLE: ${state.stableSha || '(nenhum)'}`);

  if (state.candidate) {
    console.log(`\nWORK:`);
    console.log(`  status: ${state.candidate.status}`);
    console.log(`  hipótese: ${state.candidate.hypothesis}`);
    console.log(`  SHA: ${state.candidate.workSha}`);
  } else {
    console.log('\nNenhum WORK ativo.');
  }

  if (worktrees.work || worktrees.others) {
    console.log('\nWorktrees configurados: sim');
  }
}

function cmdPromote() {
  const state = loadState();
  if (!state.candidate || !state.candidate.status.startsWith('checked')) {
    console.error('Nada para promover. Rode gilgal check primeiro.');
    process.exit(1);
  }

  const head = gitHead();
  const evidenceFile = join(GILGAL_DIR, 'evidence', `${head}.json`);
  if (!existsSync(evidenceFile)) {
    console.error(`Evidência do SHA atual não encontrada: ${evidenceFile}`);
    process.exit(1);
  }

  state.stableSha = head;
  state.candidate = null;
  saveJson('state.json', state);

  console.log(`✓ Promovido para STABLE`);
  console.log(`  novo STABLE: ${head}`);
}

function cmdReject(reason) {
  const state = loadState();
  if (!state.candidate) {
    console.error('Nenhum WORK para rejeitar.');
    process.exit(1);
  }

  const memory = loadMemory();
  memory.entries = memory.entries || [];
  memory.entries.push({
    kind: 'strategy',
    family: state.candidate.hypothesis || 'unknown',
    status: 'REJECTED',
    reason: reason || 'rejeitado manualmente',
    evidence: [state.candidate.workSha],
    rejectedAt: new Date().toISOString()
  });
  saveJson('memory.json', memory);

  state.candidate = null;
  saveJson('state.json', state);
  console.log('✓ WORK rejeitado e registrado na Memory');
}

function cmdInit() {
  ensureGilgal();
  if (!existsSync(join(GILGAL_DIR, 'contracts.json'))) {
    saveJson('contracts.json', {
      schemaVersion: 1,
      contracts: [
        {
          id: 'EXAMPLE-CONTRACT',
          description: 'Exemplo de contrato (ajuste paths e checks)',
          risk: 'M',
          paths: ['src/**', '*.js', '*.ts', '*.mjs'],
          checks: [],
          human: []
        }
      ]
    });
  }
  if (!existsSync(join(GILGAL_DIR, 'memory.json'))) {
    saveJson('memory.json', { schemaVersion: 1, entries: [] });
  }
  if (!existsSync(join(GILGAL_DIR, 'state.json'))) {
    saveJson('state.json', { schemaVersion: 1, stableSha: gitHead(), candidate: null });
  }

  // Ensure .gitignore has .gilgal
  const gitignorePath = join(process.cwd(), '.gitignore');
  let gitignore = existsSync(gitignorePath) ? readFileSync(gitignorePath, 'utf8') : '';
  if (!gitignore.includes('.gilgal')) {
    gitignore += (gitignore.endsWith('\n') || !gitignore ? '' : '\n') + '.gilgal/\n';
    writeFileSync(gitignorePath, gitignore);
    console.log('  Adicionado .gilgal/ ao .gitignore');
  }

  console.log('✓ .gilgal/ inicializado');
  console.log('  Edite .gilgal/contracts.json com os contratos do seu produto');
}

// --- CLI ---
const [,, command, ...args] = process.argv;

switch (command) {
  case 'init':
    cmdInit();
    break;
  case 'start':
    cmdStart(args.join(' '));
    break;
  case 'check':
    cmdCheck();
    break;
  case 'status':
    cmdStatus();
    break;
  case 'promote':
    cmdPromote();
    break;
  case 'reject':
    cmdReject(args.join(' '));
    break;
  default:
    console.log(`
GILGAL-REA-Swarm

Uso:
  gilgal init                    Inicializa .gilgal/
  gilgal start "hipótese"       Começa um WORK
  gilgal check                   Roda check + REA + salva evidência
  gilgal status                  Mostra estado atual
  gilgal promote                 Promove se check passou
  gilgal reject [motivo]         Rejeita e grava na Memory

Regras:
  - Não edite STABLE
  - Evidência sempre do SHA atual
  - REA só analisa
`);
}
