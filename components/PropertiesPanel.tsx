import React from 'react';
import type { PlacedFurniture, Dimension, RoomDimensions } from '../types';
import { COLOR_SWATCHES, MATERIALS } from '../constants';

interface PropertiesPanelProps {
    selectedFurniture: PlacedFurniture | null;
    onUpdateFurniture: (updatedFurniture: PlacedFurniture) => void;
    onDuplicate: () => void;
    onSave: () => void;
    isOpen: boolean;
    onClose: () => void;
    roomDimensions: RoomDimensions;
    onUpdateRoomDimensions: (newDimensions: RoomDimensions) => void;
}

const FurnitureProperties: React.FC<{
    furniture: PlacedFurniture;
    onUpdate: (updatedFurniture: PlacedFurniture) => void;
    onDuplicate: () => void;
    onSave: () => void;
}> = ({ furniture, onUpdate, onDuplicate, onSave }) => {

    const handleDimensionChange = (axis: keyof Dimension, value: string) => {
        const newDimensions = { ...furniture.dimensions, [axis]: Number(value) || 0 };
        onUpdate({ ...furniture, dimensions: newDimensions });
    };

    const handleInputChange = <K extends keyof PlacedFurniture,>(key: K, value: PlacedFurniture[K]) => {
        onUpdate({ ...furniture, [key]: value });
    };

    return (
         <div className="p-5 overflow-y-auto h-full flex flex-col">
            <div className="flex-grow">
                <h2 className="text-white text-lg font-semibold mb-5">Object Properties</h2>
                
                <PropertyGroup label="Name">
                    <input
                        type="text"
                        className="property-input"
                        value={furniture.name}
                        onChange={(e) => handleInputChange('name', e.target.value)}
                    />
                </PropertyGroup>

                <PropertyGroup label="Dimensions (cm)">
                    <div className="flex gap-2.5">
                        <input type="number" className="property-input" placeholder="W" value={furniture.dimensions.width} onChange={e => handleDimensionChange('width', e.target.value)} />
                        <input type="number" className="property-input" placeholder="D" value={furniture.dimensions.depth} onChange={e => handleDimensionChange('depth', e.target.value)} />
                        <input type="number" className="property-input" placeholder="H" value={furniture.dimensions.height} onChange={e => handleDimensionChange('height', e.target.value)} />
                    </div>
                </PropertyGroup>
                
                <PropertyGroup label="Material">
                    <select className="property-input" value={furniture.material} onChange={e => handleInputChange('material', e.target.value)}>
                        {MATERIALS.map(mat => <option key={mat}>{mat}</option>)}
                    </select>
                </PropertyGroup>

                <PropertyGroup label="Color">
                    <div className="flex flex-wrap gap-2.5">
                        {COLOR_SWATCHES.map(color => (
                            <div
                                key={color}
                                onClick={() => handleInputChange('color', color)}
                                className={`w-10 h-10 rounded-lg cursor-pointer transition-all duration-300 border-2 ${furniture.color === color ? 'border-white scale-110 shadow-lg' : 'border-transparent hover:scale-110'}`}
                                style={{ background: color }}
                            ></div>
                        ))}
                    </div>
                </PropertyGroup>

                 <PropertyGroup label="BIM Classification">
                    <input type="text" className="property-input bg-white/5" value="IFC: IfcFurnishingElement" readOnly />
                </PropertyGroup>
            </div>

            <div className="flex gap-2.5 mt-8">
                <button className="btn-secondary" onClick={onDuplicate}>Duplicate</button>
                <button className="btn-primary" onClick={onSave}>Save Project</button>
            </div>
        </div>
    );
};

const RoomProperties: React.FC<{
    dimensions: RoomDimensions,
    onUpdate: (dims: RoomDimensions) => void,
}> = ({ dimensions, onUpdate }) => {
    
    const handleChange = (axis: keyof RoomDimensions, value: string) => {
        const numValue = Number(value);
        if (numValue > 0) {
            onUpdate({ ...dimensions, [axis]: numValue });
        }
    };

    return (
        <div className="p-5 overflow-y-auto">
            <h2 className="text-white text-lg font-semibold mb-5">Room Properties</h2>
            
            <PropertyGroup label="Dimensions (cm)">
                <div className="flex gap-2.5">
                    <input type="number" className="property-input" placeholder="W" value={dimensions.width} onChange={e => handleChange('width', e.target.value)} />
                    <input type="number" className="property-input" placeholder="D" value={dimensions.depth} onChange={e => handleChange('depth', e.target.value)} />
                </div>
            </PropertyGroup>
             <PropertyGroup label="Wall Height (cm)">
                <div className="flex gap-2.5">
                    <input type="number" className="property-input" placeholder="H" value={dimensions.height} onChange={e => handleChange('height', e.target.value)} />
                </div>
            </PropertyGroup>

            <div className="mt-8 p-4 bg-white/5 rounded-lg text-sm text-white/70">
                <p>Select an object in the scene to edit its properties, or drag new items from the left panel.</p>
            </div>
        </div>
    );
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = (props) => {
    const { selectedFurniture, onUpdateFurniture, onDuplicate, onSave, isOpen, onClose, roomDimensions, onUpdateRoomDimensions } = props;

    return (
        <>
            <aside className={`fixed lg:relative inset-y-0 right-0 w-80 bg-white/10 backdrop-blur-xl border-l border-white/20 z-40 transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'} lg:translate-x-0`}>
                {selectedFurniture ? (
                    <FurnitureProperties 
                        furniture={selectedFurniture}
                        onUpdate={onUpdateFurniture}
                        onDuplicate={onDuplicate}
                        onSave={onSave}
                    />
                ) : (
                    <RoomProperties 
                        dimensions={roomDimensions}
                        onUpdate={onUpdateRoomDimensions}
                    />
                )}
            </aside>
            {isOpen && <div onClick={onClose} className="fixed inset-0 bg-black/60 z-30 lg:hidden" aria-hidden="true" />}
        </>
    );
};

const PropertyGroup: React.FC<{ label: string, children: React.ReactNode }> = ({ label, children }) => (
    <div className="mb-6">
        <label className="block text-white/80 text-xs font-bold uppercase tracking-wider mb-2.5">{label}</label>
        {children}
    </div>
);
