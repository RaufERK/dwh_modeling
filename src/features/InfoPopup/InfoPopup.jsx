import'./InfoPopup.scss';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { closePopup } from '../../shared/redux/slices/PopupSlice';
import { useReactFlow } from '@xyflow/react';
import { ReactComponent as WhiteCrossIcon } from "../../shared/icons/white_cross_icon.svg";
import InputText from '../../entities/InputText/InputText';
import GrayButton from '../../entities/GrayButton/GrayButton';
import BlueButton from '../../entities/BlueButton/BlueButton';

const InfoPopup = () => {

  const dispatch = useDispatch();
  const [name, setName] = useState('')
  const popupData = useSelector((state) => state.popup.data);


  return (
    <div className='info-popup'>
      <div className='info-popup__block'>
        <p className='info-popup__title'>{popupData.title}</p>
        <p className='info-popup__text'>{popupData.text}</p>
        <div className='info-popup__bottom-container'>
          <BlueButton text='Ок' onClick={() => {dispatch(closePopup())}}/>
        </div>

        <WhiteCrossIcon className='info-popup__cross-icon' onClick={() => {dispatch(closePopup())}}/>
      </div>
    </div>
  );
};

export default InfoPopup;