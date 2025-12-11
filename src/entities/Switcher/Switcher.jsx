import'./Switcher.scss';
import React, { useState, useEffect } from 'react';
import { useReactFlow } from '@xyflow/react';
import { ReactComponent as NsiIcon } from '../../shared/icons/guidebook_2_icon.svg';
import { ReactComponent as BlackChevronIcon } from '../../shared/icons/black_chevron_icon.svg';
import { ReactComponent as SourceIcon } from '../../shared/icons/source_icon.svg';
import { useSelector } from 'react-redux';

const Switcher = ({listData}) => {

  const [isOpen, setIsOpen] = useState(false)
  const [value, setValue] = useState(listData[0])
  

  function shortenString(str, size) {
    if (str.length > size) {
        return str.slice(0, size) + '...';
    }
    return str;
  }




  return (
    <div className='switcher'>
        <div className='switcher__header' onClick={() => {setIsOpen(!isOpen)}}>
            <div className='switcher__left-info'>
                <p className='switcher__value'>{value}</p>
            </div>
            <BlackChevronIcon className={ isOpen ? 'switcher__chevron--open' : ''}/>
        </div>
        {isOpen && (
            <>
            { listData.map( item => (
                item != value ?
                <p className='switcher__item' onClick={() => {setValue(item); setIsOpen(false)}}>
                  {item}
                </p>
                :
                <></>
            ))}
            </>
        )}
    </div>
  );
};

export default Switcher;