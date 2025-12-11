import React, { useCallback } from 'react';
import { useSelector } from 'react-redux';

import "./PopupManager.scss"
import SaveVersionPopup from '../../features/SaveVersionPopup/SaveVersionPopup';
import ConfirmPopup from '../../features/ConfirmPopup/ConfirmPopup';
import TablePreview from '../../features/TablePreview/TablePreview';
import InfoPopup from '../../features/InfoPopup/InfoPopup';
import AIBlockCurtain from '../../features/AIBlockCurtain/AIBlockCurtain';
 
export default function PopupManager() {

const popupType = useSelector((state) => state.popup.popupType);
 
  return (
    <>
      {popupType == 'saveVersion' && (
        <div className='popup-manager'>
            <SaveVersionPopup></SaveVersionPopup>
        </div>
      )}
      {popupType == 'confirm' && (
        <div className='popup-manager'>
            <ConfirmPopup></ConfirmPopup>
        </div>
      )}
      {popupType == 'info' && (
        <div className='popup-manager'>
            <InfoPopup></InfoPopup>
        </div>
      )}
      {popupType == 'aiBlockCurtain' && (
        <div className='popup-manager'>
            <AIBlockCurtain></AIBlockCurtain>
        </div>
      )}
      {popupType == 'tablePreview' && (<TablePreview></TablePreview>)}
    </>
);
}