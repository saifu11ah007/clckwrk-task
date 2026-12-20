import { Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './features/auth/AuthContext.jsx'
import RequireAuth from './features/auth/RequireAuth.jsx'
import LoginPage from './features/auth/LoginPage.jsx'
import SessionEndedDialog from './features/auth/SessionEndedDialog.jsx'
import AppShell from './features/shell/AppShell.jsx'
import BoardPage from './features/board/BoardPage.jsx'
import AgenciesPage from './features/list/AgenciesPage.jsx'
import OverduePage from './features/overdue/OverduePage.jsx'
import ImportPage from './features/import/ImportPage.jsx'
import { ToastProvider } from './shared/ui/ToastContext.jsx'
import Confetti from './shared/ui/Confetti.jsx'

export default function App() {
  return (
    <div className="ot-app">
      <AuthProvider>
        <ToastProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              element={
                <RequireAuth>
                  <AppShell />
                </RequireAuth>
              }
            >
              <Route index element={<BoardPage />} />
              <Route path="agencies" element={<AgenciesPage />} />
              <Route path="overdue" element={<OverduePage />} />
              <Route path="import" element={<ImportPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          <SessionEndedDialog />
          <Confetti />
        </ToastProvider>
      </AuthProvider>
    </div>
  )
}
