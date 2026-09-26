
"use client"
import { usePathname } from "next/navigation";
import Footer from "./Footer";
import Navbar from "./Navbar";
import CartDrawer from "./CartDrawer";
import ReduxProvider from "@/components/ReduxProvider";
import SocialSupportActions from "@/components/social/page";

const Layoutwrapper = ({children}) => {
  const pathname = usePathname();

  const shouldHideHeader =
    pathname === "/login" ||
    pathname === "/register" || 
    pathname.startsWith("/admin");
   

  return <ReduxProvider>
  {!shouldHideHeader && <Navbar />}
  {!shouldHideHeader && <CartDrawer />}
  {!shouldHideHeader && <SocialSupportActions />}

  {children}

  
  {!shouldHideHeader && <Footer/>}

  
  </ReduxProvider>;
};

export default Layoutwrapper;
