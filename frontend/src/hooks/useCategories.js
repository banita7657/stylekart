import { useEffect, useState } from "react";
import api from "../api/axios";

let cachedCategories = null;
let categoriesRequest = null;

function loadCategories() {
  if (!categoriesRequest) {
    categoriesRequest = api
      .get("/categories/")
      .then((response) => {
        cachedCategories = response.data;
        return response.data;
      })
      .catch((error) => {
        categoriesRequest = null; // allow another try later
        throw error;
      });
  }
  return categoriesRequest;
}

export function useCategories() {
  const [categories, setCategories] = useState(cachedCategories || []);

  useEffect(() => {
    loadCategories()
      .then(setCategories)
      .catch((error) => console.error("Could not load categories", error));
  }, []);

  return categories;
}