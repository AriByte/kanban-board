import React from 'react';
import { useBoardContext } from '../context/BoardContext';
import List from './List';
import AddListForm from './AddListForm';

const Board = () => {
  const { boards, activeBoardId, reorderLists } = useBoardContext();
  
  // 1. Find the currently active board
  const activeBoard = boards.find(b => b.id === activeBoardId);

  if (!activeBoard) {
    return (
      <div className="h-full min-h-screen bg-gray-50 flex items-center justify-center text-gray-500 text-lg">
        No board selected
      </div>
    );
  }

  // --- List Drag and Drop Logic ---
  // How list-reordering drag differs from card drag-and-drop:
  // We use a specific dataTransfer type key: 'text/list-index' for lists. 
  // Card drag uses 'application/json' (defined in Card.jsx). 
  // By checking e.dataTransfer.types in onDragOver, and the specific key in onDrop, 
  // we ensure that dropping a Card doesn't accidentally trigger a list reorder, 
  // and dropping a List doesn't trigger card logic.

  const handleDragStart = (e, index) => {
    // Store the source index of the list being dragged
    e.dataTransfer.setData('text/list-index', index.toString());
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e) => {
    // Only allow dropping if what is being dragged has our specific 'text/list-index' type
    // This prevents the list wrapper from falsely claiming it can accept a dropped card.
    if (e.dataTransfer.types.includes('text/list-index')) {
      e.preventDefault(); // allow drop
    }
  };

  const handleDrop = (e, destIndex) => {
    const sourceIndexStr = e.dataTransfer.getData('text/list-index');
    
    // If it's not a list being dragged (e.g., it's a card), ignore this drop event.
    if (!sourceIndexStr) return;

    e.preventDefault();
    e.stopPropagation(); // Stop event bubbling so other drop zones don't fire
    
    const sourceIndex = parseInt(sourceIndexStr, 10);
    
    // Avoid reordering if dropped in the exact same position
    if (sourceIndex === destIndex) return;

    reorderLists(activeBoard.id, sourceIndex, destIndex);
  };
  // --------------------------------

  return (
    <div className="h-full min-h-screen bg-blue-50 flex flex-col pt-6 pb-6">
      {/* Board Header */}
      <div className="px-6 mb-6 shrink-0">
        <h2 className="text-2xl font-bold text-gray-800 tracking-wide">
          {activeBoard.title}
        </h2>
      </div>

      {/* Board Canvas (Horizontal scrollable area for lists) */}
      <div className="flex-1 overflow-x-auto overflow-y-hidden px-6 pb-4 scrollbar-thin">
        <div className="flex flex-row items-start gap-4 h-full">
          
          {/* Render all lists */}
          {activeBoard.lists.map((list, index) => (
            <div 
              key={list.id}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, index)}
              className="h-full max-h-full flex flex-col"
            >
              <List list={list} boardId={activeBoard.id} />
            </div>
          ))}

          {/* Add New List Form at the end of the row */}
          <div className="h-full">
            <AddListForm boardId={activeBoard.id} />
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default Board;