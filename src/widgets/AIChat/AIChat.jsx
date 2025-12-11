import React, { useState, useRef, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { setAIChatWidth, setWidth } from '../../shared/redux/slices/MarkupSlice';
import { ReactComponent as SendIcon } from "../../shared/icons/chat_icon.svg";
import { ReactComponent as ThinkingIcon } from "../../shared/icons/eye_icon.svg";
import { useWebSocket } from '../../shared/hooks/useWebSocket';
import { websocketService } from './WebSocketService.js';
import "./AIChat.scss";
import InputText from '../../entities/InputText/InputText';
import { useReactFlow } from '@xyflow/react';
import { EFormFieldSize, EFormFieldStatus, FormFieldClear, TextField } from '@sberbusiness/triplex-next';


export default function AIChat() {
    const dispatch = useDispatch();
    const widthForMarkup = useSelector((state) => state.markup.aiChatWidth);
    const [width, setCurrentWidth] = useState(14.5);
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [isThinking, setIsThinking] = useState(false);
    const [isConnected, setIsConnected] = useState(false);
    const isDragging = useRef(false);
    const [isMove, setIsMove] = useState(false);
    const startX = useRef(0);
    const messagesEndRef = useRef(null);
    const { getEdges, getNodes, setNodes, setEdges } = useReactFlow();

    // Инициализация WebSocket
    const { connect, disconnect, emit, on, off, isConnected: checkConnected } = useWebSocket(websocketService.getUrl());

    // Подключение к WebSocket при монтировании компонента
    useEffect(() => {
        const socket = connect();
        
        // Обработчики событий WebSocket
        on('connect', () => {
            console.log('Connected to server');
            setIsConnected(true);
        });

        on('disconnect', () => {
            console.log('Disconnected from server');
            setIsConnected(false);
        });

        on('transformation_event', (data) => {
            console.log('Received number:', data);
            if (data.is_streaming){
                setNodes(data.reactflow.nodes)
                setEdges(data.reactflow.edges)
            }
            console.log('Nodes ok');

            const numberMessage = {
                id: Date.now() + Math.random(),
                type: 'ai',
                content: `${data.message}`,
                timestamp: new Date().toLocaleTimeString(),
                isStreaming: data.is_streaming
            };
        
            setMessages(prev => [...prev, numberMessage]); // Всегда добавляем новое сообщение
        
            if (!data.is_streaming) {
                setIsThinking(false);
            }
        });

        on('generation_started', (data) => {
            console.log('Generation started:', data);
            
            // Добавляем сообщение о начале генерации
            const startMessage = {
                id: Date.now(),
                type: 'ai',
                content: 'Начинаю генерацию случайных чисел...',
                timestamp: new Date().toLocaleTimeString(),
                isStreaming: true
            };

            setMessages(prev => [...prev, startMessage]);
        });

        on('generation_completed', (data) => {
            console.log('Generation completed:', data);
            
            // Добавляем сообщение о завершении
            const completeMessage = {
                id: Date.now() + 1,
                type: 'ai',
                content: `Генерация завершена! Всего сгенерировано чисел: ${data.total_numbers}`,
                timestamp: new Date().toLocaleTimeString(),
                isStreaming: false
            };

            setMessages(prev => [...prev, completeMessage]);
            setIsThinking(false);
        });

        on('error', (error) => {
            console.error('WebSocket error:', error);
            
            const errorMessage = {
                id: Date.now(),
                type: 'ai',
                content: `Ошибка: ${error.message || 'Произошла ошибка при генерации'}`,
                timestamp: new Date().toLocaleTimeString()
            };

            setMessages(prev => [...prev, errorMessage]);
            setIsThinking(false);
        });

        return () => {
            // Отписываемся от всех событий при размонтировании
            off('connect');
            off('disconnect');
            off('number_generated');
            off('generation_started');
            off('generation_completed');
            off('error');
            disconnect();
        };
    }, [connect, disconnect, on, off]);

    const handleMouseDown = (e) => {
        isDragging.current = true;
        setIsMove(true);
        startX.current = e.clientX;
    };

    const handleMouseMove = (e) => {
        if (isDragging.current) {
            setCurrentWidth(prevWidth => {
                const newWidth = prevWidth - ((e.clientX - startX.current) / window.innerWidth) * 100;
                const roundedWidth = Math.max(10, Math.min(40, newWidth));
                startX.current = e.clientX;
                return roundedWidth;
            });
        }
    };

    const handleMouseUp = () => {
        isDragging.current = false;
        setIsMove(false);
    };

    const handleSendMessage = () => {
        if (inputValue.trim() === '' || isThinking) return;

        // Добавляем сообщение пользователя
        const userMessage = {
            id: Date.now(),
            type: 'user',
            content: inputValue,
            timestamp: new Date().toLocaleTimeString()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        setIsThinking(true);

        // Отправляем запрос на генерацию чисел через WebSocket
        if (checkConnected()) {
            emit('transformation_event', {
                message: inputValue,
                reactflow: {
                    nodes: getNodes(),
                    edges: getEdges()
                }
            });
        } else {
            // Если WebSocket не подключен, показываем ошибку
            const errorMessage = {
                id: Date.now() + 1,
                type: 'ai',
                content: 'Ошибка: соединение с сервером не установлено',
                timestamp: new Date().toLocaleTimeString()
            };
            setMessages(prev => [...prev, errorMessage]);
            setIsThinking(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    // Автопрокрутка к последнему сообщению
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    useEffect(() => {
        dispatch(setAIChatWidth({ width: width }));
    }, [width]);

    return (
        <div className='ai-chat' style={{ width: `${width}%` }}>
            <div className='ai-chat__pull-line' onMouseDown={handleMouseDown}></div>
            
            <div className='ai-chat__header'>
                <h3 className='ai-chat__title'>AI асистент</h3>
                <div className='ai-chat__subtitle'>
                    Помощник по трансформациям
                    <span className={`ai-chat__connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
                        {isConnected ? ' ✓ Подключено' : ' ✗ Отключено'}
                    </span>
                </div>
            </div>

            <div className='ai-chat__messages'>
                {messages.length === 0 ? (
                    <div className='ai-chat__empty-state'>
                        <div className='ai-chat__empty-icon'>💬</div>
                        <p className='ai-chat__empty-text'>
                            Задайте вопрос о проекте или попросите помочь с трансформацией
                        </p>
                    </div>
                ) : (
                    messages.map((message) => (
                        <div
                            key={message.id}
                            className={`ai-chat__message ai-chat__message--${message.type} ${message.isStreaming ? 'ai-chat__message--streaming' : ''}`}
                        >
                            <div className='ai-chat__message-content'>
                                {message.content}
                                {message.isStreaming && (
                                    <span className='ai-chat__streaming-dot'></span>
                                )}
                            </div>
                            <div className='ai-chat__message-time'>
                                {message.timestamp}
                            </div>
                        </div>
                    ))
                )}
                {isThinking && (
                    <div className='ai-chat__message ai-chat__message--thinking'>
                        <div className='ai-chat__thinking-content'>
                            <ThinkingIcon className='ai-chat__thinking-icon' />
                            <span>Думаю...</span>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className='ai-chat__input-container'>
                <TextField
                  size={EFormFieldSize.MD}
                  postfix={<div className='ai-chat__input-postfix'></div>} 
                  onKeyPress={handleKeyPress}
                //   {(isThinking || !isConnected) && (disabled)}
                  inputProps={{
                    value: inputValue,
                    onChange: (e) => setInputValue(e.target.value)
                  }} label="Введите запрос"
                />
                <button
                    className={`ai-chat__send-button ${isThinking ? 'ai-chat__send-button--thinking' : ''} ${!isConnected ? 'ai-chat__send-button--disabled' : ''}`}
                    onClick={handleSendMessage}
                    disabled={isThinking || inputValue.trim() === '' || !isConnected}
                    title={!isConnected ? 'WebSocket не подключен' : 'Отправить сообщение'}
                >
                    {isThinking ? (
                        <ThinkingIcon className='ai-chat__send-icon' />
                    ) : (
                        <SendIcon className='ai-chat__send-icon' />
                    )}
                </button>
            </div>
        </div>
    );
}