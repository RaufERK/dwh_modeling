import'./AddProjectPopup.scss';
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { closePopup } from '../../shared/redux/slices/PopupSlice';
import { useReactFlow } from '@xyflow/react';
import { ReactComponent as WhiteCrossIcon } from "../../shared/icons/white_cross_icon.svg";
import InputText from '../../entities/InputText/InputText';
import GrayButton from '../../entities/GrayButton/GrayButton';
import BlueButton from '../../entities/BlueButton/BlueButton';
import { ReactComponent as CrossIcon } from "../../shared/icons/cross_icon.svg";
import { Button, EFormFieldSize, FormFieldClear, TextField } from '@sberbusiness/triplex-next';

const AddProjectPopup = ({closePopup, createProject}) => {

  const dispatch = useDispatch();
  const [name, setName] = useState('')

  function addProject(){

  }

  return (
    <div className='add-project-popup'>
      <div className='add-project-popup__block'>

      
        <div className='add-project-popup__header'>
          <p className='add-project-popup__title'>Новый проект</p>
          <div className='base_icon'>
            <CrossIcon className='add-project-popup__cancel-icon base_icon' onClick={() => closePopup()}/>
          </div>
        </div>

          <TextField
            size={EFormFieldSize.MD}
            postfix={<FormFieldClear onClick={() => setName('')} />} 
            inputProps={{
              value: name,
              onChange: (event) => {setName(event.target.value)}
            }} label="Введите имя проекта"
          />

        <div className='add-project-popup__bottom-container'>
          <Button
            onClick={() => closePopup()}
            size="md"
            theme="secondary">
            Отмена
          </Button>
          <Button
            onClick={() => {createProject(name); closePopup()}}
            size="md"
            theme="general">
            Сохранить
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AddProjectPopup;