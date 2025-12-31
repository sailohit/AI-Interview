import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface RoleGuardProps {
    allowedRoles: ("Admin" | "HR" | "Technical")[];
    children?: React.ReactNode;
}

export default function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
    const { user } = useAuth();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (!allowedRoles.includes(user.role)) {
        // Redirect to dashboard root if role not allowed
        return <Navigate to="/dashboard" replace />;
    }

    // Render children if provided, otherwise render Outlet for nested routes
    return children ? <>{children}</> : <Outlet />;
}
