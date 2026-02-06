
import React, { useState } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { TeacherDashboard } from './components/TeacherDashboard';
import { StudentInterface } from './components/StudentInterface';
import { AppMode, Language, PronunciationTask } from './types';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.TEACHER);
  const [task, setTask] = useState<PronunciationTask>({
    sentence: "The quick brown fox jumps over the lazy dog.",
    language: Language.ENGLISH
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Header mode={mode} setMode={setMode} />
      
      <main className="flex-grow max-w-3xl mx-auto w-full px-4 pt-12 pb-20">
        <div className="mb-12 text-center sm:text-left">
          <h2 className="text-slate-400 font-semibold tracking-widest uppercase text-xs mb-2">
            {mode === AppMode.TEACHER ? 'Educator View' : 'Learner View'}
          </h2>
          <h1 className="text-3xl font-black text-slate-800">
            {mode === AppMode.TEACHER 
              ? 'Assign New Practice' 
              : 'Listen and Repeat'}
          </h1>
          <p className="text-slate-500 mt-2">
            {mode === AppMode.TEACHER 
              ? 'Set a target sentence for your students and track their pronunciation scores.' 
              : 'Record yourself speaking the target sentence to get instant AI feedback.'}
          </p>
        </div>

        {mode === AppMode.TEACHER ? (
          <TeacherDashboard task={task} setTask={setTask} />
        ) : (
          <StudentInterface task={task} />
        )}
      </main>

      <Footer />
    </div>
  );
};

export default App;
