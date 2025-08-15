import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import type { PlacedFurniture, CatalogFurniture, Position, RoomDimensions } from '../types';

interface CanvasProps {
    placedFurniture: PlacedFurniture[];
    selectedFurnitureId: number | null;
    onDrop: (item: CatalogFurniture, position: Position) => void;
    onSelectFurniture: (id: number | null) => void;
    is3DView: boolean;
    roomDimensions: RoomDimensions;
}

const Furniture3D: React.FC<{ data: PlacedFurniture; isSelected: boolean; onClick: (e: React.MouseEvent) => void; }> = ({ data, isSelected, onClick }) => {
    const style: React.CSSProperties = {
        width: `${data.dimensions.width}px`,
        height: `${data.dimensions.depth}px`,
        bottom: `${data.position.bottom}px`,
        left: `${data.position.left}px`,
        background: data.color,
        transform: `translateZ(${data.dimensions.height / 2}px) rotate(${data.rotation}deg)`,
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
        border: isSelected ? '3px solid white' : 'none',
        outline: isSelected ? '2px solid rgba(0,0,0,0.5)' : 'none',
    };
    
    return (
        <div
            onClick={onClick}
            className={`absolute transition-all duration-500 cursor-move rounded-lg ${data.colorClass}`}
            style={style}
        ></div>
    );
};


export const Canvas: React.FC<CanvasProps> = ({ placedFurniture, selectedFurnitureId, onDrop, onSelectFurniture, is3DView, roomDimensions }) => {
    const canvasRef = useRef<HTMLDivElement>(null);
    const roomRef = useRef<HTMLDivElement>(null);
    const [isRotating, setIsRotating] = useState(false);
    const [rotation, setRotation] = useState({ y: -30 });
    const startX = useRef(0);
    const [scale, setScale] = useState(1);

    useLayoutEffect(() => {
        const calculateScale = () => {
            if (canvasRef.current) {
                const { width, height } = canvasRef.current.getBoundingClientRect();
                const baseWidth = roomDimensions.width; 
                const baseHeight = roomDimensions.depth;
                
                const scaleX = (width / baseWidth) * 0.9;
                const scaleY = (height / baseHeight) * 0.9;
                
                setScale(Math.min(1.2, Math.max(0.1, Math.min(scaleX, scaleY))));
            }
        };

        calculateScale();

        const resizeObserver = new ResizeObserver(calculateScale);
        if (canvasRef.current) {
            resizeObserver.observe(canvasRef.current);
        }

        return () => {
            if (canvasRef.current) {
                resizeObserver.unobserve(canvasRef.current);
            }
        }
    }, [roomDimensions]);


    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const itemData = e.dataTransfer.getData('application/json');
        if (itemData && canvasRef.current) {
            const item: CatalogFurniture = JSON.parse(itemData);
            
            const rect = canvasRef.current.getBoundingClientRect();
            const dropX = (e.clientX - rect.left) / scale;
            const dropY = (e.clientY - rect.top) / scale;
            
            const roomCenterX = rect.width / 2 / scale;
            const roomCenterY = rect.height / 2 / scale;
            
            onDrop(item, { left: dropX - (item.defaultSize[0]/2), bottom: dropY - (item.defaultSize[1]/2) });
        }
    };

    const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget && e.button === 0) { // Only rotate on left click
             setIsRotating(true);
             startX.current = e.clientX;
        }
    };
    
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (!isRotating) return;
            const deltaX = e.clientX - startX.current;
            setRotation(prev => ({ y: prev.y + deltaX * 0.5 }));
            startX.current = e.clientX;
        };

        const handleMouseUp = () => {
            setIsRotating(false);
        };

        if (isRotating) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isRotating]);

    const roomTransform = isRotating
        ? `rotateX(25deg) rotateY(${rotation.y}deg)`
        : undefined;

    const roomAnimationClass = !isRotating && is3DView ? 'animate-room-rotate' : '';

    return (
        <div
            ref={canvasRef}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={(e) => {
                 if (e.target === canvasRef.current) onSelectFurniture(null);
            }}
            className="w-full h-full relative overflow-hidden bg-indigo-900 cursor-grab active:cursor-grabbing"
            style={{
              backgroundImage: 'linear-gradient(45deg, #1a1a2e 25%, #16213e 25%, #16213e 50%, #1a1a2e 50%, #1a1a2e 75%, #16213e 75%, #16213e)',
              backgroundSize: '20px 20px',
            }}
        >
            <div
                 className="absolute top-1/2 left-1/2"
                 style={{
                     transform: `translate(-50%, -50%) scale(${scale})`,
                     transformOrigin: 'center center',
                 }}
            >
                <div
                    ref={roomRef}
                    onMouseDown={handleMouseDown}
                    className={`relative ${roomAnimationClass}`}
                    style={{
                        width: `${roomDimensions.width}px`,
                        height: `${roomDimensions.depth}px`,
                        transformStyle: 'preserve-3d',
                        transform: roomTransform,
                        animationPlayState: is3DView ? 'running' : 'paused',
                    }}
                >
                    <div className="floor absolute w-full h-full bg-gradient-to-br from-white/10 to-white/5 border-2 border-white/30"></div>
                    
                    {/* Walls */}
                    <div className="wall absolute bg-gradient-to-br from-white/20 to-white/5 border border-white/30" style={{ 
                        width: `${roomDimensions.width}px`, 
                        height: `${roomDimensions.height}px`,
                        transformOrigin: 'bottom', 
                        transform: `translateY(-${roomDimensions.depth / 2}px) translateZ(${roomDimensions.height / 2}px) rotateX(90deg)` 
                    }}></div>
                    <div className="wall absolute bg-gradient-to-br from-white/20 to-white/5 border border-white/30" style={{ 
                        width: `${roomDimensions.depth}px`, 
                        height: `${roomDimensions.height}px`,
                        transformOrigin: 'left', 
                        transform: `translateX(-${roomDimensions.width / 2}px) translateZ(${roomDimensions.height / 2}px) rotateY(-90deg)`
                    }}></div>
                    
                    <div className="absolute w-full h-full top-0 left-0">
                        {placedFurniture.map(item => (
                            <Furniture3D
                                key={item.id}
                                data={item}
                                isSelected={selectedFurnitureId === item.id}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onSelectFurniture(item.id)
                                }}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};
