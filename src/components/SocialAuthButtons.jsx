import BASE_URL from "./Config";

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 10.2v3.6h5.1c-.2 1.2-.9 2.3-1.9 3l3.1 2.4c1.8-1.7 2.9-4.1 2.9-7 0-.7-.1-1.3-.2-1.9H12z"
      />
      <path
        fill="#34A853"
        d="M5.3 14.3l-.8.6-2.7 2.1C3.5 20.1 7.4 22.5 12 22.5c2.7 0 5-.9 6.7-2.4l-3.1-2.4c-.9.6-2 1-3.6 1-2.8 0-5.1-1.9-5.9-4.4z"
      />
      <path
        fill="#4A90E2"
        d="M3.8 7.1C3.3 8.2 3 9.4 3 10.7c0 1.3.3 2.5.8 3.6l3.5-2.7c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9L3.8 7.1z"
      />
      <path
        fill="#FBBC05"
        d="M12 5.3c1.5 0 2.8.5 3.8 1.5l2.8-2.8C16.9 2.4 14.7 1.5 12 1.5 7.4 1.5 3.5 3.9 1.8 7.1l3.5 2.7C6.9 7.2 9.2 5.3 12 5.3z"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M12 2C6.48 2 2 6.58 2 12.26c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.48 0-.24-.01-.87-.01-1.7-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.73 0 0 .84-.27 2.75 1.05A9.3 9.3 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.9-1.32 2.74-1.05 2.74-1.05.55 1.42.21 2.47.1 2.73.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.8-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .26.18.59.69.48A10.33 10.33 0 0 0 22 12.26C22 6.58 17.52 2 12 2z" />
    </svg>
  );
}

function SocialAuthButtons({ mode = "signup" }) {
  const label =
    mode === "login" ? "Continue with" : "Sign up with";

  return (
    <div className="space-y-3">
      <a
        href={`${BASE_URL}/auth/google`}
        className="btn-ghost flex w-full items-center justify-center gap-2.5 !py-2.5"
      >
        <GoogleIcon />
        {label} Google
      </a>
      <a
        href={`${BASE_URL}/auth/github`}
        className="btn-ghost flex w-full items-center justify-center gap-2.5 !py-2.5"
      >
        <GitHubIcon />
        {label} GitHub
      </a>

      <div className="relative py-1">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-line dark:border-line-dark" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-canvas px-3 text-muted dark:bg-canvas-dark dark:text-muted-dark">
            or use email
          </span>
        </div>
      </div>
    </div>
  );
}

export default SocialAuthButtons;
