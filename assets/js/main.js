/*
    *  ---------------------------------------------  *
    *  -----  main.js  --  /assets/js/main.js  -----  *
    *  ---------------------------------------------  *
*/



(function () {
    "use strict";

    const STORAGE_KEY = "finanzas-personales";

    const form = document.getElementById("form-movimiento");
    const inputTipo = document.getElementById("tipo");
    const inputConcepto = document.getElementById("concepto");
    const inputImporte = document.getElementById("importe");

    const errorTipo = document.getElementById("error-tipo");
    const errorConcepto = document.getElementById("error-concepto");
    const errorImporte = document.getElementById("error-importe");

    const elIngresos = document.getElementById("total-ingresos");
    const elGastos = document.getElementById("total-gastos");
    const elBalance = document.getElementById("total-balance");
    const elAhorro = document.getElementById("total-ahorro");
    const elAhorroLabel = document.getElementById("ahorro-label");
    const cardBalance = document.querySelector(".summary-card--balance");
    const cardAhorro = document.querySelector(".summary-card--ahorro");

    const lista = document.getElementById("lista-movimientos");
    const listaVacia = document.getElementById("lista-vacia");

    const btnReset = document.getElementById("btn-reset");
    const modal = document.getElementById("modal-reset");
    const btnCancelarReset = document.getElementById("btn-cancelar-reset");
    const btnConfirmarReset = document.getElementById("btn-confirmar-reset");

    let movimientos = [];
    let ultimoFoco = null;

    function formatearMoneda(valor) {
        return new Intl.NumberFormat("es-ES", {
            style: "currency",
            currency: "EUR",
        }).format(valor);
    }

    function cargarDatos() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                return [];
            }
            const datos = JSON.parse(raw);
            if (!Array.isArray(datos)) {
                return [];
            }
            return datos;
        } catch (error) {
            return [];
        }
    }

    function guardarDatos() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(movimientos));
    }

    function limpiarErrores() {
        const campos = [
            { input: inputTipo, error: errorTipo },
            { input: inputConcepto, error: errorConcepto },
            { input: inputImporte, error: errorImporte },
        ];

        campos.forEach(function (campo) {
            campo.input.classList.remove("is-invalid");
            campo.input.removeAttribute("aria-invalid");
            campo.error.textContent = "";
            campo.error.hidden = true;
        });
    }

    function mostrarError(input, errorEl, mensaje) {
        input.classList.add("is-invalid");
        input.setAttribute("aria-invalid", "true");
        errorEl.textContent = mensaje;
        errorEl.hidden = false;
    }

    function validarFormulario() {
        limpiarErrores();
        let esValido = true;
        let primerError = null;

        const tipo = inputTipo.value;
        if (tipo !== "ingreso" && tipo !== "gasto") {
            mostrarError(inputTipo, errorTipo, "Selecciona un tipo válido.");
            esValido = false;
            primerError = primerError || inputTipo;
        }

        const concepto = inputConcepto.value.trim();
        if (concepto === "") {
            mostrarError(inputConcepto, errorConcepto, "El concepto no puede estar vacío.");
            esValido = false;
            primerError = primerError || inputConcepto;
        } else if (concepto.length > 80) {
            mostrarError(inputConcepto, errorConcepto, "El concepto no puede superar 80 caracteres.");
            esValido = false;
            primerError = primerError || inputConcepto;
        }

        const importeRaw = inputImporte.value.trim();
        const importe = Number(importeRaw);

        if (importeRaw === "" || Number.isNaN(importe)) {
            mostrarError(inputImporte, errorImporte, "Introduce un importe numérico válido.");
            esValido = false;
            primerError = primerError || inputImporte;
        } else if (importe <= 0) {
            mostrarError(inputImporte, errorImporte, "El importe debe ser mayor que 0.");
            esValido = false;
            primerError = primerError || inputImporte;
        }

        if (primerError) {
            primerError.focus();
        }

        return esValido;
    }

    function calcularTotales() {
        let ingresos = 0;
        let gastos = 0;

        movimientos.forEach(function (mov) {
            if (mov.tipo === "ingreso") {
                ingresos += mov.importe;
            } else {
                gastos += mov.importe;
            }
        });

        const balance = ingresos - gastos;

        return {
            ingresos: ingresos,
            gastos: gastos,
            balance: balance,
            ahorro: balance,
        };
    }

    function renderizarResumen() {
        const totales = calcularTotales();

        elIngresos.textContent = formatearMoneda(totales.ingresos);
        elGastos.textContent = formatearMoneda(totales.gastos);
        elBalance.textContent = formatearMoneda(totales.balance);
        elAhorro.textContent = formatearMoneda(Math.abs(totales.ahorro));

        cardBalance.classList.remove("is-positive", "is-negative");
        cardAhorro.classList.remove("is-positivo", "is-deficit");

        if (totales.balance > 0) {
            cardBalance.classList.add("is-positive");
        } else if (totales.balance < 0) {
            cardBalance.classList.add("is-negative");
        }

        if (totales.ahorro >= 0) {
            elAhorroLabel.textContent = "Ahorro mensual";
            cardAhorro.classList.add("is-positivo");
        } else {
            elAhorroLabel.textContent = "Déficit mensual";
            cardAhorro.classList.add("is-deficit");
        }
    }

    function vaciarElemento(elemento) {
        while (elemento.firstChild) {
            elemento.removeChild(elemento.firstChild);
        }
    }

    function crearElementoMovimiento(mov) {
        const li = document.createElement("li");
        li.className = "movimiento movimiento--" + mov.tipo;

        const concepto = document.createElement("span");
        concepto.className = "movimiento-concepto";
        concepto.textContent = mov.concepto;

        const meta = document.createElement("span");
        meta.className = "movimiento-meta";
        const tipoTexto = mov.tipo === "ingreso" ? "Ingreso" : "Gasto";
        const fecha = new Date(mov.fecha);
        const fechaTexto = fecha.toLocaleDateString("es-ES", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
        meta.textContent = tipoTexto + " · " + fechaTexto;

        const importe = document.createElement("span");
        importe.className = "movimiento-importe";
        const signo = mov.tipo === "ingreso" ? "+" : "−";
        importe.textContent = signo + " " + formatearMoneda(mov.importe);

        li.appendChild(concepto);
        li.appendChild(importe);
        li.appendChild(meta);

        return li;
    }

    function renderizarLista() {
        vaciarElemento(lista);

        if (movimientos.length === 0) {
            listaVacia.hidden = false;
            return;
        }

        listaVacia.hidden = true;

        const ordenados = movimientos.slice().sort(function (a, b) {
            return new Date(b.fecha) - new Date(a.fecha);
        });

        ordenados.forEach(function (mov) {
            lista.appendChild(crearElementoMovimiento(mov));
        });
    }

    function actualizarUI() {
        renderizarResumen();
        renderizarLista();
    }

    function anadirMovimiento(event) {
        event.preventDefault();

        if (!validarFormulario()) {
            return;
        }

        const movimiento = {
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8),
            tipo: inputTipo.value,
            concepto: inputConcepto.value.trim(),
            importe: Number(inputImporte.value),
            fecha: new Date().toISOString(),
        };

        movimientos.push(movimiento);
        guardarDatos();
        actualizarUI();

        form.reset();
        inputTipo.value = "ingreso";
        limpiarErrores();
        inputConcepto.focus();
    }

    function abrirModal() {
        ultimoFoco = document.activeElement;
        modal.hidden = false;
        btnCancelarReset.focus();
        document.addEventListener("keydown", onModalKeydown);
    }

    function cerrarModal() {
        modal.hidden = true;
        document.removeEventListener("keydown", onModalKeydown);
        if (ultimoFoco && typeof ultimoFoco.focus === "function") {
            ultimoFoco.focus();
        }
    }

    function onModalKeydown(event) {
        if (event.key === "Escape") {
            event.preventDefault();
            cerrarModal();
        }
    }

    function resetearDatos(event) {
        event.preventDefault();
        movimientos = [];
        localStorage.removeItem(STORAGE_KEY);
        actualizarUI();
        cerrarModal();
    }

    function onOverlayClick(event) {
        if (event.target === modal) {
            cerrarModal();
        }
    }

    function init() {
        movimientos = cargarDatos();
        actualizarUI();

        form.addEventListener("submit", anadirMovimiento);
        btnReset.addEventListener("click", function (event) {
            event.preventDefault();
            abrirModal();
        });
        btnCancelarReset.addEventListener("click", function (event) {
            event.preventDefault();
            cerrarModal();
        });
        btnConfirmarReset.addEventListener("click", resetearDatos);
        modal.addEventListener("click", onOverlayClick);
    }

    init();

    
})();
