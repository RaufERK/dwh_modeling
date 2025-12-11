import'./NodeComment.scss';
import React, { useEffect, useState } from 'react';
import { ReactComponent as ChatIcon } from "../../../../shared/icons/chat_icon.svg";
import TextAreaInput from '../../../../shared/ui/TextAreaInput/TextAreaInput';
import Comment from '../../../Comment/Comment';

import {
  useReactFlow,
  useNodesState
} from '@xyflow/react';
import { useClickOutside } from '../../../../shared/hooks/useClickOutside';


export default function NodeComment({ nodeId, comment }){

const [isOpenComment, setIsOpenComment] = useState(false);
const [hasComment, setHasComment] = useState(false);
const [text, setText] = useState("");
const [replaceText, setReplaceText] = useState("");

const { updateNode, getNode } = useReactFlow();

const windowRef = useClickOutside(() => {
  if (isOpenComment) {
      setIsOpenComment(false);
  }
});

async function saveTextComment(){
  let node = { ...JSON.parse(JSON.stringify( await getNode(nodeId))) };
  node.data.comment = text;
  updateNode(nodeId, node);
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
  setReplaceText(comment);
}, [comment])


useEffect( () => {
  if((text != "") && (text !== undefined)){
    setHasComment(true)
  }else{
    setHasComment(false)
  }
}, [replaceText])





return (
    <div className={'node-comment'}>
        <ChatIcon onClick={() => setIsOpenComment(!isOpenComment)}/>
        {hasComment && (
          <div className='node-comment__indicator'></div>
        )}
    {isOpenComment && (
      <div className='node-comment__comment-container' ref={windowRef}>
      <Comment setText={setText} text={text} saveText={saveTextComment} setIsOpenComment={setIsOpenComment}/>
      </div>
    )}
    </div>
  )
};