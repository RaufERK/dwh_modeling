import React from 'react';
import './AIBlockCurtain.scss';
import { useEffect, useRef } from 'react';
import { ReactComponent as SberShip } from '../../shared/icons/sber_ship.svg';

const AIBlockCurtain = () => {
  const starsContainerRef = useRef(null);
  const spaceshipRef = useRef(null);
  const trailContainerRef = useRef(null);

  useEffect(() => {
    const container = starsContainerRef.current;
    const spaceship = spaceshipRef.current;
    const trailContainer = trailContainerRef.current;
    if (!container || !spaceship || !trailContainer) return;

    // Переменные для анимации корабля
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let currentAngle = 0;
    const speed = 3;
    const rotationSpeed = 0.1;

    // Массив для хранения точек следа
    let trailElements = [];
    const maxTrailLength = 25; // Уменьшим количество элементов для плавности
    let trailCounter = 0;
    const trailInterval = 2;

    // Обработчик движения мыши
    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
    };

    // Создание элемента следа
    const createTrailElement = (x, y, angle) => {
      const trailElement = document.createElement('div');
      trailElement.className = 'trail-element';
      
      // Случайные вариации для более естественного вида
      const size = Math.random() * 15 + 20; // 20-35px
      const opacity = Math.random() * 0.3 + 0.7; // 0.7-1.0
      
      trailElement.style.width = `${size}px`;
      trailElement.style.height = `${size * 0.6}px`;
      trailElement.style.left = `${x}px`;
      trailElement.style.top = `${y}px`;
      trailElement.style.transform = `translate(-50%, -50%) rotate(${angle}deg)`;
      trailElement.style.opacity = `${opacity}`;
      
      // Добавляем анимацию исчезновения
      trailElement.style.animation = `trailFadeOut 1.5s ease-out forwards`;
      
      trailContainer.appendChild(trailElement);
      
      trailElements.push({
        element: trailElement,
        createdAt: Date.now()
      });

      // Ограничиваем длину следа
      if (trailElements.length > maxTrailLength) {
        const oldElement = trailElements.shift();
        if (oldElement && oldElement.element.parentNode) {
          oldElement.element.remove();
        }
      }
    };

    // Автоматическое удаление старых элементов
    const cleanupOldTrails = () => {
      const now = Date.now();
      const maxAge = 2000; // 2 секунды
      
      for (let i = trailElements.length - 1; i >= 0; i--) {
        const trail = trailElements[i];
        if (now - trail.createdAt > maxAge) {
          if (trail.element.parentNode) {
            trail.element.remove();
          }
          trailElements.splice(i, 1);
        }
      }
    };

    // Функция анимации корабля
    const animateSpaceship = () => {
      // Расчет направления к цели
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      const distance = Math.sqrt(dx * dx + dy * dy);

      let isMoving = false;

      // Двигаемся только если есть расстояние до цели
      if (distance > 1) {
        isMoving = true;
        // Нормализуем направление и умножаем на постоянную скорость
        const moveX = (dx / distance) * speed;
        const moveY = (dy / distance) * speed;

        // Обновляем позицию
        currentX += moveX;
        currentY += moveY;

        // Расчет целевого угла поворота
        const targetAngle = Math.atan2(dy, dx) * (180 / Math.PI) + 90;
        
        // Плавное вращение к целевому углу
        let angleDiff = targetAngle - currentAngle;
        
        // Нормализация разницы углов для кратчайшего пути
        if (angleDiff > 180) angleDiff -= 360;
        if (angleDiff < -180) angleDiff += 360;
        
        currentAngle += angleDiff * rotationSpeed;

        // Создание следа
        trailCounter++;
        if (trailCounter >= trailInterval) {
          createTrailElement(currentX, currentY, currentAngle);
          trailCounter = 0;
        }
      } else if (trailElements.length > 0) {
        // Если корабль стоит, все равно создаем след для плавности
        trailCounter++;
        if (trailCounter >= trailInterval * 2) { // Реже когда стоит
          createTrailElement(currentX, currentY, currentAngle);
          trailCounter = 0;
        }
      }

      // Обновление позиции корабля
      spaceship.style.left = `${currentX}px`;
      spaceship.style.top = `${currentY}px`;
      spaceship.style.transform = `translate(-50%, -50%) rotate(${currentAngle}deg)`;

      // Очистка старых следов
      cleanupOldTrails();

      requestAnimationFrame(animateSpaceship);
    };

    // Создаем звезды
    const createStars = () => {
      const starCount = 50;
      
      for (let i = 0; i < starCount; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        
        // Случайные параметры для звезды
        const size = Math.random() * 4 + 1;
        const left = Math.random() * 100;
        const animationDuration = Math.random() * 10 + 5;
        const animationDelay = Math.random() * 5;
        const opacity = Math.random() * 0.7 + 0.3;
        
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.left = `${left}%`;
        star.style.top = '100%';
        star.style.animationDuration = `${animationDuration}s`;
        star.style.animationDelay = `${animationDelay}s`;
        star.style.opacity = `${opacity}`;
        
        container.appendChild(star);
      }
    };

    createStars();
    
    // Инициализация позиции корабля по центру
    const rect = container.getBoundingClientRect();
    targetX = rect.width / 2;
    targetY = rect.height / 2;
    currentX = targetX;
    currentY = targetY;
    currentAngle = 0;

    // Запуск анимации
    animateSpaceship();

    // Добавляем обработчики событий
    container.addEventListener('mousemove', handleMouseMove);

    return () => {
      // Очистка при размонтировании
      if (container) {
        container.innerHTML = '';
        container.removeEventListener('mousemove', handleMouseMove);
      }
      if (trailContainer) {
        trailContainer.innerHTML = '';
      }
    };
  }, []);

  return (
    <div className='ai-block-curtain'>
      <div ref={starsContainerRef} className='stars'></div>
      <div ref={trailContainerRef} className='trail-container'></div>
      <div ref={spaceshipRef} className='spaceship'>
        <SberShip className="spaceship-svg" />
      </div>
      <div className='ai-block-curtain__status-container'>
        <p className='ai-block-curtain__status'>Генерируем ODS слой</p>
      </div>
    </div>
  );
};

export default AIBlockCurtain;