export function getApiErrors(error, fallback = "Something went wrong. Please try again.") {
  if (!error.response) {
    return { form: "Cannot reach the server. Please check that the backend is running." };
  }

  const data = error.response.data;
  if (!data || typeof data !== "object") {
    return { form: fallback };
  }

  const errors = {};
  Object.entries(data).forEach(([key, value]) => {
    if (key === "code") return;
    const message = Array.isArray(value) ? value.join(" ") : String(value);
    if (key === "detail" || key === "non_field_errors") {
      errors.form = message;
    } else {
      errors[key] = message;
    }
  });

  if (Object.keys(errors).length === 0) errors.form = fallback;
  return errors;
}