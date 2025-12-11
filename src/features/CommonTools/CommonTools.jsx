import'./CommonTools.scss';
import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ReactComponent as BlackChevronIcon} from "../../shared/icons/black_chevron_icon.svg";
import { openPopup } from '../../shared/redux/slices/PopupSlice';
import { useDispatch } from 'react-redux';
import { useClickOutside } from '../../shared/hooks/useClickOutside';


const CommonTools = () => {

const [isOpen, setIsOpen] = useState(false)

const navigate = useNavigate();
const dispatch = useDispatch();
const { projectId } = useParams();

const windowRef = useClickOutside(() => {
        if (isOpen) {
            setIsOpen(false);
        }
    });


  return (
    <div className='common-tools'>
        <div className='common-tools__main'>
            <p className='common-tools__title'>Карта хранилища</p>
            <div className='base_icon'>
                <BlackChevronIcon className='common-tools__icon' onClick={() => setIsOpen(!isOpen)}></BlackChevronIcon>
            </div>
        </div>

        {isOpen && (
            <div className='common-tools__menu' ref={windowRef}>
                <p className='common-tools__menu-item' onClick={() => {dispatch(openPopup({popupType: 'saveVersion'})); setIsOpen(false)}}>Сохранить версию</p>
                <p className='common-tools__menu-item' onClick={() => navigate("/modeling-history/" + projectId)}>История версий</p>
            </div>
        )}
    </div>
  );
};

export default CommonTools;