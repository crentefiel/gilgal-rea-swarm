# REA Analysis Layer

O REA entra como ferramenta de análise do código que acabou de ser criado no WORK.

## Objetivo

Gerar um **mapa de conhecimento** do candidato para que, quando o teste falhar, a IA de correção saiba exatamente:

- Onde está o problema
- Quais outras partes estão ligadas
- O que não pode ser mexido

## Como funciona agora

No `gilgal check`, a função `runReaAnalysis` tenta chamar o REA de verdade:

```bash
npx -y rea-agents@latest analyze-javascript-application <cwd> --json
```

- Se o REA estiver disponível e o projeto for JS/Electron, o resultado real entra no `rea_map`.
- Se não estiver, usa análise local (lista de arquivos + cruzamento com contratos) e marca `source: fallback`.

## O que o REA devolve (quando disponível)

- Módulos, imports, fronteiras Electron
- Evidência estruturada
- Tudo sob a chave `rea_map.reaResult` na evidência

## Onde é salvo

Dentro de `.gilgal/evidence/<sha-do-candidato>.json` sob a chave `rea_map`.

## Quando é chamado

Pelo **Verifier**, durante o `gilgal check`.

## Regras

- REA **só analisa**.
- Não reescreve código.
- Não clona programas de terceiros.
- Ghidra só entra se precisar analisar binário compilado (configure `GHIDRA_INSTALL_DIR` e `JAVA_HOME`).

## Requisitos para REA real

- Node.js 22.19+ / 24.11+ / 26+
- `npx` disponível
- Para binários nativos: Ghidra ou Hopper instalado
