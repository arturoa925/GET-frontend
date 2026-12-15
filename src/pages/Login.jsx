import { useNavigate, useSearchParams } from "react-router-dom";
import { useContext, useState } from "react";
import { UserContext } from "../components/UserContext";
import SocialAuthButtons from "../components/SocialAuthButtons";
import BASE_URL from "../components/Config";
import Container from "../components/ui/Container";

function Login() {
  const { setUser } = useContext(UserContext);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(
    searchParams.get("oauth_error")
      ? "Social sign-in was cancelled or failed. Try again."
      : ""
  );
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch(`${BASE_URL}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userName, password }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Invalid username or password");
        return;
      }

      localStorage.setItem("user", JSON.stringify(data));
      localStorage.setItem("token", data.token);
      setUser(data.user);
      navigate("/");
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md animate-fade-up">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink dark:text-ink-dark">
          Log in
        </h1>
        <p className="mt-2 text-sm text-muted dark:text-muted-dark">
          Welcome back. Pick up where you left off.
        </p>

        <div className="mt-8">
          <SocialAuthButtons mode="login" />
        </div>

        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="username"
              className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
            >
              Username
            </label>
            <input
              type="text"
              id="username"
              name="username"
              required
              className="input-field"
              placeholder="Username"
              autoComplete="username"
              onChange={(e) => setUserName(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-medium text-ink dark:text-ink-dark"
            >
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              required
              className="input-field"
              placeholder="Password"
              autoComplete="current-password"
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error ? (
            <p className="text-sm text-red-600 dark:text-red-400" role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={submitting}
          >
            {submitting ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="mt-6 text-sm text-muted dark:text-muted-dark">
          Not a member?{" "}
          <button
            type="button"
            className="font-medium text-accent hover:underline"
            onClick={() => navigate("/register")}
          >
            Sign up
          </button>
        </p>
      </div>
    </Container>
  );
}

export default Login;
