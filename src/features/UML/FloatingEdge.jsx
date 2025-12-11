import { getSmoothStepPath, Position, useInternalNode, EdgeLabelRenderer, BaseEdge, useReactFlow } from '@xyflow/react';
import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';

import ErdManyIconLink from '../../shared/icons/erd_many_icon.svg';
import ErdNullOrManyIconLink from '../../shared/icons/erd_null_or_many_icon.svg';
import ErdNullOrOneIconLink from '../../shared/icons/erd_null_or_one_icon.svg';
import ErdOneIconLink from '../../shared/icons/erd_one_icon.svg';
import ErdOneOnlyOneIconLink from '../../shared/icons/erd_one_only_one_icon.svg';
import ErdOneOrManyIconLink from '../../shared/icons/erd_one_or_many_icon.svg';

import {ReactComponent as ErdManyIcon} from '../../shared/icons/erd_many_icon.svg';
import {ReactComponent as ErdNullOrManyIcon} from '../../shared/icons/erd_null_or_many_icon.svg';
import {ReactComponent as ErdNullOrOneIcon} from '../../shared/icons/erd_null_or_one_icon.svg';
import {ReactComponent as ErdOneIcon} from '../../shared/icons/erd_one_icon.svg';
import {ReactComponent as ErdOneOnlyOneIcon} from '../../shared/icons/erd_one_only_one_icon.svg';
import {ReactComponent as ErdOneOrManyIcon} from '../../shared/icons/erd_one_or_many_icon.svg';

import './FloatingEdge.scss';
import { setErdAttributes } from '../../shared/redux/slices/ErdAttributesSlice';

// Выносим константы за пределы компонента для предотвращения пересоздания
const ERD_MARKER_TYPES = [
  { 
    type: 'one',
    icon: <ErdOneIcon/>,
    name: 'один',
    link: ErdOneIconLink
  },
  {
    type: 'many',
    icon: <ErdManyIcon/>,
    name: 'много',
    link: ErdManyIconLink
  },
  {
    type: 'oneOnlyOne',
    icon: <ErdOneOnlyOneIcon/>,
    name: 'один (и только один)',
    link: ErdOneOnlyOneIconLink
  },
  {
    type: 'nullOrOne',
    icon: <ErdNullOrOneIcon/>,
    name: 'ноль или один',
    link: ErdNullOrOneIconLink
  },
  {
    type: 'oneOrMany',
    icon: <ErdOneOrManyIcon/>,
    name: 'один или много',
    link: ErdOneOrManyIconLink
  },
  {
    type: 'nullOrMany',
    icon: <ErdNullOrManyIcon/>,
    name: 'ноль или много',
    link: ErdNullOrManyIconLink
  },
];

// Вспомогательные функции выносим за пределы компонента
const getNodeIntersection = (intersectionNode, targetNode, intersectionNodeHeight, targetNodeHeight) => {

  const { width: intersectionNodeWidth } = intersectionNode.measured;
  const intersectionNodePosition = intersectionNode.internals.positionAbsolute;
  const targetPosition = targetNode.internals.positionAbsolute;

  const w = intersectionNodeWidth / 2;
  let h = (intersectionNodeHeight / 2);

  const x2 = intersectionNodePosition.x + w;
  const y2 = intersectionNodePosition.y + h;
  const x1 = targetPosition.x + targetNode.measured.width / 2;
  const y1 = targetPosition.y + targetNodeHeight / 2;

  const xx1 = (x1 - x2) / (2 * w) - (y1 - y2) / (2 * h);
  const yy1 = (x1 - x2) / (2 * w) + (y1 - y2) / (2 * h);
  const a = 1 / (Math.abs(xx1) + Math.abs(yy1));
  const xx3 = a * xx1;
  const yy3 = a * yy1;
  const x = w * (xx3 + yy3) + x2;
  const y = h * (-xx3 + yy3) + y2;

  return { x, y };
};

const getEdgePosition = (node, intersectionPoint, nodeHeight) => {
  const n = { ...node.internals.positionAbsolute, ...node };
  const nx = Math.round(n.x);
  const ny = Math.round(n.y);
  const px = Math.round(intersectionPoint.x);
  const py = Math.round(intersectionPoint.y);

  if (px <= nx + 1) {
    return Position.Left;
  }
  if (px >= nx + n.measured.width - 1) {
    return Position.Right;
  }
  if (py <= ny + 1) {
    return Position.Top;
  }
  if (py >= n.y + nodeHeight - 1) {
    return Position.Bottom;
  }

  return Position.Bottom;
};

function FloatingEdge({ id, source, target, markerEnd, markerStart, style }) {
  const [isTargetHovered, setIsTargetHovered] = useState(false);
  const [isSourceHovered, setIsSourceHovered] = useState(false);
  const [isEdgeHovered, setIsEdgeHovered] = useState(false);
  const [tooltipVisible, setTooltipVisible] = useState(false);
  const [tooltipSide, setTooltipSide] = useState(null);
  const [nodeHeights, setNodeHeights] = useState({});
  const resizeObserverRef = useRef(null);
  const edgeHoverTimeoutRef = useRef(null);

  const sourceNode = useInternalNode(source);
  const targetNode = useInternalNode(target);
  const { getEdge, updateEdge } = useReactFlow();
  const layers = useSelector((state) => state.layers.layers);
  const isHidden = !layers.find(layer => layer.id === 'erd')?.status;
  const dispatch = useDispatch();

  // Мемоизированные колбэки
  const getNodeHeightFromDOM = useCallback((nodeId) => {
    const nodeElement = document.querySelector(`.base-node[id="${nodeId}"]`);
    return nodeElement ? nodeElement.offsetHeight : 0;
  }, []);

  const getEdgeParams = useCallback((sourceNode, targetNode, sourceHeight, targetHeight) => {
    if (!sourceNode || !targetNode) return null;

    const sourceIntersectionPoint = getNodeIntersection(sourceNode, targetNode, sourceHeight, targetHeight);
    const targetIntersectionPoint = getNodeIntersection(targetNode, sourceNode, targetHeight, sourceHeight);

    const sourcePos = getEdgePosition(sourceNode, sourceIntersectionPoint, sourceHeight);
    const targetPos = getEdgePosition(targetNode, targetIntersectionPoint, targetHeight);

    let sx, sy, tx, ty;

    if (targetPos === Position.Right) {
      tx = targetIntersectionPoint.x + 30;
    } else if (targetPos === Position.Left) {
      tx = targetIntersectionPoint.x - 30;
    } else {
      tx = targetIntersectionPoint.x;
    }

    if (targetPos === Position.Bottom) {
      ty = targetIntersectionPoint.y + 30;
    } else if (targetPos === Position.Top) {
      ty = targetIntersectionPoint.y - 30;
    } else {
      ty = targetIntersectionPoint.y;
    }

    if (sourcePos === Position.Right) {
      sx = sourceIntersectionPoint.x + 30;
    } else if (sourcePos === Position.Left) {
      sx = sourceIntersectionPoint.x - 30;
    } else {
      sx = sourceIntersectionPoint.x;
    }

    if (sourcePos === Position.Bottom) {
      sy = sourceIntersectionPoint.y + 30;
    } else if (sourcePos === Position.Top) {
      sy = sourceIntersectionPoint.y - 30;
    } else {
      sy = sourceIntersectionPoint.y;
    }

    return {
      sx,
      sy,
      tx,
      ty,
      sourcePos,
      targetPos,
    };
  }, []);


  useEffect( () => {    
    const edge = getEdge(id)
    if( isEdgeHovered ){
      dispatch(setErdAttributes([edge.data.sourceAttributeId, edge.data.targetAttributeId]))
    }else{
      dispatch(setErdAttributes([]))
    }
  }, [isEdgeHovered])


  const handleEdgeHover = useCallback((isHovering) => {
    // Очищаем предыдущий таймаут
    if (edgeHoverTimeoutRef.current) {
      clearTimeout(edgeHoverTimeoutRef.current);
    }

    if (isHovering) {
      // Устанавливаем hover сразу
      setIsEdgeHovered(true);
    } else {
      // Добавляем небольшую задержку для ухода hover (чтобы избежать мерцания)
      edgeHoverTimeoutRef.current = setTimeout(() => {
        setIsEdgeHovered(false);
      }, 100);
    }
  }, []);

  // Функция для обработки клика по edge
  const handleEdgeClick = useCallback((event) => {
    event.stopPropagation();
  }, [id]);

  // Очищаем таймаут при размонтировании
  useEffect(() => {
    return () => {
      if (edgeHoverTimeoutRef.current) {
        clearTimeout(edgeHoverTimeoutRef.current);
      }
    };
  }, []);


  // Мемоизированные значения
  const edgeParams = useMemo(() => {
    if (!sourceNode || !targetNode || !nodeHeights[source] || !nodeHeights[target]) {
      return null;
    }
    return getEdgeParams(sourceNode, targetNode, nodeHeights[source], nodeHeights[target]);
  }, [sourceNode, targetNode, nodeHeights, getEdgeParams]);

  const edgePath = useMemo(() => {
    if (!edgeParams) return '';
    
    const [path] = getSmoothStepPath({
      sourceX: edgeParams.sx,
      sourceY: edgeParams.sy,
      sourcePosition: edgeParams.sourcePos,
      targetPosition: edgeParams.targetPos,
      targetX: edgeParams.tx,
      targetY: edgeParams.ty,
      borderRadius: 20
    });
    
    return path;
  }, [edgeParams]);

  const getTargetRotate = useCallback((position, tx, ty) => {
    if (position === Position.Left) {
      return `rotate(0, ${tx}, ${ty})`;
    } else if (position === Position.Right) {
      return `rotate(180, ${tx}, ${ty})`;
    } else if (position === Position.Top) {
      return `rotate(90, ${tx}, ${ty})`;
    } else if (position === Position.Bottom) {
      return `rotate(270, ${tx}, ${ty})`;
    }
    return '';
  }, []);

  const getSourceRotate = useCallback((position, sx, sy) => {
    if (position === Position.Left) {
      return `rotate(0, ${sx}, ${sy})`;
    } else if (position === Position.Right) {
      return `rotate(180, ${sx}, ${sy})`;
    } else if (position === Position.Top) {
      return `rotate(90, ${sx}, ${sy})`;
    } else if (position === Position.Bottom) {
      return `rotate(270, ${sx}, ${sy})`;
    }
    return '';
  }, []);

  const selectErdMarker = useCallback((type) => {
    const thisEdge = getEdge(id);
    if (!thisEdge) return;

    if (tooltipSide === 'start') {
      thisEdge.markerStartType = type;
    } else if (tooltipSide === 'end') {
      thisEdge.markerEndType = type;
    }

    updateEdge(id, thisEdge);
    setTooltipVisible(false);
  }, [id, tooltipSide, getEdge, updateEdge]);

  const getMarker = useCallback((side) => {
    const thisEdge = getEdge(id);
    if (!thisEdge) return ErdOneIconLink;

    const type = side === 'start' ? thisEdge.markerStartType : thisEdge.markerEndType;
    if (!type) return ErdOneIconLink;

    const marker = ERD_MARKER_TYPES.find(m => m.type === type);
    return marker ? marker.link : ErdOneIconLink;
  }, [id, getEdge]);

  // Эффект для отслеживания изменений высоты узлов
  useEffect(() => {
    if (!sourceNode || !targetNode) return;

    // Получаем начальные высоты
    const initialSourceHeight = getNodeHeightFromDOM(source);
    const initialTargetHeight = getNodeHeightFromDOM(target);
    
    setNodeHeights(prev => ({
      ...prev,
      [source]: initialSourceHeight,
      [target]: initialTargetHeight
    }));

    // Используем ResizeObserver для эффективного отслеживания изменений размеров
    const sourceElement = document.querySelector(`.base-node[id="${source}"]`);
    const targetElement = document.querySelector(`.base-node[id="${target}"]`);

    // Создаем новый ResizeObserver если его еще нет
    if (!resizeObserverRef.current) {
      resizeObserverRef.current = new ResizeObserver((entries) => {
        const updates = {};
        
        entries.forEach(entry => {
          const newHeight = entry.contentRect.height;
          const nodeId = entry.target.getAttribute('id');
          
          if (nodeId) {
            updates[nodeId] = newHeight;
          }
        });

        // Обновляем состояние только если есть изменения
        if (Object.keys(updates).length > 0) {
          setNodeHeights(prev => {
            const hasChanges = Object.keys(updates).some(
              key => prev[key] !== updates[key]
            );
            return hasChanges ? { ...prev, ...updates } : prev;
          });
        }
      });
    }

    if (sourceElement) {
      resizeObserverRef.current.observe(sourceElement);
    }
    if (targetElement) {
      resizeObserverRef.current.observe(targetElement);
    }

    return () => {
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
        resizeObserverRef.current = null;
      }
    };
  }, [source, target, sourceNode, targetNode, getNodeHeightFromDOM]); // Убрали nodeHeights из зависимостей

  if (!sourceNode || !targetNode || isHidden || !edgeParams) {
    return null;
  }

  return (
    <>
      <g 
        onMouseEnter={() => handleEdgeHover(true)}
        onMouseLeave={() => handleEdgeHover(false)}
        onClick={handleEdgeClick}
        style={{ cursor: 'pointer' }} // Меняем курсор при hover
      >
        {/* Основная линия связи с эффектом выделения при наведении */}
        <BaseEdge 
          path={edgePath} 
          style={{
            stroke: isEdgeHovered ? 'rgba(25, 140, 254, 1)' : 'rgba(25, 140, 254, 0.6)',
            strokeWidth: 2,
            strokeDasharray: '10',
          }}
        />
        
        {/* Невидимая область для hover */}
        <path
          d={edgePath}
          fill="none"
          stroke="transparent"
          strokeWidth="15" // Широкая невидимая область для легкого hover
          style={{ pointerEvents: 'all' }}
        />
      </g>

      {/* Маркеры с эффектом выделения при наведении на связь */}
      <image
        className='floating-edge__marker'
        href={getMarker('start')}
        x={edgeParams.sx + 5}
        y={edgeParams.sy - 8}
        width={26}
        height={16}
        transform={getSourceRotate(edgeParams.sourcePos, edgeParams.sx, edgeParams.sy)}
        onMouseEnter={() => setIsSourceHovered(true)}
        onMouseLeave={() => setIsSourceHovered(false)}
        onClick={() => { setTooltipVisible(true); setTooltipSide('start'); }}
        style={{ 
          opacity: isSourceHovered || isEdgeHovered ? 1 : 0.6
        }}
      />

      <image
        className='floating-edge__marker'
        href={getMarker('end')}
        x={edgeParams.tx + 5}
        y={edgeParams.ty - 8}
        transform={getTargetRotate(edgeParams.targetPos, edgeParams.tx, edgeParams.ty)}
        width={26}
        height={16}
        onMouseEnter={() => setIsTargetHovered(true)}
        onMouseLeave={() => setIsTargetHovered(false)}
        onClick={() => { setTooltipVisible(true); setTooltipSide('end'); }}
        style={{ 
          opacity: isTargetHovered || isEdgeHovered ? 1 : 0.6
        }}
      />

      {tooltipVisible && (
        <EdgeLabelRenderer>
          <div
            className="floating-edge__select-window" 
            style={{
              pointerEvents: 'all',
              transform: `translate(-50%, -50%) translate(${tooltipSide === 'end' ? edgeParams.tx + 95 : edgeParams.sx + 125}px,${tooltipSide === 'end' ? edgeParams.ty + 60 : edgeParams.sy + 60}px)`,
            }}
          >
            <div className="floating-edge__list">
              {ERD_MARKER_TYPES.map(erdMarkerType => (
                <div 
                  key={erdMarkerType.type}
                  className="floating-edge__list-item" 
                  onClick={() => selectErdMarker(erdMarkerType.type)}
                >
                  <div className="floating-edge__icon">{erdMarkerType.icon}</div>
                  <p className="floating-edge__text">{erdMarkerType.name}</p>
                </div>
              ))}
            </div>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

export default React.memo(FloatingEdge);