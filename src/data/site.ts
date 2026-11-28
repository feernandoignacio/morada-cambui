// Endereço do site. Quando a Morada Cambuí tiver domínio próprio, troque só aqui
export const SITE_URL = 'https://morada-cambui.vercel.app';

// Dados de contato. PROVISÓRIOS: trocar pelos dados reais da loja
export const site = {
  name: 'Morada Cambuí',
  phone: '(19) 90000-0000',
  address: 'Endereço da loja a definir',
  hours: 'Horário a definir',
  instagram: 'https://www.instagram.com/',
};

const WHATSAPP_NUMBER = '5519900000000';

// Link do WhatsApp com uma mensagem pronta
export function whatsappLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const navLinks = [
  { href: '/vasos', label: 'Catálogo' },
  { href: '/#tipos', label: 'Por tipo' },
  { href: '/#a-loja', label: 'A loja' },
  { href: '/#visite', label: 'Visite' },
];
