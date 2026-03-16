import React from 'react';
import './ChipGroup.css';

export default function ChipGroup({ options, selected, onSelect, multi = false }) {
  const toggle = (opt) => {
    if (multi) {
      onSelect(
        selected.includes(opt) ? selected.filter(s => s !== opt) : [...selected, opt]
      );
    } else {
      onSelect(opt === selected ? '' : opt);
    }
  };

  const isSelected = (opt) =>
    multi ? (selected || []).includes(opt) : selected === opt;

  return (
    <div className="chip-group">
      {options.map(opt => (
        <button
          key={opt}
          type="button"
          className={`chip ${isSelected(opt) ? 'selected' : ''}`}
          onClick={() => toggle(opt)}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}
