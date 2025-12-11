import'./AttributeKey.scss';
import React, { useState, useEffect } from 'react';
import { ReactComponent as KeyIcon} from "../../../../../../shared/icons/key_icon.svg";
import { ReactComponent as PkKeyIcon} from "../../../../../../shared/icons/pk_icon.svg";
import { ReactComponent as FkKeyIcon} from "../../../../../../shared/icons/fk_icon.svg";
import Comment from '../../../../../Comment/Comment';
import { getEdgeCenter, MarkerType, useReactFlow, applyEdgeChanges } from '@xyflow/react';
import FkWindow from '../FkWindow/FkWindow';
import { useDispatch, useSelector } from 'react-redux';
import { closeTrigger } from '../../../../../../shared/redux/slices/CloseTriggerSlice';
import { useClickOutside } from '../../../../../../shared/hooks/useClickOutside';
import { openPopup } from '../../../../../../shared/redux/slices/PopupSlice';

export default function AttributeKey({data, isOpenKeyList, setIsOpenKeyList, ref}){

  const { updateNode, getNode, setEdges, getEdges } = useReactFlow();
  const [ currentKeyType, setCurrentKeyType ] = useState('null');
  const dispatch = useDispatch()

  const windowRef = useClickOutside(() => {
    if (isOpenKeyList) {
      setIsOpenKeyList(false);
    }
  });

  useEffect(() => {
    const node = getNode(data.nodeId);
    if (node && node.data && node.data.attributes) {
      const attribute = node.data.attributes.find(attr => attr.id === data.attrId);
      if (attribute && attribute.key) {
        setCurrentKeyType(attribute.key.type || 'null');
      }
    }
  }, [data.nodeId, data.attrId, getNode]);

  const isConnectionExists = (sourceId, targetId) => {
    return getEdges().some(edge => 
      ((edge.source === sourceId && edge.target === targetId) ||
      (edge.source === targetId && edge.target === sourceId)) && edge.type == "floating"
    );
  };

  // Новая функция для удаления связи с специальным флагом
const removeConnection = (sourceId, targetId) => {
  if (!targetId) return;
  
  // Получаем текущие edges
  const currentEdges = getEdges();
  
  // Фильтруем edges, которые нужно удалить
  const updatedEdges = currentEdges.filter(edge => 
    !((edge.source === sourceId && edge.target === targetId) ||
      (edge.source === targetId && edge.target === sourceId))
  );
  
  // Прямо устанавливаем новые edges, минуя onEdgesChange
  setEdges(updatedEdges);
};

  async function choiceKey(key){
    const node = getNode(data.nodeId);
    let previousKeyType = currentKeyType;
    let previousTableId = null;

    // Получаем предыдущее значение FK (если было)
    if (node && node.data && node.data.attributes) {
      const attribute = node.data.attributes.find(attr => attr.id === data.attrId);
      if (attribute && attribute.key && attribute.key.type === 'fk') {
        previousTableId = attribute.key.tableId;
      }
    }

    // Если текущий ключ был FK, а новый - не FK, удаляем связь
    if (previousKeyType === 'fk' && key.type !== 'fk' && previousTableId) {
      removeConnection(data.nodeId, previousTableId);
    }

    // Если тип ключа foreign key - проверяем и создаем связь
    if(key.type == 'fk'){

      if (!key.tableId) {
        dispatch(openPopup({ popupType: 'info', data: { title: 'Действие не возможно', text: 'Не выбрана таблица для связи'} }))
        return;
      }

      if (!key.attributeId) {
        dispatch(openPopup({ popupType: 'info', data: { title: 'Действие не возможно', text: 'Не выбрана атрибут для связи'} }))
        return;
      }
      
      if (isConnectionExists(data.nodeId, key.tableId)) {
        dispatch(openPopup({ popupType: 'info', data: { title: 'Действие не возможно', text: 'Связь между этими таблицами уже существует. Если вы хотите изменить связь, сначала удалите предыдущую.'} }))
        return;
      }

      const newEdge = {
        id: `erd-edge-${Date.now()}`,
        target: key.tableId,
        source: data.nodeId,
        type: 'floating',
        data: {
          // Добавляем информацию о FK связи для идентификации
          isForeignKey: true,
          sourceAttributeId: data.attrId,
          targetAttributeId: key.attributeId,
          sourceNodeId: data.nodeId,
          targetNodeId: key.tableId
        }
      }

      await setEdges((eds) => [...eds, newEdge]);
    }

    let updatedNode = JSON.parse(JSON.stringify(getNode(data.nodeId)));
    updatedNode.data.attributes = updatedNode.data.attributes.map((attr) => {
      if(attr.id == data.attrId){
        attr.key = key;
      }
      return attr;
    });
    
    await updateNode(data.nodeId, updatedNode);
    setCurrentKeyType(key.type);
    setIsOpenKeyList(false);
  }

  function getIcon(){
    let key = "null";
    let node = JSON.parse(JSON.stringify(getNode(data.nodeId)));

    node.data.attributes = node.data.attributes.map((attr) => {
      if(attr.id == data.attrId){
        if(attr.key){
          key = attr.key.type;
        }
      }
      return attr;
    });

    switch (key){
      case "pk":
        return <p className='attribute-key-select__active-key' onClick={() => setIsOpenKeyList(!isOpenKeyList)}>PK</p>;
      case "fk":
        return <p className='attribute-key-select__active-key' onClick={() => setIsOpenKeyList(!isOpenKeyList)}>FK</p>;
      default:
        return <KeyIcon className='attribute-key__icon' onClick={() => setIsOpenKeyList(!isOpenKeyList)}/>;
    }
  }

  return (
    <div className='attribute-key' ref={windowRef}>
      {getIcon()}

      {isOpenKeyList && (
        <div className='attribute-key-select__wraper'>
          
            <FkWindow setKey={choiceKey} data={data} setIsOpenKeyWindow={setIsOpenKeyList}></FkWindow>

        </div>
      )}
    </div>
  );
};
















