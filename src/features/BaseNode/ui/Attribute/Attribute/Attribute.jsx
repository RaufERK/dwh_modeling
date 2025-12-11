import './Attribute.scss';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { ReactComponent as BlueCommentIcon } from '../../../../../shared/icons/blue_comment_icon.svg';
import { ReactComponent as TrashIcon } from '../../../../../shared/icons/trash_icon.svg';
import Comment from '../../../../Comment/Comment';
import { Handle, Position, useReactFlow } from '@xyflow/react';
import ChoiceDataType from '../../ChoiceDataType/ChoiceDataType';
import generateId from '../../../../../shared/utils/generateId';
import AttributeComment from '../../AttributeComment/AttributeComment';
import AttributeKey from '../../AttributeKey/ui/AttributeKey/AttributeKey';
import AttributeError from '../AttributeError/AttributeError';
import { useSelector } from 'react-redux';
import { SelectField } from '@sberbusiness/triplex-next';
import { useClickOutside } from '../../../../../shared/hooks/useClickOutside';


export default function Attribute({ data, indexInTotalArrayAttributes }) {

  const [isOpenComment, setIsOpenComment] = useState(false);
  const [isOpenKeyList, setIsOpenKeyList] = useState(false);
  const [hasComment, setHasComment] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [name, setName] = useState(data.name);
  const erdAttributes = useSelector((state) => state.erdAttributes.erdAttributes);
  const { setEdges, getEdges } = useReactFlow();
  const { updateNode, getNode } = useReactFlow();
  const [ isOpenSelectField, setIsOpenSelectField ] = useState(false);

  let types = [
    {
        value: 'VARCHAR',
        label: 'VARCHAR'
    },
    {
        value: 'CHAR',
        label: 'CHAR'
    },
    {
        value: 'TEXT',
        label: 'TEXT'
    },
    {
        value: 'INTEGER',
        label: 'INTEGER'
    },
    {
        value: 'SMALLINT',
        label: 'SMALLINT'
    },
    {
        value: 'BIGINT',
        label: 'BIGINT'
    },
    {
        value: 'DECIMAL',
        label: 'DECIMAL'
    },
    {
        value: 'NUMERIC',
        label: 'NUMERIC'
    },
    {
        value: 'FLOAT',
        label: 'FLOAT'
    },
    {
        value: 'REAL',
        label: 'REAL'
    },
    {
        value: 'DATE',
        label: 'DATE'
    },
    {
        value: 'TIME',
        label: 'TIME'
    },
    {
        value: 'TIMESTAMP',
        label: 'TIMESTAMP'
    },
    {
        value: 'BOOLEAN',
        label: 'BOOLEAN'
    },
    {
        value: 'BINARY',
        label: 'BINARY'
    },
    {
        value: 'VARBINARY',
        label: 'VARBINARY'
    },
    {
        value: 'BLOB',
        label: 'BLOB'
    },
    {
        value: 'JSON',
        label: 'JSON'
    },
    {
        value: 'XML',
        label: 'XML'
    },
    {
        value: 'INTERVAL',
        label: 'INTERVAL'
    }
];

  const handleConnect = (params) => {
    onConnect(params);
  };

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

  function deleteAtribute() {
    let node = JSON.parse(JSON.stringify(getNode(data.nodeId)));
    node.data.attributes = node.data.attributes.reduce((acc, attr) => {
    if (attr.id !== data.attrId){
      if(attr?.key?.type == 'fk'){
        removeConnection(attr?.key?.tableId, data.nodeId) 
      }
      if(data?.key?.type == 'fk'){
        removeConnection(data?.key?.tableId, data.nodeId) 
      }
      acc.push(attr);
    }
    return acc;
  }, []);
    updateNode(data.nodeId, node);
  }

  useEffect(() => {
    if (!isOpenComment && !isOpenKeyList) {
      setIsHovered(false);
    }
  }, [data.comment, data.key]);

  useEffect(() => {
    let node = JSON.parse(JSON.stringify(getNode(data.nodeId)));
    node.data.attributes[indexInTotalArrayAttributes].name = name;

    updateNode(data.nodeId, node);
  }, [name]);


  // При открытии/закрытии окон синхронизируем hover
  useEffect(() => {
    if (!isOpenComment && !isOpenKeyList && !isHovered) {
      // Если оба окна закрыты и курсор не над элементом - убираем hover
      const timer = setTimeout(() => {
        setIsHovered(false);
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [isOpenComment, isOpenKeyList, isHovered]); 


  function onMouseLeave() {
      setIsHovered(false);
  }

  function choiceDataType(type){
      let node = JSON.parse(JSON.stringify(getNode(data.nodeId)));
        node.data.attributes = node.data.attributes.map((attr) => {
          if(attr.id == data.attrId){
              attr.type = type;
          }
          return attr;
        }
      );
      updateNode(data.nodeId, node)
    }

  const windowRef = useClickOutside(() => {
    if (isOpenSelectField) {
        setIsOpenSelectField(false);
    }
  });


  useEffect(() => {
  }, [isOpenSelectField])
  

  return (
    <>
      <div
        className="base-node__attr"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={onMouseLeave}
      >

        {data.isEdit && (
        <Handle
          position={Position.Left}
          style={{ left: '-5px', border: '0px' }}
          type="target"
          isConnectable={true}
          id={data.attrId + 't'}
          onConnect={handleConnect}
        />
        )}
        <Handle
          position={Position.Right}
          style={{ right: '-5px', border: '0px' }}
          type="source"
          id={data.attrId + 's'}
        />

          {/* <ChoiceDataType data={data} /> */}
          <div className='test-1'>
            <SelectField
              style={{ 
                width: '120px',
                minWidth: '120px',
                maxWidth: '120px'
              }}
              onOpen={() => setIsOpenSelectField(true)}
              onClose={() => setIsOpenSelectField(false)}
              closeOnTab={isOpenSelectField}
              dropdownListItemClassName='base-node__select-field-dropdown-list'
              size='sm'
              options={types}
              onChange={(event) => {choiceDataType(event.value)}}
              targetProps={{
                label: data.type
              }}
            />
          </div>

          <div className={ erdAttributes.includes(data.attrId) ? "base-node__erd-light-container--active" : "base-node__erd-light-container"}>
          
          <div className="base-node__attr-left">
            {data.error != null && (
              <AttributeError error={data.error}></AttributeError>
            )}
            {data.isEdit ? (
              <input
                className="base-node__input-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Название атрибута"
              ></input>
            ) : (
              <p className="base-node__name">{data.name}</p>
            )}
          </div>

          <div className="base-node__attr-right">
            {(isHovered || isOpenComment || isOpenKeyList || (data?.key && data.key.type != "null")) && (
              <AttributeKey 
                data={data}
                isOpenKeyList={isOpenKeyList}
                setIsOpenKeyList={setIsOpenKeyList}
              />
            )}
            {(isHovered || isOpenComment || isOpenKeyList || data.comment) && (
              <AttributeComment 
                data={data}
                comment={data.comment}
                isOpenComment={isOpenComment}
                setIsOpenComment={setIsOpenComment}
              />
            )}
            {data.isEdit && (
              <div className='base-node__trash-icon base_icon'>
                <TrashIcon
                  // className="base-node__trash-icon base_icon"
                  onClick={deleteAtribute}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
