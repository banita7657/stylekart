import { useParams } from "react-router-dom";

export default function ResetPassword() {
  const { uid, token } = useParams();
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold">Reset Password</h1>
      <p className="break-all text-sm text-gray-500">uid: {uid} | token: {token}</p>
    </div>
  );
}