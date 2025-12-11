import { useNavigate } from 'react-router-dom';
import'./GrayButton.scss';
import React from 'react';
import { useReactFlow } from '@xyflow/react';

const GrayButton = (props) => {

  return (
    <button className='gray-button'
      onClick={props.onClick}>
      <p className='gray-button__text'>{props.text}</p>
      {props.rightIcon}
    </button>
  );

};

export default GrayButton;