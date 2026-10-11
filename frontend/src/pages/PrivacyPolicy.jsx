import React from 'react';
import { Link } from 'react-router-dom';

const PrivacyPolicy = () => {
  return (
    <div className="content-width py-12">
      <div className="max-w-3xl mx-auto bg-white p-8 sm:p-12 rounded-xl border border-gray-200 shadow-sm">
        <p className="eyebrow mb-2">Legal Information</p>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6 tracking-tight">Privacy Policy</h1>
        <p className="text-sm text-gray-500 mb-8">Effective Date: October 11, 2026</p>

        <div className="space-y-6 text-gray-700 leading-relaxed text-sm sm:text-base">
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">1. Overview</h2>
            <p>
              FoodieHub respects your privacy and is committed to protecting your personal data.
              This Privacy Policy explains how we collect, use, and protect your information when you browse
              our directory, place orders, or register your restaurant.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">2. Information We Collect</h2>
            <ul className="list-disc pl-5 space-y-1.5 mt-2">
              <li><strong>Account Details:</strong> Name, email address, phone number, and account credentials.</li>
              <li><strong>Order Information:</strong> Delivery address, items ordered, order notes, and transaction totals.</li>
              <li><strong>Restaurant Partners:</strong> Business name, address, menu listings, pricing, and operating hours.</li>
              <li><strong>Technical Data:</strong> IP address, browser type, device information, and site session records necessary for authentication and security.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">3. How We Use Your Information</h2>
            <p>
              We process your data strictly to provide food ordering and delivery coordination:
            </p>
            <ul className="list-disc pl-5 space-y-1.5 mt-2">
              <li>Processing customer orders and relaying order details to participating kitchens.</li>
              <li>Coordinating delivery updates and order status notifications.</li>
              <li>Maintaining customer accounts and restaurant administrative consoles.</li>
              <li>Preventing fraudulent transactions and ensuring platform security.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">4. Data Sharing and Third Parties</h2>
            <p>
              We only share your delivery name, contact number, and address with the restaurant preparing your order
              and the assigned courier. We never sell your personal information or share it with data brokers.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">5. Data Retention and Security</h2>
            <p>
              We retain account and transaction records only as long as needed to service your account and fulfill legal or accounting obligations.
              We implement industry-standard encryption and security controls to protect your data from unauthorized access.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">6. Your Rights</h2>
            <p>
              You have the right to request access to your stored personal information, request corrections, or ask for account deletion.
              To make a request, contact our team through your account dashboard or support channels.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">7. Updates to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time to reflect operational or legal updates.
              Any material changes will be announced with an updated effective date on this page.
            </p>
          </section>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-100 flex items-center justify-between">
          <Link to="/" className="text-sm font-semibold text-emerald-800 hover:text-emerald-950">
            Back to FoodieHub
          </Link>
          <Link to="/terms" className="text-sm font-semibold text-gray-600 hover:text-gray-900">
            Terms and Conditions
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
