import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import api from "../api/axios";
import AddressForm from "../components/AddressForm";
import Loader from "../components/Loader";
import OrderSummary from "../components/OrderSummary";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/formatPrice";
import usePageTitle from "../hooks/usePageTitle";

function StepTitle({ number, children }) {
  return (
    <h2 className="mb-4 flex items-center gap-3 text-lg font-bold">
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-sm text-white">
        {number}
      </span>
      {children}
    </h2>
  );
}

export default function Checkout() {
  usePageTitle("Checkout");
  const navigate = useNavigate();
  const { cart, cartLoaded, fetchCart } = useCart();

  const [addresses, setAddresses] = useState([]);
  const [addressesLoading, setAddressesLoading] = useState(true);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  // Fresh cart
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Saved addresses
  useEffect(() => {
    let ignore = false;

    api
      .get("/addresses/")
      .then((response) => {
        if (ignore) return;
        setAddresses(response.data);
        if (response.data.length > 0) {
          setSelectedAddressId(response.data[0].id);
        } else {
          setShowForm(true);
        }
      })
      .catch(() => {
        if (!ignore) setError("Could not load your saved addresses.");
      })
      .finally(() => {
        if (!ignore) setAddressesLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  async function handleSaveAddress(formData) {
    const response = await api.post("/addresses/", formData);
    const listResponse = await api.get("/addresses/");
    setAddresses(listResponse.data);
    setSelectedAddressId(response.data.id);
    setShowForm(false);
  }

  async function handlePlaceOrder() {
    setError("");
    if (!selectedAddressId) {
      setError("Please select or add a delivery address.");
      return;
    }

    setPlacing(true);
    try {
      const response = await api.post("/orders/checkout/", {
        address_id: selectedAddressId,
        payment_method: "COD",
      });
      navigate(`/order-success/${response.data.id}`, { replace: true });
      fetchCart();
    } catch (err) {
      const data = err.response?.data;
      setError(
        data?.detail ||
          data?.address_id?.[0] ||
          "Could not place your order. Please try again."
      );
      setPlacing(false);
    }
  }

  if (!cartLoaded || addressesLoading) return <Loader />;

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-gray-500">Add some products before checking out.</p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded-full bg-black px-6 py-3 text-sm font-semibold text-white"
        >
          Shop now
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-bold md:text-3xl">Checkout</h1>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          {/* 1) Address */}
          <section className="rounded-lg border p-5">
            <StepTitle number={1}>Delivery Address</StepTitle>

            {addresses.length > 0 && (
              <div className="space-y-3">
                {addresses.map((address) => {
                  const selected = selectedAddressId === address.id;
                  return (
                    <label
                      key={address.id}
                      className={`flex cursor-pointer gap-3 rounded-lg border p-4 ${
                        selected ? "border-black bg-gray-50" : "border-gray-200 hover:border-gray-400"
                      }`}
                    >
                      <input
                        type="radio"
                        name="address"
                        value={address.id}
                        checked={selected}
                        onChange={() => setSelectedAddressId(address.id)}
                        className="mt-1 accent-black"
                      />
                      <div className="text-sm">
                        <p className="font-semibold">
                          {address.full_name}
                          {address.is_default && (
                            <span className="ml-2 rounded bg-gray-200 px-2 py-0.5 text-xs font-medium">
                              Default
                            </span>
                          )}
                        </p>
                        <p className="text-gray-600">
                          {address.address_line}, {address.city}, {address.state} – {address.pincode}
                        </p>
                        <p className="text-gray-600">Phone: {address.phone}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            )}

            {showForm ? (
              <div className="mt-4">
                <AddressForm
                  onSave={handleSaveAddress}
                  onCancel={addresses.length > 0 ? () => setShowForm(false) : null}
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="mt-4 flex items-center gap-1 text-sm font-semibold text-brand hover:underline"
              >
                <Plus size={16} /> Add a new address
              </button>
            )}
          </section>

          {/* 2) Payment */}
          <section className="rounded-lg border p-5">
            <StepTitle number={2}>Payment Method</StepTitle>
            <label className="flex gap-3 rounded-lg border border-black bg-gray-50 p-4">
              <input type="radio" checked readOnly className="mt-1 accent-black" />
              <div className="text-sm">
                <p className="font-semibold">Cash on Delivery</p>
                <p className="text-gray-600">Pay in cash when your order is delivered.</p>
              </div>
            </label>
          </section>

          {/* 3) Review */}
          <section className="rounded-lg border p-5">
            <StepTitle number={3}>Review Items</StepTitle>
            <ul className="divide-y">
              {cart.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3 text-sm">
                  <div className="h-16 w-12 shrink-0 overflow-hidden rounded bg-gray-100">
                    {item.product.main_image && (
                      <img
                        src={item.product.main_image}
                        alt={item.product.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{item.product.name}</p>
                    <p className="text-gray-500">
                      {item.size && `Size ${item.size} · `}Qty {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold">{formatPrice(item.subtotal)}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Summary + Place order */}
        <div className="lg:sticky lg:top-40 lg:self-start">
          <OrderSummary itemCount={cart.total_items} total={cart.total_price}>
            {error && (
              <p role="alert" className="mb-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}
            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={placing || !selectedAddressId}
              className="w-full rounded-full bg-brand py-3 text-sm font-semibold uppercase tracking-wide text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {placing ? "Placing order..." : "Place Order"}
            </button>
            <Link to="/cart" className="mt-3 block text-center text-sm text-gray-600 hover:underline">
              Back to cart
            </Link>
          </OrderSummary>
        </div>
      </div>
    </div>
  );
}