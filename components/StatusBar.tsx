
import React from 'react';
import type { RoomDimensions } from '../types';

interface StatusBarProps {
    itemCount: number;
    roomDimensions: RoomDimensions;
}

export const StatusBar: React.FC<StatusBarProps> = ({ itemCount, roomDimensions }) => {
    const roomArea = (roomDimensions.width * roomDimensions.depth / 10000).toFixed(1);

    return (
        <div className="absolute bottom-0 left-0 right-0 bg-black/50 backdrop-blur-md p-2.5 px-5 flex items-center gap-5 text-white text-xs z-10">
            <div className="status-item">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                <span>Auto-save enabled</span>
            </div>
            <div className="status-item">
                <span>Room: {roomArea}m² | Items: {itemCount}</span>
            </div>
            <div className="status-item">
                <span>FPS: 60</span>
            </div>
        </div>
    );
};
