import React, { useState, useRef, useEffect } from 'react';
import { useBoardContext } from '../context/BoardContext';

const BoardSelector = () => {
  const { boards, activeBoardId, setActiveBoard, addBoard, deleteBoard } = useBoardContext();
  
  // Local state for the "New Board" input form
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const inputRef = useRef(null);

  // Auto-focus the input when switching to "adding" mode
  useEffect(() => {
    if (isAdding && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isAdding]);

  const handleDelete = (e, boardId, boardTitle) => {
    e.stopPropagation(); // Prevent the click from triggering the tab selection
    if (window.confirm(`Are you sure you want to delete the board "${boardTitle}"? This action cannot be undone.`)) {
      deleteBoard(boardId);
    }
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (newTitle.trim() === "") {
      setIsAdding(false);
      return;
    }
    
    addBoard(newTitle.trim());
    setNewTitle("");
    setIsAdding(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    } else if (e.key === 'Escape') {
      setIsAdding(false);
      setNewTitle("");
    }
  };

  return (
    <div className="flex flex-row items-end gap-1 px-4 pt-3 bg-gray-800 border-b-2 border-blue-900 overflow-x-auto overflow-y-hidden scrollbar-thin">
      {boards.map(board => {
        const isActive = board.id === activeBoardId;
        return (
          <div 
            key={board.id}
            onClick={() => setActiveBoard(board.id)}
            className={`group flex items-center gap-2 px-4 py-2 cursor-pointer transition-colors whitespace-nowrap rounded-t-lg 
              ${isActive 
                ? 'bg-blue-50 text-blue-800 font-semibold shadow-sm' 
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600 hover:text-white'}
            `}
          >
            <span className="text-sm">{board.title}</span>
            
            {/* Show delete button if there's more than one board (prevent deleting the very last board) */}
            {boards.length > 1 && (
              <button
                onClick={(e) => handleDelete(e, board.id, board.title)}
                className={`p-0.5 rounded-full transition-opacity opacity-0 group-hover:opacity-100
                  ${isActive ? 'hover:bg-blue-200 text-blue-500' : 'hover:bg-gray-500 text-gray-400 hover:text-red-400'}
                `}
                title="Delete board"
                aria-label={`Delete ${board.title}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>
        );
      })}

      {/* Add New Board Section */}
      <div className="mb-1 ml-2">
        {isAdding ? (
          <div className="flex items-center h-[32px]">
            <input
              ref={inputRef}
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => {
                // Save and close on blur if there's text, otherwise just close
                if (newTitle.trim()) handleSubmit();
                else setIsAdding(false);
              }}
              placeholder="New board title..."
              className="px-3 py-1 text-sm rounded bg-gray-100 text-gray-800 border-2 border-transparent focus:border-blue-500 focus:outline-none w-48"
            />
          </div>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-1 px-3 py-1 h-[32px] text-sm text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors whitespace-nowrap"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Board
          </button>
        )}
      </div>
    </div>
  );
};

export default BoardSelector;