
require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./Product");

const products = [
    {
        name: "Wireless Headphones",
        price: 4500,
        category: "Electronics",
        description: "High quality wireless headphones."
    },
    {
        name: "Smart Watch",
        price: 6000,
        category: "Electronics",
        description: "Modern smart watch."
    },
    {
        name: "Running Shoes",
        price: 5200,
        category: "Fashion",
        description: "Comfortable running shoes."
    },
    {
        name: "Travel Backpack",
        price: 3000,
        category: "Accessories",
        description: "Spacious travel backpack."
    }
];

async function seedProducts() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected!");

        await Product.insertMany(products);

        console.log("All 4 products saved successfully!");

    } catch (error) {
        console.log("Error:", error.message);

    } finally {
        await mongoose.disconnect();
    }
}

seedProducts();
