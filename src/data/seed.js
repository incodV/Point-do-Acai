const catalog = [
  {
    name: "Sanduiches - Pao de Forma",
    slug: "sanduiches-pao-de-forma",
    description: "Classicos no pao de forma. Obs.: mudar para pao arabe acrescenta R$ 2,00.",
    sortOrder: 1,
    items: [
      { code: "001", name: "Queijo", ingredients: "Queijo, salada, maionese e ketchup.", price: 9.0 },
      { code: "002", name: "Presunto", ingredients: "Presunto, salada, maionese e ketchup.", price: 9.0 },
      { code: "003", name: "Misto", ingredients: "Queijo, presunto, salada, maionese e ketchup.", price: 11.0 },
      { code: "004", name: "Misto c/ Calabresa", ingredients: "Queijo, presunto, calabresa, salada, maionese e ketchup.", price: 15.0 },
      { code: "005", name: "Misto c/ Bacon", ingredients: "Queijo, presunto, bacon, salada, maionese e ketchup.", price: 15.0 },
      { code: "006", name: "Americano", ingredients: "Queijo, presunto, ovo, salada, maionese e ketchup.", price: 15.0 },
      { code: "007", name: "Bauru", ingredients: "Carne, queijo, presunto, ovo, maionese e ketchup.", price: 20.0 }
    ]
  },
  {
    name: "Sanduiches - Pao Bolao",
    slug: "sanduiches-pao-bolao",
    description: "Lanches no pao bolao. Obs.: mudar para pao arabe acrescenta R$ 2,00.",
    sortOrder: 2,
    items: [
      { code: "008", name: "Hamburguer", ingredients: "Carne, salada, maionese e ketchup.", price: 12.0 },
      { code: "009", name: "Cheddar", ingredients: "Carne, cheddar, salada, maionese e ketchup.", price: 15.5 },
      { code: "010", name: "X-Burguer", ingredients: "Carne, queijo, salada, maionese e ketchup.", price: 15.5 },
      { code: "011", name: "X-Egg", ingredients: "Carne, ovo, queijo, salada, maionese e ketchup.", price: 18.0 },
      { code: "012", name: "X-Bacon", ingredients: "Carne, queijo, bacon, salada, maionese e ketchup.", price: 18.0 },
      { code: "013", name: "X-Calabresa", ingredients: "Carne, calabresa, queijo, salada, maionese e ketchup.", price: 18.0 },
      { code: "014", name: "X-Presunto", ingredients: "Carne, presunto, queijo, salada, maionese e ketchup.", price: 18.0 },
      { code: "015", name: "X-Cheddar", ingredients: "Carne, cheddar, bacon, salada, maionese e ketchup.", price: 18.5 },
      { code: "016", name: "X-Catupiry", ingredients: "Carne, catupiry, bacon, salada, maionese e ketchup.", price: 18.5 },
      { code: "017", name: "X-Pointao", ingredients: "Carne, queijo, calabresa, ovo, bacon, salada, maionese e ketchup.", price: 20.5 },
      { code: "118", name: "Big-Bacon", ingredients: "Carne de hamburguer, queijo, bacon, cheddar e salada.", price: 20.5 },
      { code: "119", name: "Big-Egg", ingredients: "Carne de hamburguer, queijo, ovo, cheddar e salada.", price: 22.5 },
      { code: "020", name: "X-Tudao", ingredients: "Carne, queijo, calabresa, ovo, bacon, frango, salada, maionese e ketchup.", price: 22.5 }
    ]
  },
  {
    name: "Sanduiches - Pao Integral",
    slug: "sanduiches-pao-integral",
    description: "Opcoes leves e saborosas no pao integral.",
    sortOrder: 3,
    items: [
      { code: "035", name: "Natural (2 formas)", ingredients: "Frango, alface e milho verde.", price: 14.0 },
      { code: "036", name: "Integral Light (2 formas)", ingredients: "Frango, queijo coalho, alface e milho.", price: 16.0 },
      { code: "037", name: "Natural com Ovo (2 formas)", ingredients: "Frango, ovo, cebola, salada.", price: 16.0 }
    ]
  },
  {
    name: "Sanduiches - Pao Arabe de Frango",
    slug: "sanduiches-pao-arabe-frango",
    description: "Sanduiches no pao arabe com frango e recheios especiais.",
    sortOrder: 4,
    items: [
      { code: "038", name: "X-Frango", ingredients: "Frango, queijo, salada, maionese e ketchup.", price: 18.0 },
      { code: "039", name: "Frango c/ Presunto", ingredients: "Frango, presunto, salada, maionese e ketchup.", price: 18.0 },
      { code: "040", name: "Super Calabresa", ingredients: "Frango, calabresa, queijo, presunto, salada, maionese e ketchup.", price: 22.5 },
      { code: "041", name: "Franguinho", ingredients: "Frango, queijo, presunto, bacon, salada, maionese e ketchup.", price: 22.5 },
      { code: "042", name: "Super-Eggs", ingredients: "Frango, ovo, queijo, presunto, salada, maionese e ketchup.", price: 22.5 },
      { code: "043", name: "Frango c/ Catupiry", ingredients: "Frango, catupiry, bacon, milho, salada, maionese e ketchup.", price: 24.0 },
      { code: "044", name: "Frango c/ Cheddar", ingredients: "Frango, cheddar, bacon, milho, salada, maionese e ketchup.", price: 24.0 },
      { code: "045", name: "Frango c/ Tudo", ingredients: "Frango, queijo, presunto, bacon, ovo, calabresa, salada, maionese e ketchup.", price: 26.0 },
      { code: "046", name: "Frango Pointao", ingredients: "Frango, queijo, presunto, bacon, ovo, calabresa, carne, salada, maionese e ketchup.", price: 28.0 },
      { code: "047", name: "Frango a Moda", ingredients: "Frango, queijo, presunto, ovo, calabresa, bacon, carne do sol, salada, maionese e ketchup.", price: 30.5 },
      { code: "048", name: "Super Pointao", ingredients: "Frango, carne, ovo, queijo, presunto, bacon, calabresa, catupiry, cheddar, 2 ovos, salada, maionese e ketchup.", price: 35.0 }
    ]
  },
  {
    name: "Sanduiches - Pao Arabe de Carne de Sol",
    slug: "sanduiches-pao-arabe-carne-de-sol",
    description: "Pao arabe com o sabor marcante da carne de sol.",
    sortOrder: 5,
    items: [
      { code: "049", name: "Carne de Sol", ingredients: "Carne de sol, presunto, catupiry, milho, alface, maionese e ketchup.", price: 24.5 },
      { code: "050", name: "Carne de Sol c/ Queijo", ingredients: "Carne de sol, presunto, queijo, milho, alface, maionese e ketchup.", price: 24.5 }
    ]
  },
  {
    name: "Adicionais - Sanduiches",
    slug: "adicionais-sanduiches",
    description: "Cada adicional tem seu proprio valor.",
    sortOrder: 6,
    items: [
      { code: "067", name: "Ovo", ingredients: "Adicional para sanduiches.", price: 4.0 },
      { code: "068", name: "Queijo", ingredients: "Adicional para sanduiches.", price: 4.0 },
      { code: "069", name: "Presunto", ingredients: "Adicional para sanduiches.", price: 4.0 },
      { code: "070", name: "Carne Artesanal", ingredients: "Adicional para sanduiches.", price: 6.0 },
      { code: "071", name: "Bacon", ingredients: "Adicional para sanduiches.", price: 4.0 },
      { code: "072", name: "Calabresa", ingredients: "Adicional para sanduiches.", price: 5.0 },
      { code: "073", name: "Catupiry", ingredients: "Adicional para sanduiches.", price: 4.0 },
      { code: "074", name: "Frango", ingredients: "Adicional para sanduiches.", price: 5.0 },
      { code: "076", name: "Carne de Sol", ingredients: "Adicional para sanduiches.", price: 5.0 }
    ]
  },
  {
    name: "Pasteis Variados",
    slug: "pasteis-variados",
    description: "Pasteis variados com milho e ervilha.",
    sortOrder: 7,
    items: [
      { code: "021", name: "Queijo", ingredients: "Queijo, milho e ervilha.", price: 9.0 },
      { code: "022", name: "Presunto", ingredients: "Presunto, milho e ervilha.", price: 9.0 },
      { code: "023", name: "Misto", ingredients: "Queijo, presunto, milho e ervilha.", price: 10.0 },
      { code: "024", name: "Americano", ingredients: "Ovo, presunto, queijo, milho e ervilha.", price: 12.0 },
      { code: "025", name: "Calabresa", ingredients: "Queijo, calabresa, milho e ervilha.", price: 12.0 },
      { code: "026", name: "Bacon", ingredients: "Queijo, bacon, milho e ervilha.", price: 12.0 },
      { code: "027", name: "Pointao", ingredients: "Carne, presunto, bacon, calabresa, catupiry, milho e ervilha.", price: 16.0 },
      { code: "028", name: "Quatro Queijos", ingredients: "Queijo coalho, mussarela, cheddar, catupiry, milho e ervilha.", price: 14.0 },
      { code: "029", name: "Bacon a Moda", ingredients: "Carne, queijo, bacon, milho e ervilha.", price: 14.0 },
      { code: "030", name: "Calabresa a Moda", ingredients: "Carne, queijo, calabresa, milho e ervilha.", price: 14.0 }
    ]
  },
  {
    name: "Pasteis - Carne",
    slug: "pasteis-carne",
    description: "Pasteis de carne com combinacoes especiais.",
    sortOrder: 8,
    items: [
      { code: "031", name: "Carne", ingredients: "Carne moida, milho e ervilha.", price: 11.0 },
      { code: "032", name: "Carne c/ Ovo", ingredients: "Carne moida, ovo frito, milho e ervilha.", price: 13.0 },
      { code: "033", name: "Carne c/ Queijo", ingredients: "Carne moida, queijo coalho, milho e ervilha.", price: 13.0 },
      { code: "034", name: "Carne a Moda", ingredients: "Carne moida, presunto, queijo coalho, milho e ervilha.", price: 14.0 }
    ]
  },
  {
    name: "Pasteis - Frango",
    slug: "pasteis-frango",
    description: "Pasteis de frango em varias combinacoes.",
    sortOrder: 9,
    items: [
      { code: "051", name: "Frango", ingredients: "Frango, milho e ervilha.", price: 10.5 },
      { code: "052", name: "Frango c/ Queijo", ingredients: "Frango e queijo coalho, milho e ervilha.", price: 12.0 },
      { code: "053", name: "Frango c/ Presunto", ingredients: "Frango e presunto, milho e ervilha.", price: 12.0 },
      { code: "054", name: "Frango c/ Ovo", ingredients: "Frango e ovo frito, milho e ervilha.", price: 12.5 },
      { code: "055", name: "Frango c/ Bacon", ingredients: "Frango e bacon, milho e ervilha.", price: 12.5 },
      { code: "056", name: "Frango c/ Calabresa", ingredients: "Frango e calabresa, milho e ervilha.", price: 12.5 },
      { code: "057", name: "Frango c/ Queijo e Presunto", ingredients: "Frango, queijo coalho e presunto, milho e ervilha.", price: 13.0 },
      { code: "058", name: "Frango c/ Catupiry", ingredients: "Frango e catupiry, milho e ervilha.", price: 13.0 },
      { code: "059", name: "Frango c/ Cheddar", ingredients: "Frango e cheddar, milho e ervilha.", price: 13.0 },
      { code: "060", name: "Frango a Moda", ingredients: "Frango, carne moida, presunto, queijo coalho, milho e ervilha.", price: 14.0 }
    ]
  },
  {
    name: "Pasteis - Carne de Sol",
    slug: "pasteis-carne-de-sol",
    description: "Pasteis de carne de sol.",
    sortOrder: 10,
    items: [
      { code: "061", name: "Carne de Sol", ingredients: "Carne de sol, milho e ervilha.", price: 13.0 },
      { code: "062", name: "Carne de Sol c/ Queijo", ingredients: "Carne de sol e queijo coalho, milho e ervilha.", price: 14.0 },
      { code: "063", name: "Carne de Sol c/ Ovo", ingredients: "Carne de sol e ovo frito, milho e ervilha.", price: 14.0 },
      { code: "064", name: "Carne de Sol a Moda", ingredients: "Carne de sol, presunto e queijo coalho, milho e ervilha.", price: 14.5 }
    ]
  },
  {
    name: "Pasteis - Chocolate",
    slug: "pasteis-chocolate",
    description: "Opcao doce para fechar bem.",
    sortOrder: 11,
    items: [
      { code: "065", name: "Chocolate", ingredients: "Pastel doce de chocolate.", price: 13.5 }
    ]
  },
  {
    name: "Adicionais - Pasteis",
    slug: "adicionais-pasteis",
    description: "Cada adicional tem seu proprio valor.",
    sortOrder: 12,
    items: [
      { code: "035A", name: "Ovo", ingredients: "Adicional para pasteis.", price: 3.0 },
      { code: "036A", name: "Queijo", ingredients: "Adicional para pasteis.", price: 3.0 },
      { code: "037A", name: "Presunto", ingredients: "Adicional para pasteis.", price: 3.0 },
      { code: "038A", name: "Carne Moida", ingredients: "Adicional para pasteis.", price: 4.0 },
      { code: "039A", name: "Bacon", ingredients: "Adicional para pasteis.", price: 3.0 },
      { code: "040A", name: "Calabresa", ingredients: "Adicional para pasteis.", price: 3.0 },
      { code: "041A", name: "Cheddar", ingredients: "Adicional para pasteis.", price: 3.0 },
      { code: "042A", name: "Catupiry", ingredients: "Adicional para pasteis.", price: 3.0 },
      { code: "043A", name: "Frango", ingredients: "Adicional para pasteis.", price: 4.0 },
      { code: "044A", name: "Carne de Sol", ingredients: "Adicional para pasteis.", price: 4.0 }
    ]
  },
  {
    name: "Sucos R$ 6,00",
    slug: "sucos-6",
    description: "Sucos tradicionais por R$ 6,00.",
    sortOrder: 13,
    items: [
      { code: "127", name: "Abacaxi", ingredients: "Suco tradicional.", price: 6.0 },
      { code: "128", name: "Acerola", ingredients: "Suco tradicional.", price: 6.0 },
      { code: "129", name: "Goiaba", ingredients: "Suco tradicional.", price: 6.0 },
      { code: "130", name: "Caju", ingredients: "Suco tradicional.", price: 6.0 },
      { code: "131", name: "Manga", ingredients: "Suco tradicional.", price: 6.0 },
      { code: "132", name: "Siriguela", ingredients: "Suco tradicional.", price: 6.0 },
      { code: "133", name: "Tamarindo", ingredients: "Suco tradicional.", price: 6.0 }
    ]
  },
  {
    name: "Vitaminas R$ 8,00",
    slug: "vitaminas-8",
    description: "Vitaminas tradicionais por R$ 8,00.",
    sortOrder: 14,
    items: [
      { code: "134", name: "Abacaxi", ingredients: "Vitamina tradicional.", price: 8.0 },
      { code: "135", name: "Acerola", ingredients: "Vitamina tradicional.", price: 8.0 },
      { code: "136", name: "Goiaba", ingredients: "Vitamina tradicional.", price: 8.0 },
      { code: "137", name: "Caju", ingredients: "Vitamina tradicional.", price: 8.0 },
      { code: "138", name: "Manga", ingredients: "Vitamina tradicional.", price: 8.0 },
      { code: "139", name: "Siriguela", ingredients: "Vitamina tradicional.", price: 8.0 },
      { code: "140", name: "Tamarindo", ingredients: "Vitamina tradicional.", price: 8.0 }
    ]
  },
  {
    name: "Sucos R$ 7,00",
    slug: "sucos-7",
    description: "Sucos especiais por R$ 7,00.",
    sortOrder: 15,
    items: [
      { code: "141", name: "Abacaxi c/ Hortela", ingredients: "Suco especial.", price: 7.0 },
      { code: "142", name: "Ameixa", ingredients: "Suco especial.", price: 7.0 },
      { code: "143", name: "Cupuacu", ingredients: "Suco especial.", price: 7.0 },
      { code: "144", name: "Graviola", ingredients: "Suco especial.", price: 7.0 },
      { code: "145", name: "Maracuja", ingredients: "Suco especial.", price: 7.0 },
      { code: "146", name: "Uva", ingredients: "Suco especial.", price: 7.0 },
      { code: "147", name: "Caja", ingredients: "Suco especial.", price: 7.0 },
      { code: "148", name: "Sapoti", ingredients: "Suco especial.", price: 7.0 },
      { code: "149", name: "Morango", ingredients: "Suco especial.", price: 7.0 }
    ]
  },
  {
    name: "Vitaminas R$ 9,00",
    slug: "vitaminas-9",
    description: "Vitaminas especiais por R$ 9,00.",
    sortOrder: 16,
    items: [
      { code: "150", name: "Abacaxi c/ Hortela", ingredients: "Vitamina especial.", price: 9.0 },
      { code: "151", name: "Ameixa", ingredients: "Vitamina especial.", price: 9.0 },
      { code: "152", name: "Cupuacu", ingredients: "Vitamina especial.", price: 9.0 },
      { code: "153", name: "Graviola", ingredients: "Vitamina especial.", price: 9.0 },
      { code: "154", name: "Maracuja", ingredients: "Vitamina especial.", price: 9.0 },
      { code: "155", name: "Uva", ingredients: "Vitamina especial.", price: 9.0 },
      { code: "156", name: "Caja", ingredients: "Vitamina especial.", price: 9.0 },
      { code: "157", name: "Sapoti", ingredients: "Vitamina especial.", price: 9.0 },
      { code: "158", name: "Morango", ingredients: "Vitamina especial.", price: 9.0 }
    ]
  },
  {
    name: "Fritas",
    slug: "fritas",
    description: "Porcoes simples e recheadas.",
    sortOrder: 17,
    items: [
      { code: "159", name: "Batata Frita", description: "Porcao de batata simples 250g.", ingredients: "Batata frita.", price: 13.0 },
      { code: "160", name: "Batata Frita", description: "Porcao de batata simples 400g.", ingredients: "Batata frita.", price: 19.0 },
      { code: "161", name: "Batata Frita Recheada", description: "Recheio cheddar e bacon 400g.", ingredients: "Batata frita recheada.", price: 22.0 },
      { code: "162", name: "Batata Frita Recheada", description: "Recheio cheddar, bacon e calabresa 400g.", ingredients: "Batata frita recheada.", price: 24.0 },
      { code: "163", name: "Batata Frita Recheada", description: "Recheio carne de sol e catupiry 400g.", ingredients: "Batata frita recheada.", price: 24.0 }
    ]
  },
  {
    name: "Refrigerantes e Aguas",
    slug: "refrigerantes-aguas",
    description: "Bebidas geladas para acompanhar.",
    sortOrder: 18,
    items: [
      { code: "164", name: "Refrigerante Mini", ingredients: "Bebida gelada.", price: 4.0 },
      { code: "165", name: "Refrigerante Lata", ingredients: "Bebida gelada.", price: 5.5 },
      { code: "166", name: "Refrigerante 600ml", ingredients: "Bebida gelada.", price: 7.0 },
      { code: "167", name: "Refrigerante 1L", ingredients: "Bebida gelada.", price: 8.5 },
      { code: "168", name: "Refrigerante 2L", ingredients: "Bebida gelada.", price: 13.0 },
      { code: "169", name: "Agua Mineral 500ml (sem gas)", ingredients: "Agua mineral.", price: 3.0 },
      { code: "200", name: "Agua Mineral 300ml (com gas)", ingredients: "Agua mineral.", price: 3.5 }
    ]
  },
  {
    name: "Acai e Po de Guarana",
    slug: "acai-po-guarana",
    description: "Self-service de acai por 100g a R$ 4,60. Cremoso, gelado e pronto para montar do seu jeito.",
    sortOrder: 19,
    items: [
      { code: "092", name: "Acai 300ml", ingredients: "Banana, leite em po e granola.", price: 16.0 },
      { code: "093", name: "Acai 400ml", ingredients: "Banana, leite em po, granola e amendoim.", price: 17.0 },
      { code: "094", name: "Acai 400ml Energetico", ingredients: "Banana, granola, amendoim, leite em po e po de guarana.", price: 18.0 },
      { code: "095", name: "Acai 500ml Tigela", ingredients: "Banana, leite em po e granola.", price: 21.0 },
      { code: "096", name: "Acai 1000ml", ingredients: "Banana, leite em po e granola.", price: 41.0 },
      { code: "125", name: "Po de Guarana", ingredients: "Xarope, amendoim e castanha.", price: 12.0 },
      { code: "126", name: "Po de Guarana Completo", ingredients: "Xarope, amendoim, castanha, banana e leite.", price: 13.5 }
    ]
  },
  {
    name: "Adicionais - Acai",
    slug: "adicionais-acai",
    description: "Cada adicional tem seu proprio valor.",
    sortOrder: 20,
    items: [
      { code: "A01", name: "Leite", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A02", name: "Banana", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A03", name: "Granola", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A04", name: "Amendoim", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A05", name: "Pacoquita", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A06", name: "Farinha Lacta", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A07", name: "Farinha Tapioca", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A08", name: "Morango", ingredients: "Adicional para acai.", price: 6.0 },
      { code: "A09", name: "Kiwi", ingredients: "Adicional para acai.", price: 6.0 },
      { code: "A10", name: "Castanha", ingredients: "Adicional para acai.", price: 6.0 },
      { code: "A11", name: "M&M", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A12", name: "Chocoball", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A13", name: "Creme de Ninho", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A14", name: "Creme Cupuacu", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A15", name: "Creme Morango", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A16", name: "Creme Maracuja", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A17", name: "Creme Ovomaltine", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A18", name: "Creme Sonho de Valsa", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A19", name: "Gota de Chocolate", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A20", name: "Creme Energetico", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A21", name: "Creme de Tapioca", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A22", name: "Tubetes", ingredients: "Adicional para acai.", price: 5.0 },
      { code: "A23", name: "Cereja", ingredients: "Adicional para acai.", price: 5.0 }
    ]
  }
];

const defaultSettings = {
  store_name: "Point do Acai",
  hero_title: "O sabor que mata a vontade chega mais rapido no seu WhatsApp",
  hero_text: "Escolha seu acai, monte seus favoritos e envie o pedido em segundos para receber aquela explosao de sabor sem sair de casa.",
  whatsapp_number: "5583988887777",
  delivery_fee: "0.00",
  delivery_zones: JSON.stringify([
    { name: "Retirada no local", fee: 0 },
    { name: "Dom Henrique", fee: 3 },
    { name: "Centro", fee: 5 }
  ]),
  city_label: "Dom Henrique",
  admin_username: "admin"
};

const defaultAdmin = {
  username: "admin",
  password: "point123"
};

module.exports = {
  catalog,
  defaultSettings,
  defaultAdmin
};
