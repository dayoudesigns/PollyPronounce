
import React from 'react';
import { Save, Share2, Globe, CheckCircle } from 'lucide-react';
import { Language, PronunciationTask } from '../types';

interface TeacherDashboardProps {
  task: PronunciationTask;
  setTask: (task: PronunciationTask) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ task, setTask }) => {
  const [isSynced, setIsSynced] = React.useState(false);

  const handleSync = () => {
    setIsSynced(true);
    setTimeout(() => setIsSynced(false), 3000);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <section className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h2 className="text-lg font-semibold mb-4 text-slate-800 flex items-center gap-2">
          <Globe className="w-5 h-5 text-indigo-500" />
          Create Pronunciation Task
        </h2>
        
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Select Language
            </label>
            <select
              value={task.language}
              onChange={(e) => setTask({ ...task, language: e.target.value as Language })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            >
              {Object.values(Language).map((lang) => (
                <option key={lang} value={lang}>{lang}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">
              Target Sentence
            </label>
            <textarea
              value={task.sentence}
              onChange={(e) => setTask({ ...task, sentence: e.target.value })}
              placeholder="Enter the phrase you want your students to practice..."
              rows={3}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
            />
            <p className="mt-2 text-xs text-slate-400">
              Clear, concise sentences work best for phonetic evaluation.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={handleSync}
              className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 px-6 rounded-xl transition-colors shadow-lg shadow-indigo-200"
            >
              {isSynced ? <CheckCircle className="w-5 h-5" /> : <Save className="w-5 h-5" />}
              {isSynced ? 'Synced Successfully' : 'Sync with Google Classroom'}
            </button>
            <button className="flex items-center justify-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-medium py-3 px-6 rounded-xl transition-colors">
              <Share2 className="w-5 h-5" />
              Get Direct Link
            </button>
          </div>
        </div>
      </section>

      <section className="bg-slate-100/50 p-6 rounded-2xl border border-dashed border-slate-300">
        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">
          Draft Preview
        </h3>
        <div className="bg-white p-6 rounded-xl border border-slate-200">
          <div className="text-xs font-medium text-indigo-600 mb-2">{task.language} Exercise</div>
          <div className="text-2xl font-bold text-slate-800 leading-tight italic">
            &ldquo;{task.sentence || 'No sentence entered yet...'}&rdquo;
          </div>
        </div>
      </section>
    </div>
  );
};
