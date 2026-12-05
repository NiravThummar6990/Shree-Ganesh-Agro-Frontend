export const formatPrice = (value: number): string =>
    `₹${value.toLocaleString("en-IN")}`
  
  export const formatDate = (value: string): string =>
    new Date(value).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    })
  
  export const formatDateTime = (value: string): string =>
    new Date(value).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    })
    