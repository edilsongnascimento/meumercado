# Meu Mercado

Aplicativo instalável (PWA) para organizar compras de supermercado.

Os ícones instaláveis do app estão disponíveis nos tamanhos PNG de 192×192 e 512×512 pixels, com a versão de 512×512 preparada também para máscaras adaptáveis.

## Páginas

- **Lista:** mantenha uma lista separada por mês, com os meses exibidos em português; os produtos aparecem agrupados em categorias expansíveis. Pesquise produtos cadastrados por nome ou código de barras, adicione quantidades, marque itens como comprados e remova itens. O total estimado usa o último preço registrado para cada produto. Copie a lista para o próximo mês e edite os itens sem afetar a lista original.
- **Compras:** selecione o supermercado (a última escolha fica como padrão), pesquise e selecione um produto para abrir o formulário de compra, informe a quantidade comprada e o preço por unidade; o total é calculado automaticamente e exibido no formulário e no histórico. Use **Registrar compra** para salvar. O histórico recente, agrupado em categorias expansíveis, mostra quantidade, preço unitário, total, mercado e data. Ao registrar uma compra, a quantidade da lista do mês atual é atualizada para refletir o que foi comprado e o item é marcado como comprado; se ainda não estiver na lista, é adicionado já marcado.
- **Cadastros:** mantenha seus produtos, códigos de barras, supermercados e categorias.

## Leitor de código de barras

O botão de câmera usa a API `BarcodeDetector` do navegador e requer permissão para acessar a câmera. O leitor está disponível em navegadores compatíveis, como versões recentes do Chrome para Android, e precisa de uma conexão segura (HTTPS ou `localhost`). Quando indisponível, o código pode ser digitado no campo de busca.

## Dados e publicação

Os dados ficam no `localStorage` do navegador e não são enviados para o GitHub. Eles ficam vinculados ao navegador e ao domínio usados no aplicativo; limpar os dados do navegador pode removê-los.

## Seções

A tela **Seções** permite criar, editar, renomear, alterar o emoji e excluir categorias. Ao renomear ou excluir uma categoria usada por produtos, os produtos são migrados automaticamente para a nova categoria ou para **Outros**. A categoria **Outros** é protegida para manter o funcionamento dos cadastros e das importações.

Cada seção pode ter uma ordem numérica própria. Seções sem ordem são exibidas depois das seções ordenadas, em ordem alfabética.

## Código do produto

O cadastro aceita um código interno opcional do produto. Esse código é usado para localizar itens e evitar duplicidades, permanece separado do código de barras e pode ser preenchido automaticamente pelas importações quando o cupom fornece um código interno.

## Importação de cupom público

Use **Importar cupom público** e selecione o arquivo MHT/HTML salvo pela consulta pública da NFC-e no portal da SEFAZ. A importação é processada localmente no navegador e cadastra ou atualiza nome, unidade e preço dos itens, além de registrar mercado, data, quantidade e total no histórico de compras.

Para NFC-e de Santa Catarina, o HTML público contém a descrição, código interno do item, quantidade, unidade, preço unitário e total. Esse código interno não é tratado como código de barras/GTIN e é exibido separadamente no cadastro. O HTML público analisado não contém o GTIN/EAN; por isso, o código de barras não pode ser preenchido automaticamente a partir desse documento. Arquivos XML que exigem certificado não são necessários neste fluxo.

O arquivo é processado apenas no navegador e não é enviado ao GitHub ou a terceiros.

O workflow publica os arquivos estáticos no GitHub Pages a cada atualização da branch `main`. Na primeira publicação, habilite **Settings > Pages > GitHub Actions**.
