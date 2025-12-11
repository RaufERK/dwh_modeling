import { useNavigate } from 'react-router-dom';
import'./BorderButton.scss';
import React from 'react';
import { useReactFlow } from '@xyflow/react';

const BorderButton = (props) => {

  return (
    <button className='border-button'
      onClick={props.onClick}>
      <p className='border-button__text'>{props.text}</p>
      {props.rightIcon}
    </button>
  );

};

export default BorderButton;