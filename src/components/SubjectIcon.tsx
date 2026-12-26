import React from 'react';
import { Calculator, Brain, BookOpen, Landmark, Monitor, Layers } from 'lucide-react';
import { SubjectId } from '../types';

export const SubjectIcon: React.FC<{ subjectId: SubjectId; className?: string }> = ({
  subjectId,
  className = 'h-5 w-5',
}) => {
  switch (subjectId) {
    case 'quant':
      return <Calculator className={className} />;
    case 'reasoning':
      return <Brain className={className} />;
    case 'english':
      return <BookOpen className={className} />;
    case 'ga':
      return <Landmark className={className} />;
    case 'computer':
      return <Monitor className={className} />;
    default:
      return <Layers className={className} />;
  }
};
