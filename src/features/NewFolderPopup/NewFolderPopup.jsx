import'./AddProjectPopup.scss';
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { closePopup } from '../../shared/redux/slices/PopupSlice';
import { useReactFlow } from '@xyflow/react';
import { ReactComponent as WhiteCrossIcon } from "../../shared/icons/white_cross_icon.svg";
import InputText from '../../entities/InputText/InputText';
import GrayButton from '../../entities/GrayButton/GrayButton';
import BlueButton from '../../entities/BlueButton/BlueButton';

const NewFolderPopup = ({closePopup, createFolder}) => {

  const dispatch = useDispatch();
  const [name, setName] = useState('')

  return (
    <div className='add-project-popup'>
      <div className='add-project-popup__block'>

        <p className='add-project-popup__title'>Новая папка</p>

        <div className='add-project-popup__input-name'>
          <InputText placeholder='Имя папки' title='Название' onChange={(event) => {setName(event.target.value);}}/>
        </div>


        <div className='add-project-popup__bottom-container'>
          <GrayButton text='Отмена' onClick={() => closePopup()}/>
          <BlueButton text='Создать' onClick={() => {createFolder(name); closePopup()}}/>
        </div>

        <WhiteCrossIcon className='add-project-popup__cross-icon' onClick={() => closePopup()}/>
      </div>
    </div>
  );
};

export default NewFolderPopup;