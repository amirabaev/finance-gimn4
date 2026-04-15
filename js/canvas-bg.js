(function() {
    const canvas = document.getElementById('bg-canvas');
    const ctx = canvas.getContext('2d');
    
    let width = window.innerWidth;
    let height = window.innerHeight;
    
    canvas.width = width;
    canvas.height = height;
    
    const circles = [];
    const circleCount = 12;
    
    for (let i = 0; i < circleCount; i++) {
        circles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 120 + 50,
            speedX: (Math.random() - 0.5) * 0.1,
            speedY: (Math.random() - 0.5) * 0.1,
            opacity: Math.random() * 0.06 + 0.02
        });
    }
    
    function animate() {
        ctx.fillStyle = 'rgba(11, 30, 51, 0.15)';
        ctx.fillRect(0, 0, width, height);
        
        circles.forEach(circle => {
            circle.x += circle.speedX;
            circle.y += circle.speedY;
            
            if (circle.x < -circle.radius) circle.x = width + circle.radius;
            if (circle.x > width + circle.radius) circle.x = -circle.radius;
            if (circle.y < -circle.radius) circle.y = height + circle.radius;
            if (circle.y > height + circle.radius) circle.y = -circle.radius;
            
            const gradient = ctx.createRadialGradient(circle.x, circle.y, 0, circle.x, circle.y, circle.radius);
            gradient.addColorStop(0, `rgba(46, 139, 87, ${circle.opacity})`);
            gradient.addColorStop(1, 'rgba(11, 30, 51, 0)');
            
            ctx.beginPath();
            ctx.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
            ctx.fillStyle = gradient;
            ctx.fill();
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
    
    window.addEventListener('resize', () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
    });
})();