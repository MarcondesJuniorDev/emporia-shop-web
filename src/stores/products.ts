import { defineStore } from 'pinia';
import { ref, watch } from 'vue';
import type { Product } from '../types';
import { api } from '../services/api';

export const useProductStore = defineStore('products', () => {
  const products = ref<Product[]>([]);
  const categories = ref<string[]>([]);
  const selectedCategory = ref<string>('Todos');
  const searchQuery = ref<string>('');
  const loading = ref<boolean>(false);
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
      products.value = await api.getProducts(selectedCategory.value, searchQuery.value);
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

  // Monitora filtros para buscar produtos automaticamente
  watch([selectedCategory, searchQuery], () => {
    fetchProducts();
  });

  return {
    products,
    categories,
    selectedCategory,
    searchQuery,
    loading,
    currentProduct,
    loadingDetail,
    fetchCategories,
    fetchProducts,
    fetchProductById
  };
});
