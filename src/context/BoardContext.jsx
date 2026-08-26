import React, { createContext, useContext } from 'react';
import useLocalStorage from '../hooks/useLocalStorage';

// Helper to generate simple unique IDs
const generateId = () => Math.random().toString(36).substring(2, 9);

// Initial default state if localStorage is empty
const INITIAL_DATA = {
  boards: [
    {
      id: "default-board",
      title: "Main Board",
      lists: [
        { id: "list-todo", title: "To Do", cardIds: [] },
        { id: "list-inprogress", title: "In Progress", cardIds: [] }
      ]
    }
  ],
  activeBoardId: "default-board",
  cards: {}
};

// 1. Create a BoardContext using createContext()
const BoardContext = createContext();

// 2. A BoardProvider component that wraps children
export const BoardProvider = ({ children }) => {
  // Holds the state via useLocalStorage
  const [data, setData] = useLocalStorage("kanban-data", INITIAL_DATA);

  const addBoard = (title) => {
    const newBoard = { id: generateId(), title, lists: [] };
    setData(prev => ({
      ...prev,
      boards: [...prev.boards, newBoard],
      activeBoardId: newBoard.id // Switch to the newly created board
    }));
  };

  const deleteBoard = (boardId) => {
    setData(prev => {
      const remainingBoards = prev.boards.filter(b => b.id !== boardId);
      // If we are deleting the currently active board, we should fall back to another board (if any exists)
      const nextActiveId = prev.activeBoardId === boardId 
        ? (remainingBoards.length > 0 ? remainingBoards[0].id : null) 
        : prev.activeBoardId;

      return {
        ...prev,
        boards: remainingBoards,
        activeBoardId: nextActiveId
      };
    });
  };

  const setActiveBoard = (boardId) => {
    setData(prev => ({ ...prev, activeBoardId: boardId }));
  };

  const addList = (boardId, title) => {
    setData(prev => ({
      ...prev,
      boards: prev.boards.map(board => {
        if (board.id !== boardId) return board;
        // Append a new list object with an empty cardIds array
        return {
          ...board,
          lists: [...board.lists, { id: generateId(), title, cardIds: [] }]
        };
      })
    }));
  };

  const deleteList = (boardId, listId) => {
    setData(prev => ({
      ...prev,
      boards: prev.boards.map(board => {
        if (board.id !== boardId) return board;
        // Filter out the list to delete
        return {
          ...board,
          lists: board.lists.filter(list => list.id !== listId)
        };
      })
    }));
  };

  const addCard = (listId, title, description) => {
    const newCard = { id: generateId(), title, description };
    setData(prev => {
      // Create a copy of the cards dictionary containing our new card
      const newCards = { ...prev.cards, [newCard.id]: newCard };

      // Map through the boards to find our list and append the new card ID
      const newBoards = prev.boards.map(board => {
        // Optimization: if this board doesn't contain the list, return it as-is
        const listExists = board.lists.some(l => l.id === listId);
        if (!listExists) return board;

        return {
          ...board,
          lists: board.lists.map(list => {
            if (list.id !== listId) return list;
            // Add the new card's ID to the list's cardIds array
            return { ...list, cardIds: [...list.cardIds, newCard.id] };
          })
        };
      });

      return { ...prev, cards: newCards, boards: newBoards };
    });
  };

  const deleteCard = (listId, cardId) => {
    setData(prev => {
      // Create a copy of cards and remove the target card
      const newCards = { ...prev.cards };
      delete newCards[cardId];

      const newBoards = prev.boards.map(board => {
        const listExists = board.lists.some(l => l.id === listId);
        if (!listExists) return board;

        return {
          ...board,
          lists: board.lists.map(list => {
            if (list.id !== listId) return list;
            // Filter the deleted card's ID out of the array
            return { ...list, cardIds: list.cardIds.filter(id => id !== cardId) };
          })
        };
      });

      return { ...prev, cards: newCards, boards: newBoards };
    });
  };

  const editCard = (cardId, updatedFields) => {
    setData(prev => ({
      ...prev,
      cards: {
        ...prev.cards,
        // Spread the existing card data, and overwrite it with the updated fields
        [cardId]: { ...prev.cards[cardId], ...updatedFields }
      }
    }));
  };

  // moves a card between lists or reorders within the same list
  const moveCard = (cardId, sourceListId, destListId, destIndex) => {
    setData(prev => {
      // 1. Deep clone the boards array and the lists/cardIds to prevent mutating React state directly
      const newBoards = prev.boards.map(board => ({
        ...board,
        lists: board.lists.map(list => ({
          ...list,
          cardIds: [...list.cardIds] 
        }))
      }));

      // 2. Locate the source list and the destination list within the new structure
      let sourceList = null;
      let destList = null;

      for (const board of newBoards) {
        for (const list of board.lists) {
          if (list.id === sourceListId) sourceList = list;
          if (list.id === destListId) destList = list;
        }
      }

      if (!sourceList || !destList) return prev;

      // 3. Remove the cardId from the source list's cardIds array using splice
      const sourceCardIndex = sourceList.cardIds.indexOf(cardId);
      if (sourceCardIndex !== -1) {
        sourceList.cardIds.splice(sourceCardIndex, 1);
      }

      // 4. Insert the cardId into the destination list's cardIds array at the specified destIndex
      // splice(destIndex, 0, item) inserts the item at destIndex without removing elements
      destList.cardIds.splice(destIndex, 0, cardId);

      return { ...prev, boards: newBoards };
    });
  };

  // reorders the lists array within a board
  const reorderLists = (boardId, sourceIndex, destIndex) => {
    setData(prev => {
      return {
        ...prev,
        boards: prev.boards.map(board => {
          if (board.id !== boardId) return board;

          // 1. Shallow copy the lists array so we can mutate it safely
          const newLists = [...board.lists];
          
          // 2. Remove the list object from its original index
          // splice returns an array of removed items, so we destructure the first one
          const [movedList] = newLists.splice(sourceIndex, 1);
          
          // 3. Insert the moved list object into its new index position
          newLists.splice(destIndex, 0, movedList);

          return { ...board, lists: newLists };
        })
      };
    });
  };

  return (
    <BoardContext.Provider
      value={{
        boards: data.boards,
        activeBoardId: data.activeBoardId,
        cards: data.cards,
        addBoard,
        deleteBoard,
        setActiveBoard,
        addList,
        deleteList,
        addCard,
        deleteCard,
        editCard,
        moveCard,
        reorderLists
        }}
    >
      {children}
    </BoardContext.Provider>
  );
};

// 3. A custom hook useBoardContext()
export const useBoardContext = () => {
  const context = useContext(BoardContext);
  if (!context) {
    throw new Error('useBoardContext must be used within a BoardProvider');
  }
  return context;
};