import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import type { Product } from '../types';
import { api } from '../services/api';
import { useWishlistStore } from './wishlist';

export const useProductStore = defineStore('products', () => {
  const wishlistStore = useWishlistStore();

  const products = ref<Product[]>([]);
  const categories = ref<string[]>([]);
  const selectedCategory = ref<string>('Todos');
  const searchQuery = ref<string>('');
  const loading = ref<boolean>(false);
  
  // Filtros Avançados
  const priceRange = ref<number>(2000); // Preço máximo
  const sortBy = ref<string>('default'); // 'default', 'price-asc', 'price-desc', 'rating'
  
  const currentProduct = ref<Product | null>(null);
  const loadingDetail = ref<boolean>(false);

  async function fetchCategories() {
    try {
      categories.value = await api.getCategories();
    } catch (error) {
      console.error('Erro ao buscar categorias:', error);
    }
  }

  async function fetchProducts() {
    loading.value = true;
    try {
      // Se selecionou Favoritos, não busca da API (vamos filtrar localmente a partir da store da wishlist)
      if (selectedCategory.value === 'Favoritos') {
        products.value = [];
      } else {
        products.value = await api.getProducts(selectedCategory.value, searchQuery.value);
      }
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
    } finally {
      loading.value = false;
    }
  }

  async function fetchProductById(id: string) {
    loadingDetail.value = true;
    currentProduct.value = null;
    try {
      currentProduct.value = await api.getProductById(id);
    } catch (error) {
      console.error(`Erro ao buscar produto ${id}:`, error);
    } finally {
      loadingDetail.value = false;
    }
  }

  // Lista reativa filtrada e ordenada em tempo de execução
  const filteredProducts = computed(() => {
    let list = selectedCategory.value === 'Favoritos' 
      ? [...wishlistStore.items] 
      : [...products.value];

    // Se estiver na aba favoritos, a busca por texto ainda deve funcionar localmente
    if (selectedCategory.value === 'Favoritos' && searchQuery.value) {
      const query = searchQuery.value.toLowerCase();
      list = list.filter(p => 
        p.name.toLowerCase().includes(query) || 
        p.description.toLowerCase().includes(query)
      );
    }

    // Filtro por faixa de preço máximo
    list = list.filter(p => p.price <= priceRange.value);

    // Ordenações
    if (sortBy.value === 'price-asc') {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy.value === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    } else if (sortBy.value === 'rating') {
      list.sort((a, b) => b.rating.rate - a.rating.rate);
    }

    return list;
  });

  // Atualiza novos produtos da API ao mudar categoria ou busca
  watch([selectedCategory, searchQuery], () => {
    fetchProducts();
  });

  async function addLocalProduct(newProduct: Product) {
    products.value.unshift(newProduct);
    await api.addProduct(newProduct);
  }

  async function updateLocalProductStock(id: string, newStock: number) {
    const p = products.value.find(item => item.id === id);
    if (p) p.stock = newStock;
    if (currentProduct.value && currentProduct.value.id === id) {
      currentProduct.value.stock = newStock;
    }
    await api.updateStock(id, newStock);
  }

  return {
    products,
    categories,
    selectedCategory,
    searchQuery,
    priceRange,
    sortBy,
    loading,
    currentProduct,
    loadingDetail,
    filteredProducts,
    fetchCategories,
    fetchProducts,
    fetchProductById,
    addLocalProduct,
    updateLocalProductStock
  };
});
