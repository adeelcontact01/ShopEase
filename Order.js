
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    customerName: {
        type: String,
        required: true
    },

    customerEmail: {
        type: String,
        required: true
    },
    customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    default: null
},

    customerAddress: {
        type: String,
        required: true
    },

    items: [
        {
            name: String,
            price: Number,
            quantity: Number
        }
    ],

    totalAmount: {
        type: Number,
        required: true
    },

    status: {
        type: String,
        default: "Pending"
    }

}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);
