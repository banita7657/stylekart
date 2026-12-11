import { useParams, useSearchParams } from "react-router-dom";

export default function ProductList() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q");

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Products</h1>
      <p>Category: {slug || "all"} | Search: {query || "none"}</p>
    </div>
  );
}