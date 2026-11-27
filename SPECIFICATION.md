# GILGAL-REA-Swarm Specification

Herda o núcleo do GILGAL 0.5.1 e adiciona as extensões REA + Swarm leve.

## Núcleo (inalterado)

```
CONTRACTS  → o que não pode quebrar
MEMORY     → o que já aprendemos
CHECK      → o que o candidato realmente provou
PROMOTE    → recusa enquanto falta prova
```

## Extensões

### REA Map

Durante o CHECK, o Verifier **MAY** chamar o REA para gerar um mapa de conhecimento do candidato. O mapa **MUST** ser salvo na Evidence vinculada ao SHA atual.

### Isolated Workers

Workers **MUST** operar em worktrees isolados. Nenhum Worker **MAY** editar o STABLE. O Promote continua sendo a única autoridade de promoção.

## Regras preservadas

- Ninguém declara que o produto funciona. Só o contrato declara.
- Não edite STABLE.
- Não repita família EXHAUSTED sem evidência nova.
- Evidência sempre do SHA atual.
