# Venxia

Site institucional da Venxia, empresa que desenvolve aplicativos, sites e sistemas sob medida para simplificar rotinas de trabalho. A página apresenta as soluções sob medida, a equipe, as etapas de trabalho e as perguntas frequentes.

## Executar localmente

Abra `index.html` no navegador. O site usa HTML, CSS e JavaScript puro, sem instalação de dependências ou etapa de build.

Se você tiver Python 3 e preferir usar um servidor local, execute o comando abaixo na pasta que contém `index.html`. Depois, abra [localhost:8000](http://localhost:8000).

```sh
python -m http.server 8000 --bind 127.0.0.1
```

A fonte Figtree é carregada pelo Google Fonts quando há conexão com a internet.

## Estrutura do projeto

| Arquivo | O que editar |
| --- | --- |
| [`index.html`](index.html) | Textos, soluções, etapas do processo, ilustrações em SVG, metadados e endereço de contato. |
| [`css/style.css`](css/style.css) | Cores, tipografia, layout responsivo e animações, incluindo os estilos para movimento reduzido. |
| [`js/main.js`](js/main.js) | Menu móvel e submenu da navegação. |
| [`img/`](img/) | `compartilhar-venxia.jpg`, imagem que aparece ao compartilhar o link. Se o domínio mudar, atualize os endereços completos no `<head>`. |
| [`venixafoto.jpeg`](venixafoto.jpeg) | Banner antigo da marca, sem uso nas páginas. |
| [`favicon.svg`](favicon.svg), [`favicon.ico`](favicon.ico), [`apple-touch-icon.png`](apple-touch-icon.png) | Ícone do site: abas do navegador e tela inicial do iPhone/iPad. Ao mudar o SVG, gere novamente os outros dois. |

## Publicação

Publique os arquivos do site em uma hospedagem estática. Mantenha `index.html` e os arquivos de ícone na raiz da publicação e preserve as pastas `css/`, `js/` e `img/` para que os caminhos relativos funcionem.

## Contato

O botão de contato abre o aplicativo de e-mail com o assunto “Projeto com a Venxia”. [contato.venxia@gmail.com](mailto:contato.venxia@gmail.com?subject=Projeto%20com%20a%20Venxia)
