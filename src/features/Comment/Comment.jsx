import'./Comment.scss';
import React, { useEffect, useState } from 'react';
import { ReactComponent as WhiteCrossIcon } from "../../shared/icons/white_cross_icon.svg";
import TextAreaInput from '../../shared/ui/TextAreaInput/TextAreaInput';
import { useSelector, useDispatch } from 'react-redux';
import { Button, ButtonDropdown, DropdownDesktop, EFormFieldSize, FormFieldClear, FormFieldCounter, FormFieldDescription, FormFieldTextarea, TextField } from '@sberbusiness/triplex-next';

export default function Comment({setText, text, saveText, setIsOpenComment}){

const [isOpenEdit, setIsOpenEdit] = useState(false);
// const [text, setText] = useState("");

useEffect(() => {
    // text == "" ?
    // setHasComment(false) : 
    // setHasComment(true)
}, [])

return (
    <div className='comment'>
        <p className='comment__text' onClick={() => setIsOpenEdit(!isOpenEdit)}>{text ? text : "Текст комментария"}</p>
        {isOpenEdit && (
                <div className='comment__edit'>

                    <div className='comment__edit-header'>
                        <p className='comment__title'>Комментарий</p>
                        <WhiteCrossIcon className='comment__cross-icon' onClick={() => {setIsOpenEdit(false); setIsOpenComment(false);}}></WhiteCrossIcon>
                    </div>
            
                    <div className='comment__edit-body'>
                        <p className='comment__hint'>Текст комментария</p>
                        <TextField 
                          name="Введите ваш коментарий"
                          size={EFormFieldSize.MD}
                          postfix={<FormFieldClear onClick={() => setText('')} />} 
                          inputProps={{
                            value: text,
                            onChange: (e) => setText(e.target.value)
                          }} label="Введите название"
                        />
                    </div>
                    
                    <Button
                      block
                      onClick={() => {saveText(); setIsOpenComment(false);}}
                      size="sm"
                      theme="general">
                      Сохранить
                    </Button>

                </div>
        )}

    </div>
  );
};