# Gestão da Quinta da Alameda

Webapp de gestão da quinta (stock, vendas, vinha, adega, azeite, matéria seca, enológicos, tesouraria, enoturismo, custos).
Os dados ficam no Firebase (projeto `quinta-alameda`) e estão protegidos pelas regras em `firestore.rules`.
Este repositório não contém dados da quinta.

- `index.html` — a gestão
- `importar.html` — importação inicial dos dados (só administradores)
- `shim.js` — ligação ao Firebase (entrada, papéis, base de dados)
- `firebase-config.js` — configuração pública do projeto Firebase
- `firestore.rules` — regras de segurança a colar em Firestore → Regras

## Armazém (produto acabado)

`armazem/` é a app do armazém: registar saídas, mapa das racks, stock, saídas, tabela de preços, movimentos e utilizadores.
Usa o mesmo projeto Firebase e as mesmas contas da gestão. Os dados ficam nas coleções `arm_*` e o acesso em `arm_acesso/gestores`.

- `armazem/index.html` — a app (instala-se no telemóvel com "Adicionar ao ecrã principal")
- `armazem/importar.html` — importação inicial dos dados do armazém (só o administrador da gestão)
- `armazem/shim-armazem.js` — ligação ao Firebase do armazém
