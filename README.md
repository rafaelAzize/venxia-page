# Venxia

Site institucional da Venxia, empresa que desenvolve aplicativos, sites e sistemas sob medida para simplificar rotinas de trabalho. A página apresenta os serviços, as etapas de desenvolvimento e um exemplo de como os clientes podem acompanhar o andamento de um projeto.

## Executar localmente

Abra `index.html` no navegador. O site usa HTML, CSS e JavaScript puro, sem instalação de dependências ou etapa de build.

Se você tiver Python 3 e preferir usar um servidor local, execute o comando abaixo na pasta que contém `index.html`. Depois, abra [localhost:8000](http://localhost:8000).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

As fontes Lexend Exa, Sora e Inter são carregadas pelo Google Fonts quando há conexão com a internet.

## Estrutura do projeto

| Arquivo | O que editar |
| --- | --- |
| [`index.html`](index.html) | Textos, serviços, etapas do processo, metadados e endereço de contato. |
| [`css/style.css`](css/style.css) | Cores, tipografia, layout responsivo e animações, incluindo os estilos para movimento reduzido. |
| [`js/main.js`](js/main.js) | Menu móvel, seção ativa na navegação, barra de progresso da leitura e efeitos de rolagem. |
| [`venixafoto.jpeg`](venixafoto.jpeg) | Imagem da marca usada na página e nos metadados de compartilhamento. |

## Publicação

Publique os arquivos do site em uma hospedagem estática. Mantenha `index.html` e `venixafoto.jpeg` na raiz da publicação e preserve as pastas `css/` e `js/` para que os caminhos relativos funcionem.

## Contato

O botão de contato abre o aplicativo de e-mail com o assunto “Projeto com a Venxia”. [contato@venxia.com.br](mailto:contato@venxia.com.br?subject=Projeto%20com%20a%20Venxia)
