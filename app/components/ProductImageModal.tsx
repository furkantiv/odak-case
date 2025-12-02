"use client";

import { Product } from "../lib/types";

interface ProductImageModalProps {
  product: Product | null;
  onClose: () => void;
}

export default function ProductImageModal({ product, onClose }: ProductImageModalProps) {
  if (!product) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-3 sm:p-4 border-b flex justify-between items-center sticky top-0 bg-white z-10">
          <h3 className="text-base sm:text-lg font-medium text-gray-900 truncate pr-2">{product.name}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 flex-shrink-0"
            aria-label="Close"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="p-3 sm:p-4">
          <img
            src={product.imageUrl || "https://placehold.co/600x400"}
            alt={product.name}
            className="w-full h-auto rounded-md"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://placehold.co/600x400";
            }}
          />
          <div className="mt-4 text-sm text-gray-600">
            <p><strong>SKU:</strong> {product.sku}</p>
            <p><strong>Price:</strong> {product.price.toLocaleString()} TRY</p>
          </div>
        </div>
        <div className="p-3 sm:p-4 border-t sticky bottom-0 bg-white">
          <button
            onClick={onClose}
            className="w-full px-4 py-2.5 sm:py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 text-sm sm:text-base font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

