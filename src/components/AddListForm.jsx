import React, { useState, useRef, useEffect } from 'react';
import { useBoardContext } from '../context/BoardContext';

const AddListForm = ({ boardId }) => {
  const { addList } = useBoardContext();
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  const inputRef = useRef(null);

  // Focus the text input automatically when the form expands
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    
    // Prevent empty submissions
    if (title.trim() === "") {
      inputRef.current?.focus();
      return;
    }

    addList(boardId, title.trim());
    
    // Clear the input and keep form open for adding another list quickly
    setTitle("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    // Submit on Enter
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const closeForm = () => {
    setIsOpen(false);
    setTitle("");
  };

  // 1. Collapsed State
  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="w-72 flex-shrink-0 flex items-center gap-2 p-3 rounded-lg bg-white/50 hover:bg-white/80 text-gray-700 transition-colors font-medium text-sm text-left shadow-sm"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add another list
      </button>
    );
  }

  // 2. Expanded State (Form)
  // The outer div matches the look of the List component (w-72, bg-gray-100, rounded-lg, p-3)
  return (
    <div className="w-72 flex-shrink-0 bg-gray-100 rounded-lg p-3 h-fit flex flex-col shadow-sm">
      <input
        ref={inputRef}
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Enter list title..."
        className="w-full p-2 text-sm rounded border-2 border-transparent focus:border-blue-500 focus:outline-none mb-2 bg-white"
      />
      <div className="flex items-center gap-2">
        <button 
          onClick={handleSubmit}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-1.5 px-3 rounded transition-colors"
        >
          Add List
        </button>
        <button 
          onClick={closeForm}
          className="text-gray-500 hover:text-gray-700 p-1.5 rounded hover:bg-gray-200 transition-colors"
          aria-label="Cancel"
          title="Cancel"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default AddListForm;