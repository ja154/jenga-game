import React, { useState, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { MainArea } from './components/MainArea';
import { PropertiesPanel } from './components/PropertiesPanel';
import { LoadingOverlay } from './components/LoadingOverlay';
import { Notification } from './components/Notification';
import { getAIDesignSuggestion } from './services/geminiService';
import type { CatalogFurniture, PlacedFurniture, Tab, Tool, View, Notification as NotificationType, Position, RoomDimensions } from './types';
import { CATALOG_FURNITURE, INITIAL_FURNITURE, INITIAL_ROOM_DIMENSIONS } from './constants';

const useResponsive = () => {
    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
    useEffect(() => {
        const handleResize = () => setIsMobile(window.innerWidth < 1024);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);
    return isMobile;
};

const App: React.FC = () => {
    const [activeTab, setActiveTab] = useState<Tab>('furniture');
    const [activeTool, setActiveTool] = useState<Tool>('select');
    const [activeView, setActiveView] = useState<View>('3d');
    const [isLoading, setIsLoading] = useState(false);
    const [notifications, setNotifications] = useState<NotificationType[]>([]);
    const [placedFurniture, setPlacedFurniture] = useState<PlacedFurniture[]>(INITIAL_FURNITURE);
    const [selectedFurnitureId, setSelectedFurnitureId] = useState<number | null>(null);
    const [roomDimensions, setRoomDimensions] = useState<RoomDimensions>(INITIAL_ROOM_DIMENSIONS);

    const isMobile = useResponsive();
    const [isSidebarOpen, setIsSidebarOpen] = useState(!isMobile);
    const [isPropertiesPanelOpen, setIsPropertiesPanelOpen] = useState(!isMobile);

    useEffect(() => {
        if (isMobile) {
            setIsSidebarOpen(false);
            setIsPropertiesPanelOpen(false);
        } else {
            setIsSidebarOpen(true);
            setIsPropertiesPanelOpen(true);
        }
    }, [isMobile]);

    const showNotification = useCallback((message: string) => {
        const id = Date.now();
        setNotifications(prev => [...prev, { id, message }]);
        setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== id));
        }, 2500);
    }, []);

    useEffect(() => {
        showNotification('Welcome to HomeSpace3D! Adjust room dimensions in the right panel.');
    }, [showNotification]);

    const handleDrop = (item: CatalogFurniture, position: Position) => {
        const newFurniture: PlacedFurniture = {
            id: Date.now(),
            ...item,
            position,
            rotation: 0,
            dimensions: { width: item.defaultSize[0], depth: item.defaultSize[1], height: item.defaultSize[2] },
            color: '#667eea',
            material: 'Fabric - Velvet',
        };
        setPlacedFurniture(prev => [...prev, newFurniture]);
        showNotification(`Added ${item.name} to scene`);
    };

    const handleSelectFurniture = (id: number | null) => {
        setSelectedFurnitureId(id);
    };

    const handleUpdateFurniture = (updatedFurniture: PlacedFurniture) => {
        setPlacedFurniture(prev =>
            prev.map(f => (f.id === updatedFurniture.id ? updatedFurniture : f))
        );
    };

    const handleDuplicate = () => {
        const selected = placedFurniture.find(f => f.id === selectedFurnitureId);
        if (selected) {
            const duplicatedItem: PlacedFurniture = {
                ...selected,
                id: Date.now(),
                position: { left: selected.position.left + 20, bottom: selected.position.bottom + 20 }
            };
            setPlacedFurniture(prev => [...prev, duplicatedItem]);
            setSelectedFurnitureId(duplicatedItem.id);
            showNotification('Object duplicated');
        }
    };
    
    const handleSaveChanges = () => {
        showNotification('Project saved');
    }

    const startRender = () => {
        setIsLoading(true);
        setTimeout(() => {
            setIsLoading(false);
            showNotification('4K render complete! View in gallery');
        }, 3000);
    };

    const openAIAssistant = async () => {
        setIsLoading(true);
        try {
            const furnitureNames = placedFurniture.map(f => f.name);
            const suggestion = await getAIDesignSuggestion(furnitureNames);
            showNotification(`AI Assistant: "${suggestion}"`);
        } catch (error) {
            console.error("AI Assistant error:", error);
            showNotification("Sorry, the AI assistant is currently unavailable.");
        } finally {
            setIsLoading(false);
        }
    };

    const selectedFurniture = placedFurniture.find(f => f.id === selectedFurnitureId) || null;

    return (
        <div className="flex h-screen bg-white/5 backdrop-blur-sm text-white font-sans overflow-hidden">
            <Sidebar
                activeTab={activeTab}
                onSwitchTab={setActiveTab}
                catalogFurniture={CATALOG_FURNITURE}
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
            />
            <MainArea
                activeTool={activeTool}
                onSelectTool={setActiveTool}
                activeView={activeView}
                onSetView={setActiveView}
                placedFurniture={placedFurniture}
                selectedFurnitureId={selectedFurnitureId}
                onDrop={handleDrop}
                onSelectFurniture={handleSelectFurniture}
                onStartRender={startRender}
                onOpenAIAssistant={openAIAssistant}
                onUndo={() => showNotification('Undo action')}
                onRedo={() => showNotification('Redo action')}
                onToggleSidebar={() => setIsSidebarOpen(o => !o)}
                onTogglePropertiesPanel={() => setIsPropertiesPanelOpen(o => !o)}
                roomDimensions={roomDimensions}
            />
            <PropertiesPanel
                selectedFurniture={selectedFurniture}
                onUpdateFurniture={handleUpdateFurniture}
                onDuplicate={handleDuplicate}
                onSave={handleSaveChanges}
                isOpen={isPropertiesPanelOpen}
                onClose={() => setIsPropertiesPanelOpen(false)}
                roomDimensions={roomDimensions}
                onUpdateRoomDimensions={setRoomDimensions}
            />

            <LoadingOverlay isActive={isLoading} />
            
            <div className="fixed bottom-20 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-[10000]">
                {notifications.map(note => (
                    <Notification key={note.id} message={note.message} />
                ))}
            </div>
        </div>
    );
};

export default App;
