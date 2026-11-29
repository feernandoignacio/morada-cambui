// Endereços das páginas de detalhe. Usam ?id= em vez de /[id] porque o app
// de desktop é gerado como páginas prontas (export estático do Next)
export const productUrl = (id: string) => `/painel/produtos/editar?id=${id}`;

export const saleUrl = (id: string, isNew = false) =>
  `/painel/vendas/venda?id=${id}${isNew ? '&nova=1' : ''}`;

export const partnerUrl = (id: string) => `/painel/parceiros/editar?id=${id}`;
