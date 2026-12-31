import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, Navigate, RouterProvider, useLocation } from "react-router-dom";
// The @tantuui/tokens Vite plugin adds the --tui-* variables, utilities, runtime and the
// @tantuui/react component styles. The calendar reads the same tokens:
import "@tantuui/calendar-pro/calendar.css";
import "@tantuui/maps/maps.css";
import "./styles.css";
import { Layout } from "./Layout";
import { CalendarFreePage, CalendarProPage } from "./pages/calendar/CalendarPages";
import { CalendarCardsPage } from "./pages/calendar/CalendarCardsPage";
import { CalendarFrameworksPage } from "./pages/calendar/CalendarFrameworksPage";
import { CalendarSchedulerFreePage, CalendarSchedulerProPage } from "./pages/calendar/CalendarSchedulerPages";
import { CalendarFullCalendarPage } from "./pages/calendar/CalendarFullCalendarPage";
import { CalendarFreePlaygroundPage, CalendarProPlaygroundPage } from "./pages/calendar/CalendarPlaygroundPage";
import { CalendarThemesPage } from "./pages/calendar/CalendarThemesPage";
import { FileGalleryPlaygroundPage } from "./pages/file-gallery/FileGalleryPlaygroundPage";
import { FileGallerySetupPage } from "./pages/file-gallery/FileGallerySetupPage";
import { MapSetupPage } from "./pages/map/MapSetupPage";
import { MapStudioPage } from "./pages/map/MapStudioPage";
import { ContactPage } from "./pages/ContactPage";
import { AboutPage, AiDesignToCodePage, AiStudioPage, BlogPage, ServicesPage } from "./pages/home/CompanyPages";
import { DashboardPage } from "./pages/DashboardPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProjectPage } from "./pages/ProjectPage";
import { ProjectsPage } from "./pages/ProjectsPage";
import { ComponentPage } from "./pages/react/ComponentPage";
import { PlaygroundPage } from "./pages/react/PlaygroundPage";
import { TokenGroupPage } from "./pages/tokens/TokenGroupPage";
import { TokenSetupPage, TokenUtilitiesPage } from "./pages/tokens/TokenGuidePages";

// Clean URLs (/products/calendar). The host must serve index.html for unknown paths (CloudFront custom error responses).
// Old links like /#/products/calendar are rewritten to the clean path.
if (location.hash.startsWith("#/")) history.replaceState(null, "", location.hash.slice(1));
// Old /projects/... links keep working
function LegacyProjectsRedirect() {
  const { pathname, search, hash } = useLocation();
  return <Navigate to={pathname.replace(/^\/projects/, "/products") + search + hash} replace />;
}
const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "products", element: <ProjectsPage /> },
      { path: "products/:id", element: <ProjectPage /> },
      { path: "products/react/playground", element: <PlaygroundPage /> },
      { path: "products/react/components/:name", element: <ComponentPage /> },
      { path: "products/tokens/setup", element: <TokenSetupPage /> },
      { path: "products/tokens/utilities", element: <TokenUtilitiesPage /> },
      { path: "products/tokens/:group", element: <TokenGroupPage /> },
      { path: "products/file-gallery/setup", element: <FileGallerySetupPage /> },
      { path: "products/file-gallery/playground", element: <FileGalleryPlaygroundPage /> },
      { path: "products/map/setup", element: <MapSetupPage /> },
      { path: "products/map/studio", element: <MapStudioPage /> },
      { path: "products/calendar/frameworks", element: <CalendarFrameworksPage /> },
      { path: "products/calendar/free", element: <CalendarFreePage /> },
      { path: "products/calendar/free-scheduler", element: <CalendarSchedulerFreePage /> },
      { path: "products/calendar/pro-scheduler", element: <CalendarSchedulerProPage /> },
      { path: "products/calendar/cards", element: <CalendarCardsPage /> },
      { path: "products/calendar/themes", element: <CalendarThemesPage /> },
      { path: "products/calendar/fullcalendar", element: <CalendarFullCalendarPage /> },
      { path: "products/calendar/pro", element: <CalendarProPage /> },
      { path: "products/calendar/free-playground", element: <CalendarFreePlaygroundPage /> },
      { path: "products/calendar/pro-playground", element: <CalendarProPlaygroundPage /> },
      { path: "products/calendar/playground", element: <Navigate to="/products/calendar/free-playground" replace /> },
      { path: "projects/*", element: <LegacyProjectsRedirect /> },
      { path: "projects", element: <LegacyProjectsRedirect /> },
      { path: "about", element: <AboutPage /> },
      { path: "ai-design-to-code", element: <AiDesignToCodePage /> },
      { path: "ai-studio", element: <AiStudioPage /> },
      { path: "services", element: <ServicesPage /> },
      { path: "blog", element: <BlogPage /> },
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
