# Instruções do projeto

## Estrutura e comandos

- O projeto usa Next.js App Router, React e JavaScript com JSX.
- Rotas e layouts ficam em `app/`; o layout raiz é `app/layout.jsx` e os estilos globais ficam em `app/global.css`.
- Consulte `package.json` para dependências e scripts; use o lockfile existente ao instalar ou atualizar dependências.
- Use `npm run dev` para desenvolvimento, `npm run build` para validar a compilação e `npm start` para executar o build de produção.
- Use `npm test` para rodar os testes do Vitest em `tests/`; o comando faz o build, sobe o servidor e o desliga no fim. O `expect.requireAssertions` está ativado, então cada teste precisa executar ao menos uma asserção.
- O banco de dados local é o Postgres do `compose.yaml`, com credenciais em `.env.development`; use `docker compose up -d --wait` para subir e `docker compose down` para desligar. O acesso ao banco fica em `infra/database.js`. Quando a variável `DATABASE_URL` está definida (ex.: Preview no Vercel com Neon), ela é preferida às credenciais separadas e a conexão usa SSL.
- O ESLint usa a configuração flat do Next.js em `eslint.config.mjs`, com as regras recomendadas do JavaScript (`@eslint/js`) e do Vitest, incluindo o bloqueio de mocks nos testes; execute `npm run lint`.
- O Prettier é configurado em `.prettierrc.json`; use `npm run format` para formatar e `npm run format:check` para validar.

## Fluxo de trabalho (GitHub Flow)

- Sempre parta da branch `main` atualizada (`git checkout main` e `git pull`) antes de criar uma branch de feature.
- Crie branches de feature com nomes descritivos a partir da `main`.
- Faça commits focados, abra um Pull Request para a `main` e faça o merge somente após a aprovação e os testes passarem.
- Após o merge, apague a branch local e a remota (`git branch -d <branch>` e `git push origin --delete <branch>`).

## Convenções

- Prefira componentes de servidor. Use Client Components somente quando forem necessários estado, eventos ou APIs do navegador.
- Prefira estado, props e handlers do React a manipulações imperativas do DOM.
- Limpe event listeners, timers e animações criados por efeitos React no retorno do `useEffect`.
- Mantenha estilos globais em `app/global.css` e preserve responsividade, acessibilidade por teclado e a preferência `prefers-reduced-motion`.
- Faça alterações focadas, siga os padrões existentes e evite dependências novas quando os recursos de React, Next.js e CSS forem suficientes.
- Toda rota (páginas em `app/` e rotas de API em `app/api/`) precisa de ao menos um teste E2E em `tests/`, em arquivo `*.test.js` que espelha o caminho da rota (por exemplo, `tests/api/v1/status.test.js` para `/api/v1/status`). O teste acessa por HTTP o servidor real do Next.js, iniciado por `npm test`, e o banco Postgres real; não use mocks do banco nem de `fetch`. Rotas que usam o banco exigem o Postgres rodando (`docker compose up -d --wait`).
- Execute os testes, `npm run lint`, `npm run format:check` e builds disponíveis que cubram a alteração; atualize a documentação diretamente relacionada quando necessário.
