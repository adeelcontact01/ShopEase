# ShopEase – Full Stack E-commerce Store

ShopEase is a full-stack e-commerce web application developed as part of the CodeAlpha Full Stack Development Internship.

The application allows customers to browse products, create accounts, add products to their cart, place orders, and track their order history. It also includes an admin dashboard for managing products, inventory, customer orders, and sales analytics.

## Features

### Customer Features
- Customer Registration and Login
- Browse Products and Categories
- Product Details
- Shopping Cart
- Checkout System
- Place Orders
- View Order History
- Customer Logout

### Admin Features
- Secure Admin Login
- Admin Dashboard
- Add, Edit, and Delete Products
- Upload Product Images
- Manage Product Stock
- Low Stock Alerts
- View and Manage Customer Orders
- Update Order Status
- Sales Analytics Dashboard
- Date-Based Order Filters
- Monthly Sales Chart

## Screenshots

### Home Page

![ShopEase Home Page](screenshots/home-page.png)

### Products Page

![ShopEase Products Page](screenshots/products-page.png)

### Customer Login

![ShopEase Customer Login](screenshots/customer-login.png)

### Customer Register

![ShopEase Customer Register](screenshots/customer-register.png)

### Shopping Cart

![ShopEase Shopping Cart](screenshots/shopping-cart.png)

### Admin Dashboard

![ShopEase Admin Dashboard](screenshots/admin-dashboard.png)


### Sales Analytics

![ShopEase Sales Analytics](screenshots/sales-analytics.png)

## Technologies Used

**Frontend:**
- HTML
- CSS
- JavaScript

**Backend:**
- Node.js
- Express.js

**Database:**
- MongoDB
- Mongoose

**Other Tools:**
- Git
- GitHub
- Visual Studio Code
- Multer
- Express Session
- dotenv
- bcryptjs

## Installation and Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/adeelcontact01/ShopEase.git
   ```

2. Open the project folder:

   ```bash
   cd ShopEase
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Create a `.env` file in the project root and add your own configuration:

   ```env
   MONGO_URI=your_mongodb_connection_string
   ADMIN_USERNAME=your_admin_username
   ADMIN_PASSWORD=your_admin_password
   SESSION_SECRET=your_session_secret
   ```

   Never upload your actual `.env` file or credentials to GitHub.

5. Start the server:

   ```bash
   node server.js
   ```

6. Open the application in your browser:

   ```text
   http://localhost:3000
   ```

## Project Structure

```text
ShopEase/
│
├── public/
├── screenshots/
│   ├── images/
│   ├── uploads/
│   ├── index.html
│   ├── admin.html
│   ├── admin-login.html
│   ├── login.html
│   ├── register.html
│   ├── checkout.html
│   ├── my-orders.html
│   ├── product.html
│   ├── script.js
│   └── style.css
│
├── Customer.js
├── Order.js
├── Product.js
├── server.js
├── seedProducts.js
├── updateProductImages.js
├── package.json
├── package-lock.json
└── README.md
```

## Internship

- **Program:** CodeAlpha Full Stack Development Internship
- **Task:** Task 1 – Simple E-commerce Store
- **Duration:** 10 December 2026 – 10 January 2027
- **Mode:** Virtual

## GitHub Repository

https://github.com/adeelcontact01/ShopEase
