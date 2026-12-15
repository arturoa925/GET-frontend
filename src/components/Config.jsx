const BASE_URL =
  import.meta.env.PROD
    ? "https://get-backend.onrender.com"
    : "http://127.0.0.1:3004";
export default BASE_URL;