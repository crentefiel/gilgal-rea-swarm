# Swarm Light (ideia do Antigravity adaptada)

Versão leve do conceito de Swarm, sem perder o controle do GILGAL.

## O que pegamos do Swarm

- Workers em **worktrees isolados**
- Verifier separado (não edita)
- Coordinator que divide a tarefa

## O que não pegamos

- Shared board complexo
- Workers que promovem sozinhos
- Vários agentes editando o mesmo worktree

## Fluxo seguro

1. Coordinator define hipótese e contratos.
2. Cada Worker recebe um worktree isolado.
3. Verifier roda `gilgal check` + REA.
4. Só o GILGAL (promote) decide se sobe para STABLE.

## worktrees.json

```json
{
  "worktrees": [
    { "path": "../work-session", "role": "worker", "contract": "WHATSAPP-QR-CONNECT" },
    { "path": "../work-file", "role": "worker", "contract": "FILE-ARRIVES-ONCE" }
  ]
}
```
