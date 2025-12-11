import'./FkWindow.scss';

import React, { useState, useEffect } from 'react';
import { ReactComponent as KeyIcon} from "../../../../../../shared/icons/key_icon.svg";
import { ReactComponent as PkKeyIcon} from "../../../../../../shared/icons/pk_icon.svg";
import { ReactComponent as FkKeyIcon} from "../../../../../../shared/icons/fk_icon.svg";
import { ReactComponent as BottomArrowIcon} from "../../../../../../shared/icons/bottom_arrow_icon.svg";
import Comment from '../../../../../Comment/Comment';
import { useReactFlow } from '@xyflow/react';
import BlackSelectField from '../BlackSelectField/BlackSelectField';
import { useClickOutside } from '../../../../../../shared/hooks/useClickOutside';
import { Button, SegmentedControl, SegmentedControlSegment, SelectField } from '@sberbusiness/triplex-next';
import { ReactComponent as CrossIcon } from "../../../../../../shared/icons/cross_icon.svg";
import { useDispatch } from 'react-redux';
import { openPopup } from '../../../../../../shared/redux/slices/PopupSlice';


export default function FkWindow({setKey, data, setIsOpenKeyWindow = ()=>{}}){

const [table, setTable] = useState({ id: null, name: null })
const [attribute, setAttribute] = useState({ id: null, name: null })
const [tableIsOpen, setTableIsOpen] = useState(false)
const [attributeIsOpen, setAttributeIsOpen] = useState(false)
const [keyType, setKeyType] = useState('null')

const { getNodes, getEdges, getNode, updateNode, setEdges } = useReactFlow();
const dispatch = useDispatch()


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
    let previousKeyType = keyType;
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
    // setCurrentKeyType(key.type);
    // setIsOpenFkWindow(false);
    // setIsOpenKeyList(false);
  }

const isConnectionExists = (sourceId, targetId) => {
    return getEdges().some(edge => 
      ((edge.source === sourceId && edge.target === targetId) ||
      (edge.source === targetId && edge.target === sourceId)) && edge.type == "floating"
    );
  };

function getTables(){
  let tables = getNodes().map( table => {
    return {
      id: table.id,
      name: table.data.name
    }
  })
  return tables
}

function getAttributes(){
  if(table.id != null){
    let attrs = getNode(table.id).data.attributes.map( attr => {
      return {
        id: attr.id,
        name: attr.name
      }
    })
    return attrs
  }else{
    return []
  }
}

// useEffect(() => {
//   if()
//   setAttribute({ id: null, name: "null" })
// }, [table])

useEffect(() => {
  if(attributeIsOpen && tableIsOpen){
    setAttributeIsOpen(false)
  }
}, [tableIsOpen])

useEffect(() => {
  if(attributeIsOpen && tableIsOpen){
    setTableIsOpen(false)
  }
}, [attributeIsOpen])

useEffect(() => {
  if(data.key && data.key.type == 'fk'){
    let node = getNode(data.key.tableId)

    let attribute = null
    node.data.attributes.map( attr => {
      if(attr.id == data.key.attributeId){
        attribute = attr
      }
    })

    setTable({id: node.id, name: node.data.name})
    setAttribute({id: attribute.attrId, name: attribute.name})
  }

  setKeyType(data?.key?.type || 'null')

}, [])


return (

    <div className='fk-window'>

      <div className='fk-window__top-container'>
        <p className='fk-window__title'>Выбор ключа</p>
        <div className='base_icon fk-window__cross-icon'>
          <CrossIcon onClick={() => setIsOpenKeyWindow(false)}></CrossIcon>
        </div>
      </div>
      
      <div className='fk-window__segmented'>
        <SegmentedControl
          onSelect={setKeyType}
          size="sm"
          theme="general_1"
          type="single"
          style={{ 
              width: 'auto',
            }}
          value={keyType}>
          <SegmentedControlSegment value="fk">
            Foraign key
          </SegmentedControlSegment>
          <SegmentedControlSegment value="pk">
            Primary key
          </SegmentedControlSegment>
          <SegmentedControlSegment value="null">
            Нет
          </SegmentedControlSegment>
        </SegmentedControl>
      </div>

      {keyType == 'fk' && (
      <>
        <div className='fk-window__item'>
          <p className='fk-window__item-title'>Таблица</p>

          <SelectField
            style={{ 
              width: '250px',
              minWidth: '250px',
              maxWidth: '250px'
            }}
            placeholder='Выберите таблицу'
            // onOpen={() => setIsOpenSelectField(true)}
            // onClose={() => setIsOpenSelectField(false)}
            // closeOnTab={isOpenSelectField}
            dropdownListItemClassName='base-node__select-field-dropdown-list'
            size='sm'
            options={getTables().map( tableItem => { return { 'value': tableItem.id, 'label': tableItem.name }} )}
            onChange={(item) => {setTable({ id: item.value, name: item.label })}}
            targetProps={{
              label: table.name
            }}
          />

          {/* <BlackSelectField 
          setCurrentState={setTable} 
          currentState={table.name} 
          list={getTables()}
          isOpen={tableIsOpen}
          setIsOpen={setTableIsOpen}
          ></BlackSelectField> */}
        </div>

        <div className='fk-window__item'>
          <p className={table.id == null ? 'fk-window__item-title--disabled' : 'fk-window__item-title'}>Атрибут</p>
          <SelectField
            style={{ 
              width: '250px',
              minWidth: '250px',
              maxWidth: '250px'
            }}
            // onOpen={() => setIsOpenSelectField(true)}
            // onClose={() => setIsOpenSelectField(false)}
            // closeOnTab={isOpenSelectField}
            dropdownListItemClassName='base-node__select-field-dropdown-list'
            placeholder='Выберите атрибут'
            size='sm'
            options={getAttributes().map( attributeItem => { return { 'value': attributeItem.id, 'label': attributeItem.name }} )}
            onChange={(item) => {setAttribute({ id: item.value, name: item.label })}}
            targetProps={{
              label: attribute.name
            }}
            status={table.id == null ? "disabled" : ''}
          />

          {/* {table.id == null
            ?<BlackSelectField 
              currentState={attribute.name}
              setIsOpen={() => {}}
              isDisabled={true}></BlackSelectField>
            :<BlackSelectField 
            setCurrentState={setAttribute} 
            currentState={attribute.name} 
            list={getAttributes()}
            isOpen={attributeIsOpen}
            setIsOpen={setAttributeIsOpen}></BlackSelectField>
          } */}
        </div>
      </>
      )}

      <div className='fk-window__bottom-container'>
        <Button
          onClick={() => {choiceKey({type: keyType, tableId: table.id, attributeId: attribute.id})}}
          size="sm"
          theme="general">
          Сохранить
        </Button>
        <Button
          onClick={() => {setIsOpenKeyWindow(false)}}
          size="sm"
          theme="secondary">
          Отмена
        </Button>
      </div>
      {/* <div className='fk-window__save-button' onClick={() => {setKey({type: 'fk', tableId: table.id, attributeId: attribute.id})}}>Сохранить</div> */}
    </div>

  );

};