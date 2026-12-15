import ReactDom from "react-dom/client";
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
  useParams,
} from "react-router-dom";

import App from "./App.jsx";
import "./index.css";

import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import OAuthComplete from "./pages/OAuthComplete.jsx";
import MyPostsSingle from "./pages/MyPostsSingle.jsx";
import PublicDash from "./pages/PublicDash.jsx";
import ViewProfile from "./pages/ViewProfiles.jsx";
import Unsubscribe from "./pages/Unsubscribe.jsx";

function RedirectPostsUserToProfile() {
  const { id } = useParams();
  return <Navigate to={`/profile/${id}`} replace />;
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      {
        index: true,
        element: <PublicDash />,
      },
      {
        path: "/compose",
        element: <Home />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/register",
        element: <Register />,
      },
      {
        path: "/oauth-complete",
        element: <OAuthComplete />,
      },
      {
        path: "/post/:id",
        element: <MyPostsSingle />,
      },
      {
        path: "/posts/user/:id",
        element: <RedirectPostsUserToProfile />,
      },
      {
        path: "/public",
        element: <Navigate to="/" replace />,
      },
      {
        path: "/profile/:id",
        element: <ViewProfile />,
      },
      {
        path: "/unsubscribe",
        element: <Unsubscribe />,
      },
    ],
  },
]);

const root = ReactDom.createRoot(document.getElementById("root"));
root.render(<RouterProvider router={router} />);
