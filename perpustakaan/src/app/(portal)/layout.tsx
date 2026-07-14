import PortalNavbar from "@/components/portal/Navbar";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PortalNavbar />
      {children}
    </>
  );
}
