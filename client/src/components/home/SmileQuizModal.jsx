import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, RotateCcw, X } from 'lucide-react';
import { SMILE_QUIZ_QUESTIONS } from '../../data/clinicData';
import { Button } from '../ui/Button';

export const SmileQuizModal = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const navigate = useNavigate();

  const currentQ = SMILE_QUIZ_QUESTIONS[step];
  const recommendedSlug = answers.goal?.slug || 'teeth-whitening';

  const handleOption = (option) => {
    const nextAnswers = { ...answers, [currentQ.id]: option };
    setAnswers(nextAnswers);
    if (step < SMILE_QUIZ_QUESTIONS.length - 1) {
      setStep((s) => s + 1);
    } else {
      setStep(SMILE_QUIZ_QUESTIONS.length);
    }
  };

  const reset = () => {
    setStep(0);
    setAnswers({});
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4 no-print">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            className="relative z-10 w-full max-w-lg rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-2xl"
          >
            <button
              onClick={onClose}
              aria-label="Close Smile Quiz"
              className="absolute top-4 right-4 text-slate-400 hover:text-brand-navy transition"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="inline-flex items-center rounded-full bg-sky-50 border border-sky-100 px-3 py-1 text-xs font-bold text-brand-teal mb-4">
              30-Second Smile Match
            </div>

            {step < SMILE_QUIZ_QUESTIONS.length ? (
              <div>
                <p className="text-xs font-semibold text-brand-slate mb-1 tabular-nums">
                  Question {step + 1} of {SMILE_QUIZ_QUESTIONS.length}
                </p>
                <h3 className="font-display text-xl font-bold text-brand-navy mb-5">
                  {currentQ.question}
                </h3>
                <div className="space-y-2.5">
                  {currentQ.options.map((opt) => (
                    <button
                      key={opt.label}
                      onClick={() => handleOption(opt)}
                      className="w-full text-left px-4 py-3 rounded-2xl border border-slate-200 hover:border-brand-teal hover:bg-sky-50/70 text-sm font-medium text-brand-navy transition flex items-center justify-between"
                    >
                      <span>{opt.label}</span>
                      <span className="text-xs font-semibold text-brand-teal">Select</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-2">
                <div className="mx-auto h-14 w-14 rounded-2xl bg-teal-50 text-brand-teal flex items-center justify-center mb-4">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="font-display text-2xl font-bold text-brand-navy">
                  Recommended Care Plan
                </h3>
                <p className="mt-2 text-sm text-brand-slate">
                  Based on your goals, we recommend exploring{' '}
                  <span className="font-bold text-brand-teal capitalize">
                    {recommendedSlug.replace(/-/g, ' ')}
                  </span>{' '}
                  with our Navalur MDS specialists.
                </p>
                <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                  <Button
                    onClick={() => {
                      onClose();
                      navigate(`/treatments/${recommendedSlug}`);
                    }}
                  >
                    Explore Treatment
                  </Button>
                  <Button variant="outline" onClick={reset}>
                    <RotateCcw className="h-4 w-4" /> Retake Quiz
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
