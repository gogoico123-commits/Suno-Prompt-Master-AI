import React from 'react';
import { Check } from 'lucide-react';

interface TagSelectorProps {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (option: string) => void;
  singleSelect?: boolean;
}

const TagSelector: React.FC<TagSelectorProps> = ({ 
  label, 
  options, 
  selected, 
  onToggle,
  singleSelect 
}) => {
  return (
    <div className="mb-6">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3 flex items-center">
        {label}
        {singleSelect && (
          <span className="ml-2 px-1.5 py-0.5 rounded text-[10px] bg-slate-800 text-slate-400 border border-slate-700 normal-case tracking-normal">
            单选
          </span>
        )}
      </h3>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = selected.includes(option);
          return (
            <button
              key={option}
              onClick={() => onToggle(option)}
              className={`
                flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition-all duration-200 border
                ${isSelected 
                  ? 'bg-indigo-600 border-indigo-500 text-white shadow-[0_0_10px_rgba(79,70,229,0.4)]' 
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:border-slate-600'}
              `}
            >
              {isSelected && <Check size={14} strokeWidth={3} />}
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TagSelector;