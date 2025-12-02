"use client";

import { Product } from "../lib/types";

interface ProductImageModalProps {
  product: Product | null;
  onClose: () => void;
}

export default function ProductImageModal({ product, onClose }: ProductImageModalProps) {
  if (!product) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full mx-4">
        <div className="p-4 border-b flex justify-between items-center">
          <h3 className="text-lg font-medium text-gray-900">{product.name}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-4">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-auto rounded-md"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://via.placeholder.com/400x250?text=No+Image";
            }}
          />
          <div className="mt-4 text-sm text-gray-600">
            <p><strong>SKU:</strong> {product.sku}</p>
            <p><strong>Price:</strong> {product.price.toLocaleString()} TRY</p>
          </div>
        </div>
        <div className="p-4 border-t">
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

