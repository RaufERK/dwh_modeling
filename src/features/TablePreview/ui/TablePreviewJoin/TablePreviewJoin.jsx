import { useReactFlow } from '@xyflow/react';
import Switcher from '../../../../entities/Switcher/Switcher';
import TableData from '../TableData/TableData';
import './TablePreviewJoin.scss';
import React, { useEffect, useState, useRef } from 'react';
import { SelectField } from '@sberbusiness/triplex-next';

const TablePreviewJoin = ({data}) => {

    const [tableData, setTableData] = useState(null)
    const { getNodes, getEdges, setNodes, setEdges, getNode, updateNode } = useReactFlow();

    //Находит все id таблиц которые являются источником для текущей
    function findConnectedNodesByAttributes(attributes, edges) {
        const findTableIds = []
        attributes.map( attr => {
            getEdges().map( edg => {
                if( attr.id == edg.targetHandle?.slice(0, -1)){
                    findTableIds.push(edg.source)
                }
            })
        })

        const uniqueTableIds = [...new Set(findTableIds)];

        return uniqueTableIds
    }


    return (
        <div className='table-preview-join'>
            <div className='table-preview-join__info'>
                {findConnectedNodesByAttributes(data.attributes, getEdges()).length == 0 ? 
                <p className='table-preview-join__lable'>Объединения отсутствуют</p> :
                findConnectedNodesByAttributes(data.attributes, getEdges()).map( (tableId, index) => (
                    index == 0 ?
                    <>
                        <p className='table-preview-join__lable'>Левая таблица</p>
                        <p className='table-preview-join__table-name'>{getNode(tableId).data.name}</p>
                    </>
                    :
                    <>
                        <div className='table-preview-join__empty-space'></div>
                        <p className='table-preview-join__lable'>Правая таблица</p>
                        <p className='table-preview-join__table-name'>{getNode(tableId).data.name}</p>
                        <p className='table-preview-join__lable'>Тип JOIN-а</p>
                        <div className='table-preview-join__switcher'>
                            <SelectField
                              style={{ 
                                // width: '120px',
                                // minWidth: '120px',
                                // maxWidth: '120px'
                              }}
                              dropdownListItemClassName='base-node__select-field-dropdown-list'
                              size='sm'
                              options={["InnerJoin", "LeftJoin", "RightJoin", "FullJoin"].map( type => { return { 
                                label: type,
                                value: type
                                }})}
                              onChange={() => {}}
                              targetProps={{
                                label: "InnerJoin"
                              }}
                            />
                            {/* <Switcher listData={["InnerJoin", "LeftJoin", "RightJoin", "FullJoin"]} startValue='InnerJoin'/> */}
                        </div>
                    </>
                    ))}
            </div>
            <TableData data={data}/>
        </div>
    );
};

export default TablePreviewJoin;