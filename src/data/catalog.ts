import type { Product } from './products';

// Lista dos produtos da loja, na ordem do catálogo.
// Por enquanto são os mesmos vasos e fotos da Biogarden.
export const products: Product[] = [
  {
    slug: 'bacia-adenium',
    name: 'Bacia Adenium',
    type: 'bacias',
    description:
      'Um toque de sofisticação minimalista. Ideal para realçar a beleza de Adeniums e suculentas, com formato que valoriza a simetria natural das plantas.',
    image: '/images/vasos/bacia-adenium.webp',
    measure: '/images/medidas/bacia-adenium.webp',
    size: { width: 231, height: 131 },
  },
  {
    slug: 'bacia-japonesa',
    name: 'Bacia Japonesa',
    type: 'bacias',
    description:
      'Inspirada na tradicional arte ceramista do oriente, esta peça traz serenidade e elegância para o cultivo de bonsais ou arranjos delicados.',
    image: '/images/vasos/bacia-japonesa.webp',
    measure: '/images/medidas/bacia-japonesa.webp',
    size: { width: 232, height: 195 },
  },
  {
    slug: 'jardineira-cuia',
    name: 'Jardineira Cuia',
    type: 'bacias',
    description:
      'Com curvas suaves e um design acolhedor, é perfeita para composições florais em ambientes internos, proporcionando charme e leveza.',
    image: '/images/vasos/jardineira-cuia.webp',
    measure: '/images/medidas/jardineira-cuia.webp',
    size: { width: 274, height: 204 },
  },
  {
    slug: 'gominha',
    name: 'Gominha',
    type: 'vasos',
    description:
      'Pequena no tamanho, mas grande no estilo. Ideal para destacar mini suculentas ou servir de toque decorativo sutil em mesas e estantes.',
    image: '/images/vasos/gominha.webp',
    measure: '/images/medidas/gominha.webp',
    size: { width: 182, height: 275 },
  },
  {
    slug: 'cachepot-americano',
    name: 'Cachepot Americano',
    type: 'cachepos',
    description:
      'Clássico e atemporal, combina perfeitamente com ambientes modernos e sofisticados, valorizando qualquer composição.',
    image: '/images/vasos/cachepot-americano.webp',
    measure: '/images/medidas/cachepot-americano.webp',
    size: { width: 165, height: 153 },
  },
  {
    slug: 'palla',
    name: 'Palla',
    type: 'vasos',
    description:
      'Sua forma esférica transmite equilíbrio e requinte. Ideal como peça central, destacando o charme natural das plantas.',
    image: '/images/vasos/palla.webp',
    measure: '/images/medidas/palla.webp',
    size: { width: 165, height: 175 },
  },
  {
    slug: 'trivial',
    name: 'Trivial',
    type: 'vasos',
    description:
      'Simples, funcional e indispensável. Um modelo coringa para o dia a dia com um toque de praticidade.',
    image: '/images/vasos/trivial.webp',
    measure: '/images/medidas/trivial.webp',
    size: { width: 134, height: 138 },
  },
  {
    slug: 'pezinho',
    name: 'Pezinho',
    type: 'acessorios',
    description:
      'Com base elevada, oferece drenagem eficiente e um visual leve e elevado, ideal para interiores iluminados.',
    image: '/images/vasos/pezinho.webp',
    measure: '/images/medidas/pezinho.webp',
    size: { width: 139, height: 109 },
  },
  {
    slug: 'cachepot-bally',
    name: 'Cachepot Bally',
    type: 'cachepos',
    description:
      'Linhas suaves e modernas definem este cachepot, ideal para composições discretas e elegantes.',
    image: '/images/vasos/cachepot-bally.webp',
    measure: '/images/medidas/cachepot-bally.webp',
    size: { width: 134, height: 137 },
  },
  {
    slug: 'cachepot-bola',
    name: 'Cachepot Bola',
    type: 'cachepos',
    description:
      'Seu formato arredondado traz suavidade e movimento, ideal para decorações leves e descontraídas.',
    image: '/images/vasos/cachepot-bola.webp',
    measure: '/images/medidas/cachepot-bola.webp',
    size: { width: 251, height: 169 },
  },
  {
    slug: 'cachepot-esfera',
    name: 'Cachepot Esfera',
    type: 'cachepos',
    description:
      'Design simétrico e refinado que se integra com facilidade a espaços contemporâneos e minimalistas.',
    image: '/images/vasos/cachepot-esfera.webp',
    measure: '/images/medidas/cachepot-esfera.webp',
    size: { width: 166, height: 135 },
  },
  {
    slug: 'cilindro-baixo',
    name: 'Cilindro Baixo',
    type: 'vasos',
    description:
      'Estável e robusto, é ideal para plantas volumosas ou composições densas, com um toque de sofisticação.',
    image: '/images/vasos/cilindro-baixo.webp',
    measure: '/images/medidas/cilindro-baixo.webp',
    size: { width: 167, height: 145 },
  },
  {
    slug: 'cilindro-alto',
    name: 'Cilindro Alto',
    type: 'vasos',
    description:
      'Verticalidade imponente que valoriza arranjos altos e sofisticados, ideal para ambientes elegantes.',
    image: '/images/vasos/cilindro-alto.webp',
    measure: '/images/medidas/cilindro-alto.webp',
    size: { width: 149, height: 186 },
  },
  {
    slug: 'cilindro-esfera',
    name: 'Cilindro Esfera',
    type: 'vasos',
    description:
      'Fusão entre formas cilíndricas e curvas esféricas, trazendo equilíbrio e presença marcante.',
    image: '/images/vasos/cilindro-esfera.webp',
    measure: '/images/medidas/cilindro-esfera.webp',
    size: { width: 155, height: 192 },
  },
  {
    slug: 'cantil',
    name: 'Cantil',
    type: 'vasos',
    description:
      'Com visual inspirado em recipientes antigos, é uma peça charmosa para composições rústicas ou retrôs.',
    image: '/images/vasos/cantil.webp',
    measure: '/images/medidas/cantil.webp',
    size: { width: 173, height: 187 },
  },
  {
    slug: 'continental',
    name: 'Continental',
    type: 'vasos',
    description:
      'Elegância europeia traduzida em cerâmica. Versátil, combina com os mais diversos estilos de decoração.',
    image: '/images/vasos/continental.webp',
    measure: '/images/medidas/continental.webp',
    size: { width: 171, height: 231 },
  },
  {
    slug: 'espiral',
    name: 'Espiral',
    type: 'vasos',
    description:
      'Textura envolvente que remete ao movimento da natureza. Um convite à contemplação e sofisticação.',
    image: '/images/vasos/espiral.webp',
    measure: '/images/medidas/espiral.webp',
    size: { width: 138, height: 185 },
  },
  {
    slug: 'garrafa',
    name: 'Garrafa',
    type: 'vasos',
    description:
      'Formato alongado e delicado, ideal para flores com hastes finas ou composições verticais elegantes.',
    image: '/images/vasos/garrafa.webp',
    measure: '/images/medidas/garrafa.webp',
    size: { width: 160, height: 287 },
  },
  {
    slug: 'jarro',
    name: 'Jarro',
    type: 'vasos',
    description:
      'Tradicional e acolhedor, remete aos lares de antigamente com um toque de carinho e rusticidade.',
    image: '/images/vasos/jarro.webp',
    measure: '/images/medidas/jarro.webp',
    size: { width: 138, height: 269 },
  },
  {
    slug: 'spa',
    name: 'Spa',
    type: 'vasos',
    description:
      'Design suave e relaxante, perfeito para ambientes de bem-estar e composições que inspiram calma.',
    image: '/images/vasos/spa.webp',
    measure: '/images/medidas/spa.webp',
    size: { width: 165, height: 190 },
  },
  {
    slug: 'torre',
    name: 'Torre',
    type: 'vasos',
    description:
      'Verticalidade moderna em uma peça compacta. Ideal para espaços pequenos que pedem estilo.',
    image: '/images/vasos/torre.webp',
    measure: '/images/medidas/torre.webp',
    size: { width: 122, height: 194 },
  },
  {
    slug: 'pote',
    name: 'Pote',
    type: 'vasos',
    description:
      'Funcional e versátil, perfeito para uso em ambientes internos e externos, sempre com charme.',
    image: '/images/vasos/pote.webp',
    measure: '/images/medidas/pote.webp',
    size: { width: 139, height: 172 },
  },
  {
    slug: 'seat-garden',
    name: 'Seat Garden',
    type: 'acessorios',
    description:
      'Peça multifuncional: pode ser usada como vaso, assento ou destaque decorativo.',
    image: '/images/vasos/seat-garden.webp',
    measure: '/images/medidas/seat-garden.webp',
    size: { width: 143, height: 231 },
  },
  {
    slug: 'bacia-bergamo',
    name: 'Bacia Bérgamo',
    type: 'bacias',
    description:
      'Curvas italianas e acabamento refinado fazem desta peça uma verdadeira obra de arte.',
    image: '/images/vasos/bacia-bergamo.webp',
    measure: '/images/medidas/bacia-bergamo.webp',
    size: { width: 172, height: 150 },
  },
  {
    slug: 'belga',
    name: 'Belga',
    type: 'vasos',
    description:
      'Elegância clássica com influência europeia. Ideal para composições delicadas e sofisticadas.',
    image: '/images/vasos/belga.webp',
    measure: '/images/medidas/belga.webp',
    size: { width: 190, height: 171 },
  },
  {
    slug: 'prato',
    name: 'Prato',
    type: 'acessorios',
    description:
      'Elemento complementar essencial, com acabamento refinado que evita respingos ao regar.',
    image: '/images/vasos/prato.webp',
    measure: '/images/medidas/prato.webp',
    size: { width: 133, height: 115 },
  },
  {
    slug: 'bacia-especial',
    name: 'Bacia Especial',
    type: 'bacias',
    description:
      'Acabamento diferenciado e presença marcante tornam esta bacia única e cheia de personalidade.',
    image: '/images/vasos/bacia-especial.webp',
    measure: '/images/medidas/bacia-especial.webp',
    size: { width: 254, height: 164 },
  },
  {
    slug: 'bacia-etiopia',
    name: 'Bacia Etiópia',
    type: 'bacias',
    description:
      'Inspirada no artesanato africano, esta peça exala autenticidade e beleza étnica.',
    image: '/images/vasos/bacia-etiopia.webp',
    measure: '/images/medidas/bacia-etiopia.webp',
    size: { width: 242, height: 190 },
  },
  {
    slug: 'egito',
    name: 'Egito',
    type: 'vasos',
    description:
      'Design imponente com detalhes que evocam o esplendor das civilizações antigas.',
    image: '/images/vasos/egito.webp',
    measure: '/images/medidas/egito.webp',
    size: { width: 177, height: 221 },
  },
  {
    slug: 'toscano',
    name: 'Toscano',
    type: 'vasos',
    description:
      'Rusticidade charmosa inspirada nas paisagens campestres da Toscana italiana.',
    image: '/images/vasos/toscano.webp',
    measure: '/images/medidas/toscano.webp',
    size: { width: 171, height: 275 },
  },
  {
    slug: 'espanhol',
    name: 'Espanhol',
    type: 'vasos',
    description:
      'Traços elegantes e tradicionais que remetem à nobreza da cerâmica ibérica.',
    image: '/images/vasos/espanhol.webp',
    measure: '/images/medidas/espanhol.webp',
    size: { width: 148, height: 244 },
  },
  {
    slug: 'marrocos',
    name: 'Marrocos',
    type: 'vasos',
    description:
      'Detalhes ricos e traços étnicos fazem desta peça uma celebração da arte marroquina.',
    image: '/images/vasos/marrocos.webp',
    measure: '/images/medidas/marrocos.webp',
    size: { width: 172, height: 213 },
  },
  {
    slug: 'italia',
    name: 'Itália',
    type: 'vasos',
    description:
      'Estilo mediterrâneo clássico com acabamento que valoriza qualquer composição floral.',
    image: '/images/vasos/italia.webp',
    measure: '/images/medidas/italia.webp',
    size: { width: 180, height: 179 },
  },
  {
    slug: 'sao-marino',
    name: 'São Marino',
    type: 'vasos',
    description:
      'Sutileza e nobreza se encontram nesta peça com influência europeia refinada.',
    image: '/images/vasos/sao-marino.webp',
    measure: '/images/medidas/sao-marino.webp',
    size: { width: 195, height: 242 },
  },
  {
    slug: 'toscano-esfera',
    name: 'Toscano Esfera',
    type: 'vasos',
    description:
      'Mistura entre rusticidade toscana e a simetria envolvente das formas esféricas.',
    image: '/images/vasos/toscano-esfera.webp',
    measure: '/images/medidas/toscano-esfera.webp',
    size: { width: 145, height: 217 },
  },
  {
    slug: 'tunes',
    name: 'Tunes',
    type: 'vasos',
    description:
      'Estilo árabe com detalhes ornamentais delicados, perfeito para decorações ousadas e artísticas.',
    image: '/images/vasos/tunes.webp',
    measure: '/images/medidas/tunes.webp',
    size: { width: 169, height: 291 },
  },
  {
    slug: 'egito-esfera',
    name: 'Egito Esfera',
    type: 'vasos',
    description:
      'Fusão entre a imponência egípcia e o design esférico contemporâneo.',
    image: '/images/vasos/egito-esfera.webp',
    measure: '/images/medidas/egito-esfera.webp',
    size: { width: 222, height: 261 },
  },
  {
    slug: 'bally',
    name: 'Bally',
    type: 'vasos',
    description:
      'Design minimalista e moderno que se adapta com leveza a qualquer ambiente claro.',
    image: '/images/vasos/bally.webp',
    measure: '/images/medidas/bally.webp',
    size: { width: 160, height: 305 },
  },
  {
    slug: 'montreal',
    name: 'Montreal',
    type: 'vasos',
    description:
      'Inspirado no urbanismo canadense, esta peça traz modernidade com um toque cosmopolita.',
    image: '/images/vasos/montreal.webp',
    measure: '/images/medidas/montreal.webp',
    size: { width: 214, height: 305 },
  },
  {
    slug: 'lisboa',
    name: 'Lisboa',
    type: 'vasos',
    description:
      'Linhas suaves e toque nostálgico homenageiam a tradição ceramista portuguesa.',
    image: '/images/vasos/lisboa.webp',
    measure: '/images/medidas/lisboa.webp',
    size: { width: 169, height: 247 },
  },
  {
    slug: 'provenca',
    name: 'Provença',
    type: 'vasos',
    description:
      'Romântica e delicada, como os campos floridos do sul da França.',
    image: '/images/vasos/provenca.webp',
    measure: '/images/medidas/provenca.webp',
    size: { width: 208, height: 242 },
  },
  {
    slug: 'real',
    name: 'Real',
    type: 'vasos',
    description:
      'Presença clássica e imponente. Ideal para ambientes que pedem elegância duradoura.',
    image: '/images/vasos/real.webp',
    measure: '/images/medidas/real.webp',
    size: { width: 180, height: 279 },
  },
  {
    slug: 'sao-marino-com-alca',
    name: 'São Marino com Alça',
    type: 'vasos',
    description:
      'Alças decorativas acrescentam charme e funcionalidade a esta peça de inspiração europeia.',
    image: '/images/vasos/sao-marino-com-alca.webp',
    measure: '/images/medidas/sao-marino-com-alca.webp',
    size: { width: 234, height: 430 },
  },
  {
    slug: 'medelim',
    name: 'Medelim',
    type: 'vasos',
    description:
      'Elegância discreta com forte influência lusitana. Um toque de tradição com frescor moderno.',
    image: '/images/vasos/medelim.webp',
    measure: '/images/medidas/medelim.webp',
    size: { width: 203, height: 301 },
  },
  {
    slug: 'atlanta',
    name: 'Atlanta',
    type: 'vasos',
    description:
      'Versatilidade urbana com linhas modernas, ideal para composições contemporâneas.',
    image: '/images/vasos/atlanta.webp',
    measure: '/images/medidas/atlanta.webp',
    size: { width: 165, height: 306 },
  },
  {
    slug: 'atlanta-com-alca',
    name: 'Atlanta com alça',
    type: 'vasos',
    description:
      'Combina estilo e praticidade em uma peça funcional e decorativa.',
    image: '/images/vasos/atlanta-com-alca.webp',
    measure: '/images/medidas/atlanta-com-alca.webp',
    size: { width: 172, height: 302 },
  },
  {
    slug: 'fonte-atlanta',
    name: 'Fonte Atlanta',
    type: 'fontes',
    description:
      'Elemento decorativo e funcional que proporciona som e movimento com estilo moderno.',
    image: '/images/vasos/fonte-atlanta.webp',
    measure: '/images/medidas/fonte-atlanta.webp',
    size: { width: 161, height: 349 },
  },
  {
    slug: 'fonte-tunes',
    name: 'Fonte Tunes',
    type: 'fontes',
    description:
      'Riqueza de detalhes artesanais inspirados nas fontes tradicionais do norte da África.',
    image: '/images/vasos/fonte-tunes.webp',
    measure: '/images/medidas/fonte-tunes.webp',
    size: { width: 176, height: 340 },
  },
  {
    slug: 'cuba',
    name: 'Cuba',
    type: 'bacias',
    description:
      'Peça ampla e rasa, perfeita para arranjos criativos com visual orgânico e expressivo.',
    image: '/images/vasos/cuba.webp',
    measure: '/images/medidas/cuba.webp',
    size: { width: 347, height: 186 },
  },
];
