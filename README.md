# GILGAL-REA-Swarm

**Guarded Iterative Layer for Generative Agent Logic + REA Analysis + Lightweight Swarm**

Protocolo de confiança para mudanças de software feitas com ajuda de IA, agora com análise estruturada (REA) e workers isolados (ideia leve do Swarm).

> STABLE não é laboratório.
>
> WORK pode dizer “terminei”.
>
> Só o GILGAL pode dizer “passou”.

**Baseado em:** GILGAL por David Ferreira (@crentefiel)
**Extensão:** REA (análise) + Swarm leve (workers isolados + verifier)

---

## Uso rápido

```bash
git clone https://github.com/crentefiel/gilgal-rea-swarm.git
cd gilgal-rea-swarm

# Inicializa a estrutura .gilgal/
node bin/gilgal.js init

# Começa um ciclo
node bin/gilgal.js start "Adicionar validação de sessão"

# (edite o código no WORK)

# Check + REA + evidência
node bin/gilgal.js check

# Status
node bin/gilgal.js status

# Promove se estiver ok
node bin/gilgal.js promote
```

### Comandos

| Comando | O que faz |
|---------|-----------|
| `gilgal init` | Cria `.gilgal/` com contracts, memory e state |
| `gilgal start "hipótese"` | Abre um WORK |
| `gilgal check` | Verificação + REA + salva evidência no SHA atual |
| `gilgal status` | Mostra cwd, HEAD, STABLE e WORK |
| `gilgal promote` | Promove para novo STABLE (só se check passou) |
| `gilgal reject [motivo]` | Rejeita e grava na Failure Memory |

---

## Para agentes (Antigravity, Codex, Claude Code, Cursor...)

Cole este prompt no agente para instalar do zero e criar a skill:

**[docs/AGENT-PROMPT.md](docs/AGENT-PROMPT.md)**

Skill pronta para o agente seguir:

**[docs/SKILL.md](docs/SKILL.md)**

---

## Fluxo

```
Coordinator (ou você)
  ↓ define hipótese + contratos atingidos
Workers (em worktrees isolados)
  ↓ criam/alteram o código no WORK
Verifier
  ├── gilgal check
  ├── chama REA → gera mapa de conhecimento
  └── salva evidência vinculada ao SHA
GILGAL Promote
  ↓ só promove se contratos + memória + evidência estiverem ok
Novo STABLE
```

---

## Papéis

| Papel | Faz | Não faz |
|-------|-----|----------|
| **Coordinator** | Divide a tarefa, define contratos | Edita código |
| **Worker** | Cria/altera código em worktree isolado | Promove |
| **Verifier** | Roda check + REA, gera evidência | Edita código |
| **REA** | Analisa o código criado e monta o mapa | Reescreve ou clona |
| **GILGAL** | Decide se pode promover | — |

---

## Estrutura

```
repo/
  bin/gilgal.js              ← CLI funcional
  .gilgal/
    state.json
    contracts.json
    memory.json
    evidence/<sha>.json      ← inclui mapa do REA
    worktrees.json
  docs/
    REA-ANALYSIS.md
    SWARM-LIGHT.md
    AGENT-PROMPT.md          ← prompt do zero para agentes
    SKILL.md                 ← skill pronta
  package.json
```

---

## Regras

- Não edite STABLE.
- Não repita uma família EXHAUSTED sem evidência nova ou reabertura explícita.
- Evidência sempre vinculada ao SHA do candidato atual.
- REA só analisa. Nunca recria ou clona programas.

---

## Documentação

- [REA-ANALYSIS.md](docs/REA-ANALYSIS.md)
- [SWARM-LIGHT.md](docs/SWARM-LIGHT.md)
- [AGENT-PROMPT.md](docs/AGENT-PROMPT.md)
- [SKILL.md](docs/SKILL.md)
- [SPECIFICATION.md](SPECIFICATION.md)

---

**Criado a partir do GILGAL.** O protocolo de confiança permanece intacto. As extensões só aumentam a capacidade de análise e o paralelismo seguro.
