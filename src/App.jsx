import React from 'react';
import { BoardProvider } from './context/BoardContext';
import BoardSelector from './components/BoardSelector';
import Board from './components/Board';

function App() {
  return (
    <BoardProvider>
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        {/* App Header */}
        <header className="bg-white px-6 py-4 shadow-sm border-b border-gray-200 shrink-0">
          <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">
            My Kanban Board
          </h1>
        </header>

        {/* Top Navigation: Board Tabs */}
        <div className="shrink-0">
          <BoardSelector />
        </div>

        {/* Main Content Area: Active Board */}
        <main className="flex-1 overflow-hidden">
          <Board />
        </main>
      </div>
    </BoardProvider>
  );
}

export default App;