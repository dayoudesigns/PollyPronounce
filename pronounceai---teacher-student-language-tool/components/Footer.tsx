
import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-20 py-10 border-t border-slate-200">
      <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4 text-slate-400 text-sm">
        <p>&copy; 2026 PronounceAI. Built for Educators.</p>
        <p className="font-medium">Developed by Yusi Gao 2026</p>
      </div>
    </footer>
  );
};
