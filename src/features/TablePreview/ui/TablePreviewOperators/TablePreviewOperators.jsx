import { useReactFlow } from '@xyflow/react';
import TableData from '../TableData/TableData';
import './TablePreviewOperators.scss';
import React, { useEffect, useState, useCallback } from 'react';
import OperationAtribute from '../OperationAtribute/OperationAtribute';
import { ReactComponent as DoubleLeftArrowIcon } from "../../../../shared/icons/double_left_arrow_icon.svg";
import { ReactComponent as LeftArrowIcon } from "../../../../shared/icons/left_arrow_icon.svg";
import OperationWithDirectionAtribute from '../OperationWithDirectionAtribute/OperationWithDirectionAtribute';
import { useSelector } from 'react-redux';

const TablePreviewOperators = ({id, previewData}) => {
    const { getNode, getEdges, updateNode } = useReactFlow();
    const [firstWindowIsOpen, setFirstWindowIsOpen] = useState(true);
    const [secondWindowIsOpen, setSecondWindowIsOpen] = useState(true);
    const historyNodes = useSelector((state) => state.undoRedo.present.nodes);
    
    const [data, setData] = useState({});
    const [dragOverSort, setDragOverSort] = useState(false);
    const [dragOverGroup, setDragOverGroup] = useState(false);

    // Получаем атрибуты напрямую из данных узла
    const sortAttributes = data?.data?.sortAttrs || [];
    const groupAttributes = data?.data?.groupAttrs || [];

    // Функции для обновления данных в ReactFlow
    const updateSortAttributes = useCallback(async (newSortAttributes) => {
        const node = JSON.parse(JSON.stringify(getNode(id)));
        const updatedAttributes = newSortAttributes.map(attr => ({
            ...attr,
            priority: attr.priority || 'ASC'
        }));
        node.data.sortAttrs = updatedAttributes;
        await updateNode(id, node);
    }, [getNode, id, updateNode]);

    const updateGroupAttributes = useCallback(async (newGroupAttributes) => {
        const node = JSON.parse(JSON.stringify(getNode(id)));
        node.data.groupAttrs = newGroupAttributes;
        await updateNode(id, node);
    }, [getNode, id, updateNode]);

    // Обработчик начала перетаскивания
    const handleDragStart = (e, attr) => {
        e.dataTransfer.setData('attribute', JSON.stringify(attr));

        const dragImage = document.createElement('div');
        dragImage.style.position = 'absolute';
        dragImage.style.top = '-9999px';
        dragImage.style.padding = '8px 12px';
        dragImage.style.background = '#ffffff';
        dragImage.style.borderRadius = '4px';
        dragImage.style.boxShadow = '0 2px 8px rgba(0,0,0,0.3)';
        dragImage.style.opacity = '1.0';
        dragImage.style.pointerEvents = 'none';
        dragImage.style.fontFamily = 'SB Sans Display';
        dragImage.style.fontSize = '14px';
        dragImage.style.color = '#333';
        dragImage.textContent = attr.name;

        document.body.appendChild(dragImage);
        e.dataTransfer.setDragImage(dragImage, dragImage.offsetWidth / 2, dragImage.offsetHeight / 2);

        setTimeout(() => document.body.removeChild(dragImage), 0);
    };

    // Обработчики для области сортировки
    const handleDragOverSort = (e) => {
        e.preventDefault();
        setDragOverSort(true);
    };

    const handleDragLeaveSort = () => {
        setDragOverSort(false);
    };

    const handleDropSort = async (e) => {
        e.preventDefault();
        setDragOverSort(false);
        const attr = JSON.parse(e.dataTransfer.getData('attribute'));
        if (!sortAttributes.some(item => item.id === attr.id)) {
            await updateSortAttributes([...sortAttributes, attr]);
        }
    };

    // Обработчики для области группировки
    const handleDragOverGroup = (e) => {
        e.preventDefault();
        setDragOverGroup(true);
    };

    const handleDragLeaveGroup = () => {
        setDragOverGroup(false);
    };

    const handleDropGroup = async (e) => {
        e.preventDefault();
        setDragOverGroup(false);
        const attr = JSON.parse(e.dataTransfer.getData('attribute'));
        if (!groupAttributes.some(item => item.id === attr.id)) {
            await updateGroupAttributes([...groupAttributes, attr]);
        }
    };

    // Удаление атрибута из списка
    const removeSortAttribute = async (attrId) => {
        await updateSortAttributes(sortAttributes.filter(attr => attr.id !== attrId));
    };

    const removeGroupAttribute = async (attrId) => {
        await updateGroupAttributes(groupAttributes.filter(attr => attr.id !== attrId));
    };

    const updatePriority = async (priority, attrId) => {
        const updatedAttributes = sortAttributes.map(attr => 
            attr.id === attrId ? { ...attr, priority } : attr
        );
        await updateSortAttributes(updatedAttributes);
    };

    // Обновляем data при изменении historyNodes или id
    useEffect(() => {
        const node = getNode(id);
        if (node) {
            setData(node);
        }
    }, [historyNodes, id, getNode]);

    // Инициализация при монтировании
    useEffect(() => {
        const node = getNode(id);
        if (node) {
            setData(node);
        }
    }, [id, getNode]);

    return (
        <div className='table-preview-operators'>
            <div className={`table-preview-operators__window ${!firstWindowIsOpen ? 'close' : ''}`}>
                <div className='base_icon'>
                    <LeftArrowIcon 
                        className={firstWindowIsOpen ? 'table-preview-operators__arrow' : 'table-preview-operators__arrow--close'} 
                        onClick={() => {setFirstWindowIsOpen(!firstWindowIsOpen)}}
                    />
                </div>

                {firstWindowIsOpen && 
                <>
                    <p className='table-preview-operators__title'>Атрибуты таблицы</p>
                    <div className='table-preview-operators__attr-list'>
                        {data.data?.attributes?.map( (attr, index) => (
                            <div 
                                key={attr.id || index} 
                                draggable 
                                onDragStart={(e) => handleDragStart(e, attr)}>
                                <OperationAtribute attr={attr} nodeId={data.id} />
                            </div>
                        ))}
                    </div>
                </>}
            </div>
            
            <div className={`table-preview-operators__window ${!secondWindowIsOpen ? 'close' : ''}`}>
                <div className='base_icon'>
                    <DoubleLeftArrowIcon 
                        className={secondWindowIsOpen ? 'table-preview-operators__arrow' : 'table-preview-operators__arrow--close'} 
                        onClick={() => {setSecondWindowIsOpen(!secondWindowIsOpen)}}
                    />
                </div>
                {secondWindowIsOpen && 
                <div className='table-preview-operators__container'>
                    <div className='table-preview-operators__section'>
                        <p className='table-preview-operators__title'>Сортировка</p>
                        {sortAttributes.length !== 0 && (
                            <div className='table-preview-operators__selected-attributes'>
                                {sortAttributes.map(attr => (
                                    <div 
                                        key={attr.id} 
                                        className="table-preview-operators__attribute-wrapper">
                                        <OperationWithDirectionAtribute 
                                            attr={attr} 
                                            onCrossClick={() => removeSortAttribute(attr.id)} 
                                            type='sort' 
                                            updatePriority={updatePriority}
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
                        <div 
                            className={`table-preview-operators__drop-place ${dragOverSort ? 'table-preview-operators__drop-place--active' : ''}`}
                            onDragOver={handleDragOverSort}
                            onDragLeave={handleDragLeaveSort}
                            onDrop={handleDropSort}>
                            Перетащите атрибут
                        </div>
                    </div>

                    <div className='table-preview-operators__section'>
                        <p className='table-preview-operators__title'>Группировка</p>
                        {groupAttributes.length !== 0 && (
                            <div className='table-preview-operators__selected-attributes'>
                                {groupAttributes.map(attr => (
                                    <div 
                                        key={attr.id} 
                                        className="table-preview-operators__attribute-wrapper">
                                        <OperationWithDirectionAtribute 
                                            attr={attr} 
                                            onCrossClick={() => removeGroupAttribute(attr.id)} 
                                            type='group'
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
                        <div 
                            className={`table-preview-operators__drop-place ${dragOverGroup ? 'table-preview-operators__drop-place--active' : ''}`}
                            onDragOver={handleDragOverGroup}
                            onDragLeave={handleDragLeaveGroup}
                            onDrop={handleDropGroup}>
                            Перетащите атрибут
                        </div>
                    </div>
                </div>}
            </div>
            
            <div className='table-preview-operators__data-container'>
                <TableData data={previewData}/>
            </div>
        </div>
    );
};

export default TablePreviewOperators;