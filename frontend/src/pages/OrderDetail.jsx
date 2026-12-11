import { useParams } from "react-router-dom";

export default function OrderDetail() {
  const { id } = useParams();
  return <h1 className="p-6 text-2xl font-bold">Order #{id}</h1>;
}

