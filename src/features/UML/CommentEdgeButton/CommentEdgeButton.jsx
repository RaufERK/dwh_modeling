import'./CommentEdgeButton.scss';
import React, { useState, useEffect } from 'react';
import { ReactComponent as ChatIcon } from "../../../shared/icons/chat_icon.svg";
import TextAreaInput from '../../../shared/ui/TextAreaInput/TextAreaInput';
import Comment from '../../Comment/Comment';

import {
  useReactFlow
} from '@xyflow/react';
import { useClickOutside } from '../../../shared/hooks/useClickOutside';


export default function CommentEdgeButton({ edgeId, active, comment }){

const [isOpenComment, setIsOpenComment] = useState(false);
const [hasComment, setHasComment] = useState(false);
const [text, setText] = useState("");
const [replaceText, setReplaceText] = useState("");

const windowRef = useClickOutside(() => {
      if (isOpenComment) {
          setIsOpenComment(false);
      }
});

const { updateEdge, getEdge } = useReactFlow();

async function setTextComment(text){
  setText(text);
}

async function saveTextComment(){
  let edge = { ...JSON.parse(JSON.stringify( await getEdge(edgeId))) };
  edge.data.comment = text;
  updateEdge(edgeId, edge);
}

useEffect(() => {
  setText(comment);
  if(text != ""){
    setHasComment(true)
  }else{
    setHasComment(false)
  }
}, [])


useEffect( () => {
  setText(comment);
  setReplaceText(comment)
}, [comment])


useEffect( () => {
  if((text != "") && (text !== undefined)){
    setHasComment(true)
  }else{
    setHasComment(false)
  }
}, [replaceText])


return (
  (active || isOpenComment || hasComment) && (
    <div className={'comment-edge-button'} ref={windowRef}>
        <div className='base_icon' style={{height: '16px', width: '16px'}}>
          <ChatIcon onClick={() => setIsOpenComment(!isOpenComment)}/>
        </div>
        {hasComment && (
          <div className='comment-edge-button__indicator'></div>
        )}
    {isOpenComment && (
      <div className='comment-edge-button__comment-container'>
      <Comment setText={setText} text={text} saveText={saveTextComment} setIsOpenComment={setIsOpenComment}/>
      </div>
    )}
    </div>
  )
  );
};