# Skill: GILGAL-REA-Swarm

Quando o usuário pedir para fazer qualquer mudança de código, siga este fluxo obrigatório:

1. Rode: `node ~/tools/gilgal-rea-swarm/bin/gilgal.js start "descreva a hipótese"`
2. Faça as mudanças de código
3. Rode: `node ~/tools/gilgal-rea-swarm/bin/gilgal.js check`
4. Leia o arquivo `.gilgal/evidence/<sha-mais-recente>.json`
5. Mostre ao usuário:
   - `rea_map.source`
   - `contractsAffected`
   - `contractsOk`
   - `workingTreeHash`
6. Se `contractsOk` for true e não houver erro, pergunte se pode promover
7. Só rode promote se o usuário confirmar:
   `node ~/tools/gilgal-rea-swarm/bin/gilgal.js promote`
8. Se falhar, corrija e repita o check. Nunca promova com falha.

## Regras

- Nunca edite `.gilgal/` manualmente.
- REA só analisa. Você escreve o código.
- Evidência sempre do SHA atual.
- Se o Node for < 22.23, o REA cai no fallback (análise local).
