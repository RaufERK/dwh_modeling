import TableData from '../TableData/TableData';
import './TablePreviewContent.scss';
import React, { useEffect, useState, useRef } from 'react';

const TablePreviewData = ({data}) => {

    return (
        <div className='table-preview-content'>
            <TableData data={data}/>
        </div>
    );
};

export default TablePreviewData;