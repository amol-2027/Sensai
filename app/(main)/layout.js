import React from "react";
import Footer from "@/components/Footer";

const MainLayout = ({ children }) => {
  return (
    <>
      <div className="container mx-auto mt-24 mb-20">{children}</div>
      <Footer />
    </>
  );
};

export default MainLayout;
