// Drift Domain - Main JS

document.addEventListener('DOMContentLoaded', () => {
    initThree();
    initGSAP();
    initCounters();
});

// --- Three.js Hero Animation ---
function initThree() {
    const canvas = document.querySelector('#three-canvas');
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // Particles background
    const particlesGeometry = new THREE.BufferGeometry();
    const posArray = new Float32Array(5000 * 3);
    for (let i = 0; i < 5000 * 3; i++) {
        posArray[i] = (Math.random() - 0.5) * 10;
    }
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.005,
        color: 0x00f3ff,
        transparent: true,
        opacity: 0.8
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // Hero Car Plane (Simulating 3D Car with texture)
    const loader = new THREE.TextureLoader();
    loader.load('assets/hero-car.jpg', (texture) => {
        const geometry = new THREE.PlaneGeometry(5, 3);
        const material = new THREE.MeshBasicMaterial({
            map: texture,
            transparent: true,
            side: THREE.DoubleSide
        });
        const carPlane = new THREE.Mesh(geometry, material);
        carPlane.position.z = -2;
        scene.add(carPlane);

        // Animation Loop for Car
        const animateCar = () => {
            requestAnimationFrame(animateCar);
            carPlane.rotation.y = Math.sin(Date.now() * 0.001) * 0.1;
            carPlane.rotation.x = Math.cos(Date.now() * 0.001) * 0.05;
            renderer.render(scene, camera);
        };
        animateCar();
    });

    camera.position.z = 3;

    // Mouse Movement Effect
    document.addEventListener('mousemove', (e) => {
        const mouseX = (e.clientX / window.innerWidth) - 0.5;
        const mouseY = (e.clientY / window.innerHeight) - 0.5;

        gsap.to(particlesMesh.rotation, {
            y: mouseX * 0.5,
            x: -mouseY * 0.5,
            duration: 2
        });
    });

    // Handle Resize
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    // Default Render if texture takes time
    const animate = () => {
        if (!scene.children.some(child => child.type === 'Mesh')) {
            requestAnimationFrame(animate);
            particlesMesh.rotation.y += 0.001;
            renderer.render(scene, camera);
        }
    };
    animate();
}

// --- GSAP Scroll Animations ---
function initGSAP() {
    gsap.registerPlugin(ScrollTrigger);

    // Hero Text Reveal
    gsap.from('#hero-title', {
        y: 100,
        opacity: 0,
        duration: 1.5,
        ease: 'power4.out'
    });

    gsap.from('#hero-subtext', {
        y: 50,
        opacity: 0,
        duration: 1.5,
        delay: 0.3,
        ease: 'power4.out'
    });

    // Drifting Car Animation with Smoke
    const car = document.querySelector('#drift-car-1');
    const smokeContainer = document.querySelector('.drift-section');

    gsap.to(car, {
        scrollTrigger: {
            trigger: '.drift-section',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
            onUpdate: (self) => {
                if (self.progress > 0.1 && self.progress < 0.9) {
                    createSmoke(car.getBoundingClientRect().left, car.getBoundingClientRect().top + 150);
                }
            }
        },
        x: '150vw',
        rotation: 5,
        scale: 1.3,
        ease: 'none'
    });

    function createSmoke(x, y) {
        const smoke = document.createElement('div');
        smoke.className = 'smoke-particle';
        smoke.style.left = x + 'px';
        smoke.style.top = y + 'px';
        smokeContainer.appendChild(smoke);

        gsap.to(smoke, {
            y: '-=100',
            x: '-=50',
            opacity: 0,
            scale: 4,
            duration: 1.5,
            onComplete: () => smoke.remove()
        });
    }

    // Car Cards Reveal
    gsap.utils.toArray('.car-card').forEach((card, i) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
            },
            opacity: 0,
            y: 50,
            duration: 0.8,
            delay: i * 0.2
        });
    });

    // Founder Cards Reveal
    gsap.utils.toArray('.founder-card').forEach((card, i) => {
        gsap.from(card, {
            scrollTrigger: {
                trigger: card,
                start: 'top 85%',
            },
            opacity: 0,
            scale: 0.9,
            duration: 1,
            delay: i * 0.3
        });
    });
}

// --- Counter Animations ---
function initCounters() {
    const counters = document.querySelectorAll('.stat-number');

    counters.forEach(counter => {
        const target = +counter.getAttribute('data-count');

        ScrollTrigger.create({
            trigger: counter,
            start: 'top 90%',
            onEnter: () => {
                let count = 0;
                const updateCount = () => {
                    const increment = target / 100;
                    if (count < target) {
                        count += increment;
                        counter.innerText = Math.ceil(count) + (target > 50 ? '+' : '+');
                        setTimeout(updateCount, 20);
                    } else {
                        counter.innerText = target + '+';
                    }
                };
                updateCount();
            }
        });
    });
}
