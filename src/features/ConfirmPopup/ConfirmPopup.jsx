import'./ConfirmPopup.scss';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { closePopup } from '../../shared/redux/slices/PopupSlice';
import { useReactFlow } from '@xyflow/react';
import { ReactComponent as WhiteCrossIcon } from "../../shared/icons/white_cross_icon.svg";
import { createProjectPreview } from '../../shared/redux/slices/CreateProjectPreviewSlice';
import InputText from '../../entities/InputText/InputText';
import BlueButton from '../../entities/BlueButton/BlueButton';
import GrayButton from '../../entities/GrayButton/GrayButton';

const ConfirmPopup = () => {

  const dispatch = useDispatch();
  const [confirmText, setConfirmText] = useState('')
  const currentProjectId = useSelector((state) => state.tabproject.currentProjectId);
  const popupData = useSelector((state) => state.popup.data);

  const { getNodes, getEdges, setNodes, setEdges, getNode } = useReactFlow();

  const deleteNodeById = (id) => {
    setNodes((nds) => nds.filter((node) => node.id !== id));
    setEdges((eds) => eds.filter((edge) => edge.source !== id && edge.target !== id));
};


async function deleteTable(){
    const node = getNode(popupData.nodeId)

  
if(node.data.type == 'book' || node.data.type == 'stream'){
    deleteNodeById(popupData.nodeId)
}else{

    const body={
        name: node.data.name
    }

    fetch('/delete_table', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body)
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Network response was not ok ' + response.statusText);
        }
        deleteNodeById(popupData.nodeId)
        return response.json();
      })
      .catch((error) => {
        console.error('Error:', error);
      });
}

dispatch(closePopup())

}



  return (
    <div className='confirm-popup'>

      <p className='confirm-popup__title'>Подтверждение действия</p>

      <p className='confirm-popup__info'>Вы действительно хотите удалить таблиуц? Это действие повлияет на процесс трансформации. Если вы уверены, то введите слово УДАЛИТЬ.</p>

      <InputText
        title='Введите УДАЛИТЬ'
        value={confirmText}
        onChange={(e) => setConfirmText(e.target.value)}
        className='confirm-popup__input'
        placeholder="УДАЛИТЬ"
      ></InputText>

      <div className='confirm-popup__bottom-container'>
        <GrayButton
            onClick={() => dispatch(closePopup())}
            text='Отмена'
        ></GrayButton>
        <BlueButton
            onClick={() => {confirmText == 'УДАЛИТЬ' && deleteTable()}}
            disabled={ confirmText == 'УДАЛИТЬ' ? false : true}
            text='Подтвердить'
        ></BlueButton>
      </div>

    <WhiteCrossIcon className='confirm-popup__cross-icon' onClick={() => dispatch(closePopup())}/>
    </div>
  );
};

export default ConfirmPopup;