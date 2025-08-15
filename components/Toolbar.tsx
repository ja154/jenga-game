import React from 'react';
import type { Tool, View } from '../types';

interface ToolbarProps {
    activeTool: Tool;
    onSelectTool: (tool: Tool) => void;
    activeView: View;
    onSetView: (view: View) => void;
    onUndo: () => void;
    onRedo: () => void;
    onToggleSidebar: () => void;
    onTogglePropertiesPanel: () => void;
}

const ToolButton: React.FC<{ title: string; icon: string; isActive: boolean; onClick: () => void; }> = ({ title, icon, isActive, onClick }) => {
    return (
        <button
            title={title}
            onClick={onClick}
            className={`w-10 h-10 flex items-center justify-center text-xl text-white rounded-lg border border-white/20 transition-all duration-300 ${
                isActive ? 'bg-white/30 shadow-lg -translate-y-0.5' : 'bg-white/10 hover:bg-white/20'
            }`}
        >
            <span>{icon}</span>
        </button>
    );
};

const ViewButton: React.FC<{ name: string; isActive: boolean; onClick: () => void; }> = ({ name, isActive, onClick }) => {
    return (
        <button
            onClick={onClick}
            className={`px-4 py-2 rounded-md font-medium transition-all duration-300 ${
                isActive ? 'bg-white/20' : 'bg-transparent hover:bg-white/10'
            }`}
        >
            {name}
        </button>
    );
};


export const Toolbar: React.FC<ToolbarProps> = ({ activeTool, onSelectTool, activeView, onSetView, onUndo, onRedo, onToggleSidebar, onTogglePropertiesPanel }) => {
    const tools: { id: Tool, icon: string, title: string }[] = [
        { id: 'select', icon: '↖️', title: 'Select' },
        { id: 'move', icon: '✋', title: 'Move' },
        { id: 'rotate', icon: '🔄', title: 'Rotate' },
        { id: 'scale', icon: '📐', title: 'Scale' },
    ];
    
    if (activeView === '2d') {
        tools.push({ id: 'wall', icon: '🧱', title: 'Draw Wall' });
    }

    const views: { id: View, name: string }[] = [
        { id: '2d', name: '2D' },
        { id: '3d', name: '3D' },
        { id: 'vr', name: 'VR' },
    ];

    return (
        <div className="bg-white/10 backdrop-blur-xl p-2.5 flex items-center gap-2.5 border-b border-white/10 z-10">
            {/* Mobile-only menu toggle */}
            <div className="lg:hidden">
                <ToolButton title="Open Menu" icon="☰" isActive={false} onClick={onToggleSidebar} />
            </div>

            {/* Desktop-only tools */}
            <div className="hidden lg:flex gap-2.5">
                {tools.map(tool => (
                    <ToolButton 
                        key={tool.id} 
                        title={tool.title} 
                        icon={tool.icon} 
                        isActive={activeTool === tool.id}
                        onClick={() => onSelectTool(tool.id)}
                    />
                ))}
            </div>
            <div className="hidden lg:flex gap-2.5">
                <ToolButton title="Undo" icon="↶" isActive={false} onClick={onUndo} />
                <ToolButton title="Redo" icon="↷" isActive={false} onClick={onRedo} />
            </div>

            {/* View toggle moves to the middle on mobile */}
            <div className="ml-auto flex bg-black/20 rounded-lg p-1">
                {views.map(view => (
                    <ViewButton
                        key={view.id}
                        name={view.name}
                        isActive={activeView === view.id}
                        onClick={() => onSetView(view.id)}
                    />
                ))}
            </div>

            {/* Mobile-only properties toggle */}
            <div className="lg:hidden ml-auto">
                 <ToolButton title="Open Properties" icon="🎨" isActive={false} onClick={onTogglePropertiesPanel} />
            </div>
        </div>
    );
};