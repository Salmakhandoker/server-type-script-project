import { Router } from "express";
import { Property } from "../models/Property.js";
import { authenticationMiddleware } from "../middleware/auth.js";
const router = Router();
// GET /api/properties - Get list of properties with search, filters, sorting, and pagination
router.get("/", async (req, res) => {
    try {
        const { search, type, minPrice, maxPrice, minRating, location, sort, page = "1", limit = "8" } = req.query;
        const query = {};
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: "i" } },
                { location: { $regex: search, $options: "i" } },
                { shortDescription: { $regex: search, $options: "i" } }
            ];
        }
        if (type) {
            query.type = type;
        }
        if (location) {
            query.location = { $regex: location, $options: "i" };
        }
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice)
                query.price.$gte = Number(minPrice);
            if (maxPrice)
                query.price.$lte = Number(maxPrice);
        }
        if (minRating) {
            query.rating = { $gte: Number(minRating) };
        }
        // Sorting
        let sortObj = { createdAt: -1 }; // default: newest
        if (sort === "price_asc") {
            sortObj = { price: 1 };
        }
        else if (sort === "price_desc") {
            sortObj = { price: -1 };
        }
        else if (sort === "rating") {
            sortObj = { rating: -1 };
        }
        // Pagination
        const pageNum = parseInt(page, 10);
        const limitNum = parseInt(limit, 10);
        const skipNum = (pageNum - 1) * limitNum;
        const properties = await Property.find(query)
            .sort(sortObj)
            .skip(skipNum)
            .limit(limitNum);
        const total = await Property.countDocuments(query);
        res.json({
            properties,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(total / limitNum)
            }
        });
    }
    catch (error) {
        console.error("Error fetching properties:", error);
        res.status(500).json({ error: "Failed to fetch properties" });
    }
});
// GET /api/properties/my-properties - GET logged in user's properties (placed before /:id)
router.get("/my-properties", authenticationMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        const properties = await Property.find({ createdBy: userId }).sort({ createdAt: -1 });
        res.json(properties);
    }
    catch (error) {
        console.error("Error fetching my properties:", error);
        res.status(500).json({ error: "Failed to fetch your properties" });
    }
});
// GET /api/properties/:id - Get property details & related properties
router.get("/:id", async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);
        if (!property) {
            return res.status(404).json({ error: "Property not found" });
        }
        // Fetch related properties (same type, excluding current property, limit to 4)
        const related = await Property.find({
            type: property.type,
            _id: { $ne: property._id }
        }).limit(4);
        res.json({
            property,
            related
        });
    }
    catch (error) {
        console.error("Error fetching property details:", error);
        res.status(500).json({ error: "Failed to fetch property details" });
    }
});
// POST /api/properties - Create property listing (Protected)
router.post("/", authenticationMiddleware, async (req, res) => {
    try {
        const { title, shortDescription, fullDescription, price, type, location, imageUrl, bedrooms, bathrooms, sqft } = req.body;
        if (!title || !shortDescription || !fullDescription || !price || !type || !location || !imageUrl || !bedrooms || !bathrooms || !sqft) {
            return res.status(400).json({ error: "All fields are required" });
        }
        const newProperty = new Property({
            title,
            shortDescription,
            fullDescription,
            price: Number(price),
            type,
            location,
            imageUrl,
            bedrooms: Number(bedrooms),
            bathrooms: Number(bathrooms),
            sqft: Number(sqft),
            createdBy: req.user.id,
            rating: 5
        });
        const savedProperty = await newProperty.save();
        res.status(201).json(savedProperty);
    }
    catch (error) {
        console.error("Error creating property:", error);
        res.status(500).json({ error: "Failed to create property listing" });
    }
});
// DELETE /api/properties/:id - Delete property listing (Protected)
router.delete("/:id", authenticationMiddleware, async (req, res) => {
    try {
        const property = await Property.findById(req.params.id);
        if (!property) {
            return res.status(404).json({ error: "Property not found" });
        }
        if (property.createdBy !== req.user.id) {
            return res.status(403).json({ error: "Forbidden: You are not the owner of this property" });
        }
        await Property.findByIdAndDelete(req.params.id);
        res.json({ message: "Property deleted successfully" });
    }
    catch (error) {
        console.error("Error deleting property:", error);
        res.status(500).json({ error: "Failed to delete property" });
    }
});
export default router;
