import { useState, useEffect } from 'react';
import { Workspace, WorkspaceData } from '../types';

const STORAGE_KEY = 'ai-tutor-workspaces';

export const useWorkspaces = () => {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [currentWorkspace, setCurrentWorkspace] = useState<string | null>(null);
  const [workspaceData, setWorkspaceData] = useState<{ [key: string]: WorkspaceData }>({});

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored);
      setWorkspaces(data.workspaces || []);
      setWorkspaceData(data.workspaceData || {});
      if (data.workspaces?.length > 0) {
        setCurrentWorkspace(data.workspaces[0].id);
      }
    } else {
      // Create default workspace
      const defaultWorkspace: Workspace = {
        id: 'default',
        name: 'My First Workspace',
        createdAt: new Date(),
        documentsCount: 0,
        color: '#8b5cf6'
      };
      setWorkspaces([defaultWorkspace]);
      setCurrentWorkspace('default');
      setWorkspaceData({ default: { documents: [], questions: [], chatMessages: [] } });
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      workspaces,
      workspaceData
    }));
  }, [workspaces, workspaceData]);

  const createWorkspace = (name: string) => {
    const newWorkspace: Workspace = {
      id: Date.now().toString(),
      name,
      createdAt: new Date(),
      documentsCount: 0,
      color: `hsl(${Math.random() * 360}, 70%, 60%)`
    };
    setWorkspaces(prev => [...prev, newWorkspace]);
    setWorkspaceData(prev => ({
      ...prev,
      [newWorkspace.id]: { documents: [], questions: [], chatMessages: [] }
    }));
    setCurrentWorkspace(newWorkspace.id);
  };

  const deleteWorkspace = (id: string) => {
    if (workspaces.length <= 1) return; // Keep at least one workspace
    
    setWorkspaces(prev => prev.filter(w => w.id !== id));
    setWorkspaceData(prev => {
      const newData = { ...prev };
      delete newData[id];
      return newData;
    });
    
    if (currentWorkspace === id) {
      setCurrentWorkspace(workspaces.find(w => w.id !== id)?.id || null);
    }
  };

  const updateWorkspaceData = (workspaceId: string, data: Partial<WorkspaceData>) => {
    setWorkspaceData(prev => ({
      ...prev,
      [workspaceId]: { ...prev[workspaceId], ...data }
    }));
  };

  return {
    workspaces,
    currentWorkspace,
    workspaceData: currentWorkspace ? workspaceData[currentWorkspace] || { documents: [], questions: [], chatMessages: [] } : { documents: [], questions: [], chatMessages: [] },
    createWorkspace,
    deleteWorkspace,
    setCurrentWorkspace,
    updateWorkspaceData
  };
};