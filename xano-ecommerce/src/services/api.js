// URLs base para cada API Group
const AUTH_API_URL = import.meta.env.DEV 
  ? '/api/auth'
  : 'https://x8ki-letl-twmt.n7.xano.io/api:8P9P9l8s';

const STORE_API_URL = import.meta.env.DEV 
  ? '/api/store'
  : 'https://x8ki-letl-twmt.n7.xano.io/api:KFm0Cm0r';

class ApiService {
  constructor() {
    this.authURL = AUTH_API_URL;
    this.storeURL = STORE_API_URL;
    this.token = localStorage.getItem('authToken');
  }

  async fetchAPI(baseURL, endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(`${baseURL}${endpoint}`, {
        ...options,
        headers,
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  async login(email, password) {
    const loginResponse = await this.fetchAPI(this.authURL, '/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

    console.log('Login response:', loginResponse); 

    if (loginResponse.authToken) {
      this.token = loginResponse.authToken;
      localStorage.setItem('authToken', loginResponse.authToken);
      
      try {
        const userProfile = await this.fetchAPI(this.authURL, '/auth/me');
        console.log('User profile from /auth/me:', userProfile); 
        
        // Combinar authToken + perfil completo
        const fullUserData = {
          authToken: loginResponse.authToken,
          ...userProfile
        };
        
        localStorage.setItem('user', JSON.stringify(fullUserData));
        console.log('Full user data saved:', fullUserData); 
        
        return fullUserData;
      } catch (error) {
        console.error('Error fetching /auth/me, using login response instead:', error);
        
        // Si /auth/me falla, usar los datos del login response
        // Xano puede devolver el usuario directamente en el login
        const fallbackUserData = {
          authToken: loginResponse.authToken,
          id: loginResponse.id || loginResponse.user_id,
          email: loginResponse.email,
          first_name: loginResponse.first_name || loginResponse.name,
          last_name: loginResponse.last_name,
          role: loginResponse.role || loginResponse.Role,
          phone: loginResponse.phone,
          shipping_address: loginResponse.shipping_address
        };
        
        localStorage.setItem('user', JSON.stringify(fallbackUserData));
        console.log('Fallback user data saved:', fallbackUserData);
        
        return fallbackUserData;
      }
    }

    throw new Error('No se recibió authToken del servidor');
  }

  async register(userData) {
    return await this.fetchAPI(this.authURL, '/auth/signup', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  logout() {
    this.token = null;
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  }

  getCurrentUser() {
    try {
      const userStr = localStorage.getItem('user');
      if (!userStr || userStr === 'undefined' || userStr === 'null') {
        return null;
      }
      const user = JSON.parse(userStr);
      console.log('getCurrentUser returns:', user); 
      return user;
    } catch (error) {
      console.error('Error parsing user data:', error);
      localStorage.removeItem('user');
      return null;
    }
  }

  async getUserProfile() {
    return await this.fetchAPI(this.authURL, '/auth/me');
  }

  async updateUserProfile(userData) {
    return await this.fetchAPI(this.authURL, '/user/me', {
      method: 'PATCH',
      body: JSON.stringify(userData),
    });
  }

  async getProducts() {
    return await this.fetchAPI(this.storeURL, '/product');
  }

  async getProduct(id) {
    return await this.fetchAPI(this.storeURL, `/product/${id}`);
  }

  async createProduct(productData) {
    return await this.fetchAPI(this.storeURL, '/product', {
      method: 'POST',
      body: JSON.stringify(productData),
    });
  }

  async updateProduct(id, productData) {
    return await this.fetchAPI(this.storeURL, `/product/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(productData),
    });
  }

  async deleteProduct(id) {
    return await this.fetchAPI(this.storeURL, `/product/${id}`, {
      method: 'DELETE',
    });
  }

  async searchProducts(query) {
    const products = await this.getProducts();
    if (!query) return products;
    
    const term = query.toLowerCase();
    return products.filter(product => 
      product.name?.toLowerCase().includes(term) ||
      product.description?.toLowerCase().includes(term) ||
      product.category?.toLowerCase().includes(term) ||
      product.brand?.toLowerCase().includes(term)
    );
  }

  async getCart() {
    return await this.fetchAPI(this.storeURL, '/cart');
  }

  async addToCart(productId, quantity = 1) {
    // Obtener user_id del usuario actual
    const currentUser = this.getCurrentUser();
    if (!currentUser || !currentUser.id) {
      throw new Error('Usuario no autenticado');
    }

    const response = await this.fetchAPI(this.storeURL, '/cart_item', {
      method: 'POST',
      body: JSON.stringify({ 
        product_id: productId, 
        quantity,
        user_id: currentUser.id // ← AGREGAR ESTO
      }),
    });

    console.log('Item added to cart:', response); // DEBUG
    return response;
  }

  async updateCartItem(itemId, quantity) {
    return await this.fetchAPI(this.storeURL, `/cart_item/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    });
  }

  async removeFromCart(itemId) {
    return await this.fetchAPI(this.storeURL, `/cart_item/${itemId}`, {
      method: 'DELETE',
    });
  }

  async clearCart() {
    const cart = await this.getCart();
    if (cart && cart.items) {
      await Promise.all(
        cart.items.map(item => this.removeFromCart(item.id))
      );
    }
  }

  // Método para subir imágenes
  async uploadImage(formData) {
    try {
      const response = await fetch(`${this.storeURL}/upload_image`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.token}`
        },
        body: formData // No incluir Content-Type, FormData lo establece automáticamente
      });

      if (!response.ok) {
        throw new Error(`Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Upload Error:', error);
      throw error;
    }
  }

  // Método mejorado para obtener carrito CON productos
  async getCartItems() {
    try {
      const items = await this.fetchAPI(this.storeURL, '/cart_item');
      console.log('Raw cart items:', items);
      
      if (!Array.isArray(items) || items.length === 0) return [];
      
      // Si ya tienen el producto (porque configuraste el JOIN), retornar
      if (items[0]?.product) {
        return items;
      }
      
      // Si NO tienen producto, obtenerlo manualmente
      const itemsWithProducts = await Promise.all(
        items.map(async (item) => {
          try {
            const product = await this.getProduct(item.product_id);
            return { ...item, product };
          } catch (error) {
            console.error(`Error fetching product ${item.product_id}:`, error);
            return item;
          }
        })
      );
      
      console.log('Cart items with products:', itemsWithProducts);
      return itemsWithProducts;
    } catch (error) {
      console.error('Error getting cart items:', error);
      throw error;
    }
  }

  // ========== ÓRDENES ==========
  async createOrder(orderData) {
    return await this.fetchAPI(this.storeURL, '/order', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async getOrders(userId = null) {
    // CAMBIO: Usar el endpoint /orders en lugar de /order
    const endpoint = userId ? `/orders?user_id=${userId}` : '/orders';
    return await this.fetchAPI(this.storeURL, endpoint);
  }

  async updateOrderStatus(orderId, status) {
    // CAMBIO: Usar POST /update_order en lugar de PATCH /order/{id}
    return await this.fetchAPI(this.storeURL, '/update_order', {
      method: 'POST',
      body: JSON.stringify({ 
        order_id: orderId,
        status: status 
      }),
    });
  }

  // ========== USUARIOS (ADMIN) ==========
  async getAllUsers() {
    // ❌ INCORRECTO (si tu endpoint es /user)
    // return await this.fetchAPI(this.authURL, '/auth/user');
    
    // ✅ CORRECTO
    return await this.fetchAPI(this.authURL, '/user');
  }

  async updateUserStatus(userId, status) {
    return await this.fetchAPI(this.authURL, '/user/update_status', {
      method: 'POST',
      body: JSON.stringify({ 
        user_id: userId,
        status: status 
      }),
    });
  }
}

export default new ApiService();