import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { MainLayout } from '../components/layout/MainLayout';
import { ProtectedRoute } from '../components/ProtectedRoute';

import { Login } from '../pages/auth/Login';
import { Register } from '../pages/auth/Register';
import { Home } from '../pages/user/Home';
import { FieldDetail } from '../pages/user/FieldDetail';
import { Booking } from '../pages/user/Booking';
import { Payment } from '../pages/user/Payment';
import { BookingHistory } from '../pages/user/BookingHistory';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { ManageFields } from '../pages/admin/ManageFields';
import { ViewBookings } from '../pages/admin/ViewBookings';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      <Route path="/" element={<MainLayout><Home /></MainLayout>} />
      <Route path="/fields/:id" element={<MainLayout><FieldDetail /></MainLayout>} />
      
      {/* User Protected Routes */}
      <Route element={<MainLayout><ProtectedRoute /></MainLayout>}>
        <Route path="/book/:fieldId" element={<Booking />} />
        <Route path="/payment/:bookingId" element={<Payment />} />
        <Route path="/history" element={<BookingHistory />} />
      </Route>
      
      {/* Admin Protected Routes */}
      <Route element={<MainLayout><ProtectedRoute requireAdmin /></MainLayout>}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/fields" element={<ManageFields />} />
        <Route path="/admin/bookings" element={<ViewBookings />} />
      </Route>
      
      {/* Catch all fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
