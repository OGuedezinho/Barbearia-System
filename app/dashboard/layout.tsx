import AvisoAssinatura from "@/components/AvisoAssinatura";
import Sidebar from "@/components/Sidebar";

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-zinc-950">
      <Sidebar />

      {/* No celular, espaço para a barra de topo com o menu (☰). */}
      <div className="min-h-screen pt-14 lg:pl-72 lg:pt-0">
        <AvisoAssinatura />
        {children}
      </div>
    </div>
  );
}