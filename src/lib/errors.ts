import axios from "axios"

type ErrorBody = {
  message?: unknown
}

// Turns any error into a message that is safe to show to the customer.
// Uses the message sent by the backend when there is one.
export const getErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string => {
  if (axios.isAxiosError<ErrorBody>(error)) {
    if (!error.response) {
      return "Cannot reach the server. Please check your connection."
    }

    const message = error.response.data?.message

    if (typeof message === "string" && message) {
      return message
    }
  }

  return fallback
}

export const isNotFoundError = (error: unknown): boolean =>
  axios.isAxiosError(error) && error.response?.status === 404