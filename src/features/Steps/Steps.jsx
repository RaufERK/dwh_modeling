import './Steps.scss';
import React, { useEffect } from 'react';
import { ReactComponent as LeftStepIcon } from "../../shared/icons/left_step_icon.svg";
import { ReactComponent as RightStepIcon } from "../../shared/icons/right_step_icon.svg";

import { useReactFlow } from '@xyflow/react';

import { useDispatch, useSelector } from 'react-redux';
import { undo, redo } from '../../shared/redux/slices/UndoRendoSlice';

const Steps = () => {
  const dispatch = useDispatch();
  const { setNodes, setEdges } = useReactFlow();

  const handleUndo = () => {
    dispatch(undo());
  };

  const handleRedo = () => {
    dispatch(redo());
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.ctrlKey && !event.shiftKey && event.key === 'z') {
        event.preventDefault();
        handleUndo();
      }
      
      // Проверяем Ctrl+Shift+Z или Ctrl+Y для повтора
      if ((event.ctrlKey && event.shiftKey && event.key === 'z') || 
          (event.ctrlKey && event.key === 'y')) {
        event.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleUndo, handleRedo]);

  return (
    <div className='steps base_stroke_icon'>
      <LeftStepIcon className='steps__button' onClick={handleUndo} />
      <RightStepIcon className='steps__button' onClick={handleRedo} />
    </div>
  );
};

export default Steps;