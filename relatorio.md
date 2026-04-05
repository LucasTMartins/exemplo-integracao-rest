# Relatório - Prática 4: Integração via API REST

## 1. Visão Geral da API Utilizada

O projeto utiliza a API pública do **ViaCEP** junto a uma API local (desenvolvida em Node.js com Express). O sistema possui:
- **`GET https://viacep.com.br/ws/:cep/json/`** (Externa): Retorna o endereço correspondente.
- **`POST /api/clientes`** (Interna): Rota que recebe os dados de cadastro completos do cliente (incluindo o endereço formatado) e salva num banco de dados SQLite local.
- **`GET /api/clientes`** (Interna): Rota que retorna a listagem de todos os clientes salvos para renderizar na tabela.

## 2. Fluxo da Integração

1. O usuário entra com Nome, Email e CEP num formulário React (`vite`).
2. Quando o CEP tem exatamente 8 dígitos (ou o campo perde foco), o Frontend faz uma chamada `GET` na **API pública do ViaCEP**.
3. Se os dados forem encontrados, os campos (Endereço, Cidade, Estado) são preenchidos automaticamente. Se for inválido, uma mensagem de erro é alertada.
4. Após o preenchimento, o usuário clica em "Salvar Cliente".
5. O sistema faz um `POST /api/clientes` para salvar o usuário. O frontend então faz um `GET /api/clientes` para atualizar a tabela visual abaixo do formulário de todos os cadastrados.

## 3. Questões Reflexivas

**1. Qual a importância das APIs REST na integração de sistemas?**
Permitem a comunicação padronizada, desacoplada e independente de tecnologias entre diversas aplicações via protocolo HTTP. Tornam a arquitetura flexível, escalável e possibilitam a terceirização de responsabilidades usando microserviços.

**2. Quais problemas podem ocorrer ao depender de APIs externas?**
As APIs externas podem estar indisponíveis ("fora do ar"), podem apresentar lentidão crônica afetando o tempo de resposta do sistema, ou sofrer mudanças drásticas/quebras de contrato não avisadas ("breaking changes"). Há também imposições de controle como rate-limits e aumento de custos tarifários de chamadas.

**3. Como garantir a confiabilidade da integração?**
Implementando circuit breakers, tratamento de falhas (try-catch, timeout) e informando o usuário com transparência. Adotar filas locais, mockar dados para test-suites e implementar "retry" policies para contornar instabilidades passageiras de rede também são as melhores práticas.

**4. Qual a diferença entre integração síncrona e assíncrona nesse cenário?**
Na síncrona (como adotada neste cenário), o usuário fica aguardando o Backend retornar uma resposta. O client trava o preenchimento ou mostra um "loading" explícito.
Nesta mesma integração, caso ocorresse um salvamento assíncrono (ex. usar Kafka/RabbitMQ), o sistema não dependeria da resposta simultânea da API. Responderia "recebemos sua requisição" para o usuário, e a persistência seria deferida. O autocompletar do CEP, no entanto, é tradicionalmente síncrono por envolver atualização da Interface em "real time".
