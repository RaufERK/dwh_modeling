import './NewTableWindow.scss';
import { ReactComponent as TableIcon } from "../../shared/icons/table_icon.svg";

import React, { useEffect, useState } from 'react';
import { ReactComponent as CrossIcon } from "../../shared/icons/cross_icon.svg";
import { ReactComponent as TagCrossIcon } from "../../shared/icons/tag_cross_icon.svg";
import { useSelector, useDispatch } from 'react-redux';
import { open } from '../../shared/redux/slices/TotToolReducer';
import { WithContext as ReactTags } from 'react-tag-input';
import generateId from '../../shared/utils/generateId';
import {
  useReactFlow
} from '@xyflow/react';
import useUndoRendoHistory from '../../shared/hooks/SaveNodes';
import { setCurrentState } from '../../shared/redux/slices/UndoRendoSlice';
import InputText from '../../entities/InputText/InputText';
import { useClickOutside } from '../../shared/hooks/useClickOutside';
import { Button, EFontType, EFormFieldSize, EFormFieldStatus, ETextSize, FormFieldClear, Text, TextField } from '@sberbusiness/triplex-next';

const NewTableWindow = () => {

  const { setNodes, getNodes, getEdges } = useReactFlow();
  const isOpen = useSelector((state) => state.totTool.isOpen);
  const type = useSelector((state) => state.totTool.type);
  const dispatch = useDispatch();
  const [tags, setTags] = useState([]);
  const [isCreateButtonActive, setIsCreateButtonActive] = useState(false);
  const [titleErrorText, setTitleErrorText] = useState('');
  const { screenToFlowPosition, getViewport } = useReactFlow();
  const [isFirstRender, setIsFirstRender] = useState(true);

  const [inputValues, setInputValues] = useState({
    title: '',
    description: '',
    numAttributes: ''
  });

  const windowRef = useClickOutside(() => {
    if (isOpen) {
        dispatch(open({ isOpen: false, type: 'newtable' })); 
        resetForm();
    }
  });

  const onCreateClick = async () => {

    const finalTags = tags.map(tag => tag.text)
    let attributes = [];
    for (let i = 0; i < inputValues.numAttributes; i++) {
      let text = 'column_' + (i+1);
      let id = `attr-${Date.now()+i}`
      attributes.push({id: id, type: "VARCHAR", name: text});
    }
 
    await setNodes((nodes) => [...nodes, {
      id: `node-${Date.now()}`, 
      position: screenToFlowPosition( {x: 400, y: 150} ), 
      type: 'BaseNode', 
      data: {
        type: "editable",
        label: '1', 
        tags: finalTags,
        name: inputValues.title,
        description: inputValues.description,
        attributes: attributes
      }
    }
  ]);

    dispatch(open({
      type: type,
      isOpen: false
    }))
    resetForm()
  };

  const handleDelete = (index) => {
    setTags(tags.filter((_, i) => i !== index));
  };

  const handleAddition = (tag) => {
    setTags((prevTags) => [...prevTags, tag]);
  };

  const handleDrag = (tag, currPos, newPos) => {
    const newTags = tags.slice();
    newTags.splice(currPos, 1);
    newTags.splice(newPos, 0, tag);
    setTags(newTags);
  };

  const handleClearField = (fieldName) => () => {
    setInputValues(prev => ({
      ...prev,
      [fieldName]: ''
    }));
  };

  // const handleInputChange = (e) => {
  //   const { name, value } = e.target;
  //   setInputValues((prevValues) => ({
  //     ...prevValues,
  //     [name]: value,
  //   }));
  // };

  const handleInputChange = (fieldName) => (e) => {
    const value = e.target.value;
    setInputValues(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  useEffect(() => {
    if(!isFirstRender){
      const haveName = getNodes().find(node => node.data.name == inputValues.title)
      if(inputValues.title == ''){
        setIsCreateButtonActive(false)
        setTitleErrorText('Введите название таблицы')
      }else if(haveName){
        setIsCreateButtonActive(false)
        setTitleErrorText('Такое имя уже существует')
      }else{
        setIsCreateButtonActive(true)
        setTitleErrorText('')
      }
    }else{
      setIsFirstRender(false)
    }
  }, [inputValues])


  function resetForm(){
    inputValues.title = ''
    inputValues.description = ''
    inputValues.numAttributes = ''
    setIsCreateButtonActive(false)
    setTitleErrorText('')
  }

  return (
    <div className='new-table-window' ref={windowRef}>
      <div className='base_stroke_icon'>
        <TableIcon onClick={() => dispatch(open({ isOpen: true, type: 'newtable' }))} className='new-table-window__tool-icon' />
      </div>

      {isOpen && type === "newtable" && (
        <div className='new-table-window__window'>
          <div className='new-table-window__header'>
            <div className='new-table-window__header-left-content'>
              <div className='base_stroke_icon'>
                <TableIcon />
              </div>
              <p className='new-table-window__title'>Таблица</p>
            </div>
            <div className='base_icon'>
              <CrossIcon onClick={() => {dispatch(open({ isOpen: false, type: 'newtable' })); resetForm();}} className='new-table-window__close-button' />
            </div>
          </div>

          <p className='new-table-window__title-input'>Название (необязательно)</p>

          <TextField 
            name="title"
            size={EFormFieldSize.MD}
            status={titleErrorText ? EFormFieldStatus.ERROR : ''}
            description={<Text tag="div" fontFamily='SBSansDisplay' size={ETextSize.B4} type={EFontType.ERROR}>{titleErrorText}</Text>}
            postfix={<FormFieldClear onClick={handleClearField('title')} />} 
            inputProps={{
              value: inputValues.title,
              onChange: handleInputChange('title')
            }} label="Введите название"
          />

          <p className='new-table-window__title-input'>Описание таблицы (необязательно)</p>

          <TextField 
            name="description"
            size={EFormFieldSize.MD}
            postfix={<FormFieldClear onClick={handleClearField('description')} />} 
            inputProps={{
              value: inputValues.description,
              onChange: handleInputChange('description')
            }} label="Введите описание"
          />

          <p className='new-table-window__title-input'>Колво атрибутов</p>
          <TextField 
            name="numAttributes"
            size={EFormFieldSize.MD}
            inputProps={{
              value: inputValues.numAttributes,
              onChange: handleInputChange('numAttributes'),
              type: 'number',
              min: 0
            }} label="Введите кол-во атрибутов"
          />

          <p className='new-table-window__title-input'>Тэги (необязательно)</p>
          <ReactTags
            tags={tags}
            handleDelete={handleDelete}
            handleAddition={handleAddition}
            handleDrag={handleDrag}
            maxTags={15}
            removeComponent={RemoveComponent}
            placeholder="Новый тэг"
            classNames={{
              tags: 'tagsClass',
              tagInput: 'new-table-window__tags-input-class',
              tagInputField: 'new-table-window__tags-input',
              selected: 'new-table-window__tags-selected',
              tag: 'new-table-window__tag',
              remove: 'new-table-window__tag-remove',
              suggestions: 'suggestionsClass',
              activeSuggestion: 'activeSuggestionClass',
              editTagInput: 'editTagInputClass',
              editTagInputField: 'editTagInputField',
              clearAll: 'clearAllClass',
            }}
          />

          <Button
            onClick={() => {
              if(isCreateButtonActive){onCreateClick()}
            }}
            size="md"
            className='new-table-window__add-stream-button'
            block
            theme="general"
            disabled={!isCreateButtonActive}>
            Создать таблицу
          </Button>

        </div>
      )}
    </div>
  );
};

class RemoveComponent extends React.Component {
  render() {
    const { className, onRemove } = this.props;
    return (
      <TagCrossIcon onClick={onRemove} className={className} />
    );
  }
}

export default NewTableWindow;

