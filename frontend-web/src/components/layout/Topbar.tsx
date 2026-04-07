"use client";

import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "next/navigation";

export default function Topbar() {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <header className="topbar">
      <div>
        <h2>Secure Operations Workspace</h2>
        <p>
          {user?.profile.firstName} {user?.profile.lastName}
        </p>
      </div>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={async () => {
          await logout();
          router.push("/login");
        }}
      >
        Logout
      </button>
    </header>
  );
}