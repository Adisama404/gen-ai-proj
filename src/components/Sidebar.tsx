import React, { useState } from 'react';
import { Plus, FileText, Trash2, Settings, ChevronDown, ChevronRight } from 'lucide-react';
import { Workspace } from '../types';

interface SidebarProps {
  workspaces: Workspace[];
  currentWorkspace: string | null;
  onWorkspaceSelect: (id: string) => void;
  onCreateWorkspace: (name: string) => void;
  onDeleteWorkspace: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  workspaces,
  currentWorkspace,
  onWorkspaceSelect,
  onCreateWorkspace,
  onDeleteWorkspace
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [expandedWorkspaces, setExpandedWorkspaces] = useState<Set<string>>(new Set());

  const handleCreateWorkspace = () => {
    if (newWorkspaceName.trim()) {
      onCreateWorkspace(newWorkspaceName.trim());
      setNewWorkspaceName('');
      setIsCreating(false);
    }
  };

  const toggleWorkspaceExpansion = (id: string) => {
    const newExpanded = new Set(expandedWorkspaces);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedWorkspaces(newExpanded);
  };

  return (
    <div className="w-80 bg-black border-r border-gray-800 flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-800">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent">
          AI Tutor
        </h1>
        <p className="text-gray-400 text-sm mt-1">Smart learning companion</p>
      </div>

      {/* Workspaces */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">
              Workspaces
            </h2>
            <button
              onClick={() => setIsCreating(true)}
              className="p-1 hover:bg-gray-800 rounded-md transition-colors"
            >
              <Plus className="w-4 h-4 text-gray-400 hover:text-purple-400" />
            </button>
          </div>

          {isCreating && (
            <div className="mb-4 p-3 bg-gray-900 rounded-lg border border-gray-700">
              <input
                type="text"
                value={newWorkspaceName}
                onChange={(e) => setNewWorkspaceName(e.target.value)}
                placeholder="Workspace name..."
                className="w-full bg-transparent text-white placeholder-gray-500 outline-none text-sm"
                onKeyPress={(e) => e.key === 'Enter' && handleCreateWorkspace()}
                autoFocus
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleCreateWorkspace}
                  className="px-3 py-1 bg-purple-600 hover:bg-purple-700 text-white text-xs rounded transition-colors"
                >
                  Create
                </button>
                <button
                  onClick={() => {
                    setIsCreating(false);
                    setNewWorkspaceName('');
                  }}
                  className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs rounded transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="space-y-1">
            {workspaces.map((workspace) => (
              <div key={workspace.id} className="group">
                <div
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                    currentWorkspace === workspace.id
                      ? 'bg-purple-600/20 border border-purple-600/30'
                      : 'hover:bg-gray-800/50'
                  }`}
                  onClick={() => onWorkspaceSelect(workspace.id)}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWorkspaceExpansion(workspace.id);
                    }}
                    className="p-0.5 hover:bg-gray-700 rounded"
                  >
                    {expandedWorkspaces.has(workspace.id) ? (
                      <ChevronDown className="w-4 h-4 text-gray-400" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    )}
                  </button>
                  
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: workspace.color }}
                  />
                  
                  <div className="flex-1">
                    <h3 className="text-white text-sm font-medium">{workspace.name}</h3>
                    <p className="text-gray-400 text-xs">
                      {workspace.documentsCount} documents
                    </p>
                  </div>

                  {workspaces.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteWorkspace(workspace.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-600/20 rounded transition-all"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  )}
                </div>

                {expandedWorkspaces.has(workspace.id) && (
                  <div className="ml-6 mt-2 space-y-1">
                    <div className="flex items-center gap-2 p-2 text-gray-400 text-xs">
                      <FileText className="w-3 h-3" />
                      <span>Documents & Analysis</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-800">
        <button className="flex items-center gap-3 w-full p-3 hover:bg-gray-800 rounded-lg transition-colors group">
          <Settings className="w-5 h-5 text-gray-400 group-hover:text-purple-400" />
          <span className="text-gray-300 group-hover:text-white">Settings</span>
        </button>
      </div>
    </div>
  );
};