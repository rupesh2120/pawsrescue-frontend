import { createBrowserRouter } from "react-router-dom";
import App from "./App";
import { HomePage } from "./containers/Home/HomePage";
import { AnimalsFeed } from "./containers/AnimalsFeed";
import { LoginPage } from "./pages/LoginPage";
import { ProfilePage } from "./pages/ProfilePage";
import { ServicePage } from "./pages/ServicePage";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { PostAdoptionPage } from "./pages/PostAdoptionPage";
import { RequestsPage } from "./pages/RequestsPage";
import { SignupPage } from "./pages/SignupPage";

export const router = createBrowserRouter([
  {
    element: <App />,
    children: [
      {
        path: "/",
        element: <HomePage />,
      },
      {
        path: "/animals",
        element: <AnimalsFeed />,
      },
      {
        path: "/login",
        element: <LoginPage />,
      },
      {
        path: "/signup",
        element: <SignupPage />,
      },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/requests", element: <RequestsPage /> },
          {
            path: "/profile",
            element: <ProfilePage />,
          },
          {
            path: "/vet-care",
            element: <ServicePage title="Vet Care" description="Access veterinary support and care resources for your pet." />,
          },
          {
            path: "/post-adoption",
            element: <PostAdoptionPage />,
          },
        ],
      },
    ],
  },
]);
