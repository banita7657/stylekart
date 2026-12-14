const STYLES = {
  error: "bg-red-50 text-red-700 ring-red-200",
  success: "bg-green-50 text-green-800 ring-green-200",
  info: "bg-blue-50 text-blue-800 ring-blue-200",
};

export default function Alert({ type = "error", children }) {
  if (!children) return null;
  return (
    <div role="alert" className={`mb-4 rounded px-4 py-3 text-sm ring-1 ${STYLES[type]}`}>
      {children}
    </div>
  );
}

