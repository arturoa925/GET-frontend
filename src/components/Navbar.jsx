import { useState, useEffect, useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { UserContext } from "../components/UserContext";
import UserAvatar from "./ui/UserAvatar";
import { getSessionUser } from "../lib/session";

function Navbar() {
  const [sessionUser, setSessionUser] = useState(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [userId, setUserId] = useState(null);

  const { user } = useContext(UserContext);
  const navigate = useNavigate();

  useEffect(() => {
    const next = getSessionUser();
    if (next?.id) {
      setSessionUser(next);
      setUserId(next.id);
      setLoggedIn(true);
    } else {
      setSessionUser(null);
      setUserId(null);
      setLoggedIn(false);
    }
  }, [user]);

  const handleLogout = () => {
    localStorage.clear();
    setLoggedIn(false);
    navigate("/");
    window.location.reload();
  };

  const linkClass = ({ isActive }) =>
    [
      "text-sm font-medium transition-colors duration-200",
      isActive
        ? "text-ink dark:text-ink-dark"
        : "text-muted hover:text-ink dark:text-muted-dark dark:hover:text-ink-dark",
    ].join(" ");

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/90 backdrop-blur dark:border-line-dark dark:bg-canvas-dark/90">
      <nav className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-3 py-3 sm:px-4 lg:px-5">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => navigate("/")}
            className="group flex items-center gap-2 font-display text-2xl font-semibold tracking-tight text-ink animate-fade-up dark:text-ink-dark"
            aria-label="GET home"
          >
            <span
              className="h-5 w-1 rounded-full bg-accent transition-transform group-hover:scale-y-110"
              aria-hidden="true"
            />
            GET
          </button>
          <div className="hidden items-center gap-4 sm:flex animate-fade-up animate-delay-1">
            <NavLink to="/" end className={linkClass}>
              Feed
            </NavLink>
            <NavLink to="/compose" className={linkClass}>
              Share
            </NavLink>
          </div>
        </div>

        <div className="flex items-center gap-3 animate-fade-up animate-delay-2">
          <div className="flex items-center gap-3 sm:hidden">
            <NavLink to="/" end className={linkClass}>
              Feed
            </NavLink>
            <NavLink to="/compose" className={linkClass}>
              Share
            </NavLink>
          </div>

          {loggedIn ? (
            <>
              <NavLink
                to={`/profile/${userId}`}
                className="hidden text-sm font-medium text-muted transition-colors hover:text-ink sm:inline dark:text-muted-dark dark:hover:text-ink-dark"
              >
                Profile
              </NavLink>
              <NavLink
                to={`/profile/${userId}?settings=1`}
                className="hidden text-sm font-medium text-muted transition-colors hover:text-ink sm:inline dark:text-muted-dark dark:hover:text-ink-dark"
              >
                Settings
              </NavLink>
              <button
                type="button"
                onClick={() => navigate(`/profile/${userId}`)}
                className="flex items-center gap-2 rounded-full border border-line px-2 py-1 text-sm text-ink transition-colors hover:border-ink/30 dark:border-line-dark dark:text-ink-dark dark:hover:border-ink-dark/40"
                aria-label="Your profile"
              >
                <UserAvatar user={sessionUser} size="sm" />
                <span className="sm:hidden">Profile</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-ghost !px-3 !py-1.5 text-xs"
              >
                Log out
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="btn-primary !px-3 !py-1.5 text-xs"
            >
              Log in
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
