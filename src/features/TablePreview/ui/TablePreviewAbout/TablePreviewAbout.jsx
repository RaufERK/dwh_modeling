import { EFormFieldSize, TextField } from '@sberbusiness/triplex-next';
import './TablePreviewAbout.scss';
import React, { useEffect, useState, useRef } from 'react';
import { useReactFlow } from '@xyflow/react';

const TablePreviewAbout = ({data}) => {

    const [name, setName] = useState(data.name)
    const [description, setDescription] = useState(data.description)
    const { getNode, updateNode } = useReactFlow();

    useEffect(() => {
        setName(data.name)
    }, [data.name])

    useEffect(() => {
        setDescription(data.description)
    }, [data.description])

    useEffect(() => {
        let node = { ...JSON.parse(JSON.stringify(getNode(data.id))) };
        node.data.name = name;
        updateNode(data.id, node);
    }, [name])

    useEffect(() => {
        let node = { ...JSON.parse(JSON.stringify(getNode(data.id))) };
        node.data.description = description;
        updateNode(data.id, node);
    }, [description])



    return (
        <div className='table-preview-about'>
            <div className='table-preview-about__main-content'>

                <p className='table-preview-about__title'>Название таблицы</p>
                <div className='table-preview-about__input'>
                    <TextField
                      size={EFormFieldSize.MD}
                      status={ (data.type == 'stream' || data.type == 'book') ? 'disabled' : 'default' }
                      inputProps={{
                        value: name,
                        onChange: (e) => setName(e.target.value)
                      }} label="Введите название"
                    />
                </div>

                <p className='table-preview-about__title'>Описание таблицы</p>
                <div className='table-preview-about__input'>
                    <TextField
                      size={EFormFieldSize.MD}
                      inputProps={{
                        value: description,
                        onChange: (e) => setDescription(e.target.value)
                      }} label="Введите описание"
                    />
                </div>
                {data.tags != 0 && (
                    <>
                        <p className='table-preview-about__title'>Тэги таблицы</p>
                        <div className='table-preview-about__tags'>
                            {data.tags.map( tag => 
                                <div className='table-preview-about__tag'>{tag}</div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
    
};

export default TablePreviewAbout;