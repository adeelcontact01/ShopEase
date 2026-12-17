
require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./Product");

async function updateImages() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected!");

        const images = [
            {
                name: "Wireless Headphones",
                image: "/images/headphones.jpg"
            },
            {
                name: "Smart Watch",
                image: "/images/watch.jpg"
            },
            {
                name: "Running Shoes",
                image: "/images/shoes.jpg"
            },
            {
                name: "Travel Backpack",
                image: "/images/backpack.jpg"
            }
        ];

        for (const item of images) {
            await Product.updateOne(
                { name: item.name },
                { $set: { image: item.image } }
            );
        }

        console.log("All 4 product images updated!");

    } catch (error) {
        console.log("Error:", error.message);

    } finally {
        await mongoose.disconnect();
    }
}

updateImages();
