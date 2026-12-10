import {BrowserRouter, Routes, Route, Link} from "react-router-dom";
import {AuthProvider, useAuth} from "./context/AuthContext";
import {ToastProvider} from "./context/ToastContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import ResourceList from "./pages/ResourceList";
import ResourceEditor from "./pages/ResourceEditor";
import MediaLibrary from "./pages/MediaLibrary";
import Leads from "./pages/Leads";
import JobApplications from "./pages/JobApplications";
import AdminAccounts from "./pages/AdminAccounts";
import Profile from "./pages/Profile";
import MfaPanel from "./components/MfaPanel";

const NotFound = () => (
  <div className="page state state--empty">
    <h1>404</h1>
    <p>That screen does not exist.</p>
    <Link className="btn btn--primary" to="/">
      Back to the dashboard
    </Link>
  </div>
);

const Forbidden = () => (
  <div className="page state state--empty">
    <h1>403</h1>
    <p>Your account does not have permission to open this section.</p>
    <Link className="btn btn--primary" to="/">
      Back to the dashboard
    </Link>
  </div>
);

const Guarded = ({permission, children}) => {
  const {can} = useAuth();
  if (permission && !can(permission)) return <Forbidden />;
  return children;
};

const Shell = () => {
  const {admin, restoring, signOut} = useAuth();

  if (restoring) {
    return (
      <div className="boot" role="status" aria-live="polite">
        <span className="spinner" aria-hidden="true" />
        <p>Restoring your session…</p>
      </div>
    );
  }

  if (!admin) return <Login />;
  if (admin.mfaRequired && !admin.mfaEnabled) {
    return (
      <main className="auth-screen">
        <div className="auth-card auth-card--wide">
          <MfaPanel />
          <button type="button" className="btn btn--block" onClick={signOut}>
            Sign out
          </button>
        </div>
      </main>
    );
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />

        <Route
          path="/admins"
          element={
            <Guarded permission="users.manage">
              <AdminAccounts />
            </Guarded>
          }
        />

        <Route path="/:resource" element={<ResourceList />} />
        <Route path="/:resource/:id" element={<ResourceEditor />} />

        <Route
          path="/media"
          element={
            <Guarded permission="media.manage">
              <MediaLibrary />
            </Guarded>
          }
        />
        <Route
          path="/leads"
          element={
            <Guarded permission="forms.read">
              <Leads />
            </Guarded>
          }
        />
        <Route
          path="/hiring"
          element={
            <Guarded permission="forms.read">
              <Leads key="hiring" hiring />
            </Guarded>
          }
        />
        <Route
          path="/job-applications"
          element={
            <Guarded permission="forms.read">
              <JobApplications />
            </Guarded>
          }
        />
        <Route path="/profile" element={<Profile />} />
        <Route path="/403" element={<Forbidden />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
};

const App = () => (
  <BrowserRouter>
    <ToastProvider>
      <AuthProvider>
        <Shell />
      </AuthProvider>
    </ToastProvider>
  </BrowserRouter>
);

export default App;
