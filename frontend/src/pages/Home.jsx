import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/categories/")
      .then((response) => setCategories(response.data))
      .catch(() => setError("Could not load categories. Is Django running?"));
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">
        Welcome{user ? `, ${user.first_name}` : ""}!
      </h1>

      {error && <p className="mt-4 text-red-600">{error}</p>}

      <ul className="mt-4 list-disc pl-6">
        {categories.map((category) => (
          <li key={category.id}>{category.name}</li>
        ))}
      </ul>
    </div>
  );
}