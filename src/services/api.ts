import type { Product, Order, CartItem } from '../types';

const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'AeroBuds Pro Max',
    description: 'Fones de ouvido com cancelamento de ruído ativo inteligente, som espacial imersivo de 360 graus e até 40 horas de autonomia. Acabamento em alumínio escovado e conchas ultra macias.',
    price: 1299.00,
    category: 'Tech',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=600&auto=format&fit=crop',
    rating: { rate: 4.8, count: 124 },
    colors: ['Preto Carbono', 'Cinza Espacial', 'Prata Polar'],
    stock: 15,
    featured: true
  },
  {
    id: 'prod-2',
    name: 'Chronos Smartwatch S4',
    description: 'Monitoramento contínuo de saúde (ECG, oxigênio no sangue), tela AMOLED sempre ativa de alta definição, GPS de dupla frequência e resistência à água de até 50 metros.',
    price: 1899.00,
    category: 'Tech',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop',
    rating: { rate: 4.7, count: 88 },
    colors: ['Preto', 'Bronze', 'Prata'],
    stock: 8,
    featured: true
  },
  {
    id: 'prod-3',
    name: 'Teclado Mecânico Matrix 65',
    description: 'Teclado mecânico compacto layout 65%, switches lineares pré-lubrificados de fábrica, teclas PBT double-shot e iluminação RGB dinâmica totalmente customizável por software.',
    price: 849.00,
    category: 'Tech',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=600&auto=format&fit=crop',
    rating: { rate: 4.9, count: 42 },
    colors: ['Preto Texturizado', 'Branco Gelo'],
    stock: 5,
    featured: false
  },
  {
    id: 'prod-4',
    name: 'Mochila Nomad Expandable',
    description: 'Mochila modular impermeável ideal para viagens e trabalho diário. Compartimento acolchoado para laptop de até 16", zíperes YKK ocultos e capacidade expansível de 20L para 30L.',
    price: 499.00,
    category: 'Lifestyle',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=600&auto=format&fit=crop',
    rating: { rate: 4.6, count: 210 },
    colors: ['Preto Fosco', 'Verde Oliva', 'Azul Marinho'],
    stock: 25,
    featured: true
  },
  {
    id: 'prod-5',
    name: 'Garrafa Térmica HydroCore 950ml',
    description: 'Isolamento a vácuo de parede dupla que mantém bebidas geladas por até 24 horas e quentes por 12 horas. Construída em aço inoxidável 18/8 de grau alimentício com alça de transporte.',
    price: 189.00,
    category: 'Lifestyle',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?q=80&w=600&auto=format&fit=crop',
    rating: { rate: 4.5, count: 320 },
    colors: ['Preto Carbono', 'Laranja Sunset', 'Azul Profundo'],
    stock: 50,
    featured: false
  },
  {
    id: 'prod-6',
    name: 'Carteira de Couro Slim MagSafe',
    description: 'Carteira minimalista feita à mão em couro legítimo de grão integral. Possui blindagem RFID contra clonagem de cartões, capacidade para até 6 cartões e encaixe MagSafe magnético integrado.',
    price: 249.00,
    category: 'Lifestyle',
    image: 'https://images.unsplash.com/photo-1627124765135-565b50355aa2?q=80&w=600&auto=format&fit=crop',
    rating: { rate: 4.4, count: 75 },
    colors: ['Marrom Café', 'Preto Clássico', 'Verde Floresta'],
    stock: 12,
    featured: false
  },
  {
    id: 'prod-7',
    name: 'Moletom Minimalist Oversized',
    description: 'Moletom confeccionado em algodão orgânico pesado de 400g/m² com toque macio peletizado. Modelagem oversized moderna, capuz estruturado de camada dupla e costuras reforçadas.',
    price: 359.00,
    category: 'Apparel',
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?q=80&w=600&auto=format&fit=crop',
    rating: { rate: 4.7, count: 180 },
    sizes: ['P', 'M', 'G', 'GG'],
    colors: ['Cinza Mescla', 'Preto Off', 'Creme'],
    stock: 30,
    featured: true
  },
  {
    id: 'prod-8',
    name: 'Boné Designer Corduroy',
    description: 'Boné de aba curva confeccionado em veludo cotelê de alta qualidade com fecho traseiro ajustável em fivela de latão. Design clássico desestruturado de 6 painéis.',
    price: 119.00,
    category: 'Apparel',
    image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?q=80&w=600&auto=format&fit=crop',
    rating: { rate: 4.3, count: 95 },
    sizes: ['Único'],
    colors: ['Mostarda', 'Verde Escuro', 'Marrom'],
    stock: 45,
    featured: false
  }
];

const LOCAL_STORAGE_KEY = 'emporia_mock_products';

// Carrega os produtos da persistência local
function loadProducts(): Product[] {
  const data = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error('Erro ao ler produtos do localStorage:', e);
    }
  }
  // Se for a primeira vez, inicializa o localStorage com a lista inicial
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
  return [...INITIAL_PRODUCTS];
}

let mockProducts: Product[] = loadProducts();

function saveProducts() {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(mockProducts));
}

const LATENCY = 400; // milissegundos para simulação de carregamento
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  async getProducts(category?: string, search?: string): Promise<Product[]> {
    await delay(LATENCY);
    let list = [...mockProducts];
    
    if (category && category !== 'Todos') {
      list = list.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }
    
    if (search) {
      const searchLower = search.toLowerCase();
      list = list.filter(p => 
        p.name.toLowerCase().includes(searchLower) || 
        p.description.toLowerCase().includes(searchLower)
      );
    }
    
    return list;
  },

  async getProductById(id: string): Promise<Product | null> {
    await delay(LATENCY);
    const product = mockProducts.find(p => p.id === id);
    return product ? { ...product } : null;
  },

  async getCategories(): Promise<string[]> {
    await delay(LATENCY / 2);
    const categories = Array.from(new Set(mockProducts.map(p => p.category)));
    return ['Todos', ...categories];
  },

  async addProduct(newProduct: Product): Promise<void> {
    await delay(LATENCY);
    mockProducts.unshift(newProduct);
    saveProducts();
  },

  async updateStock(id: string, newStock: number): Promise<void> {
    await delay(200);
    const product = mockProducts.find(p => p.id === id);
    if (product) {
      product.stock = newStock;
      saveProducts();
    }
  },

  async simulateCheckout(orderData: {
    items: CartItem[];
    total: number;
    shippingAddress: {
      street: string;
      city: string;
      zipCode: string;
      country: string;
    };
  }): Promise<Order> {
    await delay(1200); // Mais tempo para simular pagamento/processamento
    const orderId = `EMP-${Math.floor(100000 + Math.random() * 900000)}`;
    
    // Deduz estoque localmente
    for (const item of orderData.items) {
      const product = mockProducts.find(p => p.id === item.product.id);
      if (product) {
        product.stock = Math.max(0, product.stock - item.quantity);
      }
    }
    saveProducts();

    return {
      id: orderId,
      date: new Date().toLocaleDateString('pt-BR'),
      items: orderData.items,
      total: orderData.total,
      status: 'processing',
      shippingAddress: orderData.shippingAddress
    };
  }
};
