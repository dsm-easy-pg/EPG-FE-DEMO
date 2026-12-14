import { Navigate, Route, Routes } from "react-router-dom"
import { Toaster } from "@/components/ui/sonner"
import { AppShell } from "@/layouts/app-shell"
import ApiKeys from "@/features/api-keys/api-keys-page"
import Dashboard from "@/features/dashboard/dashboard-page"
import Docs from "@/features/docs/docs-page"
import Landing from "@/features/landing/landing-page"
import Transactions from "@/features/transactions/transactions-page"

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/docs" element={<Docs />} />
        <Route path="/app" element={<AppShell />}>
          <Route index element={<Dashboard />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="keys" element={<ApiKeys />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster position="bottom-center" />
    </>
  )
}
