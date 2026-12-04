import { RoleProvider } from "@/components/role";
import { Sidebar } from "@/components/Sidebar";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleProvider>
      <div className="app">
        <Sidebar />
        <main className="main">{children}</main>
      </div>
    </RoleProvider>
  );
}
