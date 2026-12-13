import { useEffect, useState } from "react";
import api from "../api/axios";

let cachedCategories = null;

export function useCategories() {
  const [categories, setCategories] = useState(cachedCategories || []);

  useEffect(() => {
    if (cachedCategories) return;

    api
      .get("/categories/")
      .then((response) => {
        cachedCategories = response.data;
        setCategories(response.data);
      })
      .catch((error) => console.error("Could not load categories", error));
  }, []);

  return categories;
}