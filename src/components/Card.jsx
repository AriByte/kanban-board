import React, { useState } from 'react';
import { useBoardContext } from '../context/BoardContext';

const Card = ({ card, listId }) => {
  const { deleteCard, editCard } = useBoardContext();
  
  // State for drag and drop visuals
  const [isDragging, setIsDragging] = useState(false);
  
  // State for inline editing
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(card.title);
  const [editDescription, setEditDescription] = useState(card.description);

  // --- Drag and Drop Logic ---
  const handleDragStart = (e) => {
    // 1. Mark component as dragging to apply visual styles (opacity-50)
    setIsDragging(true);
    
    // 2. We attach the card's data (cardId and its origin listId) as a JSON string
    // to the dataTransfer object. This allows the drop zone (the list component) 
    // to read this data via e.dataTransfer.getData() and know exactly 
    // which card was dropped and where it came from so it can update the global state.
    e.dataTransfer.setData(
      'application/json',
      JSON.stringify({ cardId: card.id, sourceListId: listId })
    );

    // 3. Set the visual effect allowed for this drag operation
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    // Reset dragging state when drag interaction finishes 
    // (whether dropped successfully onto a list or canceled)
    setIsDragging(false);
  };
  // --------------------------

  const handleDelete = (e) => {
    e.stopPropagation(); // Prevent the click from bubbling up and triggering edit mode
    deleteCard(listId, card.id);
  };

  const handleSaveEdit = (e) => {
    e.stopPropagation();
    editCard(card.id, { title: editTitle, description: editDescription });
    setIsEditing(false);
  };

  const handleCancelEdit = (e) => {
    e.stopPropagation();
    // Revert back to original data if canceled
    setEditTitle(card.title);
    setEditDescription(card.description);
    setIsEditing(false);
  };

  // Render Edit Mode
  if (isEditing) {
    return (
      <div className="bg-white rounded shadow p-3 mb-3 flex flex-col gap-2 border border-blue-400">
        <input 
          type="text"
          className="font-bold border border-gray-300 rounded px-2 py-1 outline-none focus:border-blue-500"
          value={editTitle}
          onChange={(e) => setEditTitle(e.target.value)}
          placeholder="Card Title"
          autoFocus
        />
        <textarea
          className="text-sm text-gray-600 border border-gray-300 rounded px-2 py-1 outline-none focus:border-blue-500 resize-none"
          value={editDescription}
          onChange={(e) => setEditDescription(e.target.value)}
          placeholder="Card Description"
          rows={3}
        />
        <div className="flex gap-2 justify-end mt-1">
          <button 
            onClick={handleCancelEdit}
            className="text-xs px-3 py-1 text-gray-600 hover:bg-gray-100 rounded transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSaveEdit}
            className="text-xs px-3 py-1 bg-blue-600 text-white hover:bg-blue-700 rounded transition-colors"
          >
            Save
          </button>
        </div>
      </div>
    );
  }

  // Render View Mode
  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={() => setIsEditing(true)}
      className={`bg-white rounded shadow p-3 mb-3 transition-all group relative
        ${isDragging ? 'opacity-50 cursor-grabbing' : 'cursor-grab hover:shadow-md'}
      `}
    >
      {/* Delete button ("x") - shown on hover using group-hover */}
      <button
        onClick={handleDelete}
        className="absolute top-2 right-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
        title="Delete Card"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      {/* Content wrapper with right padding so text doesn't overlap the absolute delete button */}
      <div className="pr-5">
        <h4 className="font-bold text-gray-800">{card.title}</h4>
        {card.description && (
          <p className="text-sm text-gray-500 mt-1 truncate">
            {card.description}
          </p>
        )}
      </div>
    </div>
  );
};

export default Card;