(function () {
    var overlay = document.getElementById("overlay");
    var controls = document.createElement("div");
    controls.id = "touch-controls";
    controls.setAttribute("role", "group");
    controls.setAttribute("aria-label", "Controles de movimiento");
    controls.innerHTML =
        '<div class="touch-control-group">' +
            '<button class="touch-control-button" type="button" data-control="left" aria-label="Mover a la izquierda" aria-pressed="false">◀</button>' +
            '<button class="touch-control-button" type="button" data-control="right" aria-label="Mover a la derecha" aria-pressed="false">▶</button>' +
        '</div>' +
        '<div class="touch-control-group">' +
            '<button class="touch-control-button" type="button" data-control="jump" aria-label="Saltar y golpear" aria-pressed="false">SALTAR</button>' +
        '</div>';
    document.body.appendChild(controls);

    var pointers = new Map();
    var heldPointers = { left: 0, right: 0 };

    function syncVisibility() {
        controls.classList.toggle("is-active", overlay.classList.contains("gone"));
    }

    function dispatchKey(type, key) {
        document.dispatchEvent(new KeyboardEvent(type, {
            key: key,
            bubbles: true,
            cancelable: true
        }));
    }

    function releasePointer(event) {
        var active = pointers.get(event.pointerId);
        if (!active) {
            return;
        }

        pointers.delete(event.pointerId);
        active.button.classList.remove("is-pressed");
        active.button.setAttribute("aria-pressed", "false");

        if (active.control === "left" || active.control === "right") {
            heldPointers[active.control] -= 1;
            if (heldPointers[active.control] === 0) {
                dispatchKey("keyup", active.control === "left" ? "ArrowLeft" : "ArrowRight");
            }
        } else {
            dispatchKey("keyup", "Tab");
        }
    }

    function releaseAllPointers() {
        Array.from(pointers.keys()).forEach(function (pointerId) {
            releasePointer({ pointerId: pointerId });
        });
    }

    controls.addEventListener("pointerdown", function (event) {
        var button = event.target.closest("[data-control]");
        if (!button || !overlay.classList.contains("gone") || pointers.has(event.pointerId)) {
            return;
        }

        event.preventDefault();
        var control = button.getAttribute("data-control");
        pointers.set(event.pointerId, { button: button, control: control });
        button.classList.add("is-pressed");
        button.setAttribute("aria-pressed", "true");

        if (button.setPointerCapture) {
            button.setPointerCapture(event.pointerId);
        }

        if (control === "left" || control === "right") {
            if (heldPointers[control] === 0) {
                dispatchKey("keydown", control === "left" ? "ArrowLeft" : "ArrowRight");
            }
            heldPointers[control] += 1;
        } else {
            dispatchKey("keydown", "Tab");
        }
    });

    controls.addEventListener("lostpointercapture", releasePointer);
    window.addEventListener("pointerup", releasePointer);
    window.addEventListener("pointercancel", releasePointer);
    window.addEventListener("blur", releaseAllPointers);
    document.addEventListener("visibilitychange", function () {
        if (document.hidden) {
            releaseAllPointers();
        }
    });

    new MutationObserver(syncVisibility).observe(overlay, {
        attributes: true,
        attributeFilter: ["class"]
    });
    syncVisibility();
})();
