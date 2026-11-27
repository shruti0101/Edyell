
"use client"
import { usePathname } from "next/navigation";
import Footer from "./Footer";
import Navbar from "./Navbar";
import CartDrawer from "./CartDrawer";
import ReduxProvider from "@/components/ReduxProvider";
import SocialSupportActions from "@/components/social/page";
import StockEnquiryModal from "@/components/StockEnquiryModal";
import { Toaster } from "react-hot-toast";

const Layoutwrapper = ({children}) => {
  const pathname = usePathname();

  const shouldHideHeader =
    pathname === "/login" ||
    pathname === "/forgot-password" ||
    pathname === "/register" || 

    
    pathname.startsWith("/admin");
   

  return <ReduxProvider>





  <Toaster
    position="top-right"
    toastOptions={{
      duration: 2500,
      style: {
        background: "#111",
        color: "#fff",
        borderRadius: "2px",
        fontSize: "14px",
      },
     success: {
  iconTheme: {
    primary: "#16A34A",
    secondary: "#fff",
  },
},
    }}
  />

  
  {!shouldHideHeader && <Navbar />}
  {!shouldHideHeader && <CartDrawer />}
  <StockEnquiryModal />
  {!shouldHideHeader && <SocialSupportActions />}

  {children}

  
  {!shouldHideHeader && <Footer/>}

  
  </ReduxProvider>;
};

export default Layoutwrapper;
