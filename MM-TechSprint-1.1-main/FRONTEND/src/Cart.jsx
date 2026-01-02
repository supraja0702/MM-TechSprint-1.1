import React from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "./context/CartContext";

export default function Cart() {
  const { cartItems, removeFromCart, getCartTotal } = useCart();
  const navigate = useNavigate();

  // --- STEP 1: CHECK FOR MULTIPLE VENDORS ---
  // We compare every item's donor ID to the first item's donor ID
  const firstDonorId = cartItems.length > 0 ? cartItems[0].donor?._id : null;
  const hasMultipleVendors = cartItems.some(item => item.donor?._id !== firstDonorId);

  return (
    <div className="min-h-screen bg-green-50 py-12 px-6">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl p-8">
        <h2 className="text-3xl font-bold text-green-800 text-center mb-8">
          Your Collection Cart
        </h2>

        {cartItems.length === 0 ? (
          <p className="text-gray-600 text-center">Your cart is empty.</p>
        ) : (
          <div>
            {/* --- STEP 2: SHOW ERROR MESSAGE IF VENDORS MISMATCH --- */}
            {hasMultipleVendors && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mb-6 text-center">
                <strong>⚠️ Alert:</strong> You can only order from one donor at a time. 
                Please remove items from other donors to proceed.
              </div>
            )}

            <div className="flex flex-col gap-4 mb-6">
              {cartItems.map((item) => (
                <div
                  key={item._id}
                  className="flex justify-between items-center border-b pb-4"
                >
                  <div>
                    <h4 className="text-xl font-semibold text-green-700">
                      {item.title} (x{item.quantity})
                    </h4>
                    <p className="text-gray-600">
                      From: {item.donor.name}
                    </p>
                    {/* OPTIONAL: Show individual item subtotal with 2 decimals */}
                    <p className="text-sm font-medium text-gray-500">
                      Subtotal: ₹{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                  <button
                    onClick={() => removeFromCart(item._id)}
                    className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 text-sm"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <div className="text-right mb-8">
              <h3 className="text-2xl font-bold text-gray-800">
                {/* --- STEP 3: APPLY 2 DECIMAL PLACES FIX --- */}
                Total: ₹{getCartTotal().toFixed(2)}
              </h3>
            </div>

            <button
              onClick={() => navigate("/checkout")}
              // --- STEP 4: DISABLE BUTTON IF MULTIPLE VENDORS EXIST ---
              disabled={hasMultipleVendors}
              className={`w-full py-3 rounded-lg transition font-semibold text-lg shadow-md ${
                hasMultipleVendors 
                  ? "bg-gray-400 cursor-not-allowed" 
                  : "bg-green-600 hover:bg-green-700 text-white"
              }`}
            >
              {hasMultipleVendors ? "Cannot Proceed" : "Proceed to Confirm"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}