import { createBrowserRouter } from "react-router-dom"

import { AuthenticatedLayout } from "@/components/layouts/AuthenticatedLayout"
import { HomePage } from "@/pages/HomePage"
import { LoginPage } from "@/pages/LoginPage"
import { MagicLinkCallbackPage } from "@/pages/MagicLinkCallbackPage"
import { NotFoundPage } from "@/pages/NotFoundPage"
import { PlaceholderPage } from "@/pages/PlaceholderPage"
import { ProfilePage } from "@/pages/ProfilePage"
import { ProtectedRoute } from "@/routes/ProtectedRoute"
import { PublicRoute } from "@/routes/PublicRoute"
import type { RouteHandle } from "@/components/shared/AppBreadcrumb"

const handle = <T extends RouteHandle>(h: T): T => h

export const router = createBrowserRouter([
  {
    element: <PublicRoute />,
    children: [{ path: "/", element: <LoginPage /> }],
  },
  {
    path: "/auth/magic-link/callback",
    element: <MagicLinkCallbackPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AuthenticatedLayout />,
        children: [
          {
            path: "/home",
            element: <HomePage />,
            handle: handle({ breadcrumb: "Início" }),
          },
          {
            path: "/profile",
            element: <ProfilePage />,
            handle: handle({ breadcrumb: "Perfil" }),
          },
          {
            path: "/docs",
            element: <PlaceholderPage title="Documentação" />,
            handle: handle({ breadcrumb: "Documentação" }),
          },
          {
            path: "/settings",
            handle: handle({ breadcrumb: "Configurações" }),
            children: [
              {
                path: "general",
                element: <PlaceholderPage title="Configurações gerais" />,
                handle: handle({ breadcrumb: "Geral" }),
              },
              {
                path: "billing",
                element: <PlaceholderPage title="Faturamento" />,
                handle: handle({ breadcrumb: "Faturamento" }),
              },
            ],
          },
          {
            path: "/projects/example",
            element: <PlaceholderPage title="Projeto exemplo" />,
            handle: handle({
              breadcrumb: [
                { label: "Projetos", to: "/projects/example" },
                { label: "Projeto exemplo" },
              ],
            }),
          },
          {
            path: "/projects/another",
            element: <PlaceholderPage title="Outro projeto" />,
            handle: handle({
              breadcrumb: [
                { label: "Projetos", to: "/projects/another" },
                { label: "Outro projeto" },
              ],
            }),
          },
        ],
      },
    ],
  },
  { path: "*", element: <NotFoundPage /> },
])
