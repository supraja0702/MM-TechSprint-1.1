import express from "express";
import {
  createRating,
  getRatingsByListing,
  getMyRating,
  updateRating,
  deleteRating,
  getRatingsByVendor,
} from "../controllers/ratingController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/listing/:listingId", getRatingsByListing); // Get all ratings for a listing
router.get("/vendor/:vendorId", getRatingsByVendor); // Get all ratings for a vendor

// Protected routes (authenticated users only)
router.post("/", protect, createRating); // Create a new rating
router.get("/my-rating/:listingId", protect, getMyRating); // Get user's own rating for a listing
router.put("/:ratingId", protect, updateRating); // Update a rating
router.delete("/:ratingId", protect, deleteRating); // Delete a rating

export default router;
