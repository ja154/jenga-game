import React from 'react';
import { Toolbar } from './Toolbar';
import { Canvas } from './Canvas';
import { StatusBar } from './StatusBar';
import type { Tool, View, PlacedFurniture, CatalogFurniture, Position, Wall } from '../types';

interface MainAreaProps {
    activeTool: Tool;
    onSelectTool: (tool: Tool) => void;
    activeView: View;
    onSetView: (view: View) => void;
    placedFurniture: PlacedFurniture[];
    selectedFurnitureId: number | null;
    onDrop: (item: CatalogFurniture, position: Position) => void;
    onSelectFurniture: (id: number | null) => void;
    onUpdateFurniture: (furniture: PlacedFurniture) => void;
    onStartRender: () => void;
    onOpenAIAssistant: () => void;
    onUndo: () => void;
    onRedo: () => void;
    onToggleSidebar: () => void;
    onTogglePropertiesPanel: () => void;
    walls: Wall[];
    onAddWall: (start: { x: number, y: number }, end: { x: number, y: number }) => void;
}

export const MainArea: React.FC<MainAreaProps> = (props) => {
    return (
        <div className="flex-1 flex flex-col relative">
            <Toolbar
                activeTool={props.activeTool}
                onSelectTool={props.onSelectTool}
                activeView={props.activeView}
                onSetView={props.onSetView}
                onUndo={props.onUndo}
                onRedo={props.onRedo}
                onToggleSidebar={props.onToggleSidebar}
                onTogglePropertiesPanel={props.onTogglePropertiesPanel}
            />

            <div className="flex-1 relative overflow-hidden">
                <Canvas
                    placedFurniture={props.placedFurniture}
                    selectedFurnitureId={props.selectedFurnitureId}
                    onDrop={props.onDrop}
                    onSelectFurniture={props.onSelectFurniture}
                    onUpdateFurniture={props.onUpdateFurniture}
                    is3DView={props.activeView === '3d'}
                    walls={props.walls}
                    activeTool={props.activeTool}
                    onAddWall={props.onAddWall}
                />

                <div className="absolute bottom-8 right-8 flex flex-col gap-4">
                     <FabButton onClick={props.onStartRender} title="Render 4K" className="render">
                        <span>📸</span>
                    </FabButton>
                    <FabButton onClick={props.onOpenAIAssistant} title="AI Assistant" className="ai">
                        <span>✨</span>
                    </FabButton>
                </div>
                
                <StatusBar 
                    itemCount={props.placedFurniture.length} 
                    wallCount={props.walls.length}
                />
            </div>
        </div>
    );
};

const FabButton: React.FC<{ onClick: () => void; title: string; className: string; children: React.ReactNode }> = ({
    onClick,
    title,
    className,
    children,
}) => {
    const baseClasses = "w-14 h-14 rounded-full text-white border-none cursor-pointer flex items-center justify-center text-2xl shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-2xl";
    const variantClasses = {
        render: "bg-gradient-to-br from-pink-400 to-red-500",
        ai: "bg-gradient-to-br from-cyan-400 to-blue-500",
    };
    return (
        <button
            onClick={onClick}
            title={title}
            className={`${baseClasses} ${className === 'render' ? variantClasses.render : variantClasses.ai}`}
        >
            {children}
        </button>
    )
}