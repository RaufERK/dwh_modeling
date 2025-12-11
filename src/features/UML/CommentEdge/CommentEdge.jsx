import React, { useMemo } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  useEdges,
} from '@xyflow/react';
import CommentEdgeButton from '../CommentEdgeButton/CommentEdgeButton';
import { useSelector } from 'react-redux';

// Константы для настройки
const VERTICAL_OFFSET_STEP = 30; // Шаг смещения между линиями
const MAX_RADIUS = 10; // Максимальный радиус скругления
const BUMP_HEIGHT = 12; // Высота бугорка при пересечении
const BUMP_WIDTH = 20; // Ширина бугорка при пересечении

export default function CommentEdge(props) {
  const {
    id,
    source,
    target,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style = {},
    data
  } = props;

  const layers = useSelector((state) => state.layers.layers);
  const isHidden = !layers.filter(layer => layer.id == 'overflows')[0].status;
  const allEdges = useEdges();

  // Функция для расчета смещения вертикального участка
  const calculateVerticalOffset = useMemo(() => {
    try {
      // Находим все edges между этими узлами
      const sameConnectionEdges = allEdges.filter(edge => 
        edge.source === source && edge.target === target
      );

      if (sameConnectionEdges.length <= 1) return 0;

      // Сортируем по ID для consistent порядка
      const sortedEdges = [...sameConnectionEdges].sort((a, b) => a.id.localeCompare(b.id));
      const currentIndex = sortedEdges.findIndex(edge => edge.id === id);
      
      if (currentIndex === -1) return 0;

      return (currentIndex - (sortedEdges.length - 1) / 2) * VERTICAL_OFFSET_STEP;

    } catch (error) {
      console.error('Error calculating edge offset:', error);
      return 0;
    }
  }, [allEdges, id, source, target]);

  // Функция для определения пересечений с другими edges
  const findIntersections = useMemo(() => {
    const intersections = [];
    const currentOffset = calculateVerticalOffset;
    const midX = (sourceX + targetX) / 2;
    const verticalX = midX - currentOffset;

    // Проверяем пересечения со всеми другими edges
    allEdges.forEach(otherEdge => {
      if (otherEdge.id === id) return; // Пропускаем текущий edge

      // Простая проверка: если вертикальные линии близки по X и пересекаются по Y
      const otherMidX = (otherEdge.sourceX + otherEdge.targetX) / 2;
      const otherOffset = allEdges.filter(e => 
        e.source === otherEdge.source && e.target === otherEdge.target
      ).findIndex(e => e.id === otherEdge.id) * VERTICAL_OFFSET_STEP;
      
      const otherVerticalX = otherMidX - otherOffset;

      if (Math.abs(verticalX - otherVerticalX) < 10) {
        // Линии близки по X, проверяем пересечение по Y
        const minY = Math.min(sourceY, targetY);
        const maxY = Math.max(sourceY, targetY);
        const otherMinY = Math.min(otherEdge.sourceY, otherEdge.targetY);
        const otherMaxY = Math.max(otherEdge.sourceY, otherEdge.targetY);

        if (minY < otherMaxY && maxY > otherMinY) {
          // Есть пересечение по Y
          intersections.push({
            y: (Math.max(minY, otherMinY) + Math.min(maxY, otherMaxY)) / 2,
            direction: currentOffset > otherOffset ? 'over' : 'under'
          });
        }
      }
    });

    return intersections;
  }, [allEdges, id, sourceX, targetX, sourceY, targetY, calculateVerticalOffset]);

  // Модифицируем координаты для смещения вертикального участка с бугорками
  const modifiedCoords = useMemo(() => {
    const midX = (sourceX + targetX) / 2;
    const offset = calculateVerticalOffset;
    const verticalX = midX - offset;

    // Вычисляем высоту вертикального участка
    const verticalHeight = Math.abs(targetY - sourceY);
    
    // Вычисляем адаптивный радиус
    let adaptiveRadius = MAX_RADIUS;
    if (verticalHeight <= 2 * MAX_RADIUS) {
      adaptiveRadius = MAX_RADIUS * (verticalHeight / (2 * MAX_RADIUS));
      adaptiveRadius = Math.max(0, Math.round(adaptiveRadius));
    }

    // Если есть пересечения, добавляем бугорки
    if (findIntersections.length > 0 && adaptiveRadius >= 1) {
      const isSourceTop = sourceY < targetY;
      let path = `M ${sourceX},${sourceY} H ${verticalX - adaptiveRadius} `;
      
      // Первое скругление
      path += `Q ${verticalX},${sourceY} ${verticalX},${sourceY + adaptiveRadius * (isSourceTop ? 1 : -1)} `;
      
      // Добавляем бугорки для каждого пересечения
      findIntersections.forEach((intersection, index) => {
        const bumpCenterY = intersection.y;
        const bumpDirection = intersection.direction === 'over' ? 1 : -1;
        
        path += `V ${bumpCenterY - BUMP_HEIGHT/2 * bumpDirection} `;
        path += `C ${verticalX},${bumpCenterY - BUMP_HEIGHT/2 * bumpDirection} `;
        path += `${verticalX - BUMP_WIDTH/2},${bumpCenterY - BUMP_HEIGHT * bumpDirection} `;
        path += `${verticalX},${bumpCenterY - BUMP_HEIGHT * bumpDirection} `;
        path += `C ${verticalX + BUMP_WIDTH/2},${bumpCenterY - BUMP_HEIGHT * bumpDirection} `;
        path += `${verticalX},${bumpCenterY - BUMP_HEIGHT/2 * bumpDirection} `;
        path += `${verticalX},${bumpCenterY - BUMP_HEIGHT/2 * bumpDirection} `;
        path += `V ${bumpCenterY + BUMP_HEIGHT/2 * bumpDirection} `;
      });
      
      // Последнее скругление и завершение пути
      path += `V ${targetY - adaptiveRadius * (isSourceTop ? 1 : -1)} `;
      path += `Q ${verticalX},${targetY} ${verticalX + adaptiveRadius},${targetY} `;
      path += `H ${targetX}`;

      return {
        customPath: path,
        labelX: verticalX,
        labelY: (sourceY + targetY) / 2
      };
    }

    // Стандартный путь без бугорков
    if (adaptiveRadius < 1) {
      return {
        customPath: `M ${sourceX},${sourceY} H ${verticalX} V ${targetY} H ${targetX}`,
        labelX: verticalX,
        labelY: (sourceY + targetY) / 2
      };
    }

    const isSourceTop = sourceY < targetY;
    return {
      customPath: `M ${sourceX},${sourceY} 
                  H ${verticalX - adaptiveRadius} 
                  Q ${verticalX},${sourceY} ${verticalX},${sourceY + adaptiveRadius * (isSourceTop ? 1 : -1)}
                  V ${targetY - adaptiveRadius * (isSourceTop ? 1 : -1)} 
                  Q ${verticalX},${targetY} ${verticalX + adaptiveRadius},${targetY}
                  H ${targetX}`,
      labelX: verticalX,
      labelY: (sourceY + targetY) / 2
    };
  }, [sourceX, sourceY, targetX, targetY, calculateVerticalOffset, findIntersections]);

  const edgePath = modifiedCoords.customPath;
  const labelX = modifiedCoords.labelX;
  const labelY = modifiedCoords.labelY;

  return (
    <>
      {!isHidden && (
        <>
          <BaseEdge 
            path={edgePath} 
            style={style}
            id={id}
          />
          <EdgeLabelRenderer>
            <div
              style={{
                position: 'absolute',
                transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
                fontSize: 12,
                pointerEvents: 'all',
                zIndex: findIntersections.length > 0 ? 1001 : 1000 // Повышаем z-index для линий с бугорками
              }}
            >
              <CommentEdgeButton 
                active={style.hover} 
                edgeId={id} 
                comment={data?.comment}
              />
            </div>
          </EdgeLabelRenderer>
        </>
      )}
    </>
  );
}