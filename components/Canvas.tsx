import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import type { PlacedFurniture, CatalogFurniture, Position, Wall, Tool } from '../types';
import { WALL_HEIGHT } from '../constants';

interface CanvasProps {
    placedFurniture: PlacedFurniture[];
    selectedFurnitureId: number | null;
    onDrop: (item: CatalogFurniture, position: Position) => void;
    onSelectFurniture: (id: number | null) => void;
    onUpdateFurniture: (furniture: PlacedFurniture) => void;
    is3DView: boolean;
    walls: Wall[];
    activeTool: Tool;
    onAddWall: (start: { x: number, y: number }, end: { x: number, y: number }) => void;
}

interface InteractionState {
    type: 'move' | 'rotate' | 'scale';
    itemId: number;
    startX: number;
    startY: number;
    initialFurniture: PlacedFurniture;
    handle?: 'br' | 'tl' | 'tr' | 'bl' | 'rotate';
}

const Furniture3D: React.FC<{ data: PlacedFurniture; isSelected: boolean; onMouseDown: React.MouseEventHandler<HTMLDivElement>; }> = ({ data, isSelected, onMouseDown }) => {
    const style: React.CSSProperties = {
        width: `${data.dimensions.width}px`,
        height: `${data.dimensions.depth}px`,
        top: `${data.position.bottom}px`,
        left: `${data.position.left}px`,
        transform: `translateX(-50%) translateY(-50%) translateZ(${data.dimensions.height / 2}px) rotate(${data.rotation}deg)`,
        background: data.color,
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
        border: isSelected ? '3px solid white' : 'none',
        outline: isSelected ? '2px solid rgba(0,0,0,0.5)' : 'none',
        cursor: 'move',
    };
    
    return (
        <div
            onMouseDown={onMouseDown}
            className={`absolute transition-transform duration-100 rounded-lg ${data.colorClass}`}
            style={style}
        ></div>
    );
};

const Wall3D: React.FC<{ wall: Wall }> = ({ wall }) => {
    const dx = wall.end.x - wall.start.x;
    const dy = wall.end.y - wall.start.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    const midX = (wall.start.x + wall.end.x) / 2;
    const midY = (wall.start.y + wall.end.y) / 2;

    const style: React.CSSProperties = {
        width: `${length}px`,
        height: `${WALL_HEIGHT}px`,
        position: 'absolute',
        top: `${midY}px`,
        left: `${midX}px`,
        background: 'linear-gradient(to top, rgba(255,255,255,0.1), rgba(255,255,255,0.2))',
        border: '1px solid rgba(255,255,255,0.3)',
        transformOrigin: 'center center',
        transform: `translateX(-50%) translateY(-50%) rotate(${angle}deg) translateZ(${WALL_HEIGHT / 2}px) rotateX(90deg)`,
    };
    return <div style={style}></div>;
};

export const Canvas: React.FC<CanvasProps> = (props) => {
    const { placedFurniture, selectedFurnitureId, onDrop, onSelectFurniture, onUpdateFurniture, is3DView, walls, activeTool, onAddWall } = props;
    const canvasRef = useRef<HTMLDivElement>(null);
    const roomRef = useRef<HTMLDivElement>(null);
    const svgRef = useRef<SVGSVGElement>(null);
    
    const [isRotatingRoom, setIsRotatingRoom] = useState(false);
    const [roomRotation, setRoomRotation] = useState({ y: -30 });
    const rotationStartX = useRef(0);
    const [scale, setScale] = useState(1);
    
    const [drawingWallStart, setDrawingWallStart] = useState<{ x: number; y: number } | null>(null);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [interaction, setInteraction] = useState<InteractionState | null>(null);

    const getWallBounds = () => {
        if (walls.length === 0) return { minX: 0, minY: 0, width: 600, height: 400 };
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        walls.forEach(w => {
            minX = Math.min(minX, w.start.x, w.end.x);
            minY = Math.min(minY, w.start.y, w.end.y);
            maxX = Math.max(maxX, w.start.x, w.end.x);
            maxY = Math.max(maxY, w.start.y, w.end.y);
        });
        return { minX, minY, width: maxX - minX, height: maxY - minY };
    };
    
    const wallBounds = getWallBounds();

    useLayoutEffect(() => {
        const calculateScale = () => {
            if (canvasRef.current) {
                const { width: canvasWidth, height: canvasHeight } = canvasRef.current.getBoundingClientRect();
                const scaleX = (canvasWidth / (wallBounds.width + 100)) * 0.9;
                const scaleY = (canvasHeight / (wallBounds.height + 100)) * 0.9;
                setScale(Math.min(1.2, Math.max(0.1, Math.min(scaleX, scaleY))));
            }
        };
        calculateScale();
        const resizeObserver = new ResizeObserver(calculateScale);
        if (canvasRef.current) resizeObserver.observe(canvasRef.current);
        return () => { if (canvasRef.current) resizeObserver.unobserve(canvasRef.current) };
    }, [walls, wallBounds.width, wallBounds.height]);

    const getSVGMousePosition = (e: React.MouseEvent | MouseEvent | DragEvent): { x: number; y: number } => {
        if (!svgRef.current) return { x: 0, y: 0 };
        const svgPoint = svgRef.current.createSVGPoint();
        svgPoint.x = e.clientX;
        svgPoint.y = e.clientY;
        const transformedPoint = svgPoint.matrixTransform(svgRef.current.getScreenCTM()!.inverse());
        return { x: transformedPoint.x, y: transformedPoint.y };
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => e.preventDefault();

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const itemData = e.dataTransfer.getData('application/json');
        if (!itemData) return;
        const item: CatalogFurniture = JSON.parse(itemData);
        const pos = getSVGMousePosition(e);
        onDrop(item, { left: pos.x, bottom: pos.y });
    };

    const handleCanvasMouseDown = (e: React.MouseEvent) => {
        if (is3DView) {
            if (e.target === e.currentTarget && e.button === 0) {
                setIsRotatingRoom(true);
                rotationStartX.current = e.clientX;
            }
        } else if (activeTool === 'wall') {
            const pos = getSVGMousePosition(e);
            const snappedPos = { x: Math.round(pos.x / 10) * 10, y: Math.round(pos.y / 10) * 10 };
            setDrawingWallStart(snappedPos);
            setMousePos(snappedPos);
        }
    };
    
    const handleFurnitureMouseDown = (e: React.MouseEvent, item: PlacedFurniture, type: InteractionState['type'], handle?: InteractionState['handle']) => {
        e.stopPropagation();
        onSelectFurniture(item.id);

        if (activeTool === 'select') return;

        const interactionType = activeTool === 'move' ? 'move' : type;

        const pos = is3DView ? {x: e.clientX, y: e.clientY} : getSVGMousePosition(e);
        
        setInteraction({
            type: interactionType,
            itemId: item.id,
            startX: pos.x,
            startY: pos.y,
            initialFurniture: item,
            handle: handle
        });
    };

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (isRotatingRoom) {
                const deltaX = e.clientX - rotationStartX.current;
                setRoomRotation(prev => ({ y: prev.y + deltaX * 0.5 }));
                rotationStartX.current = e.clientX;
                return;
            }
            if (!interaction) {
                if(!is3DView && drawingWallStart) setMousePos(getSVGMousePosition(e));
                return;
            }

            const { type, startX, startY, initialFurniture, handle } = interaction;
            const currentPos = is3DView ? { x: e.clientX, y: e.clientY } : getSVGMousePosition(e);
            const dx = currentPos.x - startX;
            const dy = currentPos.y - startY;
            let updatedFurniture = { ...initialFurniture };

            switch (type) {
                case 'move':
                    updatedFurniture.position = {
                        left: initialFurniture.position.left + dx,
                        bottom: initialFurniture.position.bottom + dy,
                    };
                    break;
                case 'rotate':
                     const centerX = initialFurniture.position.left;
                     const centerY = initialFurniture.position.bottom;
                     const startAngle = Math.atan2(startY - centerY, startX - centerX) * (180 / Math.PI);
                     const currentAngle = Math.atan2(currentPos.y - centerY, currentPos.x - centerX) * (180 / Math.PI);
                     updatedFurniture.rotation = initialFurniture.rotation + (currentAngle - startAngle);
                    break;
                case 'scale':
                     const rad = (initialFurniture.rotation * Math.PI) / 180;
                     const cos = Math.cos(-rad);
                     const sin = Math.sin(-rad);
                     const rotatedDx = dx * cos - dy * sin;
                     const rotatedDy = dx * sin + dy * cos;

                     let { width, depth } = initialFurniture.dimensions;
                     let { left, bottom } = initialFurniture.position;

                     width += rotatedDx * (handle?.includes('r') ? 1 : -1) * 2;
                     depth += rotatedDy * (handle?.includes('b') ? 1 : -1) * 2;
                     
                     if (width > 20 && depth > 20) {
                        updatedFurniture.dimensions = { ...initialFurniture.dimensions, width, depth };
                     }
                    break;
            }
            onUpdateFurniture(updatedFurniture);
        };

        const handleMouseUp = (e: MouseEvent) => {
            setIsRotatingRoom(false);
            if (drawingWallStart) {
                const endPos = getSVGMousePosition(e);
                const snappedEndPos = { x: Math.round(endPos.x / 10) * 10, y: Math.round(endPos.y / 10) * 10 };
                if(Math.hypot(snappedEndPos.x-drawingWallStart.x, snappedEndPos.y-drawingWallStart.y) > 10) {
                    onAddWall(drawingWallStart, snappedEndPos);
                }
                setDrawingWallStart(null);
            }
            setInteraction(null);
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isRotatingRoom, interaction, drawingWallStart, onUpdateFurniture, onAddWall, is3DView]);

    const getCursor = () => {
        if (is3DView) return isRotatingRoom ? 'grabbing' : 'grab';
        if (interaction) {
            if (interaction.type === 'move') return 'grabbing';
            if (interaction.type === 'rotate') return 'grabbing';
            if (interaction.type === 'scale') return 'all-scroll'; // should be more specific but this works
        }
        if (activeTool === 'wall') return 'crosshair';
        return 'default';
    }
    
    const roomTransform = (isRotatingRoom || interaction) ? `rotateX(25deg) rotateY(${roomRotation.y}deg)` : undefined;
    const roomAnimationClass = !(isRotatingRoom || interaction) && is3DView ? 'animate-room-rotate' : '';

    return (
        <div
            ref={canvasRef}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onMouseDown={handleCanvasMouseDown}
            onClick={(e) => { if (e.target === canvasRef.current || e.target === svgRef.current) onSelectFurniture(null); }}
            className="w-full h-full relative overflow-hidden bg-indigo-900"
            style={{
                cursor: getCursor(),
                backgroundImage: 'linear-gradient(45deg, #1a1a2e 25%, #16213e 25%, #16213e 50%, #1a1a2e 50%, #1a1a2e 75%, #16213e 75%, #16213e)',
                backgroundSize: '20px 20px',
            }}
        >
            {is3DView ? (
                <div className="absolute top-1/2 left-1/2" style={{ transform: `translate(-50%, -50%) scale(${scale})`, transformOrigin: 'center center' }}>
                    <div
                        ref={roomRef}
                        className={`relative ${roomAnimationClass}`}
                        style={{
                            width: `${wallBounds.width}px`,
                            height: `${wallBounds.height}px`,
                            transformStyle: 'preserve-3d',
                            transform: `${roomTransform || ''} translateX(${-wallBounds.minX - wallBounds.width / 2}px) translateY(${-wallBounds.minY - wallBounds.height / 2}px)`,
                            animationPlayState: 'running',
                        }}
                    >
                        <div className="floor absolute" style={{
                             width: `${wallBounds.width}px`,
                             height: `${wallBounds.height}px`,
                             left: `${wallBounds.minX}px`,
                             top: `${wallBounds.minY}px`,
                             background: 'linear-gradient(to br, rgba(255,255,255,0.1), rgba(255,255,255,0.05))',
                             border: '2px solid rgba(255,255,255,0.3)'
                        }}></div>
                        
                        {walls.map(wall => <Wall3D key={wall.id} wall={wall} />)}
                        
                        <div className="absolute w-full h-full top-0 left-0" style={{ transform: 'translateZ(1px)' }}>
                            {placedFurniture.map(item => (
                                <Furniture3D
                                    key={item.id}
                                    data={item}
                                    isSelected={selectedFurnitureId === item.id}
                                    onMouseDown={(e) => {
                                        e.stopPropagation();
                                        handleFurnitureMouseDown(e, item, e.altKey ? 'rotate' : 'move');
                                    }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            ) : (
                 <svg
                    ref={svgRef}
                    width="100%"
                    height="100%"
                    onMouseDown={handleCanvasMouseDown}
                    viewBox={`${wallBounds.minX - 50} ${wallBounds.minY - 50} ${wallBounds.width + 100} ${wallBounds.height + 100}`}
                    preserveAspectRatio="xMidYMid meet"
                >
                    <defs>
                        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1"/>
                        </pattern>
                    </defs>
                    <rect x={`${wallBounds.minX - 50}`} y={`${wallBounds.minY - 50}`} width="100%" height="100%" fill="url(#grid)" />
                    
                    {walls.map(wall => (
                        <line
                            key={wall.id} x1={wall.start.x} y1={wall.start.y} x2={wall.end.x} y2={wall.end.y}
                            stroke="rgba(255, 255, 255, 0.8)" strokeWidth="5" strokeLinecap="round"
                        />
                    ))}
                    {drawingWallStart && (
                         <line
                            x1={drawingWallStart.x} y1={drawingWallStart.y} x2={Math.round(mousePos.x/10)*10} y2={Math.round(mousePos.y/10)*10}
                            stroke="rgba(255, 100, 100, 0.8)" strokeWidth="5" strokeDasharray="10 5" strokeLinecap="round"
                        />
                    )}

                    {placedFurniture.map(item => {
                        const isSelected = selectedFurnitureId === item.id;
                        const w = item.dimensions.width;
                        const h = item.dimensions.depth;
                        
                        return (
                            <g key={item.id} transform={`translate(${item.position.left}, ${item.position.bottom}) rotate(${item.rotation})`}>
                                <rect
                                    onMouseDown={(e) => handleFurnitureMouseDown(e, item, 'move')}
                                    width={w} height={h} x={-w / 2} y={-h / 2}
                                    fill={item.color}
                                    stroke={isSelected ? 'white' : 'rgba(0,0,0,0.5)'}
                                    strokeWidth={3 / (scale > 0.5 ? 1 : 1/scale)}
                                    style={{ cursor: activeTool === 'move' ? 'grab' : 'pointer' }}
                                />
                                <text x="0" y="0" textAnchor="middle" dominantBaseline="central" fill="white" fontSize="24" style={{ pointerEvents: 'none' }}>{item.icon}</text>
                                {isSelected && activeTool === 'scale' && (
                                    <>
                                        <circle onMouseDown={(e) => handleFurnitureMouseDown(e, item, 'scale', 'br')} cx={w/2} cy={h/2} r="8" fill="white" cursor="nwse-resize" />
                                        <circle onMouseDown={(e) => handleFurnitureMouseDown(e, item, 'scale', 'tl')} cx={-w/2} cy={-h/2} r="8" fill="white" cursor="nwse-resize" />
                                        <circle onMouseDown={(e) => handleFurnitureMouseDown(e, item, 'scale', 'tr')} cx={w/2} cy={-h/2} r="8" fill="white" cursor="nesw-resize" />
                                        <circle onMouseDown={(e) => handleFurnitureMouseDown(e, item, 'scale', 'bl')} cx={-w/2} cy={h/2} r="8" fill="white" cursor="nesw-resize" />
                                    </>
                                )}
                                {isSelected && activeTool === 'rotate' && (
                                    <>
                                        <line x1={0} y1={-h/2} x2={0} y2={-h/2-25} stroke="white" strokeWidth="2" />
                                        <circle onMouseDown={(e) => handleFurnitureMouseDown(e, item, 'rotate', 'rotate')} cx={0} cy={-h/2-25} r="8" fill="white" cursor="alias" />
                                    </>
                                )}
                            </g>
                        )
                    })}
                </svg>
            )}
        </div>
    );
};