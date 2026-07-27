// Modern Call-Outs: Caso Profesora Marcela (Winter White & Flat Solid Box Style)
// Control de Interactividad de la Presentación

document.addEventListener("DOMContentLoaded", () => {
    // Selectores del DOM
    const presentation = document.querySelector(".presentation-container");
    const slides = Array.from(document.querySelectorAll(".slide"));
    const progressBar = document.getElementById("progressBar");
    const slideIndicator = document.getElementById("slideIndicator");
    const connectorSvg = document.getElementById("connectorSvg");
    const prevBtn = document.getElementById("prevBtn");
    const nextBtn = document.getElementById("nextBtn");
    const dotsNavigation = document.getElementById("dotsNavigation");
    
    // Panel de Notas
    const speakerNotesPanel = document.getElementById("speakerNotesPanel");
    const notesHeader = document.getElementById("notesHeader");
    const notesToggleBtn = document.getElementById("notesToggleBtn");
    const notesText = document.getElementById("notesText");

    let currentSlide = 0;
    const totalSlides = slides.length;

    // Inicializar navegación por puntos (dots)
    slides.forEach((_, index) => {
        const dot = document.createElement("div");
        dot.classList.add("dot");
        if (index === 0) dot.classList.add("active");
        dot.addEventListener("click", () => goToSlide(index));
        dotsNavigation.appendChild(dot);
    });

    const dots = Array.from(dotsNavigation.querySelectorAll(".dot"));

    // Delegación de eventos global para quitar el difuminado en hover
    document.addEventListener("mouseover", (e) => {
        const callout = e.target.closest(".callout");
        if (callout && callout.classList.contains("blurred")) {
            callout.classList.remove("blurred");
            
            // Si no es el slide 8, también buscamos las líneas de esta diapositiva y les quitamos el blur
            const activeSlide = slides[currentSlide];
            if (activeSlide.id !== "slide-8") {
                const calloutsInSlide = Array.from(activeSlide.querySelectorAll(".callout"));
                const calloutIndex = calloutsInSlide.indexOf(callout);
                
                const lines = Array.from(connectorSvg.querySelectorAll(".connector-line"));
                const rings = Array.from(connectorSvg.querySelectorAll(".connector-ring"));
                const dotsList = Array.from(connectorSvg.querySelectorAll(".connector-dot"));
                
                if (lines[calloutIndex]) lines[calloutIndex].classList.remove("blurred");
                if (rings[calloutIndex]) rings[calloutIndex].classList.remove("blurred");
                if (dotsList[calloutIndex]) dotsList[calloutIndex].classList.remove("blurred");
            }
        }
    });

    // Delegación de eventos global para clicks en las fases de la Slide 5 y 9 (Carruseles)
    document.addEventListener("click", (e) => {
        const card = e.target.closest("#slide-5 .carousel-card, #slide-9 .carousel-card");
        if (card) {
            const slide = card.closest(".slide");
            const cards = slide.querySelectorAll(".carousel-card");
            cards.forEach(c => {
                c.classList.remove("active-card");
                c.classList.add("blurred");
            });
            card.classList.add("active-card");
            card.classList.remove("blurred");
        }
    });

    // Función para navegar a un slide específico
    function goToSlide(index) {
        if (index < 0 || index >= totalSlides) return;

        // Desactivar slide actual
        slides[currentSlide].classList.remove("active");
        dots[currentSlide].classList.remove("active");

        // Activar nuevo slide
        currentSlide = index;
        slides[currentSlide].classList.add("active");
        dots[currentSlide].classList.add("active");

        // Inicializar el estado de difuminado inicial (blurred) en el slide activo
        const activeSlide = slides[currentSlide];
        const callouts = activeSlide.querySelectorAll(".callout");
        callouts.forEach((c, idx) => {
            if (!c.classList.contains("callout-placeholder")) {
                if (activeSlide.id === "slide-5" || activeSlide.id === "slide-9") {
                    if (idx === 0) {
                        c.classList.add("active-card");
                        c.classList.remove("blurred");
                    } else {
                        c.classList.remove("active-card");
                        c.classList.add("blurred");
                    }
                } else {
                    c.classList.remove("active-card");
                    c.classList.add("blurred");
                }
            }
        });

        // Actualizar barra de progreso
        const progressPercent = ((currentSlide + 1) / totalSlides) * 100;
        progressBar.style.width = `${progressPercent}%`;

        // Actualizar indicador flotante
        slideIndicator.textContent = `${currentSlide + 1} / ${totalSlides}`;

        // Cargar notas del orador (salvaguardado)
        const notes = activeSlide.getAttribute("data-notes");
        if (notesText) {
            notesText.textContent = notes || "Sin notas disponibles para esta diapositiva.";
        }

        setTimeout(() => {
            // Si la diapositiva activa es la de portada (slide-1), la de indagación (slide-5), la del option wheel (slide-7), la bento (slide-8) o la conclusión (slide-9), no dibujamos conectores y limpiamos el SVG
            if (activeSlide.id === 'slide-1' || activeSlide.id === 'slide-5' || activeSlide.id === 'slide-7' || activeSlide.id === 'slide-8' || activeSlide.id === 'slide-9') {
                connectorSvg.innerHTML = "";
                return;
            }
            drawConnectorLines();
        }, 100);
    }

    // Calcular y dbiujar líneas de Call-Out con anillos huecos (estilo After Effects)
    function drawConnectorLines() {
        connectorSvg.innerHTML = "";

        const activeSlide = slides[currentSlide];
        if (activeSlide.id === 'slide-1' || activeSlide.id === 'slide-5' || activeSlide.id === 'slide-7' || activeSlide.id === 'slide-8' || activeSlide.id === 'slide-9') return;
        const centerElement = activeSlide.querySelector(".slide-center");
        if (!centerElement) return;

        const parentRect = presentation.getBoundingClientRect();
        const centerRect = centerElement.getBoundingClientRect();

        // Coordenadas del centro exacto del título
        const cx = centerRect.left + centerRect.width / 2 - parentRect.left;
        const cy = centerRect.top + centerRect.height / 2 - parentRect.top;

        // Definimos un radio de inicio fijo para dejar espacio libre alrededor del título flotante
        const startRadius = 220; 

        const callouts = activeSlide.querySelectorAll(".callout");

        callouts.forEach((callout) => {
            const calloutRect = callout.getBoundingClientRect();
            const calloutCx = calloutRect.left + calloutRect.width / 2 - parentRect.left;
            const calloutCy = calloutRect.top + calloutRect.height / 2 - parentRect.top;

            // 1. Calcular dirección (ángulo) hacia la tarjeta de call-out
            const theta = Math.atan2(calloutCy - cy, calloutCx - cx);
            const startX = cx + Math.cos(theta) * startRadius;
            const startY = cy + Math.sin(theta) * startRadius;

            // 2. Calcular punto de contacto en la tarjeta del call-out (borde más cercano)
            const rx = calloutRect.left - parentRect.left;
            const ry = calloutRect.top - parentRect.top;
            const rw = calloutRect.width;
            const rh = calloutRect.height;
            const targetPoint = getClosestPointOnRect(cx, cy, rx, ry, rw, rh);

            // 3. Crear camino de la línea (directo y analítico)
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.classList.add("connector-line");
            
            const isPlaceholder = callout.classList.contains("callout-placeholder");
            const color = isPlaceholder ? "rgba(0, 0, 0, 0.08)" : "#94a3b8"; // Gris sutil
            path.setAttribute("stroke", color);

            const pathData = `M ${startX} ${startY} L ${targetPoint.x} ${targetPoint.y}`;
            path.setAttribute("d", pathData);

            // Animación de dibujado
            const length = Math.sqrt(Math.pow(targetPoint.x - startX, 2) + Math.pow(targetPoint.y - startY, 2));
            path.style.strokeDasharray = length;
            path.style.strokeDashoffset = length;
            
            connectorSvg.appendChild(path);

            requestAnimationFrame(() => {
                path.style.transition = `stroke-dashoffset 0.6s cubic-bezier(0.4, 0, 0.2, 1)`;
                path.style.strokeDashoffset = "0";
            });

            // 4. Agregar anillo hueco en el punto de partida (Relleno color fondo para opacidad)
            const startRing = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            startRing.classList.add("connector-ring");
            startRing.setAttribute("cx", startX);
            startRing.setAttribute("cy", startY);
            startRing.setAttribute("r", "4.5");
            startRing.setAttribute("stroke", color);
            startRing.setAttribute("fill", "#f0f2f5"); // Relleno igual al fondo humo
            startRing.style.opacity = "0";
            startRing.style.transition = "opacity 0.3s ease, stroke 0.3s ease, stroke-width 0.3s ease, filter 0.5s ease";
            connectorSvg.appendChild(startRing);

            // 5. Agregar punto analítico sólido en el borde de contacto de la tarjeta
            const endDot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            endDot.classList.add("connector-dot");
            endDot.setAttribute("cx", targetPoint.x);
            endDot.setAttribute("cy", targetPoint.y);
            endDot.setAttribute("r", "3.5");
            endDot.setAttribute("fill", isPlaceholder ? "#cccccc" : "#000000"); // Puntero destino negro
            endDot.style.opacity = "0";
            endDot.style.transition = "opacity 0.3s ease, fill 0.3s ease, filter 0.5s ease";
            connectorSvg.appendChild(endDot);

            // Aplicar difuminado inicial si el callout correspondiente está difuminado
            if (callout.classList.contains("blurred")) {
                path.classList.add("blurred");
                startRing.classList.add("blurred");
                endDot.classList.add("blurred");
            }

            // Hacer aparecer el anillo y el punto al terminar la línea
            setTimeout(() => {
                startRing.style.opacity = "1";
                endDot.style.opacity = "1";
            }, 450);

            // Interacción hover
            callout.addEventListener("mouseenter", () => {
                if (!isPlaceholder) {
                    // Quitar el estado difuso al interactuar por primera vez
                    if (callout.classList.contains("blurred")) {
                        callout.classList.remove("blurred");
                        path.classList.remove("blurred");
                        startRing.classList.remove("blurred");
                        endDot.classList.remove("blurred");
                    }

                    path.setAttribute("stroke", "#E9004C"); // Rojo/Magenta en hover
                    path.style.strokeWidth = "2.5px";
                    startRing.setAttribute("stroke", "#E9004C"); // Rojo/Magenta en hover
                    startRing.style.strokeWidth = "3px";
                    endDot.setAttribute("fill", "#E9004C"); // Rojo/Magenta en hover
                }
            });
            callout.addEventListener("mouseleave", () => {
                if (!isPlaceholder) {
                    // Retornar al estado normal de alto contraste (blanco y negro), manteniéndose nítido
                    path.setAttribute("stroke", "#94a3b8");
                    path.style.strokeWidth = "1.5px";
                    startRing.setAttribute("stroke", "#94a3b8");
                    startRing.style.strokeWidth = "2px";
                    endDot.setAttribute("fill", "#000000");
                }
            });
        });
    }

    // Helper matemático
    function getClosestPointOnRect(px, py, rx, ry, rw, rh) {
        const x = Math.max(rx, Math.min(px, rx + rw));
        const y = Math.max(ry, Math.min(py, ry + rh));
        return { x, y };
    }

    // Navegación
    function nextSlide() {
        if (currentSlide < totalSlides - 1) {
            goToSlide(currentSlide + 1);
        } else {
            slides[currentSlide].style.transform = "scale(0.98)";
            setTimeout(() => {
                slides[currentSlide].style.transform = "scale(1)";
            }, 100);
        }
    }

    function prevSlide() {
        if (currentSlide > 0) {
            goToSlide(currentSlide - 1);
        } else {
            slides[currentSlide].style.transform = "scale(0.98)";
            setTimeout(() => {
                slides[currentSlide].style.transform = "scale(1)";
            }, 100);
        }
    }

    // Navegación por teclado
    document.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") {
            nextSlide();
        } else if (e.key === "ArrowLeft" || e.key === "Backspace") {
            prevSlide();
        } else if (e.key.toLowerCase() === "n") {
            if (speakerNotesPanel) toggleSpeakerNotes();
        } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            // Si estamos en la diapositiva 7 (índice 6) interactuar con la rueda
            if (currentSlide === 6 && window.moveOptionWheel) {
                e.preventDefault();
                const delta = e.key === "ArrowUp" ? -1 : 1;
                window.moveOptionWheel(delta);
            }
        }
    });

    nextBtn.addEventListener("click", nextSlide);
    prevBtn.addEventListener("click", prevSlide);

    function toggleSpeakerNotes() {
        if (speakerNotesPanel) {
            speakerNotesPanel.classList.toggle("expanded");
        }
    }

    if (notesHeader) {
        notesHeader.addEventListener("click", toggleSpeakerNotes);
    }

    // Resize handler
    let resizeTimer;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            drawConnectorLines();
        }, 150);
    });

    // Inicializar la rueda de opciones en Diapositiva 7
    function initOptionWheel() {
        const wheel = document.getElementById("optionWheel");
        if (!wheel) return;

        const items = [
            {
                badge: "Ética",
                explanation: "Informar a los estudiantes sobre el uso de IA en las evaluaciones y exigir el etiquetado de los contenidos generados para garantizar la transparencia algorítmica y la confianza de los usuarios.",
                ref: "Gallent-Torres et al., 2023; UNESCO, 2024"
            },
            {
                badge: "Legal / Ética",
                explanation: "Solicitar autorización explícita antes de transferir trabajos a plataformas externas, protegiendo estrictamente la privacidad de los datos personales frente a la recolección algorítmica de la IA generativa.",
                ref: "Gallent-Torres et al., 2023; Ley N° 21.719, 2024; UNESCO, 2024"
            },
            {
                badge: "Ética / Pedagógica",
                explanation: "Prohibir la automatización total que proteja la agencia humana, exigiendo que el docente valide pedagógicamente las sugerencias y asuma la responsabilidad de las decisiones.",
                ref: "Grupo de Expertos de Alto Nivel sobre IA [AI HLEG], 2019; UNESCO, 2024"
            },
            {
                badge: "Legal / Ética",
                explanation: "Asegurar el debido proceso instituyendo canales y mecanismos de reclamación que permitan al estudiante impugnar decisiones evaluativas mediadas por IA si percibe fallos o sesgos.",
                ref: "Bond et al., 2024; Floridi & Cowls, 2019; UNESCO, 2024"
            },
            {
                badge: "Calidad educativa / Legal",
                explanation: "Establecer mecanismos institucionales para auditar continuamente los datos o algoritmos, validando la idoneidad ética, el rigor pedagógico y la seguridad de las herramientas de IA antes de su adopción oficial.",
                ref: "ISO/IEC 42001, 2023; UNESCO, 2024"
            },
            {
                badge: "Pedagógica",
                explanation: "Modificar el diseño de los instrumentos evaluativos para priorizar habilidades de pensamiento de orden superior y valores humanos, evitando evaluar producciones que las herramientas de IA pueden realizar mecánicamente mejor que los estudiantes.",
                ref: "Alario-Hoyos y Morales-Chan, 2024; UNESCO, 2024"
            },
            {
                badge: "Calidad educativa / Pedagógica",
                explanation: "Formar a los académicos en el desarrollo de capacidades técnicas para diseñar instrucciones efectivas (prompts) y evaluar de manera crítica las alucinaciones, inexactitudes y limitaciones de la IA.",
                ref: "Bond et al., 2024; UNESCO, 2024"
            },
            {
                badge: "Pedagógica / Ética",
                explanation: "Prevenir que la dependencia a la IA estandarice el aprendizaje, asegurando metodologías que valoren las opiniones plurales, eviten la marginación de voces y promuevan el pensamiento autónomo.",
                ref: "Gallent-Torres et al., 2023; UNESCO, 2024"
            },
            {
                badge: "Pedagógica / Calidad educativa",
                explanation: "Fomentar la integración de la IA algorítmica exclusivamente como un soporte dentro de sistemas híbridos para la entrega de feedback profesional, evaluando continuamente la calidad de la interacción y asegurando que la interfaz mantenga al docente en el centro de la toma de decisiones.",
                ref: "Bearman et al., 2022; UNESCO, 2024"
            },
            {
                badge: "Calidad educativa",
                explanation: "Condicionar la adopción oficial de cualquier ecosistema generativo a la ejecución previa de fases de pilotaje controladas y estratégicas, garantizando planificación de recursos y la evaluación antes de su masificación.",
                ref: "Miao et al., 2021; UNESCO, 2024"
            }
        ];

        const els = Array.from(wheel.querySelectorAll(".option-wheel__item"));
        const descCard = document.getElementById("wheelDescriptionCard");
        const descBadge = document.getElementById("wheelDescBadge");
        const descExplanation = document.getElementById("wheelDescExplanation");
        const descRef = document.getElementById("wheelDescRef");

        // Configuración geométrica
        const fontSizeRem = 1.62;
        const spacingMultiplier = 2.15;
        const curve = 1.5;
        const tilt = 18;
        const blur = 0.8;
        const fade = 0.22;
        const minOpacity = 0.05;
        const smoothing = 150; // ms
        
        const remPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        const rowH = fontSizeRem * spacingMultiplier * remPx;

        // Estados físicos de la rueda
        let curPos = 0;
        let targetPos = 0;
        let lastTime = 0;
        let rafId = null;
        let selectedIndex = -1; // Forzar primera actualización
        let wheelTimer = null;

        // Drag states
        let isDragging = false;
        let startY = 0;
        let startPosValue = 0;
        let pointerId = null;
        let hasMoved = false;

        // Función para reproducir el tick de sonido de manera sintetizada por Web Audio API
        function playTickSound() {
            try {
                const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
                const osc = audioCtx.createOscillator();
                const gainNode = audioCtx.createGain();
                
                osc.connect(gainNode);
                gainNode.connect(audioCtx.destination);
                
                // Configurar el tipo de onda y la caída de frecuencia para un sonido de click seco
                osc.type = 'sine';
                osc.frequency.setValueAtTime(600, audioCtx.currentTime); // Frecuencia de inicio 600Hz
                osc.frequency.exponentialRampToValueAtTime(150, audioCtx.currentTime + 0.04); // Cae a 150Hz
                
                // Caída de volumen exponencial muy rápida (40 milisegundos)
                gainNode.gain.setValueAtTime(0.04, audioCtx.currentTime); // Volumen sutil
                gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);
                
                osc.start(audioCtx.currentTime);
                osc.stop(audioCtx.currentTime + 0.04);
            } catch (e) {
                console.warn("AudioContext bloqueado o no soportado en este navegador:", e);
            }
        }

        // Easing Frame loop (Física de suavizado exponencial)
        function runFrame(now) {
            if (!lastTime) lastTime = now;
            const dt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;

            const tau = Math.max(smoothing, 1) / 1000;
            const k = 1 - Math.exp(-dt / tau);

            let next = curPos + (targetPos - curPos) * k;
            const settled = Math.abs(targetPos - next) < 0.001;
            if (settled) next = targetPos;
            curPos = next;

            const n = els.length;
            const mirror = 1;
            const tiltRad = (tilt * Math.PI) / 180;
            const R = tiltRad > 0.0005 ? rowH / tiltRad : 0;

            for (let i = 0; i < n; i++) {
                const el = els[i];
                if (!el) continue;
                let d = i - next;
                const dist = Math.abs(d);
                
                let x = 0;
                let y = d * rowH;
                let rot = 0;

                if (R > 0) {
                    const ang = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, d * tiltRad));
                    y = R * Math.sin(ang);
                    x = -mirror * R * (1 - Math.cos(ang)) * curve;
                    rot = (mirror * ang * 180) / Math.PI;
                }

                el.style.transform = `translate(${x.toFixed(2)}px, calc(${y.toFixed(2)}px - 50%)) rotate(${rot.toFixed(3)}deg)`;
                el.style.opacity = String(Math.max(minOpacity, 1 - dist * fade));
                el.style.filter = blur > 0 ? `blur(${(dist * blur).toFixed(2)}px)` : 'none';
                el.style.setProperty('--ow-p', Math.max(0, 1 - Math.min(dist, 1)).toFixed(4));
            }

            if (!settled) {
                rafId = requestAnimationFrame(runFrame);
            } else {
                rafId = null;
            }
        }

        function startLoop() {
            if (rafId !== null) return;
            lastTime = performance.now();
            rafId = requestAnimationFrame(runFrame);
        }

        // Aplicar objetivo con o sin snap
        function applyTarget(value, snap) {
            const n = els.length;
            let v = value;
            
            v = Math.min(Math.max(v, 0), Math.max(n - 1, 0));
            if (snap) v = Math.round(v);
            
            targetPos = v;
            const idx = Math.min(Math.max(Math.round(v), 0), n - 1);
            
            if (idx !== selectedIndex) {
                selectedIndex = idx;
                
                els.forEach((el, index) => {
                    if (index === idx) {
                        el.classList.add("option-wheel__item--selected");
                        el.setAttribute("aria-selected", "true");
                    } else {
                        el.classList.remove("option-wheel__item--selected");
                        el.setAttribute("aria-selected", "false");
                    }
                });

                updateDescriptionCard(idx);
                // Si la inicialización ha terminado (el índice inicial ya pasó), reproducir sonido de tick
                if (selectedIndex !== -1) {
                    playTickSound();
                }
            }
            
            startLoop();
        }

        function updateDescriptionCard(index) {
            if (!descCard || !items[index]) return;
            
            descCard.classList.add("fade-transition");
            
            setTimeout(() => {
                const data = items[index];
                if (descBadge) {
                    descBadge.textContent = `[${data.badge}]`;
                }
                descExplanation.textContent = data.explanation;
                descRef.textContent = data.ref;
                
                descCard.classList.remove("fade-transition");
            }, 150);
        }

        // Eventos de rueda de mouse (wheel)
        wheel.addEventListener("wheel", (e) => {
            e.preventDefault();
            const delta = e.deltaMode === 1 ? e.deltaY * 24 : e.deltaY;
            const step = Math.max(-1, Math.min(1, delta / rowH));
            
            applyTarget(targetPos + step, false);

            if (wheelTimer) clearTimeout(wheelTimer);
            wheelTimer = setTimeout(() => {
                applyTarget(targetPos, true);
            }, 140);
        }, { passive: false });

        // Drag pointer events (Soporte táctil y arrastre de ratón)
        wheel.addEventListener("pointerdown", (e) => {
            isDragging = true;
            wheel.classList.add("option-wheel--dragging");
            startY = e.clientY;
            startPosValue = targetPos;
            pointerId = e.pointerId;
            hasMoved = false;
            e.preventDefault();
        });

        document.addEventListener("pointermove", (e) => {
            if (!isDragging) return;
            
            const dy = e.clientY - startY;
            if (!hasMoved && Math.abs(dy) > 4) {
                hasMoved = true;
                try {
                    wheel.setPointerCapture(pointerId);
                } catch(err) {}
            }
            
            if (hasMoved) {
                applyTarget(startPosValue - dy / rowH, false);
            }
        });

        const handlePointerEnd = () => {
            if (!isDragging) return;
            isDragging = false;
            wheel.classList.remove("option-wheel--dragging");
            
            if (hasMoved) {
                applyTarget(targetPos, true);
            }
        };

        document.addEventListener("pointerup", handlePointerEnd);
        document.addEventListener("pointercancel", handlePointerEnd);

        // Clic en ítems
        els.forEach((el, index) => {
            el.addEventListener("click", () => {
                if (hasMoved) return;
                applyTarget(index, true);
            });
        });

        // Soporte para teclas de dirección cuando la rueda tiene el foco
        wheel.addEventListener("keydown", (e) => {
            let delta = null;
            if (e.key === "ArrowUp" || e.key === "ArrowLeft") delta = -1;
            else if (e.key === "ArrowDown" || e.key === "ArrowRight") delta = 1;
            
            if (delta !== null) {
                e.preventDefault();
                applyTarget(Math.round(targetPos) + delta, true);
            }
        });

        // Exponer función de control de teclado para uso global
        window.moveOptionWheel = (delta) => {
            applyTarget(targetPos + delta, true);
        };

        // Inicializar visualmente
        applyTarget(0, true);
    }

    // Inicializar el OptionWheel al cargar
    initOptionWheel();

    goToSlide(0);
});
