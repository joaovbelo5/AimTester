export class InputManager {
    constructor(uiManager) {
        this.uiManager = uiManager;
        
        // Estado do teclado
        this.keys = {
            'w': false,
            'a': false,
            's': false,
            'd': false,
            ' ': false // espaço para pulo futuramente
        };

        // Movimento do mouse (delta)
        this.movementX = 0;
        this.movementY = 0;

        // Estado do mouse
        this.isLocked = false;
        
        this.setupKeyboard();
        this.setupPointerLock();
    }

    setupKeyboard() {
        document.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            if (this.keys.hasOwnProperty(key)) {
                this.keys[key] = true;
            }
        });

        document.addEventListener('keyup', (e) => {
            const key = e.key.toLowerCase();
            if (this.keys.hasOwnProperty(key)) {
                this.keys[key] = false;
            }
        });
    }

    setupPointerLock() {
        // Evento disparado quando o mouse move
        document.addEventListener('mousemove', (e) => {
            if (this.isLocked) {
                // Pega a variação de movimento direto da API do navegador
                this.movementX += e.movementX || 0;
                this.movementY += e.movementY || 0;
            }
        });

        // Evento disparado quando o estado do lock muda (ex: usuário aperta ESC)
        document.addEventListener('pointerlockchange', () => {
            if (document.pointerLockElement === document.body) {
                this.isLocked = true;
                this.uiManager.hideMenu(); // Garante que o menu suma
            } else {
                this.isLocked = false;
                this.uiManager.showMenu(); // Mostra o menu se perder o lock
            }
        });
    }

    lockPointer() {
        document.body.requestPointerLock();
    }

    unlockPointer() {
        document.exitPointerLock();
    }

    // Retorna os deltas do mouse e zera para o próximo frame
    getMouseDelta() {
        const delta = { x: this.movementX, y: this.movementY };
        this.movementX = 0;
        this.movementY = 0;
        return delta;
    }
}
