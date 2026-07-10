import mongoose, { Schema } from "mongoose";
const PropertySchema = new Schema({
    title: { type: String, required: true },
    shortDescription: { type: String, required: true },
    fullDescription: { type: String, required: true },
    price: { type: Number, required: true },
    type: { type: String, required: true, enum: ["Villa", "Penthouse", "Apartment", "Cabin"] },
    location: { type: String, required: true },
    rating: { type: Number, default: 5 },
    imageUrl: { type: String, required: true },
    bedrooms: { type: Number, required: true },
    bathrooms: { type: Number, required: true },
    sqft: { type: Number, required: true },
    createdBy: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});
export const Property = mongoose.model("Property", PropertySchema);
