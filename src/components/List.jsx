import React, { useState } from 'react';
import { useBoardContext } from '../context/BoardContext';
import Card from './Card';
import AddCardForm from './AddCardForm';

const List = ({ list, boardId }) => {
  // Access context values as specified
  const { cards, moveCard, deleteList, addCard } = useBoardContext();
  
  // Local state to track when a dragged item is hovering over this list
  const [isOver, setIsOver] = useState(false);

  // --- Drag and Drop Zone Logic ---
  
  const handleDragOver = (e) => {
    // 1. By default, browsers prevent dropping elements. 
    // We MUST call preventDefault() to allow a drop event to happen on this container.
    e.preventDefault();
    // 2. Add visual highlight to indicate this is a valid drop zone
    setIsOver(true);
  };

  const handleDragLeave = (e) => {
    // 3. Remove the visual highlight if the dragged item leaves the list bounds
    setIsOver(false);
  };

  const handleDrop = (e) => {
    // 4. Prevent browser default behavior (like navigating to a dropped link)
    e.preventDefault();
    setIsOver(false); // Remove highlight upon dropping

    try {
      // 5. Retrieve and parse the JSON string attached during the Card's onDragStart
      const dataString = e.dataTransfer.getData('application/json');
      if (!dataString) return;

      const { cardId, sourceListId } = JSON.parse(dataString);

      // 6. We move the card to this list. For simplicity, we drop it at the 
      // very end of this list by using the current length of the cardIds array as the destIndex.
      const destIndex = list.cardIds.length;
      moveCard(cardId, sourceListId, list.id, destIndex);
    } catch (error) {
      console.error("Failed to parse dragged data", error);
    }
  };
  // --------------------------------

  return (
    <div 
      className={`w-72 flex-shrink-0 bg-gray-100 rounded-lg p-3 flex flex-col max-h-full transition-colors border-2 ${
        isOver ? 'border-blue-400 bg-blue-50' : 'border-transparent'
      }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* List Header */}
      <div className="flex justify-between items-center mb-3 px-1">
        <h3 className="font-semibold text-gray-700 truncate">{list.title}</h3>
        <button 
          onClick={() => deleteList(boardId, list.id)}
          className="text-gray-400 hover:text-red-500 transition-colors p-1 rounded hover:bg-gray-200"
          title="Delete List"
        >
          {/* Simple Trash Icon */}
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>

      {/* List Body / Cards Container */}
      {/* min-h ensures there's drop space even if list is empty */}
      <div className="flex-1 overflow-y-auto min-h-[50px] scrollbar-thin">
        {list.cardIds.map(cardId => {
          const card = cards[cardId];
          // Graceful fallback in case a card id exists but data doesn't
          if (!card) return null;
          
          return (
            <Card key={card.id} card={card} listId={list.id} />
          );
        })}
      </div>

      {/* List Footer / Add Card Form */}
      <div className="mt-2 pt-2">
        <AddCardForm listId={list.id} />
      </div>
    </div>
  );
};

export default List;