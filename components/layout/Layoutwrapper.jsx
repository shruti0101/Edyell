
"use client"
import { usePathname } from "next/navigation";
import Footer from "./Footer";
import Navbar from "./Navbar";
import CartDrawer from "./CartDrawer";
import ReduxProvider from "@/components/ReduxProvider";
// import Whatsapp from "@/Component/Whatsapp";
// import Stickyfooter from "@/Component/Stickyfooter";

const Layoutwrapper = ({children}) => {
  const pathname = usePathname();

  const shouldHideHeader =
    pathname === "/login" ||
    pathname === "/register" || 
    pathname.startsWith("/admin");
   

  return <ReduxProvider>
  {!shouldHideHeader && <Navbar />}
  {!shouldHideHeader && <CartDrawer />}
     
{/* {!shouldHideHeader &&  <Whatsapp/>}
{!shouldHideHeader &&  <Stickyfooter/>} */}


  {children}

  
  {!shouldHideHeader && <Footer/>}

  
  </ReduxProvider>;
};

export default Layoutwrapper;
