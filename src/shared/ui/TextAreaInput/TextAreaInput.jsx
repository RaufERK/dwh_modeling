import React from "react"
import "./TextAreaInput.scss"

export default function TextAreaInput ({placeholder, onChange, value, height}){
    return (
      <textarea className="ui__text-area-input" placeholder={placeholder} onChange={onChange} style={{height: height}}>{value}</textarea>
    )
};
  