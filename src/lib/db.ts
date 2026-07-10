import mongoose from "mongoose";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";
import { Property } from "../models/Property.js";

dotenv.config();

const atlasUri = process.env.MONGO_DB_URI as string;
if (!atlasUri) {
  throw new Error("MONGO_DB_URI environment variable is missing.");
}

let finalUri = atlasUri;
let isInMemory = false;
let memoryServerInstance: any = null;

// Connection check with Mongoose using top-level await
try {
  console.log("Testing connection to MongoDB Atlas...");
  // Attempt connection with a short timeout
  await mongoose.connect(atlasUri, {
    serverSelectionTimeoutMS: 4000,
  });
  // Disconnect on success
  await mongoose.disconnect();
  console.log("MongoDB Atlas connection test passed.");
} catch (error) {
  console.warn("\n==========================================================================");
  console.warn("WARNING: MongoDB Atlas connection failed.");
  console.warn("One common reason is that your IP is not whitelisted in the Atlas console.");
  console.warn("Fallback: Spinning up a local, in-memory MongoDB server for testing...");
  console.warn("==========================================================================\n");
  
  try {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    memoryServerInstance = await MongoMemoryServer.create({
      binary: {
        version: "6.0.16"
      }
    });
    finalUri = memoryServerInstance.getUri();
    isInMemory = true;
    console.log("Started in-memory MongoDB at:", finalUri);
  } catch (memError) {
    console.error("Failed to start in-memory MongoDB:", memError);
    throw memError;
  }
}

// Now initialize the client with the final URI
export const mongoClient = new MongoClient(finalUri);

const SEED_PROPERTIES = [
  {
    title: "Oceanfront Villa in Malibu",
    shortDescription: "A spectacular waterfront sanctuary featuring floor-to-ceiling glass panels and private beach access.",
    fullDescription: "Nestled along the exclusive Malibu coastline, this modern architectural masterpiece offers unparalleled ocean panoramas. Designed by award-winning architects, the estate features high-end structural finishes, a heated infinity-edge pool, private dock capabilities, custom marble flooring, and state-of-the-art home automation. The master wing features a private wrap-around deck overlooking the Pacific ocean.",
    price: 4200000,
    type: "Villa",
    location: "Malibu, California",
    rating: 4.9,
    imageUrl: "https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80",
    bedrooms: 5,
    bathrooms: 4,
    sqft: 4500,
    createdBy: "seed_admin"
  },
  {
    title: "Manhattan Glass Penthouse",
    shortDescription: "Exclusive top-floor residence with a 360-degree skyline panorama and private roof garden.",
    fullDescription: "Hovering high above the heart of New York City, this signature glass penthouse defines luxurious urban living. Boasting private elevator entry, triple-height ceilings, a custom wine cellar, and premium architectural stonework. The expansive wrap-around terrace features a curated outdoor lounge, firepit, and custom infinity spa with direct views of Central Park and the Manhattan skyline.",
    price: 6800000,
    type: "Penthouse",
    location: "Manhattan, New York",
    rating: 4.8,
    imageUrl: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80",
    bedrooms: 3,
    bathrooms: 3.5,
    sqft: 3200,
    createdBy: "seed_admin"
  },
  {
    title: "Parisian Classic Apartment",
    shortDescription: "A refined historic apartment in the 8th Arrondissement with authentic architectural moldings.",
    fullDescription: "Located on a prestigious boulevard steps away from the Seine, this classic Parisian apartment seamlessly blends historic heritage with modern luxury. Featuring authentic herringbone oak floors, original marble fireplaces, detailed plaster ceiling moldings, and a modern Boffi kitchen. The towering French doors open to spacious balconies overlooking Haussmann architecture.",
    price: 1950000,
    type: "Apartment",
    location: "Paris, France",
    rating: 4.7,
    imageUrl: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1500,
    createdBy: "seed_admin"
  },
  {
    title: "Alpine Forest Chalet",
    shortDescription: "A secluded timber cabin featuring heated stone floors, cozy hearths, and mountain valley views.",
    fullDescription: "Surrounded by towering pines in the heart of Aspen, this modern mountain retreat represents the height of rustic elegance. The timber-and-stone architecture features massive structural beams, a double-height stone fireplace, a private sauna, outdoor hot tub, and ski-in/ski-out capabilities. Perfect for a cozy winter retreat or a scenic summer getaway.",
    price: 2500000,
    type: "Cabin",
    location: "Aspen, Colorado",
    rating: 4.9,
    imageUrl: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1200&q=80",
    bedrooms: 4,
    bathrooms: 3,
    sqft: 3500,
    createdBy: "seed_admin"
  }
];

async function seedDatabase() {
  try {
    const count = await Property.countDocuments();
    if (count === 0) {
      console.log("Database is empty. Seeding properties...");
      await Property.insertMany(SEED_PROPERTIES);
      console.log("Properties seeded successfully.");
    }
  } catch (err) {
    console.error("Error seeding properties:", err);
  }
}

export async function connectDB() {
  try {
    await mongoose.connect(finalUri);
    console.log(`Mongoose connected to ${isInMemory ? "in-memory MongoDB" : "MongoDB Atlas"}.`);
    // Run database auto-seeding
    await seedDatabase();
  } catch (error) {
    console.error("Mongoose connection error:", error);
    process.exit(1);
  }
}

// Clean up in-memory MongoDB on exit
if (memoryServerInstance) {
  const cleanup = async () => {
    console.log("Stopping in-memory MongoDB...");
    await memoryServerInstance.stop();
  };
  process.on("SIGINT", async () => {
    await cleanup();
    process.exit(0);
  });
  process.on("SIGTERM", async () => {
    await cleanup();
    process.exit(0);
  });
}
