import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Filter } from "bad-words";
import DOMPurify from "dompurify";
import TopicSelector from "../components/TopicSelector";
import SocialAuthButtons from "../components/SocialAuthButtons";
import BASE_URL from "../components/Config";
import Container from "../components/ui/Container";
import { UserContext } from "../components/UserContext";

function Register() {
  const filter = new Filter();
  const { setUser } = useContext(UserContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [topics, setTopics] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [hasMinLength, setHasMinLength] = useState(false);
  const [hasLetter, setHasLetter] = useState(false);
  const [hasNumber, setHasNumber] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const sanitizedUserName = DOMPurify.sanitize(userName.trim());

    if (!email.trim() || !sanitizedUserName || !password) {
      setError("Email, username, and password are required.");
      return;
    }

    if (filter.isProfane(sanitizedUserName)) {
      setError("Username contains inappropriate language. Choose another one.");
      return;
    }

    const passwordPattern =
      /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d!@#$%^&*(),.?":{}|<>]{8,}$/;

    if (!passwordPattern.test(password)) {
      setError(
        "Password must be at least 8 characters and include a letter and a number."
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${BASE_URL}/users/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          userName: sanitizedUserName,
          password,
          topics,
        }),
      });
      const data = await response.json();

      if (!response.ok) {
        const msg =
          data?.message ||
          data?.errors?.[0]?.message ||
          "Could not create account.";
        setError(msg);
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

  const handlePasswordChange = (e) => {
    const next = e.target.value;
    setPassword(next);
    setHasMinLength(next.length >= 8);
    setHasLetter(/[A-Za-z]/.test(next));
    setHasNumber(/\d/.test(next));
  };

  const ruleClass = (ok) =>
    ok ? "text-accent-soft" : "text-muted dark:text-muted-dark";

  return (
    <Container className="flex min-h-[70vh] items-center justify-center py-16">
      <div className="w-full max-w-md animate-fade-up">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink dark:text-ink-dark">
          Create account
        </h1>
        <p className="mt-2 text-sm text-muted dark:text-muted-dark">
          Join GET and start leaving insights.
        </p>

        <div className="mt-8">
          <SocialAuthButtons mode="signup" />
        </div>

        <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label
              htmlFor="newemail"
              className="mb-1.5 block text-sm font-medium"
            >
              Email
            </label>
            <input
              type="email"
              id="newemail"
              name="email"
              value={email}
              required
              className="input-field"
              placeholder="you@example.com"
              autoComplete="email"
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="newusername"
              className="mb-1.5 block text-sm font-medium"
            >
              Username
            </label>
            <input
              type="text"
              id="newusername"
              name="username"
              value={userName}
              required
              className="input-field"
              placeholder="Username"
              autoComplete="username"
              onChange={(e) => setUserName(e.target.value)}
            />
          </div>
          <div>
            <label
              htmlFor="newpassword"
              className="mb-1.5 block text-sm font-medium"
            >
              Password
            </label>
            <input
              type="password"
              id="newpassword"
              name="password"
              value={password}
              required
              className="input-field"
              placeholder="Password"
              autoComplete="new-password"
              onChange={handlePasswordChange}
            />
            <ul className="mt-3 space-y-1 text-xs">
              <li className={ruleClass(hasMinLength)}>At least 8 characters</li>
              <li className={ruleClass(hasLetter)}>Contains a letter</li>
              <li className={ruleClass(hasNumber)}>Contains a number</li>
            </ul>
          </div>

          <div className="pt-1">
            <p className="mb-2 text-sm font-medium">
              Interests{" "}
              <span className="font-normal text-muted dark:text-muted-dark">
                (optional)
              </span>
            </p>
            <TopicSelector setTopics={setTopics} />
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
            {submitting ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-sm text-muted dark:text-muted-dark">
          Already have an account?{" "}
          <button
            type="button"
            className="font-medium text-accent hover:underline"
            onClick={() => navigate("/login")}
          >
            Log in
          </button>
        </p>
      </div>
    </Container>
  );
}

export default Register;
