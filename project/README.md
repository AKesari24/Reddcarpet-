# Redcarpet E-commerce Website

A premium jewelry and sarees e-commerce website built with HTML, CSS, JavaScript, and Supabase.

## Features

- **User Authentication**: Register and login system with admin privileges
- **Product Management**: Add, edit, and manage products with categories
- **Shopping Cart & Wishlist**: Full shopping experience with cart and wishlist functionality
- **Order Management**: Complete order processing with customer details
- **Admin Panel**: Comprehensive admin dashboard for managing products, orders, and customers
- **Responsive Design**: Mobile-friendly design that works across all devices
- **Supabase Integration**: Backend database for persistent data storage

## Categories

- New & Trending
- Necklace Sets
- Earrings
- Watches
- Bridal Jewellery
- Other Jewellery
- Sarees

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- A Supabase account (optional for demo)

### Installation

1. Clone or download the project
2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:3000`

### Supabase Setup (Optional)

To enable persistent data storage:

1. Create a Supabase account at [supabase.com](https://supabase.com)
2. Create a new project
3. Get your project URL and anon key from the API settings
4. Update the Supabase configuration in `supabase-config.js`
5. Run the SQL migrations in your Supabase dashboard

## Default Admin Account

- **Email**: admin@redcarpet.com
- **Password**: admin123

## Project Structure

```
redcarpet-ecommerce/
├── index.html              # Main homepage
├── login.html              # Authentication page
├── product-detail.html     # Product details page
├── cart.html               # Shopping cart page
├── wishlist.html           # Wishlist page
├── admin.html              # Admin dashboard
├── styles.css              # Main stylesheet
├── script.js               # Main JavaScript functionality
├── admin.js                # Admin panel functionality
├── supabase-config.js      # Supabase configuration
├── package.json            # Project dependencies
└── README.md               # This file
```

## Usage

### For Users
1. Browse products by category
2. Add items to cart or wishlist
3. Register/login to place orders
4. Fill in delivery details during checkout

### For Admins
1. Login with admin credentials
2. Access admin panel from the user menu
3. Manage products, orders, and customers
4. Change product status (available/sold out)
5. Delete products and orders

## Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Storage**: Supabase Storage (for images)
- **Development**: Live Server

## Features in Detail

### Product Management
- Add products with name, description, original price, and discount
- Automatic selling price calculation
- Category-based organization
- Image upload support
- Status management (available/sold out)

### Order Processing
- Customer information collection
- Order confirmation system
- Admin order management
- Status tracking

### User Experience
- Responsive carousel
- Interactive product cards
- Modal dialogs
- Real-time cart/wishlist counters
- Smooth animations and transitions

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support or questions, please contact the development team.