import { useParams } from "react-router-dom";

export default function ProductDetail() {
  const { slug } = useParams();
  return <h1 className="p-6 text-2xl font-bold">Product: {slug}</h1>;
}