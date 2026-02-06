
import React, { useState, useRef } from 'react';
import { Mic, Square, Play, Send, RefreshCcw, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { PronunciationTask, FeedbackResult } from '../types';
import { gradePronunciation } from '../services/geminiService';

interface StudentInterfaceProps {
  task: PronunciationTask;
}

export const StudentInterface: React.FC<StudentInterfaceProps> = ({ task }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isGrading, setIsGrading] = useState(false);
  const [result, setResult] = useState<FeedbackResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];
      setRecordingDuration(0);

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
      };

      mediaRecorder.start();
      setIsRecording(true);
      setError(null);
      setResult(null);

      timerRef.current = window.setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } catch (err) {
      setError('Could not access microphone. Please check permissions.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleSubmit = async () => {
    if (!audioBlob) return;
    
    if (recordingDuration < 1) {
      setError('Recording is too short. Please speak clearly into the microphone.');
      return;
    }

    setIsGrading(true);
    setError(null);
    try {
      const base64 = await blobToBase64(audioBlob);
      const feedback = await gradePronunciation(base64, task.sentence, task.language);
      setResult(feedback);
    } catch (err: any) {
      setError(err.message || 'Analysis failed.');
    } finally {
      setIsGrading(false);
    }
  };

  const reset = () => {
    setAudioBlob(null);
    setAudioUrl(null);
    setResult(null);
    setError(null);
    setRecordingDuration(0);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center space-y-4">
        <span className="inline-block px-3 py-1 rounded-full bg-indigo-100 text-indigo-600 text-xs font-bold uppercase tracking-widest">
          Target Phrase ({task.language})
        </span>
        <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-800 leading-tight">
          {task.sentence}
        </h2>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50 flex flex-col items-center">
        {!audioUrl && !isRecording && (
          <button
            onClick={startRecording}
            className="group relative w-24 h-24 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-xl shadow-indigo-200"
          >
            <Mic className="w-10 h-10" />
            <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-sm font-semibold text-indigo-600 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
              Tap to Record
            </span>
          </button>
        )}

        {isRecording && (
          <div className="flex flex-col items-center gap-4">
            <button
              onClick={stopRecording}
              className="w-24 h-24 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center animate-pulse shadow-xl shadow-red-100"
            >
              <Square className="w-10 h-10 fill-current" />
            </button>
            <p className="text-red-500 font-medium animate-pulse">Recording... ({recordingDuration}s)</p>
          </div>
        )}

        {audioUrl && !isGrading && !result && (
          <div className="w-full space-y-8 flex flex-col items-center">
            <div className="flex gap-4">
              <button
                onClick={() => new Audio(audioUrl).play()}
                className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-xl font-medium transition-colors"
              >
                <Play className="w-5 h-5" />
                Play Recording
              </button>
              <button
                onClick={reset}
                className="flex items-center gap-2 text-slate-400 hover:text-slate-600 px-6 py-3 font-medium"
              >
                <RefreshCcw className="w-5 h-5" />
                Retry
              </button>
            </div>
            
            <button
              onClick={handleSubmit}
              disabled={isGrading}
              className="w-full max-w-xs flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-8 rounded-2xl transition-all shadow-lg shadow-indigo-200"
            >
              <Send className="w-5 h-5" />
              Check Pronunciation
            </button>
          </div>
        )}

        {isGrading && (
          <div className="flex flex-col items-center gap-4 py-8">
            <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
            <p className="text-indigo-600 font-bold text-lg animate-pulse">AI is listening...</p>
            <p className="text-slate-400 text-sm">Grading your phonetics and rhythm</p>
          </div>
        )}

        {result && (
          <div className="w-full space-y-6 animate-in zoom-in duration-300">
            <div className="flex flex-col items-center text-center">
              <div className="relative w-32 h-32 flex items-center justify-center rounded-full border-8 border-slate-100">
                <svg className="absolute w-full h-full -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    className="text-slate-100"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="transparent"
                    strokeDasharray={351.8}
                    strokeDashoffset={351.8 - (351.8 * result.accuracyScore) / 100}
                    className={`${result.accuracyScore >= 80 ? 'text-green-500' : result.accuracyScore >= 50 ? 'text-amber-500' : 'text-red-500'} transition-all duration-1000 ease-out`}
                  />
                </svg>
                <span className="text-3xl font-black text-slate-800">{result.accuracyScore}%</span>
              </div>
              <h3 className="mt-4 text-xl font-bold text-slate-800 flex items-center gap-2">
                <Sparkles className={`w-5 h-5 ${result.accuracyScore > 0 ? 'text-amber-400' : 'text-slate-300'}`} />
                {result.accuracyScore >= 90 ? 'Perfect!' : result.accuracyScore >= 75 ? 'Great Job!' : result.accuracyScore > 0 ? 'Keep Practicing!' : 'No Speech Detected'}
              </h3>
            </div>

            <div className={`${result.accuracyScore === 0 ? 'bg-red-50 border-red-100' : 'bg-indigo-50 border-indigo-100'} p-6 rounded-2xl border`}>
              <h4 className={`${result.accuracyScore === 0 ? 'text-red-900' : 'text-indigo-900'} font-bold mb-2 flex items-center gap-2`}>
                Teacher's AI Feedback
              </h4>
              <p className={`${result.accuracyScore === 0 ? 'text-red-800' : 'text-indigo-800'} leading-relaxed italic`}>
                &ldquo;{result.feedback}&rdquo;
              </p>
            </div>

            <button
              onClick={reset}
              className="w-full py-4 rounded-xl border-2 border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-colors"
            >
              Try Again
            </button>
          </div>
        )}

        {error && (
          <div className="mt-4 p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 w-full flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}
      </div>
    </div>
  );
};
