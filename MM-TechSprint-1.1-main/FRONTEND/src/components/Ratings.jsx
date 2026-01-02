import React, { useState, useEffect, useContext } from 'react';
import API from '../api';
import { AuthContext } from '../context/AuthContext';

const Ratings = ({ listingId, vendorId, vendorName }) => {
  const { user } = useContext(AuthContext);
  const [ratings, setRatings] = useState([]);
  const [aggregates, setAggregates] = useState({ averageStars: 0, totalCount: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Form state
  const [userRating, setUserRating] = useState(null);
  const [formStars, setFormStars] = useState(5);
  const [formComment, setFormComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Fetch ratings
  const fetchRatings = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await API.get(`/api/ratings/listing/${listingId}`);
      if (response.data.success) {
        setRatings(response.data.ratings || []);
        setAggregates(response.data.aggregates || { averageStars: 0, totalCount: 0 });
      }
    } catch (err) {
      setError('Failed to load ratings.');
      console.error(err);
    }
    setLoading(false);
  };

  // Fetch user's rating
  const fetchUserRating = async () => {
    if (!user) return;
    try {
      const response = await API.get(`/api/ratings/my-rating/${listingId}`);
      if (response.data.success) {
        setUserRating(response.data.rating);
        setFormStars(response.data.rating.stars);
        setFormComment(response.data.rating.comment || '');
      }
    } catch (err) {
      // User hasn't rated yet
      setUserRating(null);
    }
  };

  useEffect(() => {
    fetchRatings();
    if (user) fetchUserRating();
  }, [listingId, user]);

  // Handle rating submission
  const handleSubmitRating = async (e) => {
    e.preventDefault();

    if (!user) {
      setError('Please log in to leave a rating.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      let response;

      if (userRating && isEditing) {
        // Update existing rating
        response = await API.put(`/api/ratings/${userRating._id}`, {
          stars: formStars,
          comment: formComment,
        });
      } else if (userRating && !isEditing) {
        // Already has a rating, switch to edit mode
        setIsEditing(true);
        setIsSubmitting(false);
        return;
      } else {
        // Create new rating
        response = await API.post('/api/ratings', {
          listingId,
          receiverId: vendorId,
          stars: formStars,
          comment: formComment,
        });
      }

      if (response.data.success) {
        setSuccess('Rating submitted successfully!');
        setRatings(response.data.ratings || []);
        setAggregates(response.data.aggregates || aggregates);
        setUserRating(response.data.rating);
        setIsEditing(false);

        // Clear form after 2 seconds
        setTimeout(() => {
          setFormStars(5);
          setFormComment('');
          setSuccess(null);
        }, 2000);
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to submit rating.';
      setError(message);
    }

    setIsSubmitting(false);
  };

  // Handle rating deletion
  const handleDeleteRating = async () => {
    if (!userRating) return;

    if (!window.confirm('Are you sure you want to delete your rating?')) return;

    try {
      const response = await API.delete(`/api/ratings/${userRating._id}`);
      if (response.data.success) {
        setSuccess('Rating deleted successfully!');
        setUserRating(null);
        setRatings(response.data.ratings || []);
        setAggregates(response.data.aggregates || { averageStars: 0, totalCount: 0 });
        setFormStars(5);
        setFormComment('');
        setIsEditing(false);

        setTimeout(() => setSuccess(null), 2000);
      }
    } catch (err) {
      setError('Failed to delete rating.');
    }
  };

  // Render star display
  const renderStars = (stars, readonly = true) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type={readonly ? 'button' : 'button'}
            onClick={() => !readonly && setFormStars(star)}
            disabled={readonly}
            className={`text-2xl transition ${
              star <= stars ? 'text-yellow-400' : 'text-gray-300'
            } ${!readonly && 'cursor-pointer hover:scale-110'}`}
          >
            ★
          </button>
        ))}
      </div>
    );
  };

  if (loading) {
    return <div className="text-center py-8 text-gray-600">Loading ratings...</div>;
  }

  return (
    <div className="bg-gray-50 rounded-lg p-6 shadow-md">
      {/* Header with aggregates */}
      <div className="mb-8">
        <h3 className="text-2xl font-bold mb-4">Ratings & Reviews</h3>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="text-4xl font-bold text-gray-800">
              {aggregates.averageStars.toFixed(1)}
            </span>
            <div>
              <div>{renderStars(Math.round(aggregates.averageStars), true)}</div>
              <p className="text-sm text-gray-600 mt-1">
                {aggregates.totalCount} {aggregates.totalCount === 1 ? 'review' : 'reviews'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
          {success}
        </div>
      )}

      {/* Rating Form */}
      {user ? (
        <div className="bg-white rounded-lg p-6 mb-8 border border-gray-200">
          <h4 className="text-lg font-semibold mb-4">
            {userRating && !isEditing ? 'Your Rating' : 'Leave a Review'}
          </h4>

          {userRating && !isEditing ? (
            <div>
              <div className="mb-4">{renderStars(userRating.stars, true)}</div>
              {userRating.comment && (
                <p className="text-gray-700 mb-4">"{userRating.comment}"</p>
              )}
              <div className="flex gap-2">
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                >
                  Edit
                </button>
                <button
                  onClick={handleDeleteRating}
                  className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitRating}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rating
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormStars(star)}
                      className={`text-3xl transition cursor-pointer hover:scale-110 ${
                        star <= formStars ? 'text-yellow-400' : 'text-gray-300'
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Comment (Optional)
                </label>
                <textarea
                  value={formComment}
                  onChange={(e) => setFormComment(e.target.value.slice(0, 500))}
                  placeholder="Share your experience..."
                  maxLength="500"
                  rows="4"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formComment.length}/500 characters
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting...' : userRating && isEditing ? 'Update Rating' : 'Submit Rating'}
                </button>
                {userRating && isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setFormStars(userRating.stars);
                      setFormComment(userRating.comment || '');
                    }}
                    className="px-6 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      ) : (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8 text-center">
          <p className="text-gray-700 mb-3">Please log in to leave a review</p>
          <a
            href="/login"
            className="inline-block px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Log In
          </a>
        </div>
      )}

      {/* Ratings List */}
      <div>
        <h4 className="text-lg font-semibold mb-4">All Reviews</h4>
        {ratings.length === 0 ? (
          <p className="text-gray-600 text-center py-8">No reviews yet</p>
        ) : (
          <div className="space-y-4">
            {ratings.map((rating) => (
              <div key={rating._id} className="bg-white rounded-lg p-4 border border-gray-200">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-gray-800">{rating.donor?.name || 'Anonymous'}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(rating.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div>{renderStars(rating.stars, true)}</div>
                </div>
                {rating.comment && (
                  <p className="text-gray-700 mt-2">"{rating.comment}"</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Ratings;
