import { useNavigate } from 'react-router-dom';
import'./BlueButton.scss';
import React from 'react';
import { useReactFlow } from '@xyflow/react';

const BlueButton = (props) => {

  return (
    <button className={props.disabled ? 'blue-button--disabled' : 'blue-button'}
      onClick={props.onClick}>
      <p className='blue-button__text'>{props.text}</p>
      {props.rightIcon}
    </button>
  );

};

export default BlueButton;