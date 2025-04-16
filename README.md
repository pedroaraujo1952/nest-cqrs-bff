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

### O que restou do Level_3 🥲

- Adicionar paginação para a listagem /v1/pairs ✅

- Criar: POST /v1/pairs/favorite ✅

- Criar: GET /v1/pairs/favorites ✅

- Adicionar documentação via Swagger para todas as rotas ✅

- Implementar testes de integração ❌

- Middleware global de tratamento de erros ✅

## Descrição das decisões técnicas tomadas

### Arquitetura

A arquitetura escolhida foi Domain Driven Design, serarando o sistema em 3 módulos (pairs, rickandmorty e cats) aonde cada tem seus controllers, dtos, queries e commands. Caso seja necessário, o módulo pode ter sua propria camada de infraestrutura como é o caso de Pairs, pois nele há necessidade de um banco de dados para salvar pares favoritos.

Além disso, foi escolhido o patter CQRS em que separou a lógica de negócio entre queries (buscas) e commands (alterações). Isso acontece devido a ser um patter muito famoso para BFFs, pois permite simplificar a lógica de composição dos pares separando-a de outras como aconteceria utilizando CRUD, além disso permite fácil escalabilidade e tem grande desempenho, fator muito importante para BFFs.

Otei por separar a camada de domínio dos módulos, pois o módulo de Pairs utiliza informação tanto de Cats como Characters, assim, mantenho a organização do código e não quebro ordem das camadas da Clean Architecture.

---

### Providers e Repositories

Para manter a desacoplação do sistema, foi criado um "contrato" dentro da camada de aplicação, junto com um token de injeção de dependência, na qual é utilizada para tipagem dos providers e repositories dentro dos handlers, sem necessidade de furar camadas da Clean Architecture para instanciar diretamente suas implementações. Dessa maneira, se a implementação é alterada (para outra biblioteca, por exemplo), a camada de negócio não precisa ser modificada, fazendo as alterações somente na camada de infraestrutura.

---

### Testes Unitários

Foi utilizado uma biblioteca para fazer automock dos providers que os Services utilizam, dessa maneira otimizando o trabalho e melhorando eficiência da escrita de testes. Essa biblioteca chamada @suites, permite a rápida mockagem de módulos, sem a necessidade de mocká-los manualmente.

---

### Cache

Foi adicionado a lógica de cache diretamente no módulo que faz requisições para as APIs externas, assim não impacta na lógica dos handlers, desacoplando mais ainda o sistema

---

### Validação de dados

Foi escolhida a biblioteca Zod para validação de dados, principalmente na comunicação com as APIs externas. Dessa maneira é possível proteger a aplicação de possíveis mudanças nos dados que resultariam quebras no sistema.

---

### Favoritação de pares

Para ser possível favoritar pares e armazená-los num banco de dados, criei um módulo específico onde fica a conexão e as classes de manipulação de dados. Para essas classes optei por utilizar o Repository Pattern por permitir que toda manipulação com o banco não seja feita na camada de aplicação, mas sim na de infraestrutura.

Como nos outros domínios não há necessidade de salvamento no banco de dados, optei por colocar o módulo de Database dentro da camada de infra do domínio de pairs.

Optei, por ser um BFF, em utilizar um QueryBuilder (Knex) para gerenciar minha conexão com o banco, pois não há necessidade de um ORM robusto, além disso um query builder entrega mais performance.

---

### Gerenciador de pacotes

Foi escolhido o gerenciador PNPM por sua eficiência de instalação de pacotes e organização estrutural de bibliotecas.

Mas não somente isso, normalmente BFFs são utilizados em conjunto com microsserviços, funcionando como se fosse um gateway entre um cliente em específico e o servidor distribuído. Este último, muitas vezes seu código pode ser armazenado em Monorepo juntamente com o código do BFF, e para projetos monorepo o PNPM é um excelente gerenciador de pacotes.

---

### Middleware Global de Erros (Exception Filter)

Foi adicionado um filter global para erros do sistema, onde é feito o mapeamento entre o erro de aplicação com o erro de infraestrutura.

De erros de aplicação, existem os erros de validação do Zod que é mapeado para o erro HTTP BadRequest 400.

E também existem erros mais específicos para determinado tipo de problema, por exemplo Not Found (genérico devido escassez de tempo) quando a API não retorna nenhum valor e foi mapeado para HTTP 404 Not Found, entre outros que existiriam para commands CQRS.

Para erros de aplicação foi adicionado o campo `code` que serve como um código de erro para quem consumir o BFF (clients) poderem trabalhar com internacionalização e medidas específicas de trativa de erro.

Quaisquer erros não mapeados na camada de aplicação, são considerados HTTP Internal Server Error 500.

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
