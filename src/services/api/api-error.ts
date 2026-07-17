import axios from "axios";

type ErrorPayload = {
  message?: unknown;
  error?: unknown;
  errors?: unknown;
};

export function getApiErrorMessage(
  error: unknown,
  fallbackMessage = "Something went wrong. Please try again.",
): string {
  console.log(error);

  if (!axios.isAxiosError(error)) {
    return error instanceof Error ? error.message : fallbackMessage;
  }

  if (!error.response) {
    return "Unable to connect to the server. Check your internet or backend connection.";
  }

  const payload = error.response.data as ErrorPayload | undefined;

  if (typeof payload?.message === "string") {
    return payload.message;
  }

  if (typeof payload?.error === "string") {
    return payload.error;
  }

  if (Array.isArray(payload?.errors)) {
    const firstError = payload.errors[0];

    if (
      typeof firstError === "object" &&
      firstError !== null &&
      "message" in firstError &&
      typeof firstError.message === "string"
    ) {
      return firstError.message;
    }
  }

  return fallbackMessage;
}
