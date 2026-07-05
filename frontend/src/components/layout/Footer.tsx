import React from 'react';

const Footer: React.FC = () => (
  <footer className="border-t border-gray-200 bg-white mt-auto">
    <div className="px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-1">
      <p className="text-xs text-gray-400">
        © 2026 โรงพยาบาลสิรินธร — ระบบวาระการประชุม
      </p>
      <p className="text-xs text-gray-400">
        Dev By{' '}
        <a
          href="mailto:varawut-sirin@moph.go.th"
          className="text-primary-500 hover:text-primary-700 hover:underline transition-colors"
        >
          varawut-sirin@moph.go.th
        </a>
      </p>
    </div>
  </footer>
);

export default Footer;
