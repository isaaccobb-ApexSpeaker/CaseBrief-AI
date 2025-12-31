import { motion } from "framer-motion";
import { Loader2, CheckCircle2, FileText, BrainCircuit, Search, Database } from "lucide-react";
import { useEffect, useState } from "react";

interface ProcessingStep {
  id: string;
  label: string;
  icon: any;
  duration: number; // simulated duration in ms
}

const steps: ProcessingStep[] = [
  { id: "upload", label: "Secure Upload & Encryption", icon: Database, duration: 1500 },
  { id: "parse", label: "OCR & Text Extraction", icon: FileText, duration: 2000 },
  { id: "classify", label: "Classifying Document Type", icon: Search, duration: 1000 },
  { id: "analyze", label: "Extracting Entities & Dates", icon: BrainCircuit, duration: 2500 },
  { id: "reason", label: "Flagging Contradictions", icon: BrainCircuit, duration: 2000 },
];

interface ProcessingStatusProps {
  onComplete: () => void;
  isProcessing: boolean;
}

export function ProcessingStatus({ onComplete, isProcessing }: ProcessingStatusProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  useEffect(() => {
    if (!isProcessing) {
        setCurrentStepIndex(0);
        return;
    }

    let timeout: NodeJS.Timeout;

    const runSteps = async () => {
      for (let i = 0; i < steps.length; i++) {
        setCurrentStepIndex(i);
        await new Promise(resolve => {
            timeout = setTimeout(resolve, steps[i].duration);
        });
      }
      onComplete();
    };

    runSteps();

    return () => clearTimeout(timeout);
  }, [isProcessing, onComplete]);

  if (!isProcessing) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 w-96 bg-card border border-primary/20 shadow-2xl rounded-xl overflow-hidden animate-in slide-in-from-bottom-10 fade-in duration-500">
      <div className="h-1 bg-secondary w-full">
        <motion.div 
          className="h-full bg-primary"
          initial={{ width: "0%" }}
          animate={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
      <div className="p-5">
        <div className="flex items-center gap-3 mb-4">
            <div className="relative">
                <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
                <div className="relative bg-primary text-primary-foreground p-2 rounded-full">
                    <Loader2 className="w-4 h-4 animate-spin" />
                </div>
            </div>
            <div>
                <h4 className="font-bold font-serif text-sm">Processing New Evidence</h4>
                <p className="text-xs text-muted-foreground">AI Agent is analyzing file...</p>
            </div>
        </div>

        <div className="space-y-3">
          {steps.map((step, index) => {
            const isCompleted = index < currentStepIndex;
            const isCurrent = index === currentStepIndex;
            const isPending = index > currentStepIndex;

            return (
              <div key={step.id} className={`flex items-center gap-3 text-sm transition-colors duration-300 ${isPending ? 'opacity-30' : 'opacity-100'}`}>
                <div className={`
                    w-5 h-5 rounded-full flex items-center justify-center border
                    ${isCompleted ? 'bg-green-500/20 border-green-500 text-green-500' : ''}
                    ${isCurrent ? 'bg-primary/20 border-primary text-primary' : ''}
                    ${isPending ? 'border-muted-foreground/30 text-muted-foreground' : ''}
                `}>
                    {isCompleted ? <CheckCircle2 className="w-3 h-3" /> : <step.icon className="w-3 h-3" />}
                </div>
                <span className={`font-medium ${isCurrent ? 'text-primary' : 'text-foreground'}`}>
                    {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
