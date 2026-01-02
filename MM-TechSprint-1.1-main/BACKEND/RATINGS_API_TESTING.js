/**
 * RATINGS API TESTING GUIDE
 * 
 * This file contains example requests for testing the Ratings API endpoints
 * Run with: npm test or manually test with Postman/curl
 */

// ======================== ENDPOINTS SUMMARY ========================
/*
PUBLIC ENDPOINTS (No Authentication Required):
  - GET /api/ratings/listing/:listingId - Get all ratings for a listing
  - GET /api/ratings/vendor/:vendorId - Get all ratings for a vendor

PROTECTED ENDPOINTS (JWT Authentication Required):
  - POST /api/ratings - Create a new rating
  - GET /api/ratings/my-rating/:listingId - Get user's own rating for a listing
  - PUT /api/ratings/:ratingId - Update a rating
  - DELETE /api/ratings/:ratingId - Delete a rating
*/

// ======================== TEST CASES ========================

const testCases = {
  // 1. CREATE A RATING
  createRating: {
    method: "POST",
    url: "http://localhost:5001/api/ratings",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer <YOUR_JWT_TOKEN>"
    },
    body: {
      listingId: "67b2e3c4f5a6b7c8d9e0f1a2",  // Replace with actual listing ID
      receiverId: "67b2e3c4f5a6b7c8d9e0f1a3", // Replace with actual receiver/vendor ID
      stars: 5,
      comment: "Great quality food, timely delivery!",
      orderId: "67b2e3c4f5a6b7c8d9e0f1a4"     // Optional
    },
    successResponse: {
      success: true,
      message: "Rating created successfully!",
      rating: {
        _id: "67b2e3c4f5a6b7c8d9e0f1a5",
        listing: "67b2e3c4f5a6b7c8d9e0f1a2",
        donor: { _id: "...", name: "John Doe" },
        receiver: "67b2e3c4f5a6b7c8d9e0f1a3",
        stars: 5,
        comment: "Great quality food, timely delivery!",
        createdAt: "2026-01-01T10:00:00Z",
        updatedAt: "2026-01-01T10:00:00Z"
      },
      aggregates: {
        averageStars: 4.5,
        totalCount: 10
      },
      ratings: [
        // Array of all ratings for this listing
      ]
    }
  },

  // 2. GET ALL RATINGS FOR A LISTING
  getRatingsByListing: {
    method: "GET",
    url: "http://localhost:5001/api/ratings/listing/67b2e3c4f5a6b7c8d9e0f1a2",
    headers: {
      "Content-Type": "application/json"
      // No authentication required
    },
    successResponse: {
      success: true,
      aggregates: {
        averageStars: 4.5,
        totalCount: 10
      },
      ratings: [
        {
          _id: "67b2e3c4f5a6b7c8d9e0f1a5",
          listing: "67b2e3c4f5a6b7c8d9e0f1a2",
          donor: { _id: "...", name: "John Doe" },
          receiver: "67b2e3c4f5a6b7c8d9e0f1a3",
          stars: 5,
          comment: "Great quality food, timely delivery!",
          createdAt: "2026-01-01T10:00:00Z",
          updatedAt: "2026-01-01T10:00:00Z"
        }
        // More ratings...
      ]
    }
  },

  // 3. GET USER'S OWN RATING FOR A LISTING
  getMyRating: {
    method: "GET",
    url: "http://localhost:5001/api/ratings/my-rating/67b2e3c4f5a6b7c8d9e0f1a2",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer <YOUR_JWT_TOKEN>"
    },
    successResponse: {
      success: true,
      rating: {
        _id: "67b2e3c4f5a6b7c8d9e0f1a5",
        listing: "67b2e3c4f5a6b7c8d9e0f1a2",
        donor: { _id: "...", name: "John Doe" },
        receiver: "67b2e3c4f5a6b7c8d9e0f1a3",
        stars: 5,
        comment: "Great quality food, timely delivery!",
        createdAt: "2026-01-01T10:00:00Z",
        updatedAt: "2026-01-01T10:00:00Z"
      }
    },
    errorResponse: {
      success: false,
      message: "You have not rated this listing yet."
    }
  },

  // 4. UPDATE A RATING
  updateRating: {
    method: "PUT",
    url: "http://localhost:5001/api/ratings/67b2e3c4f5a6b7c8d9e0f1a5",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer <YOUR_JWT_TOKEN>"
    },
    body: {
      stars: 4,
      comment: "Good quality, but delivery was a bit late."
    },
    successResponse: {
      success: true,
      message: "Rating updated successfully!",
      rating: {
        _id: "67b2e3c4f5a6b7c8d9e0f1a5",
        stars: 4,
        comment: "Good quality, but delivery was a bit late.",
        updatedAt: "2026-01-01T11:00:00Z"
      },
      aggregates: {
        averageStars: 4.3,
        totalCount: 10
      },
      ratings: [
        // Updated ratings list
      ]
    }
  },

  // 5. DELETE A RATING
  deleteRating: {
    method: "DELETE",
    url: "http://localhost:5001/api/ratings/67b2e3c4f5a6b7c8d9e0f1a5",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer <YOUR_JWT_TOKEN>"
    },
    successResponse: {
      success: true,
      message: "Rating deleted successfully!",
      aggregates: {
        averageStars: 4.2,
        totalCount: 9
      },
      ratings: [
        // Remaining ratings
      ]
    }
  },

  // 6. GET ALL RATINGS FOR A VENDOR
  getRatingsByVendor: {
    method: "GET",
    url: "http://localhost:5001/api/ratings/vendor/67b2e3c4f5a6b7c8d9e0f1a3",
    headers: {
      "Content-Type": "application/json"
      // No authentication required
    },
    successResponse: {
      success: true,
      aggregates: {
        averageStars: 4.6,
        totalCount: 25
      },
      ratings: [
        {
          _id: "67b2e3c4f5a6b7c8d9e0f1a5",
          listing: { _id: "...", title: "Fresh Vegetables" },
          donor: { _id: "...", name: "John Doe" },
          receiver: "67b2e3c4f5a6b7c8d9e0f1a3",
          stars: 5,
          comment: "Excellent vendor!",
          createdAt: "2026-01-01T10:00:00Z",
          updatedAt: "2026-01-01T10:00:00Z"
        }
        // More ratings across all listings...
      ]
    }
  }
};

// ======================== VALIDATION RULES ========================

const validationRules = {
  stars: {
    type: "Integer",
    required: true,
    minimum: 1,
    maximum: 5,
    errorMessage: "Stars must be an integer between 1 and 5"
  },
  comment: {
    type: "String",
    required: false,
    maxLength: 500,
    errorMessage: "Comment must not exceed 500 characters"
  },
  listingId: {
    type: "MongoDB ObjectId",
    required: true,
    errorMessage: "listingId must be a valid MongoDB ObjectId"
  },
  receiverId: {
    type: "MongoDB ObjectId",
    required: true,
    errorMessage: "receiverId must be a valid MongoDB ObjectId"
  },
  orderId: {
    type: "MongoDB ObjectId",
    required: false,
    errorMessage: "orderId must be a valid MongoDB ObjectId if provided"
  }
};

// ======================== ERROR RESPONSES ========================

const errorResponses = {
  missingFields: {
    status: 400,
    body: {
      success: false,
      message: "listingId, receiverId, and stars are required."
    }
  },
  invalidStars: {
    status: 400,
    body: {
      success: false,
      message: "Stars must be an integer between 1 and 5."
    }
  },
  commentTooLong: {
    status: 400,
    body: {
      success: false,
      message: "Comment must not exceed 500 characters."
    }
  },
  listingNotFound: {
    status: 404,
    body: {
      success: false,
      message: "Listing not found."
    }
  },
  receiverNotFound: {
    status: 404,
    body: {
      success: false,
      message: "Receiver not found."
    }
  },
  ratingNotFound: {
    status: 404,
    body: {
      success: false,
      message: "Rating not found."
    }
  },
  unauthorized: {
    status: 403,
    body: {
      success: false,
      message: "Not authorized to update this rating."
    }
  },
  noToken: {
    status: 401,
    body: {
      success: false,
      message: "Not authorized, no token"
    }
  },
  serverError: {
    status: 500,
    body: {
      success: false,
      message: "Server error while creating rating."
    }
  }
};

// ======================== CURL EXAMPLES ========================

const curlExamples = {
  createRating: `curl -X POST http://localhost:5001/api/ratings \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\
  -d '{
    "listingId": "67b2e3c4f5a6b7c8d9e0f1a2",
    "receiverId": "67b2e3c4f5a6b7c8d9e0f1a3",
    "stars": 5,
    "comment": "Great quality food!"
  }'`,

  getRatingsByListing: `curl -X GET "http://localhost:5001/api/ratings/listing/67b2e3c4f5a6b7c8d9e0f1a2" \\
  -H "Content-Type: application/json"`,

  getMyRating: `curl -X GET "http://localhost:5001/api/ratings/my-rating/67b2e3c4f5a6b7c8d9e0f1a2" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN"`,

  updateRating: `curl -X PUT http://localhost:5001/api/ratings/67b2e3c4f5a6b7c8d9e0f1a5 \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \\
  -d '{
    "stars": 4,
    "comment": "Good quality, but delivery was late."
  }'`,

  deleteRating: `curl -X DELETE http://localhost:5001/api/ratings/67b2e3c4f5a6b7c8d9e0f1a5 \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer YOUR_JWT_TOKEN"`,

  getRatingsByVendor: `curl -X GET "http://localhost:5001/api/ratings/vendor/67b2e3c4f5a6b7c8d9e0f1a3" \\
  -H "Content-Type: application/json"`
};

console.log("Ratings API Testing Guide loaded!");
console.log("See the testCases, validationRules, errorResponses, and curlExamples objects for details.");

export { testCases, validationRules, errorResponses, curlExamples };
