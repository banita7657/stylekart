export function formatDate(value, withTime = false) {
  const options = { day: "numeric", month: "short", year: "numeric" };
  if (withTime) {
    options.hour = "numeric";
    options.minute = "2-digit";
  }
  return new Intl.DateTimeFormat("en-IN", options).format(new Date(value));
}
