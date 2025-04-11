# Projeto: im-mottu-mobile-bff

## Como rodar o projeto

Para rodar o projeto utilizando `docker-compose`, siga os passos abaixo:

1. Certifique-se de ter o Docker e o Docker Compose instalados em sua máquina.
2. No diretório raiz do projeto, execute o seguinte comando:

```bash
docker-compose up --build
```

3. O projeto estará disponível no endereço e porta configurados no arquivo `docker-compose.yml`.

## Quais níveis foram implementados

- **Level_1**: Implementado.
- **Level_2**: Implementado.
- **Level_3**: Incompleto.

## Descrição das decisões técnicas tomadas

TODO

## Como executar os testes

Para executar os testes, utilize o seguinte comando:

```bash
# Instalar as dependências
npm install # Recomendo usar PNPM por ter o lockfile na raiz

# Rodar os testes com NPM
npm run test
```

Certifique-se de que o container da aplicação esteja rodando antes de executar os testes.

## Como testar as rotas

Utilizando a extensão do vscode [REST Client](https://marketplace.visualstudio.com/items/?itemName=humao.rest-client) você pode executar as rotas disponíveis em [`routes.http`](./routes.http)
