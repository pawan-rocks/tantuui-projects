import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
// The @tantuui/tokens Vite plugin adds the --tui-* variables, utilities, runtime and the
// @tantuui/react component styles. The calendar reads the same tokens:
import "@tantuui/calendar/calendar.css";
import "./styles.css";
import { Layout } from "./Layout";
import { CalendarFreePage, CalendarProPage } from "./pages/calendar/CalendarPages";
import { CalendarCardsPage } from "./pages/calendar/CalendarCardsPage";
import { CalendarFrameworksPage } from "./pages/calendar/CalendarFrameworksPage";
import { CalendarSchedulerFreePage, CalendarSchedulerProPage } from "./pages/calendar/CalendarSchedulerPages";
import { CalendarFullCalendarPage } from "./pages/calendar/CalendarFullCalendarPage";
import { CalendarFreePlaygroundPage, CalendarProPlaygroundPage } from "./pages/calendar/CalendarPlaygroundPage";
import { CalendarThemesPage } from "./pages/calendar/CalendarThemesPage";
import { ContactPage } from "./pages/ContactPage";
import { DashboardPage } from "./pages/DashboardPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProjectPage } from "./pages/ProjectPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { ComponentPage } from "./pages/react/ComponentPage";
import { PlaygroundPage } from "./pages/react/PlaygroundPage";
import { TokenGroupPage } from "./pages/tokens/TokenGroupPage";
import { TokenSetupPage, TokenUtilitiesPage } from "./pages/tokens/TokenGuidePages";

// Clean URLs (/projects/calendar). The host must serve index.html for unknown paths (CloudFront custom error responses).
// Old links like /#/projects/calendar are rewritten to the clean path.
if (location.hash.startsWith("#/")) history.replaceState(null, "", location.hash.slice(1));
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "projects", element: <ProjectsPage /> },
      { path: "projects/:id", element: <ProjectPage /> },
      { path: "projects/react/playground", element: <PlaygroundPage /> },
      { path: "projects/react/components/:name", element: <ComponentPage /> },
      { path: "projects/tokens/setup", element: <TokenSetupPage /> },
      { path: "projects/tokens/utilities", element: <TokenUtilitiesPage /> },
      { path: "projects/tokens/:group", element: <TokenGroupPage /> },
      { path: "projects/calendar/frameworks", element: <CalendarFrameworksPage /> },
      { path: "projects/calendar/free", element: <CalendarFreePage /> },
      { path: "projects/calendar/free-scheduler", element: <CalendarSchedulerFreePage /> },
      { path: "projects/calendar/pro-scheduler", element: <CalendarSchedulerProPage /> },
      { path: "projects/calendar/cards", element: <CalendarCardsPage /> },
      { path: "projects/calendar/themes", element: <CalendarThemesPage /> },
      { path: "projects/calendar/fullcalendar", element: <CalendarFullCalendarPage /> },
      { path: "projects/calendar/pro", element: <CalendarProPage /> },
      { path: "projects/calendar/free-playground", element: <CalendarFreePlaygroundPage /> },
      { path: "projects/calendar/pro-playground", element: <CalendarProPlaygroundPage /> },
      { path: "projects/calendar/playground", element: <Navigate to="/projects/calendar/free-playground" replace /> },
      { path: "contact", element: <ContactPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
);
