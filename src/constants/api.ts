const apiUrl = import.meta.env.VITE_API_URL;
if (!apiUrl) {
  throw new Error("VITE_API_URL is missing. Check the frontend environment configuration.");
}
export const API_URL = apiUrl;
