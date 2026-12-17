
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    image: {
        type: String,
        default: ""
    },
    description: {
        type: String,
        default: ""
    },
    category: {
        type: String,
        default: "General"
    },
    stock: {
        type: Number,
        default: 10,
        min: 0
    },
    lowStockThreshold: {
        type: Number,
        default: 5,
        min: 0
    }
});

module.exports = mongoose.model("Product", productSchema);
