export function extractApiErrorMessage(error, fallback = "An unexpected error occurred.") {
  if (!error) return fallback;

  if (!error.response) {
    return "Unable to reach the server. Please verify the backend is running.";
  }

  const { status, data } = error.response;

  if (typeof data === "string" && data.trim().length > 0) {
    return data.trim();
  }

  if (data && typeof data === "object") {
    if (typeof data.message === "string" && data.message.trim().length > 0) {
      return data.message.trim();
    }
    if (typeof data.detail === "string" && data.detail.trim().length > 0) {
      return data.detail.trim();
    }
    if (Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors
        .map((e) => e.defaultMessage || e.message || String(e))
        .join(", ");
    }
    const fieldValues = Object.values(data).filter((v) => typeof v === "string");
    if (fieldValues.length > 0 && status === 400) {
      return fieldValues.join(", ");
    }
    if (typeof data.error === "string" && data.error.trim().length > 0) {
      return data.error.trim();
    }
  }

  if (status === 400) return "Invalid request data. Please check the form fields.";
  if (status === 401) return "Authentication failed or session expired.";
  if (status === 403) return "You do not have permission to perform this action.";
  if (status === 404) return "Requested resource was not found.";
  if (status >= 500) return "Server error occurred. Please try again.";

  return fallback;
}
