# Prompt para instalar o GILGAL-REA-Swarm do zero e criar skill

Copie e cole o bloco abaixo em qualquer agente (Antigravity, Codex, Claude Code, Cursor, etc.):

```
Você vai instalar e configurar o GILGAL-REA-Swarm neste projeto, do zero, e criar uma skill para chamá-lo.

## 1. Verificar ambiente
- Rode `node -v`
- Se for menor que 22.23, avise e pare (REA exige Node 22.23+ / 24.22+ / 26+)
- Rode `git --version` e `npx --version`

## 2. Clonar o protocolo
- Clone em uma pasta fora do projeto atual (ex: ~/tools/):
  git clone https://github.com/crentefiel/gilgal-rea-swarm.git ~/tools/gilgal-rea-swarm

## 3. Inicializar no projeto atual
- Entre na raiz deste projeto
- Rode: node ~/tools/gilgal-rea-swarm/bin/gilgal.js init
- Confirme que a pasta .gilgal/ foi criada

## 4. Configurar REA (opcional, mas recomendado)
- Rode: npx -y rea-agents@latest setup
- Escolha este agente quando perguntar
- Se falhar por versão do Node, continue mesmo assim (o gilgal tem fallback)

## 5. Criar a skill
Crie um arquivo de skill neste projeto em `.gilgal/SKILL.md` com o seguinte conteúdo:

---
# Skill: GILGAL-REA-Swarm

Quando o usuário pedir para fazer qualquer mudança de código, siga este fluxo obrigatório:

1. Rode: node ~/tools/gilgal-rea-swarm/bin/gilgal.js start "descreva a hipótese"
2. Faça as mudanças de código
3. Rode: node ~/tools/gilgal-rea-swarm/bin/gilgal.js check
4. Leia o arquivo .gilgal/evidence/<sha-mais-recente>.json
5. Mostre ao usuário:
   - rea_map.source
   - contractsAffected
   - contractsOk
   - workingTreeHash
6. Se contractsOk for true e não houver erro, pergunte se pode promover
7. Só rode promote se o usuário confirmar:
   node ~/tools/gilgal-rea-swarm/bin/gilgal.js promote
8. Se falhar, corrija e repita o check. Nunca promova com falha.

Nunca edite .gilgal/ manualmente.
REA só analisa. Você escreve o código.
---

## 6. Registrar a skill
- Se este agente suportar skills/instruções de projeto, adicione o conteúdo de .gilgal/SKILL.md nas instruções permanentes do projeto.
- Caso contrário, crie um arquivo AGENTS.md ou CLAUDE.md na raiz apontando para .gilgal/SKILL.md

## 7. Testar
- Rode um ciclo completo de teste:
  node ~/tools/gilgal-rea-swarm/bin/gilgal.js start "teste da skill"
  (faça uma mudança mínima em qualquer arquivo)
  node ~/tools/gilgal-rea-swarm/bin/gilgal.js check
- Mostre o resultado da evidência
- Não promova ainda

Ao terminar, responda:
- Node version
- Se o REA rodou (source: rea-agents ou fallback)
- Caminho da skill criada
- Se o ciclo de teste passou
```
