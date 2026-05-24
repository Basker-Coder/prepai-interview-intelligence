import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login         from './pages/Login';
import Register      from './pages/Register';
import Dashboard     from './pages/Dashboard';
import NewInterview  from './pages/NewInterview';
import MockInterview from './pages/MockInterview';
import History       from './pages/History';
import Analytics     from './pages/Analytics';
import Resume        from './pages/Resume';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected */}
          <Route element={<ProtectedRoute />}>
            <Route path="/"              element={<Dashboard />} />
            <Route path="/new-interview" element={<NewInterview />} />
            <Route path="/interview/:id" element={<MockInterview />} />
            <Route path="/history"       element={<History />} />
            <Route path="/analytics"     element={<Analytics />} />
            <Route path="/resume"        element={<Resume />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
