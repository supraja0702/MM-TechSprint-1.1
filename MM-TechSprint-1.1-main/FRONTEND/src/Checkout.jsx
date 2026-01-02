import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "./context/CartContext";

const validateAddress = async (address) => {
  const query = encodeURIComponent(address);
  const apiKey = 'e809430e7727472da5e0607b1a3ee3ec'; 
  try {
    const response = await fetch(`https://api.opencagedata.com/geocode/v1/json?q=${query}&key=${apiKey}`);
    const data = await response.json();
    return data.results && data.results.length > 0;
  } catch (err) {
    console.error('Validation error:', err);
    return false;
  }
};

export default function Checkout() {
  const { cartItems, getCartTotal } = useCart();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ name: "", address: "", phone: "" });
  const [isValidating, setIsValidating] = useState(false);

  // --- VENDOR CHECK ---
  const firstVendorId = cartItems.length > 0 ? cartItems[0].donor?._id : null;
  const hasMultipleVendors = cartItems.some(item => item.donor?._id !== firstVendorId);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    
    // Safety check
    if (hasMultipleVendors) {
      alert("Error: Multiple vendors detected. Please clear your cart.");
      return;
    }

    if (!formData.name || !formData.address || !formData.phone) {
      alert("Please fill in all your details.");
      return;
    }

    if (formData.address.length < 10) {
      alert("Please provide a more specific address.");
      return;
    }

    setIsValidating(true);
    const isGeocodable = await validateAddress(formData.address);
    
    if (!isGeocodable) {
      alert("We couldn't locate this address on the map.");
      setIsValidating(false);
      return;
    }

    const orderDetails = {
      ...formData,
      total: getCartTotal().toFixed(2), // Fix decimals here too
      items: cartItems,
    };

    setIsValidating(false);
    navigate("/upi-payment", { state: orderDetails });
  };

  return (
    <div className="min-h-screen bg-green-50 py-12 px-6">
      <div className="max-w-3xl mx-auto grid md:grid-cols-2 gap-10">
        
        {/* Order Summary */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-green-800 mb-6 border-b pb-4">
            Order Summary
          </h2>
          <div className="flex flex-col gap-3 mb-4">
            {cartItems.map((item) => (
              <div key={item._id} className="flex justify-between">
                <span className="text-gray-700">{item.title} (x{item.quantity})</span>
                {/* FIX: Individual Item Price decimals */}
                <span className="font-semibold">₹{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t pt-4 flex justify-between text-xl font-bold text-gray-900">
            <span>Total</span>
            {/* FIX: Total Price decimals */}
            <span>₹{getCartTotal().toFixed(2)}</span>
          </div>
        </div>

        {/* User Details Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-green-800 mb-6">
            Confirmation Details
          </h2>

          {/* NEW: VENDOR ERROR MESSAGE */}
          {hasMultipleVendors && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4 text-sm">
              <strong>Error:</strong> You have items from multiple vendors. Please order from one restaurant at a time.
            </div>
          )}

          <form onSubmit={handleSubmitOrder} className="flex flex-col gap-5">
            <input type="text" name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} className="border-2 rounded-xl px-5 py-3 focus:outline-none" required />
            <input type="text" name="address" placeholder="Address" value={formData.address} onChange={handleChange} className="border-2 rounded-xl px-5 py-3 focus:outline-none" required />
            <input type="tel" name="phone" placeholder="Phone Number" value={formData.phone} onChange={handleChange} className="border-2 rounded-xl px-5 py-3 focus:outline-none" required />
            
            <button 
              type="submit" 
              // Disable button if address is validating OR multiple vendors exist
              disabled={isValidating || hasMultipleVendors}
              className={`w-full ${(isValidating || hasMultipleVendors) ? 'bg-gray-400' : 'bg-green-600 hover:bg-green-700'} text-white font-semibold text-lg py-3 rounded-xl shadow-lg transition mt-4`}
            >
              {isValidating ? "Validating Address..." : hasMultipleVendors ? "Invalid Vendor Mix" : "Proceed to Payment"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}