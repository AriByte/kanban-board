import React, { useState, useRef, useEffect } from 'react';
import { useBoardContext } from '../context/BoardContext';

const AddCardForm = ({ listId }) => {
  const { addCard } = useBoardContext();
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("");
  
  const textareaRef = useRef(null);

  // Focus the textarea automatically when the form opens
  useEffect(() => {
    if (isOpen && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isOpen]);

  const handleSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    
    // Prevent empty submissions
    if (title.trim() === "") {
      // Could optionally focus back on the empty input here
      textareaRef.current?.focus();
      return;
    }
    
    // addCard(listId, title, description)
    addCard(listId, title.trim(), "");
    
    // Clear input and keep form open for adding another card
    setTitle("");
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    // Submit on Enter (without Shift)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault(); // Prevents adding a new line in the textarea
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
        className="w-full flex items-center gap-2 p-2 rounded-md text-gray-600 hover:bg-gray-200 hover:text-gray-800 transition-colors text-sm font-medium"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add a card
      </button>
    );
  }

  // 2. Expanded State (Form)
  return (
    <div className="flex flex-col gap-2">
      <textarea
        ref={textareaRef}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Enter a title for this card..."
        className="w-full resize-none p-2 text-sm rounded shadow-sm border border-transparent focus:border-blue-500 focus:outline-none text-gray-700 bg-white"
        rows={3}
      />
      
      <div className="flex items-center gap-2">
        <button 
          onClick={handleSubmit}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-1.5 px-3 rounded transition-colors"
        >
          Add Card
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

export default AddCardForm;