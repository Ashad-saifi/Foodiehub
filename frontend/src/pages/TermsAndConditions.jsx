import React from 'react';
import { Link } from 'react-router-dom';

const TermsAndConditions = () => {
  return (
    <div className="content-width py-12">
      <div className="max-w-3xl mx-auto bg-white p-8 sm:p-12 rounded-xl border border-gray-200 shadow-sm">
        <p className="eyebrow mb-2">Legal Information</p>
        <h1 className="text-3xl font-extrabold text-gray-900 mb-6 tracking-tight">Terms and Conditions</h1>
        <p className="text-sm text-gray-500 mb-8">Effective Date: October 11, 2026</p>

        <div className="space-y-6 text-gray-700 leading-relaxed text-sm sm:text-base">
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">1. Agreement to Terms</h2>
            <p>
              By accessing or using FoodieHub, you agree to be bound by these Terms and Conditions.
              If you do not agree to these terms, you should not access or use our platform.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">2. Use of Service</h2>
            <p>
              FoodieHub provides a digital ordering platform connecting local restaurants and kitchens with customers.
              Users agree to provide accurate, current, and complete registration information and maintain the security of their login credentials.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">3. Orders and Pricing</h2>
            <ul className="list-disc pl-5 space-y-1.5 mt-2">
              <li>All menu items, descriptions, and prices are determined by partner restaurants.</li>
              <li>Once an order is confirmed by the kitchen, cancellations and refunds are subject to restaurant approval and order status.</li>
              <li>Applicable taxes, delivery fees, and platform charges are calculated and displayed at checkout before order placement.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">4. Restaurant Partner Responsibilities</h2>
            <p>
              Participating restaurants represent and warrant that their food preparation, storage, and handling comply with all local health and safety regulations.
              Restaurants are responsible for the accuracy of menu descriptions, allergy warnings, and pricing.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">5. Delivery and Fulfilment</h2>
            <p>
              Delivery estimates are provided based on kitchen preparation time and traffic conditions.
              FoodieHub strives to ensure timely delivery but cannot guarantee exact arrival times due to unforeseen weather or transit constraints.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">6. Intellectual Property</h2>
            <p>
              All trademarks, site code, design assets, and logos on FoodieHub are the property of FoodieHub or licensed for its use.
              Unauthorized reproduction or extraction of platform content is prohibited.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">7. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by applicable law, FoodieHub shall not be liable for indirect, incidental, or consequential damages
              arising out of the use of our services or items prepared by independent restaurant partners.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-2">8. Contact Information</h2>
            <p>
              Questions regarding these Terms and Conditions should be directed to the FoodieHub support team.
            </p>
          </section>
        </div>

        <div className="mt-10 pt-6 border-t border-gray-100 flex items-center justify-between">
          <Link to="/" className="text-sm font-semibold text-emerald-800 hover:text-emerald-950">
            Back to FoodieHub
          </Link>
          <Link to="/privacy" className="text-sm font-semibold text-gray-600 hover:text-gray-900">
            Privacy Policy
          </Link>
        </div>
      </div>
    </div>
  );
};

export default TermsAndConditions;
