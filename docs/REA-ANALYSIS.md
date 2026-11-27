# REA Analysis Layer

O REA entra como ferramenta de análise do código que acabou de ser criado no WORK.

## Objetivo

Gerar um **mapa de conhecimento** do candidato para que, quando o teste falhar, a IA de correção saiba exatamente:

- Onde está o problema
- Quais outras partes estão ligadas
- O que não pode ser mexido

## O que o REA devolve

- Funções e chamadas entre elas
- Contratos afetados por cada pedaço de código
- Pontos críticos (sessão, QR, arquivo, impressão etc.)
- Dependências internas
- Riscos de quebra se mexer em determinada função

## Onde é salvo

Dentro de `.gilgal/evidence/<sha-do-candidato>.json` sob a chave `rea_map`.

## Quando é chamado

Pelo **Verifier**, depois que o Worker termina e antes do `gilgal promote`.

## Regras

- REA **só analisa**.
- Não reescreve código.
- Não clona programas de terceiros.
- Ghidra só entra se precisar analisar binário compilado ou dependência sem fonte.
