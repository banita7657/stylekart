import { useEffect, useState } from "react";
import api from "../api/axios";

export default function SizeFilter({ category, search, selected, onChange }) {
  const [sizes, setSizes] = useState([]);

  useEffect(() => {
    let ignore = false;

    const params = {};
    if (category) params.category = category;
    if (search) params.search = search;

    api
      .get("/products/sizes/", { params })
      .then((response) => {
        if (!ignore) setSizes(response.data);
      })
      .catch((error) => console.error("Could not load sizes", error));

    return () => {
      ignore = true;
    };
  }, [category, search]);

  function toggleSize(size) {
    if (selected.includes(size)) onChange(selected.filter((item) => item !== size));
    else onChange([...selected, size]);
  }

  if (sizes.length === 0) return null;

  return (
    <div>
      <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide">Size</h2>
      <div className="flex flex-wrap gap-2">
        {sizes.map((size) => (
          <button
            key={size}
            type="button"
            onClick={() => toggleSize(size)}
            aria-pressed={selected.includes(size)}
            className={`min-w-10 rounded border px-2 py-1.5 text-sm font-medium ${
              selected.includes(size)
                ? "border-black bg-black text-white"
                : "border-gray-300 hover:border-black"
            }`}
          >
            {size}
          </button>
        ))}
      </div>
    </div>
  );
}

