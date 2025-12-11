import'./MoreButton.scss';
import React, { useState } from 'react';
import { ReactComponent as AdvenceMenuIcon} from "../../../../shared/icons/advance_menu_icon.svg";
import { useReactFlow } from '@xyflow/react';
import { useDispatch } from 'react-redux';
import { openPopup } from '../../../../shared/redux/slices/PopupSlice';
import { useClickOutside } from '../../../../shared/hooks/useClickOutside';


export default function MoreButton({nodeId, type}){

const [isOpen, setIsOpen] = useState(false)
const { setNodes, setEdges, updateNode, getNode } = useReactFlow();
const dispatch = useDispatch();

const deleteNodeById = (id) => {
    setNodes((nds) => nds.filter((node) => node.id !== id));
    setEdges((eds) => eds.filter((edge) => edge.source !== id && edge.target !== id));
};

function makeShowcase(nodeId, type){
    let node = JSON.parse(JSON.stringify(getNode(nodeId)));
    node.data.type = type;
    updateNode(nodeId, node);
    setIsOpen(false);
}

const windowRef = useClickOutside(() => {
      if (isOpen) {
          setIsOpen(false);
      }
  });


return (
    <div className='more-button'>
        <AdvenceMenuIcon className='more-button__icon' onClick={() => setIsOpen(!isOpen)}/>
        {isOpen && (
        <div className='more-button__menu-list' ref={windowRef}>
            <p className='more-button__item' onClick={() => {
                // deleteNodeById(nodeId);
                setIsOpen(false)
                dispatch(openPopup({popupType: 'confirm', data: { nodeId: nodeId } }))

                }}>Удалить</p>
            {type == "editable" && (
                <p className='more-button__item' onClick={() => makeShowcase(nodeId, "showcase")}>Сделать витриной</p>
            )}

            {type == "showcase" && (
                <p className='more-button__item' onClick={() => makeShowcase(nodeId, "editable")}>Сделать таблицей</p>
            )}
        </div>
        )}
        
    </div>
  );
};