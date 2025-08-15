
import type { CatalogFurniture, PlacedFurniture, Wall } from './types';

export const CATALOG_FURNITURE: CatalogFurniture[] = [
    { type: 'sofa', name: 'Modern Sofa', price: '$899', brand: 'IKEA', icon: '🛋️', defaultSize: [200, 90, 85], colorClass: 'bg-gradient-to-br from-indigo-500 to-purple-600' },
    { type: 'chair', name: 'Accent Chair', price: '$1,299', brand: 'Herman Miller', icon: '🪑', defaultSize: [70, 75, 90], colorClass: 'bg-gradient-to-br from-cyan-400 to-blue-500' },
    { type: 'table', name: 'Coffee Table', price: '$449', icon: '🪵', defaultSize: [120, 60, 45], colorClass: 'bg-gradient-to-br from-pink-400 to-red-500' },
    { type: 'lamp', name: 'Floor Lamp', price: '$199', brand: 'West Elm', icon: '💡', defaultSize: [40, 40, 160], colorClass: 'bg-gradient-to-br from-yellow-300 to-orange-400' },
    { type: 'shelf', name: 'Bookshelf', price: '$349', icon: '📚', defaultSize: [80, 30, 180], colorClass: 'bg-gradient-to-br from-green-400 to-teal-500' },
    { type: 'cabinet', name: 'TV Cabinet', price: '$599', icon: '🗄️', defaultSize: [180, 40, 50], colorClass: 'bg-gradient-to-br from-gray-500 to-gray-700' },
];

export const INITIAL_FURNITURE: PlacedFurniture[] = [
    {
        id: 1,
        type: 'sofa', name: 'Modern Sofa', price: '$899', brand: 'IKEA', icon: '🛋️', defaultSize: [200, 90, 85],
        position: { left: 150, bottom: 80 },
        rotation: 0,
        dimensions: { width: 150, depth: 60, height: 60 },
        color: '#667eea',
        material: 'Fabric - Velvet',
        colorClass: 'bg-gradient-to-br from-indigo-500 to-purple-600'
    },
    {
        id: 2,
        type: 'table', name: 'Coffee Table', price: '$449', icon: '🪵', defaultSize: [120, 60, 45],
        position: { left: 150, bottom: 200 },
        rotation: 0,
        dimensions: { width: 80, depth: 40, height: 40 },
        color: '#f5576c',
        material: 'Wood - Oak',
        colorClass: 'bg-gradient-to-br from-pink-400 to-red-500'
    },
    {
        id: 3,
        type: 'chair', name: 'Accent Chair', price: '$1,299', brand: 'Herman Miller', icon: '🪑', defaultSize: [70, 75, 90],
        position: { left: 400, bottom: 150 },
        rotation: -30,
        dimensions: { width: 40, depth: 50, height: 50 },
        color: '#4facfe',
        material: 'Leather - Black',
        colorClass: 'bg-gradient-to-br from-cyan-400 to-blue-500'
    },
];

export const INITIAL_WALLS: Wall[] = [
    { id: 1, start: { x: 50, y: 50 }, end: { x: 550, y: 50 } },
    { id: 2, start: { x: 550, y: 50 }, end: { x: 550, y: 350 } },
    { id: 3, start: { x: 550, y: 350 }, end: { x: 50, y: 350 } },
    { id: 4, start: { x: 50, y: 350 }, end: { x: 50, y: 50 } },
    // an interior wall
    { id: 5, start: { x: 250, y: 50 }, end: { x: 250, y: 200 } },
];

export const WALL_HEIGHT = 250;

export const COLOR_SWATCHES = [
    '#667eea', '#764ba2', '#f093fb', '#f5576c', '#4facfe', '#00f2fe', '#43e97b', '#38f9d7'
];

export const MATERIALS = [
    'Fabric - Velvet', 'Leather - Brown', 'Fabric - Linen', 'Synthetic - Microfiber', 'Wood - Oak', 'Metal - Chrome'
];