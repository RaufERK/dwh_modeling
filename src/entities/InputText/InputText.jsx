import'./InputText.scss';
import React from 'react';
import { ReactComponent as ErrorInputIcon } from '../../shared/icons/error_input_icon.svg';

const InputText = (props) => {

  return (
    <div className='input-text'>

        {props.title && (
            <p className='input-text__title'>{props.title}</p>
        )}

        <div className='input-text__input-container'>
            <input 
                className='input-text__input'
                name={props.name}
                value={props.value}
                onChange={props.onChange}
                placeholder={props.placeholder}
            />
            {props.error && (
                <div className='input-text__red'/>
            )}
        </div>
        {props.error && (
            <div className='input-text__error-container'>
                <ErrorInputIcon></ErrorInputIcon>
                <p className='input-text__error-text'>{props.error}</p>
            </div>
        )}
    </div>
  );

};

export default InputText;