import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';

const CustomerLayout = () => {
  return (
    <div className="bg-surface text-on-surface font-body-md text-body-md antialiased flex flex-col min-h-screen overflow-x-clip">
      <Header />
      
      {/* Main Content Area */}
      <main className="flex flex-col relative w-full pb-safe bg-surface flex-grow overflow-x-clip">
        <Outlet />
      </main>
      
      <Footer />
    </div>
  );
};

export default CustomerLayout;