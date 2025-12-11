import './TablePreview.scss';
import React, { useEffect, useState, useRef } from 'react';
import { ReactComponent as TableIcon } from "../../shared/icons/white_table_icon.svg";
import { ReactComponent as CrossIcon } from "../../shared/icons/white_cross_icon.svg";
import { useDispatch, useSelector} from 'react-redux';
import { closePopup } from '../../shared/redux/slices/PopupSlice';
import TablePreviewContent from './ui/TablePrewiewContent/TablePreviewContent';
import TablePreviewAbout from './ui/TablePreviewAbout/TablePreviewAbout';
import TablePreviewJoin from './ui/TablePreviewJoin/TablePreviewJoin';
import TablePreviewOperators from './ui/TablePreviewOperators/TablePreviewOperators';
import { ButtonDropdown, SegmentedControl, SegmentedControlSegment, Tabs } from '@sberbusiness/triplex-next';

const TablePreview = () => {

    const dispatch = useDispatch();
    const data = useSelector((state) => state.popup.data);
    const explorerWidth = useSelector((state) => state.markup.exploprerWidth);
    const aiChatWidth = useSelector((state) => state.markup.aiChatWidth);
    const [height, setHeight] = useState(60); // начальная высота в vh
    const isDragging = useRef(false);
    const startY = useRef(0);
    const [currentNav, setCurrentNav] = useState(1);

    const NavList = [
        {
            id: 1,
            name: "Содержание",
            component: <TablePreviewContent data={data}/>
        },
        {
            id: 2,
            name: "Описание",
            component: <TablePreviewAbout data={data}/>
        },
        {
            id: 3,
            name: "Операторы",
            component: <TablePreviewOperators id={data.id} previewData={data}/>
        },
        {
            id: 4,
            name: "Объединение",
            component: <TablePreviewJoin data={data}/>
        }
    ]

    function getContent(){
        const component = NavList.map( nav => {
            if (nav.id == currentNav){
                return nav.component
            }
        })
        return component
    }

    const handleMouseDown = (e) => {
        isDragging.current = true;
        startY.current = e.clientY;
    };

    const handleMouseMove = (e) => {
        if (isDragging.current) {
            setHeight(prevHeight => {
                // Расчет изменения высоты в vh
                const deltaY = startY.current - e.clientY; // инвертируем для интуитивного dragging
                const deltaVh = (deltaY / window.innerHeight) * 100;
                const newHeight = prevHeight + deltaVh;
                
                // Ограничиваем высоту между 20vh и 90vh
                const clampedHeight = Math.max(Math.min(newHeight, 90), 20);
                startY.current = e.clientY;
                return clampedHeight;
            });
        }
    };

    const handleMouseUp = () => {
        isDragging.current = false;
    };

    useEffect(() => {
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    let gradientClass = () => {
    switch (data.type) {
      case 'editable':
        return 'table-preview__header--green';
      case 'showcase':
        return 'table-preview__header--gold';
      default:
        return 'table-preview__header--gray';
    }
  };

  useEffect(() => {
    console.log(aiChatWidth)

  }, [aiChatWidth])

  const [selectedTabId, setSelectedTabId] = React.useState('tabs-tab-0');

    return (
        <div className='table-preview__main' style={{height: `${height}vh`, left: `calc(${explorerWidth}% + 32px)`, right: `calc(${aiChatWidth}% + ${aiChatWidth != 0 ? 32 : 0}px)` }}>
            <div className='table-preview__drug-line' onMouseDown={handleMouseDown}/>
            <header className={gradientClass()}>
                <div className='table-preview__header-content'>
                    <TableIcon/>
                    <p className='table-preview__header-title'>{data.name}</p>
                </div>
                {/* <div className='table-preview__header-content'>
                    { NavList.map( item => (
                        <p className={item.id == currentNav ? 'table-preview__nav-button--active' : 'table-preview__nav-button'}
                        onClick={() => setCurrentNav(item.id)}>{item.name}</p>
                    )) }
                    <CrossIcon onClick={() => dispatch(closePopup())} className='table-preview__cross-button' />
                </div> */}
                <div className='table-preview__header-content'>
                    <div className='table-preview__segmented-control'>
                        <SegmentedControl
                          className='table-preview__segmented-control-back'
                          onSelect={setCurrentNav}
                          size="sm"
                          theme="general_2"
                          type="single"
                          style={{ 
                              width: 'auto',
                            }}
                          value={currentNav}>
                          <SegmentedControlSegment value={1}>
                            Содержание
                          </SegmentedControlSegment>
                          <SegmentedControlSegment value={2}>
                            Описание
                          </SegmentedControlSegment>
                          <SegmentedControlSegment value={3}>
                            Операторы
                          </SegmentedControlSegment>
                          <SegmentedControlSegment value={4}>
                            Объединение
                          </SegmentedControlSegment>
                        </SegmentedControl>
                    </div>
                    {/* <Tabs
                        size='sm'
                        theme="general_1"
                        tabs={[
                            {id: 1, label: 'Содержание'},
                            {id: 2, label: 'Описание'},
                            {id: 3, label: 'Операторы'},
                            {id: 4, label: 'Объединение'}
                        ]}
                        selectedTabId={currentNav}
                        onSelectTab={(id) => setCurrentNav(id)}
                        buttonDropdownAttributes={{'aria-label': 'Другие вкладки'}}
                    /> */}
                    <CrossIcon onClick={() => dispatch(closePopup())} className='table-preview__cross-button' />
                </div>
            </header>
            <div className='table-preview__content'>
                {getContent()}
            </div>
        </div>
    );
};

export default TablePreview;