import './OperationWithDirectionAtribute.scss';
import React, { useEffect, useState, useRef } from 'react';
import { ReactComponent as BottomArrowIcon} from "../../../../shared/icons/black_chevron_icon.svg";
import { ReactComponent as SquareCrossIcon} from "../../../../shared/icons/square_cross_icon.svg";
import { ReactComponent as SortDirectionIcon} from "../../../../shared/icons/sortdirection_icon.svg";

const OperationWithDirectionAtribute = ({attr, onCrossClick, type, updatePriority}) => {

    function togglePriority(){
        if(attr.priority == 'ASC'){
            updatePriority('DESC', attr.id)
        }else{
            updatePriority('ASC', attr.id)
        }
    }

    return (
        <div className='operation-attribute'>
            <div className='operation-attribute__block'>
                <p className='operation-attribute__name'>{attr.type}</p>
                <div className='operation-attribute__separator'/>
                <p className='operation-attribute__name'>{attr.name}</p>
            </div>
            <div className='operation-attribute__block'>
                {type == 'sort' && (
                    <>
                        <div className='operation-attribute__separator'/>
                        <SortDirectionIcon className = {attr.priority == 'ASC' ? 'operation-attribute__icon-rotate' : 'operation-attribute__icon'} onClick={() => {togglePriority()}}/>
                        <div className='operation-attribute__separator'/>
                    </>
                )}
                <SquareCrossIcon className='operation-attribute__icon' onClick={onCrossClick}/>
                
            </div>

        </div>
    );
};

export default OperationWithDirectionAtribute;











