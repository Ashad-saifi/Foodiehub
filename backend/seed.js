import mongoose from "mongoose";
import dotenv from "dotenv";
import Restaurant from "./models/Restaurant.js";

dotenv.config();

mongoose.connect(process.env.MONGO_URI);

const seedData = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const existingRestaurants = await Restaurant.countDocuments();
  if (existingRestaurants > 0) {
    console.log("Existing restaurant data preserved; seed skipped.");
    await mongoose.disconnect();
    return;
  }

  await Restaurant.insertMany([
    { name: "Sharma Ji Ka Dhaba", cuisine: "North Indian", city: "Delhi", rating: 4.5, capacity: 48 },
    { name: "Dakshin Spice Kitchen", cuisine: "South Indian", city: "Chennai", rating: 4.2, capacity: 36 }
  ]);

  console.log("Restaurant seed data added.");
  await mongoose.disconnect();
};

seedData().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exitCode = 1;
});