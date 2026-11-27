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

## O que mudou em relação ao GILGAL original

| Aspecto | GILGAL original | GILGAL-REA-Swarm |
|---------|-----------------|------------------|
| Análise do código criado | Manual / Sentinel | REA gera mapa de conhecimento |
| Workers | Um de cada vez | Worktrees isolados (paralelo seguro) |
| Verifier | Check + Promote | Verifier separado + REA |
| Memória | Failure Memory | + mapa do REA na Evidence |
| Promove | Só com evidência | Continua igual (não muda) |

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

## Estrutura mínima

```
repo/
  .gilgal/
    state.json
    contracts.json
    memory.json
    evidence/<sha>.json          ← inclui mapa do REA
    worktrees.json               ← papéis dos worktrees
  docs/
    REA-ANALYSIS.md
    SWARM-LIGHT.md
  scripts/gilgal/
```

---

## Regras que continuam valendo

- Não edite STABLE.
- Não repita uma família EXHAUSTED sem evidência nova ou reabertura explícita.
- Evidência sempre vinculada ao SHA do candidato atual.
- REA só analisa. Nunca recria ou clona programas.

---

## Documentação

- [REA-ANALYSIS.md](docs/REA-ANALYSIS.md) — como o REA gera o mapa
- [SWARM-LIGHT.md](docs/SWARM-LIGHT.md) — workers isolados e verifier
- [SPECIFICATION.md](SPECIFICATION.md) — núcleo (herda do GILGAL)

---

**Criado a partir do GILGAL.** O protocolo de confiança permanece intacto. As extensões só aumentam a capacidade de análise e o paralelismo seguro.
