import { createBrowserRouter } from "react-router-dom";
import App from "./App";
import { HomePage } from "./containers/Home/HomePage";
import { AnimalsFeed } from "./containers/AnimalsFeed";
import { LoginPage } from "./pages/LoginPage";
import { ProfilePage } from "./pages/ProfilePage";
import { VetCarePage } from "./pages/VetCarePage";
import { AboutPage } from "./pages/AboutPage";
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
      { path: "/vet-care", element: <VetCarePage /> },
      { path: "/about", element: <AboutPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/requests", element: <RequestsPage /> },
          {
            path: "/profile",
            element: <ProfilePage />,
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
