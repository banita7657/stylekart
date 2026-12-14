import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { ShoppingBag, Truck } from "lucide-react";
import api from "../api/axios";
import ImageGallery from "../components/ImageGallery";
import Loader from "../components/Loader";
import QuantitySelector from "../components/QuantitySelector";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/formatPrice";
import usePageTitle from "../hooks/usePageTitle";
import WishlistButton from "../components/WishlistButton";


export default function ProductDetail() {
  const { slug } = useParams();
  // key={slug} gives every product a fresh component (size, quantity and messages reset)
  return <ProductDetailContent key={slug} slug={slug} />;
}

function ProductDetailContent({ slug }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState("");

  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState(null);
  usePageTitle(product?.name);

  useEffect(() => {
    let ignore = false;

    api
      .get(`/products/${slug}/`)
      .then((response) => {
        if (!ignore) setProduct(response.data);
      })
      .catch((error) => {
        if (ignore) return;
        if (error.response?.status === 404) setNotFound(true);
        else setLoadError("Could not load this product. Please try again.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [slug]);

  async function handleAddToCart() {
    setMessage(null);

    if (!isAuthenticated) {
      navigate("/login", { state: { from: location } });
      return;
    }

    if (product.sizes.length > 0 && !selectedSize) {
      setMessage({ type: "error", text: "Please select a size." });
      return;
    }

    setAdding(true);
    try {
      await addToCart(product.id, selectedSize, quantity);
      setMessage({ type: "success", text: "Added to your cart!" });
    } catch (error) {
      const data = error.response?.data;
      setMessage({
        type: "error",
        text:
          data?.detail ||
          data?.size?.[0] ||
          data?.product_id?.[0] ||
          "Could not add to cart. Please try again.",
      });
    } finally {
      setAdding(false);
    }
  }

  // ----- Early returns (AFTER all hooks) -----
  if (loading) return <Loader />;

  if (notFound) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Product not found</h1>
        <p className="mt-2 text-gray-500">It may have been removed, or the link is wrong.</p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded-full bg-black px-5 py-2 text-sm font-semibold text-white"
        >
          Browse products
        </Link>
      </div>
    );
  }

  if (loadError) {
    return <p className="px-4 py-20 text-center text-red-600">{loadError}</p>;
  }

  const hasSizes = product.sizes.length > 0;
  const maxQuantity = Math.min(product.stock, 10);
  const buttonLabel = !product.in_stock ? "Out of stock" : adding ? "Adding..." : "Add to cart";

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-4 text-sm text-gray-500">
        <Link to="/" className="hover:text-black">Home</Link>
        <span className="mx-1">/</span>
        <Link to={`/category/${product.category.slug}`} className="hover:text-black">
          {product.category.name}
        </Link>
        <span className="mx-1">/</span>
        <span className="text-gray-900">{product.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
        {/* Left: images */}
        <ImageGallery key={product.id} images={product.images} productName={product.name} />

        {/* Right: info */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-gray-500">
            {product.category.name}
          </p>
  
          <div className="mt-1 flex items-start justify-between gap-3">
            <h1 className="text-2xl font-bold md:text-3xl">{product.name}</h1>
            <WishlistButton productId={product.id} className="shrink-0 border md:hidden" />
          </div>

          <p className="mt-3 text-2xl font-bold">{formatPrice(product.price)}</p>
          <StockStatus stock={product.stock} />

          {/* Size selector */}
          {hasSizes && (
            <div className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wide">Select Size</h2>
                {selectedSize && (
                  <span className="text-sm text-gray-500">Selected: {selectedSize}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      setSelectedSize(size);
                      setMessage(null);
                    }}
                    aria-pressed={selectedSize === size}
                    className={`min-w-12 rounded border px-3 py-2 text-sm font-medium ${
                      selectedSize === size
                        ? "border-black bg-black text-white"
                        : "border-gray-300 hover:border-black"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity selector */}
          {product.in_stock && (
            <div className="mt-6">
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide">Quantity</h2>
              <QuantitySelector value={quantity} max={maxQuantity} onChange={setQuantity} />
            </div>
          )}

          {/* Success / error message */}
          {message && (
            <div
              role="alert"
              className={`mt-4 rounded px-4 py-3 text-sm ${
                message.type === "success" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"
              }`}
            >
              {message.text}
              {message.type === "success" && (
                <Link to="/cart" className="ml-2 font-semibold underline">
                  View cart
                </Link>
              )}
            </div>
          )}

          <div className="mt-6 hidden gap-3 md:flex">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!product.in_stock || adding}
              className="flex w-full max-w-sm items-center justify-center gap-2 rounded-full bg-brand py-3.5 text-sm font-semibold uppercase tracking-wide text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              <ShoppingBag size={18} />
              {buttonLabel}
            </button>
            <WishlistButton productId={product.id} variant="button" />
          </div>

                    {/* Add to cart – mobile: sticks to the bottom of the screen */}
          <div className="sticky bottom-0 z-30 -mx-4 mt-6 border-t bg-white px-4 py-3 md:hidden">
            <button
              type="button"
              onClick={handleAddToCart}
              disabled={!product.in_stock || adding}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 text-sm font-semibold uppercase tracking-wide text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              <ShoppingBag size={18} />
              {buttonLabel}
            </button>
          </div>

          <p className="mt-6 flex items-center gap-2 text-sm text-gray-600">
            <Truck size={18} /> Cash on Delivery available
          </p>

          {/* Description */}
          {product.description && (
            <div className="mt-8 border-t pt-6">
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide">Product Details</h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-gray-700">
                {product.description}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StockStatus({ stock }) {
  if (stock === 0) {
    return <p className="mt-2 text-sm font-semibold text-red-600">Out of stock</p>;
  }
  if (stock <= 5) {
    return <p className="mt-2 text-sm font-semibold text-orange-600">Hurry, only {stock} left!</p>;
  }
  return <p className="mt-2 text-sm font-semibold text-green-700">In stock</p>;
}