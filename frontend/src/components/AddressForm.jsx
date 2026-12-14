import { useState } from "react";
import FormInput from "./FormInput";

const EMPTY_ADDRESS = {
  full_name: "",
  phone: "",
  address_line: "",
  city: "",
  state: "",
  pincode: "",
  is_default: false,
};

function validateAddress(form) {
  const errors = {};
  if (!form.full_name.trim()) errors.full_name = "Full name is required.";
  if (!/^\d{10}$/.test(form.phone.trim())) errors.phone = "Enter a valid 10-digit mobile number.";
  if (!form.address_line.trim()) errors.address_line = "Address is required.";
  if (!form.city.trim()) errors.city = "City is required.";
  if (!form.state.trim()) errors.state = "State is required.";
  if (!/^\d{6}$/.test(form.pincode.trim())) errors.pincode = "Enter a valid 6-digit pincode.";
  return errors;
}

export default function AddressForm({ onSave, onCancel }) {
  const [form, setForm] = useState(EMPTY_ADDRESS);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const newErrors = validateAddress(form);
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setSaving(true);
    try {
      await onSave(form);
    } catch (error) {
      const data = error.response?.data || {};
      const serverErrors = {};
      Object.entries(data).forEach(([key, value]) => {
        serverErrors[key] = Array.isArray(value) ? value[0] : value;
      });
      setErrors(
        Object.keys(serverErrors).length > 0
          ? serverErrors
          : { detail: "Could not save the address. Please try again." }
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-lg border bg-gray-50 p-4">
      <h3 className="font-semibold">New Address</h3>

      {errors.detail && <p className="text-sm text-red-600">{errors.detail}</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput
          label="Full name"
          name="full_name"
          value={form.full_name}
          onChange={handleChange}
          error={errors.full_name}
          autoComplete="name"
        />
        <FormInput
          label="Mobile number"
          name="phone"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          value={form.phone}
          onChange={handleChange}
          error={errors.phone}
          autoComplete="tel"
        />
        <FormInput
          label="Address (house no, street, area)"
          name="address_line"
          className="sm:col-span-2"
          value={form.address_line}
          onChange={handleChange}
          error={errors.address_line}
          autoComplete="street-address"
        />
        <FormInput
          label="City"
          name="city"
          value={form.city}
          onChange={handleChange}
          error={errors.city}
          autoComplete="address-level2"
        />
        <FormInput
          label="State"
          name="state"
          value={form.state}
          onChange={handleChange}
          error={errors.state}
          autoComplete="address-level1"
        />
        <FormInput
          label="Pincode"
          name="pincode"
          inputMode="numeric"
          maxLength={6}
          value={form.pincode}
          onChange={handleChange}
          error={errors.pincode}
          autoComplete="postal-code"
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="is_default"
          checked={form.is_default}
          onChange={handleChange}
          className="accent-black"
        />
        Make this my default address
      </label>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded bg-black px-5 py-2 text-sm font-semibold text-white hover:bg-gray-800 disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Address"}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded border px-5 py-2 text-sm font-semibold hover:bg-white"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}