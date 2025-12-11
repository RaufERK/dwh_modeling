import'./AttributeComment.scss';
import React, { useState, useEffect } from 'react';
import { ReactComponent as BlueCommentIcon} from "../../../../shared/icons/blue_comment_icon.svg";
import Comment from '../../../Comment/Comment';
import { useReactFlow } from '@xyflow/react';
import { closeTrigger } from '../../../../shared/redux/slices/CloseTriggerSlice';
import { useDispatch, useSelector } from 'react-redux';
import { useClickOutside } from '../../../../shared/hooks/useClickOutside';

export default function AttributeComment({data, comment, isOpenComment, setIsOpenComment}){

  // const [isOpenComment, setIsOpenComment] = useState(false);
  const [hasComment, setHasComment] = useState(false);
  const [text, setText] = useState("");
  const [replaceText, setReplaceText] = useState("");
  const dispatch = useDispatch();
  const trigger = useSelector((state) => state.сloseTrigger.trigger);
  
  const { updateNode, getNode } = useReactFlow();

  const windowRef = useClickOutside(() => {
    if (isOpenComment) {
        setIsOpenComment(false);
    }
  });
  
  async function saveTextComment(){
    let node = { ...JSON.parse(JSON.stringify( await getNode(data.nodeId))) };
    node.data.attributes = node.data.attributes.map(attr => {
      if (attr.id == data.attrId){
        attr.comment = text;
        return attr;
      }
      return attr;
    });
    updateNode(data.nodeId, node);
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

  // useEffect(() => {
  //   console.log('ac_[trigger]')
  //   setIsOpenComment(false)
  // }, [trigger])

  // useEffect(() => {
  //   console.log('ac_[]')
  //   dispatch(closeTrigger(Date.now()))
  // }, [])

return (
    <div className='attribute-comment' ref={windowRef}>
        <BlueCommentIcon  onClick={()=>setIsOpenComment(!isOpenComment)}></BlueCommentIcon>
        {hasComment && (
          <div className='attribute-comment__indicator'></div>
        )}
        {(isOpenComment) && (
        <div className="attribute-comment__comment">
        <Comment setText={setText} text={text} saveText={saveTextComment} setIsOpenComment={setIsOpenComment}></Comment>
        </div>
        )}
        
    </div>
  );
};