// Supabase Configuration
// Replace these with your actual Supabase project credentials

const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

// Initialize Supabase client (uncomment when you have credentials)
// import { createClient } from '@supabase/supabase-js';
// const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Supabase helper functions
class SupabaseService {
    constructor() {
        // Uncomment when you have Supabase credentials
        // this.supabase = supabase;
        this.isConnected = false;
    }

    // Initialize connection
    async init() {
        try {
            if (typeof supabase !== 'undefined') {
                this.isConnected = true;
                console.log('Supabase connected successfully');
                return true;
            }
        } catch (error) {
            console.log('Supabase not configured, using localStorage');
            this.isConnected = false;
        }
        return false;
    }

    // Products CRUD operations
    async getProducts() {
        if (this.isConnected) {
            try {
                const { data, error } = await supabase
                    .from('products')
                    .select('*')
                    .order('created_at', { ascending: false });
                
                if (error) throw error;
                return data;
            } catch (error) {
                console.error('Error fetching products:', error);
                return JSON.parse(localStorage.getItem('products') || '[]');
            }
        }
        return JSON.parse(localStorage.getItem('products') || '[]');
    }

    async addProduct(product) {
        if (this.isConnected) {
            try {
                const { data, error } = await supabase
                    .from('products')
                    .insert([product])
                    .select();
                
                if (error) throw error;
                return data[0];
            } catch (error) {
                console.error('Error adding product:', error);
            }
        }
        
        // Fallback to localStorage
        const products = JSON.parse(localStorage.getItem('products') || '[]');
        product.id = Date.now();
        products.push(product);
        localStorage.setItem('products', JSON.stringify(products));
        return product;
    }

    async updateProduct(id, updates) {
        if (this.isConnected) {
            try {
                const { data, error } = await supabase
                    .from('products')
                    .update(updates)
                    .eq('id', id)
                    .select();
                
                if (error) throw error;
                return data[0];
            } catch (error) {
                console.error('Error updating product:', error);
            }
        }
        
        // Fallback to localStorage
        const products = JSON.parse(localStorage.getItem('products') || '[]');
        const index = products.findIndex(p => p.id === id);
        if (index !== -1) {
            products[index] = { ...products[index], ...updates };
            localStorage.setItem('products', JSON.stringify(products));
            return products[index];
        }
        return null;
    }

    async deleteProduct(id) {
        if (this.isConnected) {
            try {
                const { error } = await supabase
                    .from('products')
                    .delete()
                    .eq('id', id);
                
                if (error) throw error;
                return true;
            } catch (error) {
                console.error('Error deleting product:', error);
            }
        }
        
        // Fallback to localStorage
        const products = JSON.parse(localStorage.getItem('products') || '[]');
        const filtered = products.filter(p => p.id !== id);
        localStorage.setItem('products', JSON.stringify(filtered));
        return true;
    }

    // Orders CRUD operations
    async getOrders() {
        if (this.isConnected) {
            try {
                const { data, error } = await supabase
                    .from('orders')
                    .select('*')
                    .order('created_at', { ascending: false });
                
                if (error) throw error;
                return data;
            } catch (error) {
                console.error('Error fetching orders:', error);
            }
        }
        return JSON.parse(localStorage.getItem('orders') || '[]');
    }

    async addOrder(order) {
        if (this.isConnected) {
            try {
                const { data, error } = await supabase
                    .from('orders')
                    .insert([order])
                    .select();
                
                if (error) throw error;
                return data[0];
            } catch (error) {
                console.error('Error adding order:', error);
            }
        }
        
        // Fallback to localStorage
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        order.id = Date.now();
        orders.push(order);
        localStorage.setItem('orders', JSON.stringify(orders));
        return order;
    }

    async updateOrderStatus(id, status) {
        if (this.isConnected) {
            try {
                const { data, error } = await supabase
                    .from('orders')
                    .update({ status })
                    .eq('id', id)
                    .select();
                
                if (error) throw error;
                return data[0];
            } catch (error) {
                console.error('Error updating order:', error);
            }
        }
        
        // Fallback to localStorage
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        const index = orders.findIndex(o => o.id === id);
        if (index !== -1) {
            orders[index].status = status;
            localStorage.setItem('orders', JSON.stringify(orders));
            return orders[index];
        }
        return null;
    }

    // User authentication
    async signUp(email, password, userData) {
        if (this.isConnected) {
            try {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: userData
                    }
                });
                
                if (error) throw error;
                return data;
            } catch (error) {
                console.error('Error signing up:', error);
                throw error;
            }
        }
        
        // Fallback to localStorage
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        if (users.find(u => u.email === email)) {
            throw new Error('Email already exists');
        }
        
        const newUser = {
            id: Date.now(),
            email,
            password,
            ...userData,
            type: 'user'
        };
        
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));
        return { user: newUser };
    }

    async signIn(email, password) {
        if (this.isConnected) {
            try {
                const { data, error } = await supabase.auth.signInWithPassword({
                    email,
                    password
                });
                
                if (error) throw error;
                return data;
            } catch (error) {
                console.error('Error signing in:', error);
                throw error;
            }
        }
        
        // Fallback to localStorage
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);
        
        if (!user) {
            throw new Error('Invalid credentials');
        }
        
        return { user };
    }

    async signOut() {
        if (this.isConnected) {
            try {
                const { error } = await supabase.auth.signOut();
                if (error) throw error;
            } catch (error) {
                console.error('Error signing out:', error);
            }
        }
        
        localStorage.removeItem('currentUser');
    }
}

// Export the service instance
const supabaseService = new SupabaseService();

// SQL Schema for Supabase (run these in your Supabase SQL editor)
const SQL_SCHEMA = `
-- Create products table
CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    original_price DECIMAL(10,2) NOT NULL,
    discount INTEGER DEFAULT 0,
    image TEXT,
    status TEXT DEFAULT 'available',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
    id BIGSERIAL PRIMARY KEY,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_mobile TEXT NOT NULL,
    customer_address TEXT NOT NULL,
    items JSONB NOT NULL,
    total DECIMAL(10,2) NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create users table (if not using Supabase Auth)
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    user_type TEXT DEFAULT 'user',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Create policies for products (public read, admin write)
CREATE POLICY "Products are viewable by everyone" ON products
    FOR SELECT USING (true);

CREATE POLICY "Products are insertable by authenticated users" ON products
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Products are updatable by authenticated users" ON products
    FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "Products are deletable by authenticated users" ON products
    FOR DELETE USING (auth.role() = 'authenticated');

-- Create policies for orders
CREATE POLICY "Orders are viewable by authenticated users" ON orders
    FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Orders are insertable by authenticated users" ON orders
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Orders are updatable by authenticated users" ON orders
    FOR UPDATE USING (auth.role() = 'authenticated');
`;

console.log('Supabase configuration loaded. Update SUPABASE_URL and SUPABASE_ANON_KEY with your credentials.');