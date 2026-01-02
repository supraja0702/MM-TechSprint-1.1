import mongoose from "mongoose";

const ratingSchema = new mongoose.Schema(
  {
    listing: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    donor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiver: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    stars: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, trim: true, maxlength: 500, default: null },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", default: null },
  },
  { timestamps: true }
);

// Note: Allow multiple ratings per listing by the same receiver to enable
// repeated feedback for the same donor across multiple collections/orders.
// The combination of (listing, donor, orderId) should ideally be unique,
// but we allow updates instead of duplicates.

const Rating = mongoose.model("Rating", ratingSchema);

export default Rating;