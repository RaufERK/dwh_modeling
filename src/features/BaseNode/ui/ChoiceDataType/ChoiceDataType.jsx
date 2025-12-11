import'./ChoiceDataType.scss';
import React, { useEffect, useState } from 'react';
import { ReactComponent as BottomArrowIcon} from "../../../../shared/icons/bottom_arrow_icon.svg";
import { useReactFlow } from '@xyflow/react';
import { useSelector, useDispatch } from 'react-redux';
import { closeTrigger } from '../../../../shared/redux/slices/CloseTriggerSlice';
import { useClickOutside } from '../../../../shared/hooks/useClickOutside.js';


export default function ChoiceDataType({data}){


    const windowRef = useClickOutside(() => {
        if (isOpen) {
            setIsOpen(false);
        }
    });

    
    let types = [
        "VARCHAR",
        "CHAR",
        "TEXT",
        "INTEGER",
        "SMALLINT",
        "BIGINT",
        "DECIMAL",
        "NUMERIC",
        "FLOAT",
        "REAL",
        "DATE",
        "TIME",
        "TIMESTAMP",
        "BOOLEAN",
        "BINARY",
        "VARBINARY",
        "BLOB",
        "JSON",
        "XML",
        "INTERVAL"
    ];

    const [isOpen, setIsOpen] = useState(false)
    const [type, setType] = useState(types[0])
    const { updateNode, getNode, getNodes } = useReactFlow();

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

    function formatText(text) {
        const upperText = text?.toUpperCase();
        if (upperText?.length > 7) {
            return upperText.substring(0, 7) + '...';
        } else {
            return upperText;
        }
    }



return (
    <div className='choice-data-type' ref={windowRef}>
        {data.isEdit ?
        <div className='choice-data-type__container--is-edit' onClick={() => {setIsOpen(!isOpen);}}>
            <p className='choice-data-type__type'>
                {formatText(data.type)}
            </p>
            {data.type?.length > 7 && <p className='choice-data-type__type-hint'>{data.type?.toUpperCase()}</p>}
            <BottomArrowIcon/>
        </div>
        :
        <>
        <div className='choice-data-type__container' >
            <p className='choice-data-type__type'>{formatText(data.type)}</p>
            {data.type?.length > 7 && <p className='choice-data-type__type-hint' onMouseEnter={e => e.stopPropagation()}>{data.type?.toUpperCase()}</p>}
        </div>
        </>
        }

        {isOpen && (
            <div className='choice-data-type__list'>
            {types.map((type, index) => (
                <p className='choice-data-type__list-type' onClick={() => {choiceDataType(type); setIsOpen(false)}} key={index}>{type}</p>
            ))}
            </div>
        )}
    </div>
  );
};