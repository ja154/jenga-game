import React from 'react';
import type { Tab, CatalogFurniture } from '../types';

interface SidebarProps {
    activeTab: Tab;
    onSwitchTab: (tab: Tab) => void;
    catalogFurniture: CatalogFurniture[];
    isOpen: boolean;
    onClose: () => void;
}

const FurnitureItem: React.FC<{ item: CatalogFurniture }> = ({ item }) => {
    const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
        e.dataTransfer.setData('application/json', JSON.stringify(item));
    };

    return (
        <div
            draggable
            onDragStart={handleDragStart}
            className="group relative bg-white/10 rounded-xl p-4 cursor-grab transition-all duration-300 hover:bg-white/20 hover:-translate-y-1 hover:shadow-2xl"
        >
            {item.brand && (
                <span className="absolute top-2.5 right-2.5 bg-black/50 text-white px-1.5 py-0.5 rounded-md text-[10px] font-bold">
                    {item.brand}
                </span>
            )}
            <div className="w-full h-20 bg-white/10 rounded-lg flex items-center justify-center text-4xl mb-2.5">
                {item.icon}
            </div>
            <div className="text-white text-sm font-medium mb-1 truncate">{item.name}</div>
            <div className="text-white/70 text-xs">{item.price}</div>
        </div>
    );
};

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onSwitchTab, catalogFurniture, isOpen, onClose }) => {
    const tabs: { id: Tab, name: string }[] = [
        { id: 'furniture', name: 'Furniture' },
        { id: 'materials', name: 'Materials' },
        { id: 'lighting', name: 'Lighting' },
    ];

    return (
        <>
            <aside className={`fixed lg:relative inset-y-0 left-0 w-80 bg-white/10 backdrop-blur-xl border-r border-white/20 flex flex-col overflow-hidden z-40 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
                <div className="p-5 bg-white/5 border-b border-white/10">
                    <h1 className="text-white text-2xl font-bold flex items-center gap-2.5">
                        HomeSpace3D
                        <span className="bg-gradient-to-br from-pink-400 to-red-500 px-2 py-0.5 rounded-full text-xs font-semibold">
                            PRO
                        </span>
                    </h1>
                </div>

                <div className="p-2.5 flex gap-2.5 bg-black/10">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => onSwitchTab(tab.id)}
                            className={`flex-1 p-2.5 rounded-lg font-medium text-white transition-all duration-300 ${
                                activeTab === tab.id
                                    ? 'bg-white/25 -translate-y-0.5 shadow-lg'
                                    : 'bg-white/10 hover:bg-white/15'
                            }`}
                        >
                            {tab.name}
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-y-auto p-5">
                    <div className="mb-8">
                        <div className="text-white/90 text-sm font-semibold uppercase tracking-wider mb-4">Living Room</div>
                        <div className="grid grid-cols-2 gap-4">
                            {catalogFurniture.filter(item => ['sofa', 'chair', 'table', 'lamp'].includes(item.type)).map(item => (
                                <FurnitureItem key={item.type} item={item} />
                            ))}
                        </div>
                    </div>
                    <div className="mb-8">
                        <div className="text-white/90 text-sm font-semibold uppercase tracking-wider mb-4">Storage</div>
                        <div className="grid grid-cols-2 gap-4">
                            {catalogFurniture.filter(item => ['shelf', 'cabinet'].includes(item.type)).map(item => (
                                <FurnitureItem key={item.type} item={item} />
                            ))}
                        </div>
                    </div>
                </div>
            </aside>
            {isOpen && <div onClick={onClose} className="fixed inset-0 bg-black/60 z-30 lg:hidden" aria-hidden="true" />}
        </>
    );
};
