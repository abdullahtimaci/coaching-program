import { RoleProvider } from "@/components/role";
import { SectionMain } from "@/components/SectionMain";
import { Sidebar } from "@/components/Sidebar";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleProvider>
      <div className="app">
        <Sidebar />
        <SectionMain section="portal" className="main">{children}</SectionMain>
      </div>
    </RoleProvider>
  );
}
