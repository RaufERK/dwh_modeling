import'./BlackSelectField.scss';
import React, { useState, useEffect } from 'react';
import { ReactComponent as KeyIcon } from "../../../../../../shared/icons/key_icon.svg";
import { ReactComponent as PkKeyIcon } from "../../../../../../shared/icons/pk_icon.svg";
import { ReactComponent as FkKeyIcon } from "../../../../../../shared/icons/fk_icon.svg";
import { ReactComponent as BottomArrowIcon } from "../../../../../../shared/icons/bottom_arrow_icon.svg";
import Comment from '../../../../../Comment/Comment';
import { useReactFlow } from '@xyflow/react';


export default function BlackSelectField({setCurrentState, currentState, list, setIsOpen, isOpen, isDisabled}){

return (

    <div className='black-select-field'>
      <div className='black-select-field__absolute-wrap'>
        <div className={isOpen ? 'black-select-field__field--open' : 'black-select-field__field'} onClick={() => {setIsOpen(!isOpen)}}>
          <BottomArrowIcon className={isOpen ? 'black-select-field__arrow--open' : 'black-select-field__arrow--close'}></BottomArrowIcon>
          <p className={isDisabled ? 'black-select-field__state--disabled' : 'black-select-field__state'}>{currentState == '' ? 'null' : currentState}</p>
        </div>

        {isOpen && (
          <div className='black-select-field__list'>
            <div className='black-select-field__scroll-data'>
              {list.map( listItem => (
                  <p className='black-select-field__item' onClick={() => {setCurrentState(listItem); setIsOpen(false)}}>
                    {listItem.name == '' ? 'null' : listItem.name}
                  </p>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>

  );

};