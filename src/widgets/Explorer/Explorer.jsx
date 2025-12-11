import React, { useEffect, useState, useRef } from 'react';
import { ReactComponent as FilterIcon } from "../../shared/icons/filter_icon.svg";
import { useSelector, useDispatch } from 'react-redux';
import { setWidth } from '../../shared/redux/slices/MarkupSlice';
import { updateExplorerSearchString } from '../../shared/redux/slices/ExplorerSearchSlice';
import { ReactComponent as NsiIcon } from '../../shared/icons/guidebook_2_icon.svg';
import { ReactComponent as BridgeIcon } from '../../shared/icons/bridge_black_icon.svg';
import "./Explorer.scss"
import InputText from '../../entities/InputText/InputText';
import Switcher from '../../entities/ExplorerSwitcher/ExplorerSwitcher';
import { EFontType, EFormFieldSize, ETextSize, Text, TextField } from '@sberbusiness/triplex-next';

export default function Explorer() {
    const dispatch = useDispatch();
    const widthForMarkup = useSelector((state) => state.markup.exploprerWidth);
    const [streams, setStreams] = useState([]);
    const [books, setBooks] = useState([]);
    const [width, setCurrentWidth] = useState(14.5);
    const isDragging = useRef(false);
    const [isMove, setIsMove] = useState(false);
    const startX = useRef(0);
    const contentRef = useRef(null);
    const [stickyHeaders, setStickyHeaders] = useState([]);

    const handleMouseDown = (e) => {
        isDragging.current = true;
        setIsMove(true);
        startX.current = e.clientX;
    };

    const handleMouseMove = (e) => {
        if (isDragging.current) {
            setCurrentWidth(prevWidth => {
                const newWidth = prevWidth + ((e.clientX - startX.current) / window.innerWidth) * 100;
                const roundedWidth = Math.max(10, Math.min(40, newWidth));;
                startX.current = e.clientX;
                return roundedWidth;
            });
        }
    };

    const handleMouseUp = () => {
        isDragging.current = false;
        setIsMove(false);
    };

    // Функция для обработки скролла и определения sticky заголовков
    const handleScroll = () => {
        if (!contentRef.current) return;

        const container = contentRef.current;
        const scrollTop = container.scrollTop;
        const headers = container.querySelectorAll('.explorer-switcher__header');
        
        const newStickyHeaders = [];

        headers.forEach((header, index) => {
            const headerRect = header.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();
            const headerTop = headerRect.top - containerRect.top + scrollTop;

            // Если заголовок достиг верха контейнера или следующий заголовок его выталкивает
            if (headerTop <= scrollTop + 40) { // 40px - отступ для sticky позиции
                const nextHeader = headers[index + 1];
                let isSticky = true;

                if (nextHeader) {
                    const nextHeaderRect = nextHeader.getBoundingClientRect();
                    const nextHeaderTop = nextHeaderRect.top - containerRect.top + scrollTop;
                    
                    // Если следующий заголовок приближается к текущему sticky
                    if (nextHeaderTop <= scrollTop + 40) {
                        isSticky = false;
                    }
                }

                if (isSticky) {
                    newStickyHeaders.push(header.dataset.section || `section-${index}`);
                }
            }
        });

        setStickyHeaders(newStickyHeaders);
    };

    useEffect(() => {
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    useEffect(() => {
        fetch(`/tables_info`, {
            method: 'GET'
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok ' + response.statusText);
            }
            return response.json();
        })
        .then(data => { 
            const newData = data.map((table, tableIndex) => {
                if(table.attributes){
                    const newAttrs = table.attributes.map((attr, attrIndex) => {
                        attr.id = `attr-${Date.now()}${attrIndex}${tableIndex}`;
                        return attr;
                    });
                    table.attributes = newAttrs;
                }
                return table;
            });
            setStreams(newData.filter(i => i['type'] == 'stream'));
            setBooks(newData.filter(i => i['type'] == 'book'));  
        })
        .catch(error => {
            console.error('Error:', error);
        });
    }, []);

    useEffect(() => {
        dispatch(setWidth({width: width}));
    }, [width]);

    // Добавляем обработчик скролла после монтирования
    useEffect(() => {
        const container = contentRef.current;
        if (container) {
            container.addEventListener('scroll', handleScroll);
            // Вызываем сразу для установки начального состояния
            handleScroll();
            
            return () => {
                container.removeEventListener('scroll', handleScroll);
            };
        }
    }, [streams, books]); // Пересчитываем при изменении данных

    const [value, setValue] = useState(false);

    return (
        <div className='explorer' style={{ width: `${width}%` }}>
            <div className='explorer__input-container'>

                <TextField size={EFormFieldSize.MD} 
                inputProps={{
                  onChange: (e) => {dispatch(updateExplorerSearchString(e.target.value))},
                  placeholder: "Введите текст..."
                }} label="Поиск" />

                {/* <div className='explorer__filter-icon'>
                    <FilterIcon/>
                </div> */}
            </div>
            <div ref={contentRef} className='explorer__content'>
                <Switcher 
                    listData={streams} 
                    name={'Stage'} 
                    icon={<BridgeIcon/>}
                    isSticky={stickyHeaders.includes('stage')}
                    sectionId="stage"
                />
                <Switcher 
                    listData={books} 
                    name={'Reference'} 
                    icon={<NsiIcon/>}
                    isSticky={stickyHeaders.includes('reference')}
                    sectionId="reference"
                />
            </div>
            <div className={isMove ? 'explorer__pull-line--dragging' : 'explorer__pull-line'} onMouseDown={handleMouseDown}></div>
        </div>
    );
}