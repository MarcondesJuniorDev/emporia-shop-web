import type { Product, Order, CartItem, User } from '../types';

export interface BackendCategory {
  id: number;
  name: string;
  slug: string;
}

export interface BackendProduct {
  id: number | string;
  name: string;
  description?: string | null;
  price: number | string;
  category?: string | BackendCategory;
  image?: string | null;
  rating?: { rate: number; count: number };
  is_active?: boolean;
  stock: number | string;
}

export interface BackendOrderItem {
  id: number | string;
  product_id: number | string;
  product_name: string;
  price: number | string;
  quantity: number | string;
  product?: {
    name?: string;
    image?: string;
  } | null;
}

export interface BackendOrder {
  id: number | string;
  created_at?: string;
  items?: BackendOrderItem[];
  total_amount: number | string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered';
  shipping_address: string;
}

const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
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
    id: '2',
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
    id: '3',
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
    id: '4',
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
    id: '5',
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
    id: '6',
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
    id: '7',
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
    id: '8',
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

function loadProducts(): Product[] {
  const data = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error('Erro ao ler produtos do localStorage:', e);
    }
  }
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_PRODUCTS));
  return [...INITIAL_PRODUCTS];
}

const mockProducts: Product[] = loadProducts();

function saveProducts() {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(mockProducts));
}

const LATENCY = 400;
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const isMock = import.meta.env.VITE_MOCK_ENABLED !== 'false';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

function getHeaders(): HeadersInit {
  const token = localStorage.getItem('emporia_token');
  const headers: HeadersInit = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

function mapProduct(p: BackendProduct): Product {
  return {
    id: String(p.id),
    name: p.name,
    description: p.description || '',
    price: Number(p.price),
    category: p.category && typeof p.category === 'object' ? p.category.name : (p.category || 'Todos'),
    image: p.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=600&auto=format&fit=crop',
    rating: p.rating || { rate: 4.5, count: 10 },
    stock: Number(p.stock),
    featured: Boolean(p.is_active),
  };
}

function mapOrder(o: BackendOrder): Order {
  return {
    id: String(o.id),
    date: new Date(o.created_at || new Date()).toLocaleDateString('pt-BR'),
    items: (o.items || []).map((item: BackendOrderItem) => ({
      product: {
        id: String(item.product_id),
        name: item.product_name || item.product?.name || 'Produto',
        price: Number(item.price),
        image: item.product?.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=600&auto=format&fit=crop',
        description: '',
        category: '',
        rating: { rate: 4.5, count: 10 },
        stock: 0
      },
      quantity: Number(item.quantity)
    })),
    total: Number(o.total_amount),
    status: o.status,
    shippingAddress: {
      street: o.shipping_address || '',
      city: '',
      zipCode: '',
      country: ''
    }
  };
}

export const api = {
  async getProducts(category?: string, search?: string): Promise<Product[]> {
    if (isMock) {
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
    } else {
      const url = new URL(`${API_URL}/products`);
      if (category && category !== 'Todos') {
        url.searchParams.append('category', category.toLowerCase());
      }
      if (search) {
        url.searchParams.append('search', search);
      }
      const response = await fetch(url.toString(), {
        headers: getHeaders()
      });
      if (!response.ok) throw new Error('Falha ao buscar produtos');
      const res = await response.json();
      return (res.data || []).map(mapProduct);
    }
  },

  async getProductById(id: string): Promise<Product | null> {
    if (isMock) {
      await delay(LATENCY);
      const product = mockProducts.find(p => p.id === id);
      return product ? { ...product } : null;
    } else {
      const response = await fetch(`${API_URL}/products/${id}`, {
        headers: getHeaders()
      });
      if (response.status === 404) return null;
      if (!response.ok) throw new Error('Falha ao buscar produto');
      const res = await response.json();
      return mapProduct(res.data || res);
    }
  },

  async getCategories(): Promise<string[]> {
    if (isMock) {
      await delay(LATENCY / 2);
      const categories = Array.from(new Set(mockProducts.map(p => p.category)));
      return ['Todos', ...categories];
    } else {
      const response = await fetch(`${API_URL}/categories`, {
        headers: getHeaders()
      });
      if (!response.ok) throw new Error('Falha ao buscar categorias');
      const res = await response.json();
      const catNames = (res.data || []).map((c: BackendCategory) => c.name);
      return ['Todos', ...catNames];
    }
  },

  async addProduct(newProduct: Product): Promise<void> {
    if (isMock) {
      await delay(LATENCY);
      mockProducts.unshift(newProduct);
      saveProducts();
    } else {
      const formData = new FormData();
      formData.append('name', newProduct.name);
      formData.append('description', newProduct.description);
      formData.append('price', String(newProduct.price));
      formData.append('stock', String(newProduct.stock));
      formData.append('is_active', '1');
      
      let categoryId = 1;
      if (newProduct.category.toLowerCase() === 'tech') categoryId = 1;
      else if (newProduct.category.toLowerCase() === 'apparel') categoryId = 2;
      else if (newProduct.category.toLowerCase() === 'lifestyle') categoryId = 3;
      formData.append('category_id', String(categoryId));
      
      const response = await fetch(`${API_URL}/admin/products`, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('emporia_token')}`
        },
        body: formData
      });
      if (!response.ok) throw new Error('Falha ao criar produto no painel admin');
    }
  },

  async updateStock(id: string, newStock: number): Promise<void> {
    if (isMock) {
      await delay(200);
      const product = mockProducts.find(p => p.id === id);
      if (product) {
        product.stock = newStock;
        saveProducts();
      }
    } else {
      const response = await fetch(`${API_URL}/admin/products/${id}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({
          stock: newStock
        })
      });
      if (!response.ok) throw new Error('Falha ao atualizar estoque');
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
    if (isMock) {
      await delay(1200);
      const orderId = `EMP-${Math.floor(100000 + Math.random() * 900000)}`;
      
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
    } else {
      const addressStr = `${orderData.shippingAddress.street}, ${orderData.shippingAddress.city} - ${orderData.shippingAddress.zipCode}, ${orderData.shippingAddress.country}`;
      const payload = {
        shipping_address: addressStr.slice(0, 250),
        items: orderData.items.map(item => ({
          product_id: Number(item.product.id),
          quantity: item.quantity
        }))
      };
      
      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Falha ao realizar checkout');
      }
      const res = await response.json();
      return mapOrder(res.data || res);
    }
  },

  async login(email: string, password: string): Promise<{ user: User, token: string }> {
    if (isMock) {
      const mockToken = `mock-token-${Math.floor(Math.random() * 1000000)}`;
      const mockUser: User = {
        id: `usr-${Math.floor(Math.random() * 1000)}`,
        name: email === 'admin@emporia.com' ? 'Admin Emporia' : 'Marcondes Júnior',
        email,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop'
      };
      return { user: mockUser, token: mockToken };
    } else {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ email, password })
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Credenciais inválidas.');
      }
      const res = await response.json();
      return {
        token: res.access_token,
        user: {
          id: String(res.user.id),
          name: res.user.name,
          email: res.user.email,
          avatar: res.user.avatar
        }
      };
    }
  },

  async register(name: string, email: string, password: string): Promise<{ user: User, token: string }> {
    if (isMock) {
      const mockToken = `mock-token-${Math.floor(Math.random() * 1000000)}`;
      const mockUser: User = {
        id: `usr-${Math.floor(Math.random() * 1000)}`,
        name,
        email,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop'
      };
      return { user: mockUser, token: mockToken };
    } else {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          name,
          email,
          password,
          password_confirmation: password
        })
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Falha ao registrar.');
      }
      const res = await response.json();
      return {
        token: res.access_token,
        user: {
          id: String(res.user.id),
          name: res.user.name,
          email: res.user.email,
          avatar: res.user.avatar
        }
      };
    }
  },

  async logout(): Promise<void> {
    if (isMock) return;
    const response = await fetch(`${API_URL}/logout`, {
      method: 'POST',
      headers: getHeaders()
    });
    if (!response.ok) console.warn('Erro ao deslogar');
  },

  async getMe(): Promise<User> {
    const response = await fetch(`${API_URL}/me`, {
      headers: getHeaders()
    });
    if (!response.ok) throw new Error('Sessão expirada');
    const res = await response.json();
    const data = res.data || res;
    return {
      id: String(data.id),
      name: data.name,
      email: data.email,
      avatar: data.avatar
    };
  },

  async getOrders(): Promise<Order[]> {
    if (isMock) return [];
    const response = await fetch(`${API_URL}/orders`, {
      headers: getHeaders()
    });
    if (!response.ok) throw new Error('Erro ao carregar pedidos');
    const res = await response.json();
    return (res.data || []).map(mapOrder);
  }
};
