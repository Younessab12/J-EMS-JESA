import React from "react";
import { useState, useEffect } from "react";
import Header from "@/components/header";
import { href, Outlet, useLocation } from "react-router-dom";
import { MultiLevelNavbar } from "@/components/multi-level-navbar";
import { Breadcrumbs } from "@/components/breadcrumbs";
import Footer from "@/components/footer";
import { ChatWidget } from "@/components/chat-widget"


const Layout = () => {
    const location = useLocation();
    const [currentPath, setCurrentPath] = useState(location.pathname);
    interface NavItem {
      title: string;
      href?: string;
      children?: NavItem[];
    }
    
    const [navigationData, setNavigationData] = useState<NavItem[]>([]);
    const inirailNavigationData = [
      {
        title: "Home",
        href: "/",
      },
      {
        title: "Projects",
        href: "/projects",
      },
      {
        title: "Design Parameters",
        href: "/design-parameters",
      },
      {
        title: "Design Jobs",
        href: "/design/jobs",
      }
    ];
    
    useEffect(() => {
      const NavData = (location.state?.navigationData as NavItem[]) || inirailNavigationData;
      setNavigationData(NavData);
      setCurrentPath(location.pathname[0] === '/' ? location.pathname : `/${location.pathname}`);
      console.log(location.pathname);
    }, [location]); // Update state when path changes

  return (
    <>
      <MultiLevelNavbar
        navItems={navigationData}
        logo={<img src="/assets/logo.png" alt="Logo" className="w-[200px] h-[60px]"/>}
        currentPath={currentPath}
      />
        <Breadcrumbs navItems={navigationData} currentPath={currentPath} />

      <Outlet />
      <ChatWidget />
      <Footer />

    </>
  );
};

export default Layout;
