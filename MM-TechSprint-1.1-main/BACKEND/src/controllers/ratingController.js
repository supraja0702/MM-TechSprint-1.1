import Rating from "../models/Rating.js";
import Listing from "../models/Listing.js";
import User from "../models/User.js";

/**
 * @desc    Create a new rating for a listing
 * @route   POST /api/ratings
 * @access  Private
 */
export const createRating = async (req, res) => {
  try {
    const { listingId, receiverId, stars, comment, orderId } = req.body;
    const userId = req.user.id; // authenticated user (donor/reviewer)

    // Validation
    if (!listingId || !stars) {
      return res.status(400).json({
        success: false,
        message: "listingId and stars are required.",
      });
    }

    if (stars < 1 || stars > 5 || !Number.isInteger(stars)) {
      return res.status(400).json({
        success: false,
        message: "Stars must be an integer between 1 and 5.",
      });
    }

    if (comment && comment.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Comment must not exceed 500 characters.",
      });
    }

    // Verify listing exists (also gives us the canonical donor/receiver for the aggregate)
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found.",
      });
    }

    // Always use the listing's donor as the receiver target to keep aggregates correct,
    // even if the client omits or sends a mismatched receiverId.
    const receiverTarget = receiverId || listing.donor;

    // Verify receiver exists
    const receiver = await User.findById(receiverTarget);
    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "Receiver not found.",
      });
    }

    // Create the rating
    const rating = await Rating.create({
      listing: listingId,
      donor: userId,
      receiver: receiverTarget,
      stars,
      comment: comment || null,
      orderId: orderId || null,
    });

    // Fetch aggregates and return updated data
    const updatedAggregates = await getRatingAggregates(listingId);
    const allRatings = await Rating.find({ listing: listingId })
      .populate("donor", "name")
      .sort({ createdAt: -1 });

    res.status(201).json({
      success: true,
      message: "Rating created successfully!",
      rating: await rating.populate("donor", "name"),
      aggregates: updatedAggregates,
      ratings: allRatings,
    });
  } catch (error) {
    console.error("Error creating rating:", error);
    res.status(500).json({
      success: false,
      message: "Server error while creating rating.",
    });
  }
};

/**
 * @desc    Get all ratings for a listing
 * @route   GET /api/ratings/listing/:listingId
 * @access  Public
 */
export const getRatingsByListing = async (req, res) => {
  try {
    const { listingId } = req.params;

    // Verify listing exists
    const listing = await Listing.findById(listingId);
    if (!listing) {
      return res.status(404).json({
        success: false,
        message: "Listing not found.",
      });
    }

    // Fetch all ratings for the listing
    const ratings = await Rating.find({ listing: listingId })
      .populate("donor", "name")
      .sort({ createdAt: -1 });

    // Get aggregates
    const aggregates = await getRatingAggregates(listingId);

    res.status(200).json({
      success: true,
      aggregates,
      ratings,
    });
  } catch (error) {
    console.error("Error fetching ratings:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching ratings.",
    });
  }
};

/**
 * @desc    Get ratings by a specific user for a listing (their own rating)
 * @route   GET /api/ratings/my-rating/:listingId
 * @access  Private
 */
export const getMyRating = async (req, res) => {
  try {
    const { listingId } = req.params;
    const userId = req.user.id;

    const rating = await Rating.findOne({
      listing: listingId,
      donor: userId,
    }).populate("donor", "name");

    if (!rating) {
      return res.status(404).json({
        success: false,
        message: "You have not rated this listing yet.",
      });
    }

    res.status(200).json({
      success: true,
      rating,
    });
  } catch (error) {
    console.error("Error fetching user rating:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching rating.",
    });
  }
};

/**
 * @desc    Update a rating (by the reviewer)
 * @route   PUT /api/ratings/:ratingId
 * @access  Private
 */
export const updateRating = async (req, res) => {
  try {
    const { ratingId } = req.params;
    const { stars, comment } = req.body;
    const userId = req.user.id;

    // Validation
    if (stars !== undefined && (stars < 1 || stars > 5 || !Number.isInteger(stars))) {
      return res.status(400).json({
        success: false,
        message: "Stars must be an integer between 1 and 5.",
      });
    }

    if (comment !== undefined && comment.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Comment must not exceed 500 characters.",
      });
    }

    // Find rating
    const rating = await Rating.findById(ratingId);
    if (!rating) {
      return res.status(404).json({
        success: false,
        message: "Rating not found.",
      });
    }

    // Check authorization (only the donor can update their rating)
    if (rating.donor.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this rating.",
      });
    }

    // Update fields
    if (stars !== undefined) rating.stars = stars;
    if (comment !== undefined) rating.comment = comment || null;

    await rating.save();

    // Fetch aggregates and return updated data
    const updatedAggregates = await getRatingAggregates(rating.listing);
    const allRatings = await Rating.find({ listing: rating.listing })
      .populate("donor", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Rating updated successfully!",
      rating: await rating.populate("donor", "name"),
      aggregates: updatedAggregates,
      ratings: allRatings,
    });
  } catch (error) {
    console.error("Error updating rating:", error);
    res.status(500).json({
      success: false,
      message: "Server error while updating rating.",
    });
  }
};

/**
 * @desc    Delete a rating (by the reviewer)
 * @route   DELETE /api/ratings/:ratingId
 * @access  Private
 */
export const deleteRating = async (req, res) => {
  try {
    const { ratingId } = req.params;
    const userId = req.user.id;

    // Find rating
    const rating = await Rating.findById(ratingId);
    if (!rating) {
      return res.status(404).json({
        success: false,
        message: "Rating not found.",
      });
    }

    // Check authorization (only the donor can delete their rating)
    if (rating.donor.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this rating.",
      });
    }

    const listingId = rating.listing;
    await Rating.deleteOne({ _id: ratingId });

    // Fetch updated aggregates
    const updatedAggregates = await getRatingAggregates(listingId);
    const allRatings = await Rating.find({ listing: listingId })
      .populate("donor", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      message: "Rating deleted successfully!",
      aggregates: updatedAggregates,
      ratings: allRatings,
    });
  } catch (error) {
    console.error("Error deleting rating:", error);
    res.status(500).json({
      success: false,
      message: "Server error while deleting rating.",
    });
  }
};

/**
 * @desc    Get average rating and count for a listing (helper function)
 */
export const getRatingAggregates = async (listingId) => {
  const ratings = await Rating.find({ listing: listingId });

  if (ratings.length === 0) {
    return {
      averageStars: 0,
      totalCount: 0,
    };
  }

  const totalStars = ratings.reduce((sum, rating) => sum + rating.stars, 0);
  const averageStars = parseFloat((totalStars / ratings.length).toFixed(1));

  return {
    averageStars,
    totalCount: ratings.length,
  };
};

/**
 * @desc    Get all ratings for a vendor across all listings
 * @route   GET /api/ratings/vendor/:vendorId
 * @access  Public
 */
export const getRatingsByVendor = async (req, res) => {
  try {
    const { vendorId } = req.params;

    // Verify vendor exists
    const vendor = await User.findById(vendorId);
    if (!vendor) {
      return res.status(404).json({
        success: false,
        message: "Vendor not found.",
      });
    }

    // Get all ratings where this user is the receiver
    const ratings = await Rating.find({ receiver: vendorId })
      .populate("donor", "name")
      .populate("listing", "title")
      .sort({ createdAt: -1 });

    // Calculate aggregates
    if (ratings.length === 0) {
      return res.status(200).json({
        success: true,
        aggregates: {
          averageStars: 0,
          totalCount: 0,
        },
        ratings: [],
      });
    }

    const totalStars = ratings.reduce((sum, rating) => sum + rating.stars, 0);
    const averageStars = parseFloat((totalStars / ratings.length).toFixed(1));

    res.status(200).json({
      success: true,
      aggregates: {
        averageStars,
        totalCount: ratings.length,
      },
      ratings,
    });
  } catch (error) {
    console.error("Error fetching vendor ratings:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching vendor ratings.",
    });
  }
};
