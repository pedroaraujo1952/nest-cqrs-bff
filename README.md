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

> _Acabou tempo_ 🥲

- Adicionar paginação para a listagem /v1/pairs ✅

- Criar: POST /v1/pairs/favorite ✅

- Criar: GET /v1/pairs/favorites ✅

- Adicionar documentação via Swagger para todas as rotas ✅

- Implementar testes de integração ❌

- Middleware global de tratamento de erros ✅

## Descrição das decisões técnicas tomadas

### Arquitetura

Inicialmente a arquitetura escolhida foi uma abstração da Clean Architecture simples, separando o sitema em camadas:

- Domain -> camada onde ficava declaração das principais entidades do sistema Cats e Characters, além de alguns enums
- Business -> camada de regra de negocio, porém no começo so armazenava interfaces de providers e erros de aplicação
- Infraestrutura -> camada mais externa, onde fica as implentações de providers, configs, erros de sistema (HTTP) e arquivos de inicialização

Por fim, controllers e services foram separados em módulos baseados nos domínios do sistema Cat, Characters e o domínio de composição dessas entidades

Essa arquitetura para o escopo inicial do projeto se tornava simples e eficiente para a complexidade proposta.

Porém, preferi alterar essa arquitetura para CQRS, comumente utilizada em projetos Backend For Frontend, por sua capacidade de desacoplação, distribuição de responsabilidade, extensibilidade e aplicação de lógicas transversais (implementação de circuit-breakers para requests para outros serviços, cache, logs, etc).

Assim, foi removido a Service Layer para que as acões do sistema se tornassem intenções, separando-as em Queries e Commands. Dessa maneira, cada handler implementa somente sua intenção, respeitando o conceito de Single Responsibility Principle (o S de SOLID).

---

### Providers

Para manter a desacoplação do sistema, foi criado uma interface na camada de business, junto com um token de injeção de dependência, na qual é utilizada para tipagem dos providers dentro dos handlers, sem necessidade de furar camadas para instanciar diretamente suas implementações. Dessa maneira, se a implementação é alterada (para outra biblioteca, por exemplo), a camada de negócio não precisa ser modificada, fazendo as alterações somente na camada de infraestrutura.

---

### Testes Unitários

Foi utilizado uma biblioteca para fazer automock dos providers que os Services utilizam, dessa maneira otimizando o trabalho e melhorando eficiência da escrita de testes. Essa biblioteca chamada @suites, permite a rápida mockagem de módulos, sem a necessidade de mocká-los manualmente.

(não foram realizados testes unitários nos handlers de query CQRS por escassez de tempo)

---

### Módulo de Pairs (Composite)

Para retorar as informações de serviços diferentes porém de maneira composta, foi utilizado o conceito de uma camada de composite, onde a responsabilidade de juntar as entidade Characters e Cats era somente sua. Assim, os módulos Cats e Characters podem continuar independentes.

---

### Cache

Foi feita uma implementação simples e sincrona de cache nos services que fazendo comunicação com as APIs, mas um ponto de melhoria seria deixar esse cache de maneira mais segregada da lógica dos services. Para ser feito isso, a separação entre queries e commands facilita, pois permite aplicação de cache como um processo durante o query/command bus.

(Para Job/Worker para atualização de cache poderia ser utilizada a biblioteca do Bull, pois apresenta uma robusta implementação de filas para processamentos em background)

---

### Validação de dados

Foi escolhida a biblioteca Zod para validação de dados, principalmente na comunicação com as APIs externas. Dessa maneira é possível proteger a aplicação de possíveis mudanças nos dados que resultariam quebras no sistema.

---

### Favoritação de pares

(não foi realizado por escassez de tempo)

Para a favoritação de pares e armazenamento no banco de dados, primeiramente iria ser utilizado o Repository Pattern para separa lógicas de manipulação de dados de lógicas de negócio. Assim, toda manipulação de dado (inserir favorito no banco e listagem) seria de responsabilidade do repositório de Pairs.

Então no módulo de Pairs (composite) seria criado uma camada de infra e uma camada de business

- Na camada de business, ia ser criado as interfaces de implementação do repositório
- Na camada de infra, estaria a implementação da conexão com o banco de dados

Para a implementação do repostório, seria desnecessário utilizar de um ORM devido ao escopo e complexidade da aplicação. Assim, seria mais adequado utilizar um Query Builder se não for precisar de queries complexas e extrema performance na manipulação dos dados, mas caso seja um requisito, poderia optar para utilização nativa do driver.

Porém para utilização nativa, é necessário se atentar a implementação para que não ocorra queries desprotegidas e conexões em aberto.

Mas devido ao escopo, acredito que um QueryBuilder como o Knex supriria todas as necessidades.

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
