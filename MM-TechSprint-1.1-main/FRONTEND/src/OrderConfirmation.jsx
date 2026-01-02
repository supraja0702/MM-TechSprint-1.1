import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import FoodMap from "./components/FoodMap";
import API from "./api";

// Helper to geocode address using the OpenCage API
const geocode = async (address) => {
  const query = encodeURIComponent(address);
  const apiKey = 'e809430e7727472da5e0607b1a3ee3ec'; 
  try {
    const response = await fetch(`https://api.opencagedata.com/geocode/v1/json?q=${query}&key=${apiKey}`);
    const data = await response.json();
    if (data.results && data.results.length > 0) {
      const { lat, lng } = data.results[0].geometry;
      return [Number(lat), Number(lng)];
    }
    return null;
  } catch (err) {
    console.error('Geocoding error:', err);
    return null;
  }
};

export default function OrderConfirmation() {
  const location = useLocation();
  const order = location.state?.order; 
  const [route, setRoute] = useState(null);
  const [loadingRoute, setLoadingRoute] = useState(true);
  const [stars, setStars] = useState(0);
  const [review, setReview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    const calculateRoute = async () => {
      if (order && order.address && order.items && order.items.length > 0) {
        setLoadingRoute(true);
        
        try {
          // --- COORDINATE FALLBACK LOGIC ---
          const DEFAULT_COORDS = [20.5937, 78.9629]; // Center of India

          // Try to geocode both locations
          const fetchedReceiverCoords = await geocode(order.address);
          const fetchedDonorCoords = await geocode(order.items[0].location);

          // Use fetched coords if available, otherwise fallback to default
          const receiverCoords = fetchedReceiverCoords || DEFAULT_COORDS;
          const donorCoords = fetchedDonorCoords || DEFAULT_COORDS;

          // Set the route (even if one is a fallback, the map will still render)
          setRoute([receiverCoords, donorCoords]);
          // ---------------------------------

        } catch (error) {
          console.error("Route calculation failed:", error);
        } finally {
          setLoadingRoute(false);
        }
      } else {
        setLoadingRoute(false);
      }
    };
    
    calculateRoute();
  }, [order]);

  const handleSubmitRating = async (e) => {
    e.preventDefault();
    if (locked) return;
    if (stars < 1 || stars > 5) {
      setStatus({ type: "error", message: "Please select a rating between 1 and 5 stars." });
      return;
    }

    const listingId = order?.items?.[0]?._id;
    const receiverId = order?.items?.[0]?.donor?._id;

    if (!listingId || !receiverId) {
      setStatus({ type: "error", message: "Rating unavailable: listing/vendor info missing." });
      return;
    }

    setIsSubmitting(true);
    setStatus(null);

    try {
      const res = await API.post("/api/ratings", {
        listingId,
        receiverId,
        stars,
        comment: review?.trim() || undefined,
      });

      if (res.data?.success) {
        setStatus({ type: "success", message: "Thank you for rating!" });
        setLocked(true);
      } else {
        setStatus({ type: "error", message: res.data?.message || "Could not submit rating." });
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to submit rating.";
      setStatus({ type: "error", message: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-green-50 p-6 flex flex-col items-center">
      <div className="bg-white rounded-2xl shadow-xl p-10 max-w-4xl w-full text-center">
        <div className="text-6xl mb-4">✅</div>
        <h1 className="text-3xl font-bold text-green-800 mb-2">
          Collection Confirmed!
        </h1>
        <p className="text-gray-700 text-lg mb-8">
          Thank you for helping reduce food waste. Your pickup route is displayed below.
        </p>

        {/* Quick post-collection rating UI */}
        <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-6 mb-8 text-left">
          <h2 className="text-xl font-semibold text-emerald-800 mb-3">Rate this pickup</h2>
          <p className="text-gray-700 mb-4">How was your experience? Stars are required; a short comment is optional.</p>

          {status && (
            <div
              className={`mb-4 rounded-lg px-4 py-3 text-sm ${
                status.type === "success"
                  ? "bg-green-100 text-green-800 border border-green-200"
                  : "bg-red-100 text-red-800 border border-red-200"
              }`}
            >
              {status.message}
            </div>
          )}

          <form onSubmit={handleSubmitRating} className="space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => !locked && setStars(star)}
                    className={`text-3xl transition transform hover:scale-110 ${
                      star <= stars ? "text-yellow-400" : "text-gray-300"
                    } ${locked ? "cursor-not-allowed opacity-70" : ""}`}
                    disabled={locked}
                    aria-label={`${star} star${star > 1 ? "s" : ""}`}
                  >
                    ★
                  </button>
                ))}
              </div>
              <p className="text-sm text-gray-600">
                {stars > 0 ? `You selected ${stars} star${stars > 1 ? "s" : ""}.` : "Select your rating."}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Optional comment</label>
              <textarea
                value={review}
                onChange={(e) => !locked && setReview(e.target.value.slice(0, 500))}
                placeholder="Share any quick feedback to help us improve."
                rows={3}
                maxLength={500}
                disabled={locked}
                className={`w-full rounded-lg border border-gray-200 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 text-sm ${locked ? "bg-gray-100 cursor-not-allowed" : ""}`}
              />
              <div className="text-xs text-gray-500 mt-1">{review.length}/500 characters</div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={locked || isSubmitting || stars === 0}
                className="bg-emerald-600 text-white px-6 py-3 rounded-lg font-semibold shadow hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Submitting..." : locked ? "Rating submitted" : "Submit rating"}
              </button>
              {!locked && (
                <button
                  type="button"
                  onClick={() => {
                    setStars(0);
                    setReview("");
                    setStatus(null);
                  }}
                  className="px-6 py-3 rounded-lg border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50"
                >
                  Clear
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Route Visualization Map */}
        <div className="relative h-96 w-full rounded-2xl overflow-hidden shadow-inner mb-8 border-4 border-green-100">
          {loadingRoute ? (
            <div className="absolute inset-0 bg-gray-50 flex items-center justify-center">
              <p className="text-green-600 font-medium animate-pulse">Calculating pickup route...</p>
            </div>
          ) : route ? (
            <FoodMap routePoints={route} />
          ) : (
            <div className="absolute inset-0 bg-gray-50 flex items-center justify-center">
              <p className="text-gray-500 italic">Please check your dashboard for route details.</p>
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/dashboard"
            className="bg-emerald-600 text-white px-8 py-3 rounded-xl hover:bg-emerald-700 transition font-bold shadow-lg transform hover:scale-105"
          >
            View in Dashboard
          </Link>
          <Link
            to="/"
            className="bg-gray-200 text-gray-700 px-8 py-3 rounded-xl hover:bg-gray-300 transition font-bold shadow-md transform hover:scale-105"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}