const API_URL = "http://localhost:3001";

export const jsonService = {
  getArticles: async () => {
    const response = await fetch(`${API_URL}/articles`);
    return await response.json();
  },
  getCategories: async () => {
    const response = await fetch(`${API_URL}/categories`);
    return await response.json();
  }
};