import React, { useEffect, useRef } from 'react';
import { useState, useCallback } from 'react';
import { Handle, Position, useReactFlow } from '@xyflow/react';
import { useDispatch } from 'react-redux';
import { openPopup } from '../../../../shared/redux/slices/PopupSlice';

import { ReactComponent as BridgeIcon } from '../../../../shared/icons/bridge_icon.svg';
import { ReactComponent as TableIcon } from '../../../../shared/icons/white_table_icon.svg';
import { ReactComponent as GuideBookIcon } from '../../../../shared/icons/guidebook_icon.svg';

import { ReactComponent as ChatIcon } from '../../../../shared/icons/chat_icon.svg';
import { ReactComponent as BlueCommentIcon } from '../../../../shared/icons/blue_comment_icon.svg';
import { ReactComponent as ChevronDownIcon } from '../../../../shared/icons/chevron_down_icon.svg';
import { ReactComponent as EyeIcon } from '../../../../shared/icons/white_eye_icon.svg';
import { ReactComponent as AdvenceMenuIcon } from '../../../../shared/icons/advance_menu_icon.svg';
import { ReactComponent as PlusRoundIcon } from '../../../../shared/icons/plus_round_icon.svg';

import './BaseNode.scss';
import Attribute from '../Attribute/Attribute/Attribute';
import NodeComment from '../NodeComment/NodeComment';
import MoreButton from '../MoreButton/MoreButton';
import generateId from '../../../../shared/utils/generateId';
import { useClickOutside } from '../../../../shared/hooks/useClickOutside';

export default function BaseNode(props) {

  const [isHidden, setIsHidden] = useState(false);
  const dispatch = useDispatch();
  const baseNodeRef = useRef(null);
  const titleRef = useRef(null);

  const data = JSON.parse(JSON.stringify(props.data));
  const id = JSON.parse(JSON.stringify(props.id));

  const { updateNode, getNode } = useReactFlow();

  useEffect(() => {
    if (baseNodeRef.current && titleRef.current) {
      if (isHidden) {
        let height = titleRef.current.offsetHeight + 20;
        baseNodeRef.current.style.height = `${height}px`;
      } else {
        baseNodeRef.current.style.height = `auto`;
      }
    }
    let node = { ...JSON.parse(JSON.stringify(getNode(id))) };
    if(isHidden){
      node.data.isHidden = true;
    }else{
      node.data.isHidden = false;
    }
    updateNode(id, node);
  }, [isHidden]);

  useEffect(() => {
    if(data.isHidden){
      setIsHidden(true)
    }
  }, [])

  function addAtribute() {
    let node = { ...JSON.parse(JSON.stringify(getNode(id))) }; // Сделать поверхностную копию
    let attrId = `attr-${Date.now()}`;
    node.data.attributes = [
      ...node.data.attributes,
      { id: attrId, type: 'VARCHAR', name: '' },
    ]; // Создайте новый массив
    updateNode(id, node);
  }


  let attrs = [1, 2, 3];


  let isEdit = () => {
    switch (data.type) {
      case 'editable':
        return true;
      case 'showcase':
        return true;
      case 'stream':
        return false;
      case 'book':
        return false;
      default:
        return false;
    }
  };


  let getError = (attribute) => {
  if (attribute.name == '') {
      return 'Не задано имя атрибута';
  }else if(data.attributes.filter(attr => attr.name === attribute.name).length > 1){
      return 'Такое имя уже есть в таблице';
    }else{
      return null
    }
  };

  let gradientClass = () => {
    switch (data.type) {
      case 'editable':
        return 'base-node__header--green';
      case 'showcase':
        return 'base-node__header--gold';
      default:
        return 'base-node__header--gray';
    }
  };

  let getIcon = () => {
    switch (data.type) {
      case 'editable':
        return <TableIcon className="base-node__type-icon" />;
      case 'showcase':
        return <TableIcon className="base-node__type-icon" />;
      case 'stream':
        return <BridgeIcon className="base-node__type-icon" />;
      case 'book':
        return <GuideBookIcon className="base-node__type-icon" />;
      default:
        return <TableIcon className="base-node__type-icon" />;
    }
  };

  return (
    <div className="base-node-wrapper">

    <div className="base-node-wrapper__handle-content">

    {/* Handle для ERD связей. Его не видно, нужен для логики библиотеки ReactFlow */}
    <Handle
        position={Position.Bottom}
        style={{ display: 'none' }}
        type="target"
        isConnectable={true}
        id={data.attrId + 't'}/>

      <div
        className={isHidden ? 'base-node base-node--hidden' : 'base-node'}
        id={id}
        ref={baseNodeRef}
      >

        <div className={'base-node__header' + ' ' + gradientClass()}>
          <div className="base-node__header-top-container">
            <div className="base-node__header-top-content">
              {getIcon()}
              <p className="base-node__title" ref={titleRef}>
                {data.name? data.name : 'Название'}
              </p>
            </div>
            <div className="base-node__header-top-content">
              <NodeComment
                className="base-node__header-icon"
                nodeId={id}
                comment={data.comment}
              ></NodeComment>
              <ChevronDownIcon
                className={
                  isHidden
                    ? 'base-node__hidden-btn base-node__hidden-btn--hidden'
                    : 'base-node__hidden-btn'
                }
                onClick={() => setIsHidden(!isHidden)}
              ></ChevronDownIcon>
              <EyeIcon
                className="base-node__header-icon"
                onClick={() => {
                  // data['id'] = id
                  const popupData = {...data, id: id};
                  dispatch(
                    openPopup({ popupType: 'tablePreview', data: popupData })
                  )
                }
                }
              ></EyeIcon>
              <MoreButton
                className="base-node__header-icon"
                nodeId={id}
                type={data.type}
              ></MoreButton>
            </div>
          </div>
          {/* <p className="base-node__metod">User.get</p> */}
          <p className="base-node__description">
            {data.description ? data.description : 'Нет описания'}
          </p>
          <div className="base-node__tags">
            {data.tags?.map((tag, index) => (
              <p className="base-node__tag" key={index}>
                {tag}
              </p>
            ))}
          </div>
        </div>

        {data.attributes.length != 0 && (
        <div
          className={!isHidden ? 'base-node__body' : 'base-node__body--hidden'}
        >
          {data.attributes?.map((attribute, index) => (
            <React.Fragment key={attribute.id}>
              <div className={isHidden ? 'base-node__attr-wrap-hidden' : ''}>
                <Attribute
                  className={isHidden ? 'base-node__attr--hidden' : ''}
                  data={{
                    name: attribute.name,
                    isEdit: isEdit(),
                    nodeId: id,
                    attrId: attribute.id,
                    type: attribute.type,
                    comment: attribute.comment,
                    key: attribute.key,
                    error: getError(attribute),
                  }}
                  indexInTotalArrayAttributes={index}
                  key={index}
                ></Attribute>
              </div>
              {index != data.attributes.length - 1 && !isHidden && (
                <div className="base-node__separator" />
              )}
            </React.Fragment>
          ))}
        </div>
        )}
      </div>

      </div>

      {isEdit() && !isHidden && (
        <div className="base-node__add-attr-button-wrap">
          <PlusRoundIcon
            className="base-node__add-attr-button"
            onClick={addAtribute}
          />
        </div>
      )}
    </div>
  );
}
