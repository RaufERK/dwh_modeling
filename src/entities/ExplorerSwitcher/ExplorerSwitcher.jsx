import'./ExplorerSwitcher.scss';
import React, { useState, useEffect, useRef } from 'react';
import { useReactFlow } from '@xyflow/react';
import { ReactComponent as NsiIcon } from '../../shared/icons/guidebook_2_icon.svg';
import { ReactComponent as BlackChevronIcon } from '../../shared/icons/black_chevron_icon.svg';
import { ReactComponent as SourceIcon } from '../../shared/icons/source_icon.svg';
import { useSelector } from 'react-redux';

const ExplorerSwitcher = ({listData, name, icon, isSticky = false, sectionId}) => {
  const [isOpen, setIsOpen] = useState(false);
  const searchString = useSelector((state) => state.explorerSearch.searchString);
  const headerRef = useRef(null);

  const onDragStart = (event, nodeType, data) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.setData('text/plain', JSON.stringify(data));
    event.dataTransfer.effectAllowed = 'move';
  };

  function containsSubstring(mainString) {
    if(searchString == ''){
        return true;
    }else{
        return mainString.toLowerCase().includes(searchString.toLowerCase());
    }
  }

  useEffect(() => {
    if(searchString != ''){
        setIsOpen(true);
    }else{
        setIsOpen(false);
    }
  }, [searchString]);

  return (
    <div className='explorer-switcher' data-section={sectionId}>
        <div 
            ref={headerRef}
            className={`explorer-switcher__header ${isSticky ? 'explorer-switcher__header--sticky' : ''}`}
            onClick={() => {setIsOpen(!isOpen)}}
            data-section={sectionId}
        >
            <div className='explorer-switcher__left-info'>
                <div className='explorer-switcher__icon base_icon'>
                    {icon}
                </div>
                <p className='explorer-switcher__title'>{name}</p>
            </div>
            <div className='base_icon'>
                <BlackChevronIcon className={isOpen ? 'explorer-switcher__chevron--open base_icon' : 'explorer-switcher__chevron base_icon'}/>
            </div>
        </div>
        {isOpen && (
            <div className='explorer-switcher__content'>
                {
                listData.length == 0 ? (<p className='explorer-switcher__empty-list'>нет таблиц</p>)
                :
                listData.map((table, index) => (
                    <React.Fragment key={table.id || index}>
                        {containsSubstring(table.name + (table.discription ? table.discription : 'Нет описания')) && (
                            <div className='explorer-switcher__item'>
                                <div className='explorer-switcher__item-separator'/>
                                <div 
                                    className='explorer-switcher__item-content' 
                                    onDragStart={(event) => onDragStart(event, "BaseNode", table)} 
                                    draggable>
                                    <SourceIcon className='base_icon'/>
                                    <div className='explorer-switcher__item-info'>
                                        <p className='explorer-switcher__item-name'>
                                            <HighlightText text={table.name} highlight={searchString}/>
                                        </p>
                                        <p className='explorer-switcher__item-description'>
                                            <HighlightText text={table.discription ? table.discription : 'Нет описания'} highlight={searchString}/>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </React.Fragment>
                ))}
            </div>
        )}
    </div>
  );
};

const HighlightText = ({ text, highlight }) => {
    if (!highlight || !text) {
        return text;
    }
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'));

    return (
        <span>
            {parts.map((part, index) => 
                part.toLowerCase() === highlight.toLowerCase() ? (
                    <span className='explorer-switcher__highlited' key={index}>{part}</span>
                ) : (
                    part
                )
            )}
        </span>
    );
};

export default ExplorerSwitcher;