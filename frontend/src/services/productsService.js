import { apiRequest } from "./apiClient";

export const productService = {
  async checkApiStatus() {
    try {
      const res = await apiRequest("/");
      return {
        online: Boolean(res?.ok),
        message: res?.message || "API conectada",
      };
    } catch (error) {
      return {
        online: false,
        message: error.message || "Sin conexión con el backend",
      };
    }
  },

  async getProducts() {
    const res = await apiRequest("/api/products");
    return Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
  },

  async getProductById(id) {
    const res = await apiRequest(`/api/products/${encodeURIComponent(id)}`);
    return res?.data ?? res;
  },

  async createProduct(productData) {
    const res = await apiRequest("/api/products", {
      method: "POST",
      body: JSON.stringify(productData),
    });
    return res?.data ?? res;
  },

  async updateProduct(id, productData) {
    const res = await apiRequest(`/api/products/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(productData),
    });
    return res?.data ?? res;
  },

  async deleteProduct(id) {
    return apiRequest(`/api/products/${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
  },
};
