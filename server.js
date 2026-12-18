
require("dotenv").config();

const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const multer = require("multer");
const Product = require("./Product");
const Order = require("./Order");
const Customer = require("./Customer");
const bcrypt = require("bcryptjs");

const app = express();
// Image Upload Configuration
const fs = require("fs");

const uploadFolder = path.join(__dirname, "public", "uploads");

if (!fs.existsSync(uploadFolder)) {
    fs.mkdirSync(uploadFolder, { recursive: true });
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadFolder);
    },

    filename: function (req, file, cb) {
        const extension = path.extname(file.originalname).toLowerCase();
        const uniqueName = Date.now() + "-" + Math.round(Math.random() * 1E9) + extension;
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: function (req, file, cb) {
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPG, PNG and WEBP images are allowed."));
        }
    }
});
const PORT = process.env.PORT || 3000;

// Session Configuration
const session = require("express-session");

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "strict",
        secure: false,
        maxAge: 60 * 60 * 1000
    }
}));

// Middleware
app.use(express.json());

// Admin Protection
function requireAdmin(req, res, next) {
    if (req.session && req.session.isAdmin) {
        return next();
    }

    return res.redirect("/admin-login.html");
}

// Protect Admin Dashboard
app.use("/admin.html", requireAdmin);

// Serve Frontend Files
app.use(express.static(path.join(__dirname, "public")));

// Customer Registration API
app.post("/api/customer/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must be at least 8 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingCustomer = await Customer.findOne({
            email: normalizedEmail
        });

        if (existingCustomer) {
            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const customer = new Customer({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        await customer.save();

        res.status(201).json({
            message: "Registration successful!"
        });

    } catch (error) {
        console.error("Customer Registration Error:", error);

        res.status(500).json({
            message: "Registration failed. Please try again."
        });
    }
});

// Customer Login API
app.post("/api/customer/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        const customer = await Customer.findOne({
            email: email.trim().toLowerCase()
        });

        if (!customer) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            customer.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password."
            });
        }

        req.session.customerId = customer._id.toString();

        res.json({
            message: "Login successful!",
            customer: {
                id: customer._id,
                name: customer.name,
                email: customer.email
            }
        });

    } catch (error) {
        console.error("Customer Login Error:", error);

        res.status(500).json({
            message: "Login failed. Please try again."
        });
    }
});

// Check Customer Session
app.get("/api/customer/check", async (req, res) => {
    try {
        if (!req.session.customerId) {
            return res.status(401).json({
                authenticated: false
            });
        }

        const customer = await Customer.findById(
            req.session.customerId
        ).select("-password");

        if (!customer) {
            return res.status(401).json({
                authenticated: false
            });
        }

        res.json({
            authenticated: true,
            customer
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to check customer session."
        });
    }
});

// Customer Logout API
app.post("/api/customer/logout", (req, res) => {
    req.session.customerId = null;

    req.session.save((error) => {
        if (error) {
            return res.status(500).json({
                message: "Logout failed."
            });
        }

        res.json({
            message: "Customer logged out successfully."
        });
    });
});

// Customer Order History API
app.get("/api/customer/orders", async (req, res) => {
    try {
        if (!req.session.customerId) {
            return res.status(401).json({
                message: "Please login to view your orders."
            });
        }

        const orders = await Order.find({
            customerId: req.session.customerId
        }).sort({ createdAt: -1 });

        res.json(orders);

    } catch (error) {
        console.error("Customer Order History Error:", error);

        res.status(500).json({
            message: "Unable to load order history."
        });
    }
});


// Admin Login API
app.post("/api/admin/login", (req, res) => {
    const { username, password } = req.body;

    if (
        username !== process.env.ADMIN_USERNAME ||
        password !== process.env.ADMIN_PASSWORD
    ) {
        return res.status(401).json({
            message: "Invalid username or password"
        });
    }

    req.session.isAdmin = true;

    res.json({
        message: "Login successful!"
    });
});

// Check Admin Session
app.get("/api/admin/check", (req, res) => {
    if (req.session.isAdmin) {
        return res.json({ authenticated: true });
    }

    res.status(401).json({ authenticated: false });
});

// Admin Logout API
app.post("/api/admin/logout", (req, res) => {
    req.session.destroy(() => {
        res.json({ message: "Logged out successfully" });
    });
});

// Home Route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Products API - Fetch from MongoDB
app.get("/api/products", async (req, res) => {
    try {
        const products = await Product.find()
    .select("name price image description category stock lowStockThreshold")
    .lean();
    

        const formattedProducts = products.map(product => ({
            id: product._id.toString(),
            name: product.name,
            price: product.price,
            image: product.image,
            description: product.description,
            category: product.category,
            stock: product.stock,
            lowStockThreshold: product.lowStockThreshold
        }));

        res.json(formattedProducts);

    } catch (error) {
        console.error("Products API Error:", error.message);
        res.status(500).json({
            message: "Failed to fetch products"
        });
    }
});

// Product Image Upload API
app.post("/api/upload-image", requireAdmin, (req, res) => {
    upload.single("productImage")(req, res, (error) => {

        if (error) {
            return res.status(400).json({
                message: error.message
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: "Please select an image."
            });
        }

        res.json({
            message: "Image uploaded successfully!",
            image: "/uploads/" + req.file.filename
        });
    });
});

// Add New Product API
app.post("/api/products", requireAdmin, async (req, res) => {
    try {
        const { name, price, image, description, category } = req.body;

        if (!name || !Number.isFinite(price) || price <= 0) {
            return res.status(400).json({
                message: "Valid product name and price are required."
            });
        }

        const newProduct = new Product({
            name,
            price,
            image,
            description,
            category
        });

        await newProduct.save();

        res.status(201).json({
            message: "Product added successfully!",
            product: newProduct
        });

    } catch (error) {
        console.error("Add Product Error:", error.message);
        res.status(500).json({
            message: "Failed to add product."
        });
    }
});



// Edit Existing Product API
app.put("/api/products/:id", requireAdmin, async (req, res) => {
    try {
        const {
            name,
            price,
            image,
            description,
            category,
            stock,
            lowStockThreshold
        } = req.body;

        if (!name || !Number.isFinite(price) || price <= 0) {
            return res.status(400).json({
                message: "Valid product name and price are required."
            });
        }

        const updateData = {
            name,
            price,
            image,
            description,
            category
        };

        // Update stock only when provided
        if (stock !== undefined) {
            if (!Number.isInteger(stock) || stock < 0) {
                return res.status(400).json({
                    message: "Stock must be a valid non-negative number."
                });
            }

            updateData.stock = stock;
        }

        if (lowStockThreshold !== undefined) {
            if (!Number.isInteger(lowStockThreshold) || lowStockThreshold < 0) {
                return res.status(400).json({
                    message: "Low stock threshold must be a valid non-negative number."
                });
            }

            updateData.lowStockThreshold = lowStockThreshold;
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            updateData,
            { returnDocument: "after", runValidators: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({
                message: "Product not found."
            });
        }

        res.json({
            message: "Product updated successfully!",
            product: updatedProduct
        });

    } catch (error) {
        console.error("Edit Product Error:", error.message);
        res.status(500).json({
            message: "Failed to update product."
        });
    }
});


// Delete Product API
app.delete("/api/products/:id", requireAdmin, async (req, res) => {
    try {
        const deletedProduct = await Product.findByIdAndDelete(req.params.id);

        if (!deletedProduct) {
            return res.status(404).json({
                message: "Product not found."
            });
        }

        res.json({
            message: "Product deleted successfully!"
        });

    } catch (error) {
        console.error("Delete Product Error:", error.message);
        res.status(500).json({
            message: "Failed to delete product."
        });
    }
});

// Create New Order API
app.post("/api/orders", async (req, res) => {
    try {
        const {
            customerName,
            customerEmail,
            customerAddress,
            items
        } = req.body;

        if (
            !customerName ||
            !customerEmail ||
            !customerAddress ||
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return res.status(400).json({
                message: "Please provide all order details."
            });
        }

        let totalAmount = 0;

        for (const item of items) {
            if (
                !item.name ||
                !Number.isFinite(item.price) ||
                item.price <= 0 ||
                !Number.isInteger(item.quantity) ||
                item.quantity <= 0
            ) {
                return res.status(400).json({
                    message: "Invalid product information."
                });
            }

            totalAmount += item.price * item.quantity;
        }

        const newOrder = new Order({
            customerName,
            customerEmail,
            customerAddress,
            customerId: req.session.customerId || null,
            items,
            totalAmount
        });

        await newOrder.save();

        res.status(201).json({
            message: "Order placed successfully!",
            orderId: newOrder._id
        });

    } catch (error) {
        console.error("Order Error:", error.message);

        res.status(500).json({
            message: "Failed to place order."
        });
    }
});


// Get All Orders API
app.get("/api/orders", requireAdmin, async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });

        res.json(orders);

    } catch (error) {
        console.error("Fetch Orders Error:", error.message);

        res.status(500).json({
            message: "Failed to fetch orders"
        });
    }
});


// Update Order Status API
app.patch("/api/orders/:id/status", requireAdmin, async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid order status"
            });
        }

        const updatedOrder = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { returnDocument: "after", runValidators: true }
        );

        if (!updatedOrder) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.json({
            message: "Order status updated successfully!",
            order: updatedOrder
        });

    } catch (error) {
        console.error("Update Status Error:", error.message);

        res.status(500).json({
            message: "Failed to update order status"
        });
    }
});


// Connect MongoDB and Start Server
async function startServer() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("MongoDB Connection Failed:", error.message);
    }
}

startServer();
