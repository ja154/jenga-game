
export type Tab = 'furniture' | 'materials' | 'lighting';
export type Tool = 'select' | 'move' | 'rotate' | 'scale' | 'wall';
export type View = '2d' | '3d' | 'vr';

export interface Notification {
    id: number;
    message: string;
}

export interface Wall {
    id: number;
    start: { x: number; y: number };
    end: { x: number; y: number };
}

export interface CatalogFurniture {
    type: string;
    name: string;
    price: string;
    brand?: string;
    icon: string;
    defaultSize: [number, number, number]; // width, depth, height
    colorClass: string;
}

export interface Dimension {
    width: number;
    depth: number;
    height: number;
}

export interface Position {
    left: number;
    bottom: number;
}

export interface PlacedFurniture extends CatalogFurniture {
    id: number;
    position: Position;
    rotation: number;
    dimensions: Dimension;
    color: string;
    material: string;
}